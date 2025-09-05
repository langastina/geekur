import type { GameState, Prize } from "../types/Game";

export class GameControlsComponent {
	private gameState: GameState | null = null;

	public onMarkNumber: (() => void) | null = null;
	public onStopSpinning: (() => void) | null = null;

	async initialize(): Promise<void> {
		// Initialize event listeners
		this.setupEventListeners();
	}

	async loadGame(gameState: GameState): Promise<void> {
		this.gameState = gameState;
		this.updateControls();
	}

	private setupEventListeners(): void {
		const markNumberBtn = document.getElementById("mark-number-btn");
		if (markNumberBtn) {
			markNumberBtn.addEventListener("click", () => {
				if (this.onMarkNumber) {
					this.onMarkNumber();
				}
			});
		}

		const stopSpinningBtn = document.getElementById("stop-spinning-btn");
		if (stopSpinningBtn) {
			stopSpinningBtn.addEventListener("click", () => {
				if (this.onStopSpinning) {
					this.onStopSpinning();
				}
			});
		}
	}

	private updateControls(): void {
		if (!this.gameState) return;

		const markNumberBtn = document.getElementById(
			"mark-number-btn",
		) as HTMLButtonElement;
		const stopSpinningBtn = document.getElementById(
			"stop-spinning-btn",
		) as HTMLButtonElement;

		// Enable/disable mark number button based on game state
		if (markNumberBtn) {
			markNumberBtn.disabled = this.gameState.bingoBoard.isComplete;
		}

		// Initially disable stop spinning button
		if (stopSpinningBtn) {
			stopSpinningBtn.disabled = true;
		}
	}

	public enableWheelControls(): void {
		const stopSpinningBtn = document.getElementById(
			"stop-spinning-btn",
		) as HTMLButtonElement;
		if (stopSpinningBtn) {
			stopSpinningBtn.disabled = false;
		}
	}

	public disableDuringSpin(): void {
		const markNumberBtn = document.getElementById(
			"mark-number-btn",
		) as HTMLButtonElement;
		const stopSpinningBtn = document.getElementById(
			"stop-spinning-btn",
		) as HTMLButtonElement;
		const spinBtn = document.getElementById("spin-btn") as HTMLButtonElement;

		if (markNumberBtn) markNumberBtn.disabled = true;
		if (stopSpinningBtn) stopSpinningBtn.disabled = true;
		if (spinBtn) spinBtn.disabled = true;
	}

	public enableAfterSpin(prize: Prize): void {
		const markNumberBtn = document.getElementById(
			"mark-number-btn",
		) as HTMLButtonElement;
		const stopSpinningBtn = document.getElementById(
			"stop-spinning-btn",
		) as HTMLButtonElement;
		const spinBtn = document.getElementById("spin-btn") as HTMLButtonElement;

		// Re-enable controls based on game state
		if (this.gameState && !this.gameState.bingoBoard.isComplete) {
			if (markNumberBtn) markNumberBtn.disabled = false;
		}

		if (stopSpinningBtn) stopSpinningBtn.disabled = false;

		// Only enable spin button if not on last round
		if (
			spinBtn &&
			this.gameState &&
			this.gameState.currentRound < this.gameState.maxRounds
		) {
			spinBtn.disabled = false;
		}
	}

	public disableAllControls(): void {
		const markNumberBtn = document.getElementById(
			"mark-number-btn",
		) as HTMLButtonElement;
		const stopSpinningBtn = document.getElementById(
			"stop-spinning-btn",
		) as HTMLButtonElement;
		const spinBtn = document.getElementById("spin-btn") as HTMLButtonElement;

		if (markNumberBtn) markNumberBtn.disabled = true;
		if (stopSpinningBtn) stopSpinningBtn.disabled = true;
		if (spinBtn) spinBtn.disabled = true;
	}

	public showLoadingState(): void {
		const controls = document.getElementById("game-controls");
		if (controls) {
			controls.classList.add("loading");
		}
	}

	public hideLoadingState(): void {
		const controls = document.getElementById("game-controls");
		if (controls) {
			controls.classList.remove("loading");
		}
	}
}

// Export as GameControls for compatibility
export { GameControlsComponent as GameControls };
