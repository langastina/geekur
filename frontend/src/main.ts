import { GameService } from "./services/GameService";
import { BingoBoardComponent } from "./components/BingoBoard";
import { PrizeWheelComponent } from "./components/PrizeWheel";
import { GameControlsComponent } from "./components/GameControls";
import { StatisticsComponent } from "./components/Statistics";
import type { GameState, Prize } from "./types/Game";

class GekkurApp {
	private gameService: GameService;
	private bingoBoard: BingoBoardComponent;
	private prizeWheel: PrizeWheelComponent;
	private gameControls: GameControlsComponent;
	private statistics: StatisticsComponent;
	private currentGame: GameState | null = null;

	constructor() {
		this.gameService = new GameService();
		this.bingoBoard = new BingoBoardComponent();
		this.prizeWheel = new PrizeWheelComponent();
		this.gameControls = new GameControlsComponent();
		this.statistics = new StatisticsComponent();

		this.initializeEventListeners();
		this.initializeApp();
	}

	private async initializeApp(): Promise<void> {
		try {
			console.log("🎯 Initializing Gekkur App...");

			// Initialize components
			await this.bingoBoard.initialize();
			await this.prizeWheel.initialize();
			await this.gameControls.initialize();
			await this.statistics.initialize();

			console.log("✅ Gekkur App initialized successfully");
		} catch (error) {
			console.error("❌ Failed to initialize Gekkur App:", error);
			this.showError("Failed to initialize the application");
		}
	}

	private initializeEventListeners(): void {
		// New game button
		const newGameBtn = document.getElementById("new-game-btn");
		if (newGameBtn) {
			newGameBtn.addEventListener("click", () => this.startNewGame());
		}

		// Statistics button
		const statisticsBtn = document.getElementById("statistics-btn");
		if (statisticsBtn) {
			statisticsBtn.addEventListener("click", () => this.toggleStatistics());
		}

		// Bingo board events
		this.bingoBoard.onNumberMarked = (number: number) =>
			this.handleNumberMarked(number);
		this.bingoBoard.onBingoComplete = () => this.handleBingoComplete();

		// Prize wheel events
		this.prizeWheel.onSpinComplete = (prize: Prize) =>
			this.handleSpinComplete(prize);
		this.prizeWheel.onSpinStart = () => this.handleSpinStart();

		// Game controls events
		this.gameControls.onMarkNumber = () => this.handleMarkNumber();
		this.gameControls.onStopSpinning = () => this.handleStopSpinning();
	}

	private async startNewGame(): Promise<void> {
		try {
			console.log("🎮 Starting new game...");

			// Create new game
			this.currentGame = await this.gameService.createGame();

			// Update UI
			await this.bingoBoard.loadGame(this.currentGame);
			await this.prizeWheel.loadGame(this.currentGame);
			await this.gameControls.loadGame(this.currentGame);

			// Hide statistics
			this.hideStatistics();

			console.log("✅ New game started:", this.currentGame.id);
		} catch (error) {
			console.error("❌ Failed to start new game:", error);
			this.showError("Failed to start new game");
		}
	}

	private async handleNumberMarked(number: number): Promise<void> {
		if (!this.currentGame) return;

		try {
			console.log(`🔢 Marking number: ${number}`);

			// Update game state
			this.currentGame = await this.gameService.markNumber(
				this.currentGame.id,
				number,
			);

			// Update UI
			await this.bingoBoard.loadGame(this.currentGame);
			await this.gameControls.loadGame(this.currentGame);
		} catch (error) {
			console.error("❌ Failed to mark number:", error);
			this.showError("Failed to mark number");
		}
	}

	private async handleBingoComplete(): Promise<void> {
		if (!this.currentGame) return;

		try {
			console.log("🎉 Bingo completed!");

			// Enable wheel spinning
			await this.prizeWheel.enableSpinning();
			await this.gameControls.enableWheelControls();

			// Show recommendation
			this.showRecommendation(
				"🎉 Bingo! You can now spin the wheel. The first spin multiplies prizes by 3x!",
			);
		} catch (error) {
			console.error("❌ Failed to handle bingo completion:", error);
			this.showError("Failed to handle bingo completion");
		}
	}

	private async handleSpinStart(): Promise<void> {
		if (!this.currentGame) return;

		try {
			console.log("🎡 Starting wheel spin...");

			// Disable controls during spin
			await this.gameControls.disableDuringSpin();
		} catch (error) {
			console.error("❌ Failed to handle spin start:", error);
			this.showError("Failed to start wheel spin");
		}
	}

	private async handleSpinComplete(prize: Prize): Promise<void> {
		if (!this.currentGame) return;

		try {
			console.log("🎯 Spin complete! Prize:", prize);

			// Calculate game theory recommendation
			const recommendation = await this.gameService.getGameTheoryRecommendation(
				this.currentGame,
				prize,
			);

			// Show recommendation
			this.showRecommendation(recommendation);

			// Enable controls
			await this.gameControls.enableAfterSpin(prize);
		} catch (error) {
			console.error("❌ Failed to handle spin completion:", error);
			this.showError("Failed to handle spin completion");
		}
	}

	private async handleMarkNumber(): Promise<void> {
		// This will be handled by the bingo board component
		console.log("🔢 Mark number requested");
	}

	private async handleStopSpinning(): Promise<void> {
		if (!this.currentGame) return;

		try {
			console.log("🛑 Stopping spinning...");

			// Complete the game
			const result = await this.gameService.completeGame(
				this.currentGame.id,
				this.prizeWheel.getCurrentPrize(),
				this.currentGame.currentRound,
			);

			// Show result
			this.showGameResult(result);

			// Reset for new game
			this.currentGame = null;
		} catch (error) {
			console.error("❌ Failed to stop spinning:", error);
			this.showError("Failed to stop spinning");
		}
	}

	private async toggleStatistics(): Promise<void> {
		try {
			const statsArea = document.getElementById("statistics-area");
			if (!statsArea) return;

			if (statsArea.style.display === "none") {
				// Load and show statistics
				await this.statistics.loadStatistics();
				statsArea.style.display = "block";
			} else {
				// Hide statistics
				this.hideStatistics();
			}
		} catch (error) {
			console.error("❌ Failed to toggle statistics:", error);
			this.showError("Failed to load statistics");
		}
	}

	private hideStatistics(): void {
		const statsArea = document.getElementById("statistics-area");
		if (statsArea) {
			statsArea.style.display = "none";
		}
	}

	private showRecommendation(message: string): void {
		const recommendation = document.getElementById("recommendation");
		if (recommendation) {
			recommendation.innerHTML = `<p>${message}</p>`;
		}
	}

	private showGameResult(result: any): void {
		const recommendation = document.getElementById("recommendation");
		if (recommendation) {
			recommendation.innerHTML = `
        <div class="notification is-success">
          <h4 class="title is-4">🎉 Game Complete!</h4>
          <p><strong>Final Prize:</strong> ${result.finalPrize?.name || "None"}</p>
          <p><strong>Total Winnings:</strong> ${result.totalWinnings?.toLocaleString() || "0"}</p>
          <p><strong>Rounds Played:</strong> ${result.roundsPlayed || 0}</p>
          <p><strong>Optimal Decision:</strong> ${result.optimalDecision ? "✅ Yes" : "❌ No"}</p>
        </div>
      `;
		}
	}

	private showError(message: string): void {
		const recommendation = document.getElementById("recommendation");
		if (recommendation) {
			recommendation.innerHTML = `
        <div class="notification is-danger">
          <p>❌ ${message}</p>
        </div>
      `;
		}
	}
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
	new GekkurApp();
});
