export interface WheelConfig {
	slots: WheelSlot[];
	spinDuration: number;
	decelerationRate: number;
	minSpinTime: number;
	maxSpinTime: number;
}

export interface SpinResult {
	finalAngle: number;
	landedSlot: WheelSlot;
	spinDuration: number;
	isSpecialPrize: boolean;
}

export interface WheelAnimation {
	currentAngle: number;
	velocity: number;
	isSpinning: boolean;
	startTime: number;
	endTime?: number;
}

export interface WheelSlot {
	id: string;
	prize: any; // Prize type
	angle: number;
	width: number;
}
