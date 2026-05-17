<script lang="ts">
	import { onMount } from 'svelte';
	import type { Habit } from '$lib/types';

	const STORAGE_KEY = 'imc-habits';

	function localDateString(d = new Date()) {
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	}

	function localTimeString(d = new Date()) {
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	}

	let today = $state(localDateString());
	let now = $state(localTimeString());

	onMount(() => {
		let rolloverTimer: ReturnType<typeof setTimeout>;
		let clockInterval: ReturnType<typeof setInterval>;

		function scheduleRollover() {
			const d = new Date();
			const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
			rolloverTimer = setTimeout(() => {
				today = localDateString();
				scheduleRollover();
			}, midnight.getTime() - d.getTime());
		}

		scheduleRollover();
		clockInterval = setInterval(() => { now = localTimeString(); }, 60_000);

		return () => {
			clearTimeout(rolloverTimer);
			clearInterval(clockInterval);
		};
	});

	function load(): Habit[] {
		if (typeof localStorage === 'undefined') return [];
		try {
			return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
		} catch {
			return [];
		}
	}

	function save(habits: Habit[]) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
	}

	let habits = $state<Habit[]>(load());
	let newName = $state('');

	function addHabit() {
		const name = newName.trim();
		if (!name) return;
		habits = [
			...habits,
			{ id: crypto.randomUUID(), name, completedDates: [] }
		];
		newName = '';
		save(habits);
	}

	function toggleToday(id: string) {
		habits = habits.map((h) => {
			if (h.id !== id) return h;
			const done = h.completedDates.includes(today);
			return {
				...h,
				completedDates: done
					? h.completedDates.filter((d) => d !== today)
					: [...h.completedDates, today]
			};
		});
		save(habits);
	}

	function remove(id: string) {
		habits = habits.filter((h) => h.id !== id);
		save(habits);
	}

	function isToday(habit: Habit) {
		return habit.completedDates.includes(today);
	}

	function streak(habit: Habit): number {
		let count = 0;
		const d = new Date();
		while (true) {
			if (!habit.completedDates.includes(localDateString(d))) break;
			count++;
			d.setDate(d.getDate() - 1);
		}
		return count;
	}

	function handleKey(e: KeyboardEvent) {
		if (e.key === 'Enter') addHabit();
	}
</script>

<section class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
	<div class="flex items-center justify-between mb-4">
		<h2 class="text-lg font-semibold text-gray-800">Daily Habits</h2>
		<span class="text-sm font-medium text-gray-400 tabular-nums">{now}</span>
	</div>

	<!-- Add habit -->
	<div class="flex gap-2 mb-5">
		<input
			bind:value={newName}
			onkeydown={handleKey}
			type="text"
			placeholder="New habit..."
			class="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
		/>
		<button
			onclick={addHabit}
			class="bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
		>
			Add
		</button>
	</div>

	<!-- Habit list -->
	{#if habits.length === 0}
		<p class="text-center text-gray-400 text-sm py-6">No habits added yet.</p>
	{:else}
		<ul class="space-y-2">
			{#each habits as habit (habit.id)}
				<li class="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group">
					<button
						onclick={() => toggleToday(habit.id)}
						class="shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
							{isToday(habit)
								? 'bg-emerald-500 border-emerald-500 text-white'
								: 'border-gray-300 hover:border-emerald-400'}"
						aria-label="Mark as done"
					>
						{#if isToday(habit)}
							<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
								<polyline points="20 6 9 17 4 12" />
							</svg>
						{/if}
					</button>

					<span class="flex-1 text-sm {isToday(habit) ? 'line-through text-gray-400' : 'text-gray-700'}">
						{habit.name}
					</span>

					{#if streak(habit) > 1}
						<span class="text-xs font-medium text-orange-500 shrink-0">🔥 {streak(habit)}d</span>
					{/if}

					<button
						onclick={() => remove(habit.id)}
						class="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all shrink-0"
						aria-label="Remove habit"
					>
						<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</button>
				</li>
			{/each}
		</ul>

		<!-- Progress bar -->
		{@const done = habits.filter(isToday).length}
		{@const total = habits.length}
		<div class="mt-4">
			<div class="flex justify-between text-xs text-gray-400 mb-1">
				<span>{done} of {total} completed today</span>
				<span>{Math.round((done / total) * 100)}%</span>
			</div>
			<div class="h-1.5 bg-gray-200 rounded-full overflow-hidden">
				<div
					class="h-full bg-emerald-500 rounded-full transition-all duration-500"
					style="width: {(done / total) * 100}%"
				></div>
			</div>
		</div>
	{/if}
</section>
