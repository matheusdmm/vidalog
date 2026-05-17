export type Sex = 'male' | 'female';

export interface UserInput {
	weight: number;
	height: number;
	age: number;
	sex: Sex;
	waist: number;
	neck: number;
	hip: number;
}

export interface BmiResult {
	value: number;
	classification: string;
	color: string;
}

export interface BodyFatResult {
	value: number;
	classification: string;
	color: string;
}

export interface IdealWeightResult {
	min: number;
	max: number;
	deficit: number | null;
	excess: number | null;
}

export interface Habit {
	id: string;
	name: string;
	completedDates: string[];
}

export interface WeightEntry {
	date: string;
	weight: number;
}
