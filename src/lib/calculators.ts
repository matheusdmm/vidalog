import type { BmiResult, BodyFatResult, IdealWeightResult, Sex } from './types';

export function calcBmi(weight: number, heightCm: number): BmiResult {
	const h = heightCm / 100;
	const value = weight / (h * h);

	let classification: string;
	let color: string;

	if (value < 18.5) {
		classification = 'Underweight';
		color = '#60a5fa';
	} else if (value < 25) {
		classification = 'Normal weight';
		color = '#34d399';
	} else if (value < 30) {
		classification = 'Overweight';
		color = '#fbbf24';
	} else if (value < 35) {
		classification = 'Obesity I';
		color = '#f97316';
	} else if (value < 40) {
		classification = 'Obesity II';
		color = '#ef4444';
	} else {
		classification = 'Obesity III';
		color = '#7f1d1d';
	}

	return { value, classification, color };
}

export function calcBodyFat(
	sex: Sex,
	heightCm: number,
	waistCm: number,
	neckCm: number,
	hipCm: number
): BodyFatResult {
	let value: number;

	if (sex === 'male') {
		value =
			495 /
				(1.0324 -
					0.19077 * Math.log10(waistCm - neckCm) +
					0.15456 * Math.log10(heightCm)) -
			450;
	} else {
		value =
			495 /
				(1.29579 -
					0.35004 * Math.log10(waistCm + hipCm - neckCm) +
					0.221 * Math.log10(heightCm)) -
			450;
	}

	value = Math.max(0, value);

	let classification: string;
	let color: string;

	if (sex === 'male') {
		if (value < 6) { classification = 'Essential'; color = '#60a5fa'; }
		else if (value < 14) { classification = 'Athletic'; color = '#34d399'; }
		else if (value < 18) { classification = 'Fitness'; color = '#34d399'; }
		else if (value < 25) { classification = 'Acceptable'; color = '#fbbf24'; }
		else { classification = 'Obese'; color = '#ef4444'; }
	} else {
		if (value < 14) { classification = 'Essential'; color = '#60a5fa'; }
		else if (value < 21) { classification = 'Athletic'; color = '#34d399'; }
		else if (value < 25) { classification = 'Fitness'; color = '#34d399'; }
		else if (value < 32) { classification = 'Acceptable'; color = '#fbbf24'; }
		else { classification = 'Obese'; color = '#ef4444'; }
	}

	return { value, classification, color };
}

export function calcIdealWeight(weight: number, heightCm: number): IdealWeightResult {
	const h = heightCm / 100;
	const min = 18.5 * h * h;
	const max = 24.9 * h * h;

	const deficit = weight < min ? min - weight : null;
	const excess = weight > max ? weight - max : null;

	return { min, max, deficit, excess };
}
