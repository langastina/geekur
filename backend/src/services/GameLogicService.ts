import { GAME_CONFIG } from "../constants/GameConfig";
import type {
	GameState,
	BingoBoard,
	Prize,
	GameResult,
	GameTheoryResult,
} from "../types/Game";
import type { SpinResult } from "../types/Wheel";

export class GameLogicService {
	private wheelSlots: Prize[];

	constructor() {
		this.wheelSlots = this.initializeWheelSlots();
	}

	async createNewGame(): Promise<GameState> {
		const gameId = this.generateGameId();
		const bingoBoard = this.createBingoBoard();

		// Convert Set to Array for JSON serialization
		const serializedBoard = {
			...bingoBoard,
			markedNumbers: Array.from(bingoBoard.markedNumbers),
		};

		return {
			id: gameId,
			bingoBoard: serializedBoard as unknown as BingoBoard, // Type assertion for serialization
			currentRound: 1,
			maxRounds: GAME_CONFIG.MAX_ROUNDS,
			totalWinnings: 0,
			isGameComplete: false,
			createdAt: new Date(),
			updatedAt: new Date(),
		};
	}

	async markNumber(gameState: GameState, number: number): Promise<GameState> {
		const updatedBoard = { ...gameState.bingoBoard };
		updatedBoard.markedNumbers.add(number);

		// Check if bingo is complete
		const isComplete = this.checkBingoComplete(updatedBoard);
		if (isComplete) {
			updatedBoard.isComplete = true;
			updatedBoard.completedAt = new Date();
		}

		// Convert Set to Array for JSON serialization
		const serializedBoard = {
			...updatedBoard,
			markedNumbers: Array.from(updatedBoard.markedNumbers),
		};

		return {
			...gameState,
			bingoBoard: serializedBoard as unknown as BingoBoard, // Type assertion for serialization
			updatedAt: new Date(),
		};
	}

	async spinWheel(gameState: GameState, round: number): Promise<SpinResult> {
		// Simulate wheel spin
		const randomSlot =
			this.wheelSlots[Math.floor(Math.random() * this.wheelSlots.length)];
		const finalAngle = Math.random() * 360;
		const spinDuration = GAME_CONFIG.WHEEL.SPIN_DURATION;

		return {
			finalAngle,
			landedSlot: {
				id: `slot-${Date.now()}`,
				prize: randomSlot,
				angle: finalAngle,
				width: 360 / this.wheelSlots.length,
			},
			spinDuration,
			isSpecialPrize: randomSlot.type === "leypurin",
		};
	}

	async completeGame(
		gameState: GameState,
		finalPrize: Prize,
		stoppedAtRound: number,
	): Promise<GameResult> {
		const multiplier = this.getMultiplierForRound(stoppedAtRound);
		const totalWinnings = finalPrize.value * multiplier;

		// Calculate expected value (simplified)
		const expectedValue = this.calculateExpectedValue(stoppedAtRound);
		const optimalDecision = this.isOptimalDecision(
			finalPrize,
			expectedValue,
			stoppedAtRound,
		);

		return {
			gameId: gameState.id,
			finalPrize,
			totalWinnings,
			roundsPlayed: stoppedAtRound,
			stoppedAtRound,
			expectedValue,
			optimalDecision,
			completedAt: new Date(),
		};
	}

	private generateGameId(): string {
		return `game-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
	}

	private createBingoBoard(): BingoBoard {
		const numbers: number[][] = [];
		const markedNumbers = new Set<number>();

		// Generate 5x5 bingo board
		for (let row = 0; row < GAME_CONFIG.BINGO.BOARD_SIZE; row++) {
			const rowNumbers: number[] = [];
			for (let col = 0; col < GAME_CONFIG.BINGO.BOARD_SIZE; col++) {
				if (row === 2 && col === 2 && GAME_CONFIG.BINGO.FREE_SPACE) {
					// Free space in center
					rowNumbers.push(0);
					markedNumbers.add(0);
				} else {
					const number = this.generateUniqueNumber(markedNumbers);
					rowNumbers.push(number);
				}
			}
			numbers.push(rowNumbers);
		}

		return {
			id: `board-${Date.now()}`,
			numbers,
			markedNumbers,
			isComplete: false,
		};
	}

	private generateUniqueNumber(existingNumbers: Set<number>): number {
		let number: number;
		do {
			number =
				Math.floor(
					Math.random() *
						(GAME_CONFIG.BINGO.NUMBER_RANGE.max -
							GAME_CONFIG.BINGO.NUMBER_RANGE.min +
							1),
				) + GAME_CONFIG.BINGO.NUMBER_RANGE.min;
		} while (existingNumbers.has(number));

		return number;
	}

	private checkBingoComplete(board: BingoBoard): boolean {
		// Check rows
		for (const row of board.numbers) {
			if (row.every((num) => num === 0 || board.markedNumbers.has(num))) {
				return true;
			}
		}

		// Check columns
		for (let col = 0; col < GAME_CONFIG.BINGO.BOARD_SIZE; col++) {
			if (
				board.numbers.every((row) => {
					const num = row[col];
					return num === 0 || board.markedNumbers.has(num);
				})
			) {
				return true;
			}
		}

		// Check diagonals
		const diagonal1 = board.numbers.map((row, index) => row[index]);
		const diagonal2 = board.numbers.map(
			(row, index) => row[GAME_CONFIG.BINGO.BOARD_SIZE - 1 - index],
		);

		if (
			diagonal1.every((num) => num === 0 || board.markedNumbers.has(num)) ||
			diagonal2.every((num) => num === 0 || board.markedNumbers.has(num))
		) {
			return true;
		}

		return false;
	}

	private initializeWheelSlots(): Prize[] {
		// Use the new wheel segments configuration
		return GAME_CONFIG.WHEEL.SEGMENTS.map((segment, index) => ({
			id: `wheel-slot-${index}`,
			name: segment.text,
			value: segment.value,
			type: segment.type as "regular" | "leypurin",
			color: segment.color || "regular",
		}));
	}

	private getMultiplierForRound(round: number): number {
		switch (round) {
			case 1:
				return GAME_CONFIG.MULTIPLIERS.ROUND_1;
			case 2:
				return GAME_CONFIG.MULTIPLIERS.ROUND_2;
			case 3:
				return GAME_CONFIG.MULTIPLIERS.ROUND_3;
			default:
				return 1;
		}
	}

	private calculateExpectedValue(round: number): number {
		// Calculate expected value based on actual wheel segments
		const segments = GAME_CONFIG.WHEEL.SEGMENTS;
		const totalValue = segments.reduce(
			(sum, segment) => sum + segment.value,
			0,
		);
		const averageValue = totalValue / segments.length;
		const multiplier = this.getMultiplierForRound(round);

		return averageValue * multiplier;
	}

	public getGameTheoryRecommendation(
		gameState: GameState,
		currentPrize: Prize,
	): GameTheoryResult {
		const currentValue =
			currentPrize.value * this.getMultiplierForRound(gameState.currentRound);
		const expectedValue = this.calculateExpectedValue(gameState.currentRound);
		const isOptimal = this.isOptimalDecision(
			currentPrize,
			expectedValue,
			gameState.currentRound,
		);

		// Special prize handling
		if (currentPrize.type === "leypurin") {
			return {
				recommendation: "STOP",
				reason: `🎯 SPECIAL PRIZE! You landed on ${currentPrize.name} (${currentPrize.color})! This is always worth stopping for!`,
				currentValue,
				expectedValue,
				isOptimal: true,
				confidence: 1.0,
			};
		}

		// Last round handling
		if (gameState.currentRound === GAME_CONFIG.MAX_ROUNDS) {
			return {
				recommendation: "STOP",
				reason: `🎯 This is your final round! Take the ${currentValue.toLocaleString()} prize!`,
				currentValue,
				expectedValue,
				isOptimal: true,
				confidence: 1.0,
			};
		}

		// Game theory recommendation
		if (currentValue >= expectedValue) {
			return {
				recommendation: "STOP",
				reason: `🎯 RECOMMENDATION: Stop now! Your current prize (${currentValue.toLocaleString()}) is higher than the expected value (${expectedValue.toLocaleString()}) for continuing.`,
				currentValue,
				expectedValue,
				isOptimal,
				confidence: Math.min(
					0.9,
					Math.abs(currentValue - expectedValue) / expectedValue + 0.5,
				),
			};
		}

		return {
			recommendation: "CONTINUE",
			reason: `🎯 RECOMMENDATION: Continue spinning! Your current prize (${currentValue.toLocaleString()}) is lower than the expected value (${expectedValue.toLocaleString()}) for continuing.`,
			currentValue,
			expectedValue,
			isOptimal,
			confidence: Math.min(
				0.9,
				Math.abs(expectedValue - currentValue) / expectedValue + 0.5,
			),
		};
	}

	private isOptimalDecision(
		prize: Prize,
		expectedValue: number,
		round: number,
	): boolean {
		// Always optimal to stop on special prizes
		if (prize.type === "leypurin") {
			return true;
		}

		const currentValue = prize.value * this.getMultiplierForRound(round);

		// If this is the last round, always optimal to stop
		if (round === GAME_CONFIG.MAX_ROUNDS) {
			return true;
		}

		// Compare current value with expected value of continuing
		return currentValue >= expectedValue;
	}
}
