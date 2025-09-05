export interface BingoBoard {
	id: string;
	numbers: number[][];
	markedNumbers: Set<number>;
	isComplete: boolean;
	completedAt?: Date;
}

export interface Prize {
	id: string;
	name: string;
	value: number;
	type: "regular" | "leypurin";
	color?: "yellow" | "red" | "blue";
}

export interface WheelSlot {
	id: string;
	prize: Prize;
	angle: number;
	width: number;
}

export interface GameState {
	id: string;
	bingoBoard: BingoBoard;
	currentRound: number;
	maxRounds: number;
	currentPrize?: Prize;
	totalWinnings: number;
	isGameComplete: boolean;
	createdAt: Date;
	updatedAt: Date;
}

export interface GameResult {
	gameId: string;
	finalPrize?: Prize;
	totalWinnings: number;
	roundsPlayed: number;
	stoppedAtRound: number;
	expectedValue: number;
	optimalDecision: boolean;
	completedAt: Date;
}

export interface GameStatistics {
	totalGames: number;
	totalWinnings: number;
	averageWinnings: number;
	winRate: number;
	optimalDecisionRate: number;
	averageRoundsPerGame: number;
	mostCommonPrize: Prize;
	bestGame: GameResult;
}

export interface GameTheoryResult {
	recommendation: "STOP" | "CONTINUE";
	reason: string;
	currentValue: number;
	expectedValue: number;
	isOptimal: boolean;
	confidence: number;
}
