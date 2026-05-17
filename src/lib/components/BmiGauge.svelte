<script lang="ts">
	let { value, color }: { value: number; color: string } = $props();

	const min = 10;
	const max = 45;
	const clampedValue = Math.min(Math.max(value, min), max);

	const startAngle = -220;
	const totalAngle = 260;

	function valueToAngle(v: number) {
		return startAngle + ((v - min) / (max - min)) * totalAngle;
	}

	function polarToXY(angleDeg: number, r: number) {
		const rad = (angleDeg * Math.PI) / 180;
		return {
			x: 100 + r * Math.cos(rad),
			y: 100 + r * Math.sin(rad)
		};
	}

	const segments = [
		{ from: 10, to: 18.5, color: '#60a5fa' },
		{ from: 18.5, to: 25, color: '#34d399' },
		{ from: 25, to: 30, color: '#fbbf24' },
		{ from: 30, to: 35, color: '#f97316' },
		{ from: 35, to: 40, color: '#ef4444' },
		{ from: 40, to: 45, color: '#7f1d1d' }
	];

	function arcPath(fromVal: number, toVal: number, r: number) {
		const a1 = valueToAngle(fromVal);
		const a2 = valueToAngle(toVal);
		const p1 = polarToXY(a1, r);
		const p2 = polarToXY(a2, r);
		const large = a2 - a1 > 180 ? 1 : 0;
		return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${large} 1 ${p2.x} ${p2.y}`;
	}

	const needleAngle = $derived(valueToAngle(clampedValue));
	const needleTip = $derived(polarToXY(needleAngle, 62));
</script>

<svg viewBox="0 0 200 160" class="w-full max-w-xs mx-auto select-none">
	<!-- Track segments -->
	{#each segments as seg}
		<path
			d={arcPath(seg.from, seg.to, 75)}
			fill="none"
			stroke={seg.color}
			stroke-width="12"
			stroke-linecap="butt"
		/>
	{/each}

	<!-- Needle -->
	<line
		x1="100"
		y1="100"
		x2={needleTip.x}
		y2={needleTip.y}
		stroke={color}
		stroke-width="3"
		stroke-linecap="round"
	/>
	<circle cx="100" cy="100" r="5" fill={color} />

	<!-- Value label -->
	<text x="100" y="128" text-anchor="middle" font-size="22" font-weight="700" fill={color}>
		{value.toFixed(1)}
	</text>
</svg>
