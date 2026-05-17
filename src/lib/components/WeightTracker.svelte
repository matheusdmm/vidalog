<script lang="ts">
	import type { WeightEntry } from '$lib/types';

	const STORAGE_KEY = 'weight-history';

	// Chart layout constants
	const W = 560;
	const H = 260;
	const PAD = { top: 16, right: 16, bottom: 40, left: 48 };
	const plotW = W - PAD.left - PAD.right;
	const plotH = H - PAD.top - PAD.bottom;

	function load(): WeightEntry[] {
		if (typeof localStorage === 'undefined') return [];
		try {
			return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
		} catch {
			return [];
		}
	}

	function persist(entries: WeightEntry[]) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
	}

	let entries = $state<WeightEntry[]>(load());
	let newDate = $state(new Date().toISOString().slice(0, 10));
	let newWeight = $state<number | ''>(70);
	let hoveredIndex = $state<number | null>(null);
	let fileInput: HTMLInputElement;

	const sorted = $derived([...entries].sort((a, b) => a.date.localeCompare(b.date)));

	function addEntry() {
		if (!newWeight || !newDate) return;
		const w = Number(newWeight);
		if (w <= 0) return;
		const exists = entries.findIndex((e) => e.date === newDate);
		if (exists !== -1) {
			entries = entries.map((e, i) => (i === exists ? { date: newDate, weight: w } : e));
		} else {
			entries = [...entries, { date: newDate, weight: w }];
		}
		persist(entries);
	}

	function removeEntry(date: string) {
		entries = entries.filter((e) => e.date !== date);
		persist(entries);
	}

	function exportJson() {
		const blob = new Blob([JSON.stringify({ weightHistory: sorted }, null, 2)], {
			type: 'application/json'
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'weight-history.json';
		a.click();
		URL.revokeObjectURL(url);
	}

	function triggerImport() {
		fileInput.click();
	}

	function onFileChange(e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = (ev) => {
			try {
				const parsed = JSON.parse(ev.target?.result as string);
				const imported: WeightEntry[] = parsed.weightHistory ?? parsed;
				if (!Array.isArray(imported)) return;
				const valid = imported.filter(
					(x) => typeof x.date === 'string' && typeof x.weight === 'number'
				);
				const merged = new Map(entries.map((e) => [e.date, e]));
				valid.forEach((e) => merged.set(e.date, e));
				entries = [...merged.values()];
				persist(entries);
			} catch {}
		};
		reader.readAsText(file);
		(e.target as HTMLInputElement).value = '';
	}

	// ── Chart helpers ──────────────────────────────────────────────
	function toX(i: number, total: number): number {
		if (total === 1) return PAD.left + plotW / 2;
		return PAD.left + (i / (total - 1)) * plotW;
	}

	function toY(weight: number, minW: number, maxW: number): number {
		if (minW === maxW) return PAD.top + plotH / 2;
		return PAD.top + plotH - ((weight - minW) / (maxW - minW)) * plotH;
	}

	function smoothPath(pts: { x: number; y: number }[]): string {
		if (pts.length < 2) return '';
		let d = `M ${pts[0].x} ${pts[0].y}`;
		for (let i = 1; i < pts.length; i++) {
			const cpx = (pts[i - 1].x + pts[i].x) / 2;
			d += ` C ${cpx} ${pts[i - 1].y} ${cpx} ${pts[i].y} ${pts[i].x} ${pts[i].y}`;
		}
		return d;
	}

	function areaPath(pts: { x: number; y: number }[]): string {
		if (pts.length < 2) return '';
		const bottom = PAD.top + plotH;
		return (
			smoothPath(pts) +
			` L ${pts[pts.length - 1].x} ${bottom} L ${pts[0].x} ${bottom} Z`
		);
	}

	function formatDate(iso: string): string {
		const [, m, d] = iso.split('-');
		return `${m}/${d}`;
	}

	function formatDateLong(iso: string): string {
		return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	const chartData = $derived(() => {
		if (sorted.length === 0) return null;
		const weights = sorted.map((e) => e.weight);
		const rawMin = Math.min(...weights);
		const rawMax = Math.max(...weights);
		const pad = Math.max((rawMax - rawMin) * 0.15, 2);
		const minW = rawMin - pad;
		const maxW = rawMax + pad;

		const pts = sorted.map((e, i) => ({
			x: toX(i, sorted.length),
			y: toY(e.weight, minW, maxW),
			entry: e
		}));

		const yTicks = 5;
		const yLabels = Array.from({ length: yTicks }, (_, i) => {
			const v = minW + ((maxW - minW) * i) / (yTicks - 1);
			return { y: PAD.top + plotH - (i / (yTicks - 1)) * plotH, label: v.toFixed(1) };
		});

		const xStep = Math.max(1, Math.ceil(sorted.length / 6));
		const xLabels = sorted
			.map((e, i) => ({ i, e }))
			.filter(({ i }) => i % xStep === 0 || i === sorted.length - 1)
			.map(({ i, e }) => ({ x: toX(i, sorted.length), label: formatDate(e.date) }));

		return { pts, yLabels, xLabels, minW, maxW };
	});
</script>

<section class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-lg font-semibold text-gray-800">Weight Over Time</h2>
			<p class="text-xs text-gray-400">Track your progress with a log and chart</p>
		</div>
		<div class="flex gap-2">
			<button
				onclick={exportJson}
				disabled={entries.length === 0}
				class="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-30 transition-colors"
			>
				Export JSON
			</button>
			<button
				onclick={triggerImport}
				class="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
			>
				Import JSON
			</button>
			<input bind:this={fileInput} type="file" accept=".json" class="hidden" onchange={onFileChange} />
		</div>
	</div>

	<!-- Add entry -->
	<div class="flex gap-2 flex-wrap">
		<input
			type="date"
			bind:value={newDate}
			class="rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
		/>
		<input
			type="number"
			inputmode="decimal"
			bind:value={newWeight}
			min="20" max="300" step="0.1"
			placeholder="Weight (kg)"
			class="w-36 rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
		/>
		<button
			onclick={addEntry}
			class="bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
		>
			Log
		</button>
	</div>

	<!-- Chart -->
	{#if sorted.length === 0}
		<div class="flex items-center justify-center h-48 text-gray-300 text-sm">
			No data yet — log your first weight entry above.
		</div>
	{:else}
		{@const cd = chartData()}
		{#if cd}
			<div class="relative overflow-x-auto">
				<svg
					viewBox="0 0 {W} {H}"
					class="w-full"
					onmouseleave={() => (hoveredIndex = null)}
				>
					<!-- Y grid lines + labels -->
					{#each cd.yLabels as tick}
						<line
							x1={PAD.left} y1={tick.y}
							x2={PAD.left + plotW} y2={tick.y}
							stroke="#f3f4f6" stroke-width="1"
						/>
						<text
							x={PAD.left - 6} y={tick.y + 4}
							text-anchor="end" font-size="10" fill="#9ca3af"
						>{tick.label}</text>
					{/each}

					<!-- X labels -->
					{#each cd.xLabels as tick}
						<text
							x={tick.x} y={H - 8}
							text-anchor="middle" font-size="10" fill="#9ca3af"
						>{tick.label}</text>
					{/each}

					<!-- Area fill -->
					<path d={areaPath(cd.pts)} fill="url(#areaGrad)" opacity="0.5" />

					<!-- Line -->
					<path
						d={smoothPath(cd.pts)}
						fill="none"
						stroke="#10b981"
						stroke-width="2.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>

					<!-- Hover vertical line -->
					{#if hoveredIndex !== null}
						<line
							x1={cd.pts[hoveredIndex].x} y1={PAD.top}
							x2={cd.pts[hoveredIndex].x} y2={PAD.top + plotH}
							stroke="#10b981" stroke-width="1" stroke-dasharray="4 3" opacity="0.6"
						/>
					{/if}

					<!-- Data points + hover zones -->
					{#each cd.pts as pt, i}
						<circle
							cx={pt.x} cy={pt.y} r="4"
							fill={hoveredIndex === i ? '#10b981' : '#fff'}
							stroke="#10b981"
							stroke-width="2"
						/>
						<!-- invisible hover target -->
						<rect
							x={pt.x - 16} y={PAD.top}
							width="32" height={plotH}
							fill="transparent"
							onmouseenter={() => (hoveredIndex = i)}
						/>
					{/each}

					<!-- Tooltip -->
					{#if hoveredIndex !== null}
						{@const pt = cd.pts[hoveredIndex]}
						{@const tipX = Math.min(pt.x + 10, W - 110)}
						{@const tipY = Math.max(pt.y - 36, PAD.top)}
						<rect x={tipX} y={tipY} width="100" height="32" rx="6" fill="#1f2937" opacity="0.9" />
						<text x={tipX + 8} y={tipY + 12} font-size="10" fill="#9ca3af">
							{formatDate(pt.entry.date)}
						</text>
						<text x={tipX + 8} y={tipY + 25} font-size="12" font-weight="600" fill="#fff">
							{pt.entry.weight} kg
						</text>
					{/if}

					<defs>
						<linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0%" stop-color="#10b981" stop-opacity="0.3" />
							<stop offset="100%" stop-color="#10b981" stop-opacity="0" />
						</linearGradient>
					</defs>
				</svg>
			</div>
		{/if}

		<!-- Entry list -->
		<div class="max-h-40 overflow-y-auto space-y-1">
			{#each [...sorted].reverse() as entry}
				<div class="flex items-center justify-between text-sm px-2 py-1.5 rounded-lg hover:bg-gray-50 group">
					<span class="text-gray-400 text-xs">{formatDateLong(entry.date)}</span>
					<span class="font-semibold text-gray-700">{entry.weight} kg</span>
					<button
						onclick={() => removeEntry(entry.date)}
						class="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all"
						aria-label="Remove entry"
					>
						<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
							<line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</button>
				</div>
			{/each}
		</div>
	{/if}
</section>
