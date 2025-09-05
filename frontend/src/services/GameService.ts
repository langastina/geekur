import type {
	GameState,
	Prize,
	GameResult,
	GameTheoryResult,
} from "../types/Game";

export class GameService {
	private baseUrl: string;

	constructor() {
		this.baseUrl = "http://localhost:3001/api";
	}

	async createGame(): Promise<GameState> {
		try {
			const response = await fetch(`${this.baseUrl}/game/create`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
			});

			if (!response.ok) {
				throw new Error(`Failed to create game: ${response.statusText}`);
			}

			const result = await response.json();
			return result.data;
		} catch (error) {
			console.error("Error creating game:", error);
			throw error;
		}
	}

	async markNumber(gameId: string, number: number): Promise<GameState> {
		try {
			const response = await fetch(
				`${this.baseUrl}/game/${gameId}/mark-number`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ number }),
				},
			);

			if (!response.ok) {
				throw new Error(`Failed to mark number: ${response.statusText}`);
			}

			const result = await response.json();
			return result.data;
		} catch (error) {
			console.error("Error marking number:", error);
			throw error;
		}
	}

	async spinWheel(gameId: string, round: number): Promise<any> {
		try {
			const response = await fetch(
				`${this.baseUrl}/game/${gameId}/spin-wheel`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ round }),
				},
			);

			if (!response.ok) {
				throw new Error(`Failed to spin wheel: ${response.statusText}`);
			}

			const result = await response.json();
			return result.data;
		} catch (error) {
			console.error("Error spinning wheel:", error);
			throw error;
		}
	}

	async completeGame(
		gameId: string,
		finalPrize: Prize,
		stoppedAtRound: number,
	): Promise<GameResult> {
		try {
			const response = await fetch(`${this.baseUrl}/game/${gameId}/complete`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ finalPrize, stoppedAtRound }),
			});

			if (!response.ok) {
				throw new Error(`Failed to complete game: ${response.statusText}`);
			}

			const result = await response.json();
			return result.data;
		} catch (error) {
			console.error("Error completing game:", error);
			throw error;
		}
	}

	async getGameTheoryRecommendation(
		gameState: GameState,
		prize: Prize,
	): Promise<string> {
		try {
			const response = await fetch(
				`${this.baseUrl}/game/${gameState.id}/recommendation`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ currentPrize: prize }),
				},
			);

			if (!response.ok) {
				throw new Error(`Failed to get recommendation: ${response.statusText}`);
			}

			const result = await response.json();
			return result.data.reason;
		} catch (error) {
			console.error("Error getting game theory recommendation:", error);
			// Fallback to simple recommendation
			if (prize.type === "leypurin") {
				return `🎯 SPECIAL PRIZE! You landed on ${prize.name} (${prize.color})! This is always worth stopping for!`;
			}
			return "Unable to calculate recommendation at this time.";
		}
	}

	async getStatistics(): Promise<any> {
		try {
			const response = await fetch(`${this.baseUrl}/statistics/overview`);

			if (!response.ok) {
				throw new Error(`Failed to get statistics: ${response.statusText}`);
			}

			const result = await response.json();
			return result.data;
		} catch (error) {
			console.error("Error getting statistics:", error);
			throw error;
		}
	}

	private getMultiplierForRound(round: number): number {
		switch (round) {
			case 1:
				return 3;
			case 2:
				return 2;
			case 3:
				return 1;
			default:
				return 1;
		}
	}

	private calculateExpectedValue(round: number): number {
		// Simplified expected value calculation
		// In a real implementation, this would be more sophisticated
		const averagePrizeValue = 15000; // Average prize value
		const multiplier = this.getMultiplierForRound(round);
		return averagePrizeValue * multiplier;
	}
}
