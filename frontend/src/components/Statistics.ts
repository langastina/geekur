import type { GameStatistics } from "../types/Game";

export class StatisticsComponent {
	private container: HTMLElement | null = null;
	private statistics: GameStatistics | null = null;

	async initialize(): Promise<void> {
		this.container = document.getElementById("stats-content");
		if (!this.container) {
			throw new Error("Statistics container not found");
		}
	}

	async loadStatistics(): Promise<void> {
		try {
			// For now, we'll use mock data
			// In a real implementation, this would fetch from the backend
			this.statistics = {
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

			this.render();
		} catch (error) {
			console.error("Error loading statistics:", error);
			this.showError("Failed to load statistics");
		}
	}

	private render(): void {
		if (!this.container || !this.statistics) return;

		this.container.innerHTML = `
      <div class="columns">
        <div class="column">
          <div class="stat-card">
            <div class="stat-value">${this.statistics.totalGames}</div>
            <div class="stat-label">Total Games</div>
          </div>
        </div>
        <div class="column">
          <div class="stat-card">
            <div class="stat-value">${this.statistics.totalWinnings.toLocaleString()}</div>
            <div class="stat-label">Total Winnings</div>
          </div>
        </div>
        <div class="column">
          <div class="stat-card">
            <div class="stat-value">${this.statistics.averageWinnings.toLocaleString()}</div>
            <div class="stat-label">Average Winnings</div>
          </div>
        </div>
        <div class="column">
          <div class="stat-card">
            <div class="stat-value">${(this.statistics.optimalDecisionRate * 100).toFixed(1)}%</div>
            <div class="stat-label">Optimal Decisions</div>
          </div>
        </div>
      </div>
      
      <div class="columns">
        <div class="column">
          <div class="card">
            <div class="card-header">
              <p class="card-header-title">Best Game</p>
            </div>
            <div class="card-content">
              <p><strong>Winnings:</strong> ${this.statistics.bestGame.totalWinnings.toLocaleString()}</p>
              <p><strong>Rounds:</strong> ${this.statistics.bestGame.roundsPlayed}</p>
              <p><strong>Optimal:</strong> ${this.statistics.bestGame.optimalDecision ? "✅ Yes" : "❌ No"}</p>
            </div>
          </div>
        </div>
        <div class="column">
          <div class="card">
            <div class="card-header">
              <p class="card-header-title">Most Common Prize</p>
            </div>
            <div class="card-content">
              <p><strong>Prize:</strong> ${this.statistics.mostCommonPrize.name}</p>
              <p><strong>Value:</strong> ${this.statistics.mostCommonPrize.value.toLocaleString()}</p>
              <p><strong>Type:</strong> ${this.statistics.mostCommonPrize.type}</p>
            </div>
          </div>
        </div>
      </div>
    `;
	}

	private showError(message: string): void {
		if (!this.container) return;

		this.container.innerHTML = `
      <div class="notification is-danger">
        <p>❌ ${message}</p>
      </div>
    `;
	}

	public updateStatistics(newStats: GameStatistics): void {
		this.statistics = newStats;
		this.render();
	}

	public clearStatistics(): void {
		this.statistics = null;
		if (this.container) {
			this.container.innerHTML = "";
		}
	}
}

// Export as Statistics for compatibility
export { StatisticsComponent as Statistics };
