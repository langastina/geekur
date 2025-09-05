import type { GameState, BingoBoard } from "../types/Game";

export class BingoBoardComponent {
	private container: HTMLElement | null = null;
	private gameState: GameState | null = null;

	public onNumberMarked: ((number: number) => void) | null = null;
	public onBingoComplete: (() => void) | null = null;

	async initialize(): Promise<void> {
		this.container = document.getElementById("bingo-board");
		if (!this.container) {
			throw new Error("Bingo board container not found");
		}
	}

	async loadGame(gameState: GameState): Promise<void> {
		this.gameState = gameState;
		this.render();
	}

	private render(): void {
		if (!this.container || !this.gameState) return;

		const board = this.gameState.bingoBoard;
		this.container.innerHTML = "";

		// Create bingo board grid
		for (let row = 0; row < board.numbers.length; row++) {
			for (let col = 0; col < board.numbers[row].length; col++) {
				const number = board.numbers[row][col];
				const cell = this.createCell(number, row, col);
				this.container.appendChild(cell);
			}
		}

		// Check for bingo completion after rendering
		if (this.checkBingoComplete()) {
			if (this.onBingoComplete) {
				this.onBingoComplete();
			}
		}
	}

	private createCell(number: number, row: number, col: number): HTMLElement {
		const cell = document.createElement("div");
		cell.className = "bingo-cell";

		if (number === 0) {
			// Free space
			cell.className += " free-space";
			cell.textContent = "FREE";
		} else {
			cell.textContent = number.toString();

			// Check if number is marked
			if (this.gameState?.bingoBoard.markedNumbers.includes(number)) {
				cell.className += " marked";
			} else {
				// Add click handler for unmarked numbers
				cell.addEventListener("click", () => this.handleCellClick(number));
			}
		}

		return cell;
	}

	private handleCellClick(number: number): void {
		if (this.onNumberMarked) {
			this.onNumberMarked(number);
		}
	}

	public checkBingoComplete(): boolean {
		if (!this.gameState) return false;

		const board = this.gameState.bingoBoard;

		// Check rows
		for (const row of board.numbers) {
			if (row.every((num) => num === 0 || board.markedNumbers.includes(num))) {
				return true;
			}
		}

		// Check columns
		for (let col = 0; col < board.numbers[0].length; col++) {
			if (
				board.numbers.every((row) => {
					const num = row[col];
					return num === 0 || board.markedNumbers.includes(num);
				})
			) {
				return true;
			}
		}

		// Check diagonals
		const diagonal1 = board.numbers.map((row, index) => row[index]);
		const diagonal2 = board.numbers.map(
			(row, index) => row[board.numbers.length - 1 - index],
		);

		if (
			diagonal1.every(
				(num) => num === 0 || board.markedNumbers.includes(num),
			) ||
			diagonal2.every((num) => num === 0 || board.markedNumbers.includes(num))
		) {
			return true;
		}

		return false;
	}
}

// Export as BingoBoard for compatibility
export { BingoBoardComponent as BingoBoard };
