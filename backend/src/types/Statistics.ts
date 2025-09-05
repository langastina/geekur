export interface GameTheoryResult {
	currentValue: number;
	expectedValue: number;
	shouldStop: boolean;
	confidence: number;
	reasoning: string;
}

export interface SimulationResult {
	totalSimulations: number;
	averageWinnings: number;
	optimalStoppingRate: number;
	distribution: {
		[prizeValue: number]: number;
	};
	roundDistribution: {
		[round: number]: number;
	};
}

export interface PerformanceMetrics {
	gamesPerSecond: number;
	averageCalculationTime: number;
	memoryUsage: number;
	lastUpdated: Date;
}
