import { FLOWCORE_CONFIG } from "../constants/GameConfig";
import type { GameState, GameResult, GameStatistics } from "../types/Game";
import type { SimulationResult, PerformanceMetrics } from "../types/Statistics";

export class FlowcoreService {
	private tenantId: string;
	private dataCoreId?: string;
	private flowTypeId?: string;
	private eventTypeId?: string;

	constructor() {
		this.tenantId = FLOWCORE_CONFIG.TENANT_ID;
	}

	async initialize(): Promise<void> {
		try {
			// Initialize Flowcore data structures
			// This would typically involve creating data cores, flow types, and event types
			console.log("Initializing Flowcore service...");

			// For now, we'll use in-memory storage
			// In production, this would connect to Flowcore
			console.log("Flowcore service initialized");
		} catch (error) {
			console.error("Failed to initialize Flowcore service:", error);
			throw error;
		}
	}

	async createGame(gameState: GameState): Promise<void> {
		try {
			// Store game state in Flowcore
			console.log(`Creating game ${gameState.id} in Flowcore`);

			// For now, we'll use in-memory storage
			// In production, this would use Flowcore ingestion
			this.storeGameInMemory(gameState);
		} catch (error) {
			console.error("Failed to create game in Flowcore:", error);
			throw error;
		}
	}

	async getGame(gameId: string): Promise<GameState | null> {
		try {
			// Retrieve game state from Flowcore
			console.log(`Retrieving game ${gameId} from Flowcore`);

			// For now, we'll use in-memory storage
			// In production, this would query Flowcore
			return this.getGameFromMemory(gameId);
		} catch (error) {
			console.error("Failed to get game from Flowcore:", error);
			throw error;
		}
	}

	async updateGame(gameState: GameState): Promise<void> {
		try {
			// Update game state in Flowcore
			console.log(`Updating game ${gameState.id} in Flowcore`);

			// For now, we'll use in-memory storage
			// In production, this would update Flowcore
			this.storeGameInMemory(gameState);
		} catch (error) {
			console.error("Failed to update game in Flowcore:", error);
			throw error;
		}
	}

	async storeGameResult(gameResult: GameResult): Promise<void> {
		try {
			// Store game result in Flowcore
			console.log(`Storing game result ${gameResult.gameId} in Flowcore`);

			// For now, we'll use in-memory storage
			// In production, this would use Flowcore ingestion
			this.storeResultInMemory(gameResult);
		} catch (error) {
			console.error("Failed to store game result in Flowcore:", error);
			throw error;
		}
	}

	async getGameStatistics(): Promise<GameStatistics> {
		try {
			// Retrieve statistics from Flowcore
			console.log("Retrieving game statistics from Flowcore");

			// For now, we'll use in-memory storage
			// In production, this would query Flowcore
			return this.getStatisticsFromMemory();
		} catch (error) {
			console.error("Failed to get game statistics from Flowcore:", error);
			throw error;
		}
	}

	async getRecentGames(limit: number): Promise<GameResult[]> {
		try {
			// Retrieve recent games from Flowcore
			console.log(`Retrieving ${limit} recent games from Flowcore`);

			// For now, we'll use in-memory storage
			// In production, this would query Flowcore
			return this.getRecentGamesFromMemory(limit);
		} catch (error) {
			console.error("Failed to get recent games from Flowcore:", error);
			throw error;
		}
	}

	async runSimulation(numberOfGames: number): Promise<SimulationResult> {
		try {
			// Run simulation using Flowcore
			console.log(`Running simulation with ${numberOfGames} games`);

			// For now, we'll use in-memory simulation
			// In production, this would use Flowcore for large-scale simulations
			return this.runSimulationInMemory(numberOfGames);
		} catch (error) {
			console.error("Failed to run simulation:", error);
			throw error;
		}
	}

	async getPerformanceMetrics(): Promise<PerformanceMetrics> {
		try {
			// Get performance metrics from Flowcore
			console.log("Retrieving performance metrics from Flowcore");

			// For now, we'll return mock metrics
			// In production, this would query Flowcore performance data
			return {
				gamesPerSecond: 100,
				averageCalculationTime: 50,
				memoryUsage: 1024 * 1024 * 100, // 100MB
				lastUpdated: new Date(),
			};
		} catch (error) {
			console.error("Failed to get performance metrics:", error);
			throw error;
		}
	}

	// In-memory storage methods (temporary until Flowcore integration)
	private games = new Map<string, GameState>();
	private results = new Map<string, GameResult>();

	private storeGameInMemory(gameState: GameState): void {
		this.games.set(gameState.id, gameState);
	}

	private getGameFromMemory(gameId: string): GameState | null {
		const game = this.games.get(gameId);
		if (!game) return null;

		// Convert markedNumbers array back to Set for internal use
		const gameWithSet = {
			...game,
			bingoBoard: {
				...game.bingoBoard,
				markedNumbers: new Set(game.bingoBoard.markedNumbers),
			},
		};

		return gameWithSet;
	}

	private storeResultInMemory(gameResult: GameResult): void {
		this.results.set(gameResult.gameId, gameResult);
	}

	private getStatisticsFromMemory(): GameStatistics {
		const allResults = Array.from(this.results.values());

		if (allResults.length === 0) {
			return {
				totalGames: 0,
				totalWinnings: 0,
				averageWinnings: 0,
				winRate: 0,
				optimalDecisionRate: 0,
				averageRoundsPerGame: 0,
				mostCommonPrize: {
					id: "none",
					name: "None",
					value: 0,
					type: "regular",
				},
				bestGame: {
					gameId: "none",
					totalWinnings: 0,
					roundsPlayed: 0,
					stoppedAtRound: 0,
					expectedValue: 0,
					optimalDecision: false,
					completedAt: new Date(),
				},
			};
		}

		const totalWinnings = allResults.reduce(
			(sum, result) => sum + result.totalWinnings,
			0,
		);
		const optimalDecisions = allResults.filter(
			(result) => result.optimalDecision,
		).length;
		const totalRounds = allResults.reduce(
			(sum, result) => sum + result.roundsPlayed,
			0,
		);

		return {
			totalGames: allResults.length,
			totalWinnings,
			averageWinnings: totalWinnings / allResults.length,
			winRate: 1, // All games are "wins" in this context
			optimalDecisionRate: optimalDecisions / allResults.length,
			averageRoundsPerGame: totalRounds / allResults.length,
			mostCommonPrize: allResults[0]?.finalPrize || {
				id: "none",
				name: "None",
				value: 0,
				type: "regular",
			},
			bestGame: allResults.reduce((best, current) =>
				current.totalWinnings > best.totalWinnings ? current : best,
			),
		};
	}

	private getRecentGamesFromMemory(limit: number): GameResult[] {
		return Array.from(this.results.values())
			.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())
			.slice(0, limit);
	}

	private runSimulationInMemory(numberOfGames: number): SimulationResult {
		// Mock simulation result
		return {
			totalSimulations: numberOfGames,
			averageWinnings: 15000,
			optimalStoppingRate: 0.75,
			distribution: {
				1000: 100,
				5000: 200,
				10000: 300,
				25000: 200,
				50000: 150,
				100000: 50,
			},
			roundDistribution: {
				1: 300,
				2: 400,
				3: 300,
			},
		};
	}
}
