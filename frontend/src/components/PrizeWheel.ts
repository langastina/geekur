import type { GameState, Prize, SpinResult } from "../types/Game";
import { GAME_CONFIG } from "../constants/GameConfig";

export class PrizeWheelComponent {
	private container: HTMLElement | null = null;
	private wheel: HTMLElement | null = null;
	private gameState: GameState | null = null;
	private currentPrize: Prize | null = null;
	private isSpinning: boolean = false;

	public onSpinComplete: ((prize: Prize) => void) | null = null;
	public onSpinStart: (() => void) | null = null;

	async initialize(): Promise<void> {
		this.container = document.getElementById("prize-wheel");
		if (!this.container) {
			throw new Error("Prize wheel container not found");
		}

		this.render();
	}

	async loadGame(gameState: GameState): Promise<void> {
		this.gameState = gameState;
		this.render();
	}

	private render(): void {
		if (!this.container) return;

		this.container.innerHTML = "";

		// Create wheel slots
		const slots = this.createWheelSlots();
		slots.forEach((slot) => this.container!.appendChild(slot));
	}

	private createWheelSlots(): HTMLElement[] {
		const slots: HTMLElement[] = [];
		const allPrizes = [
			...Object.values(GAME_CONFIG.SPECIAL_PRIZES),
			...GAME_CONFIG.REGULAR_PRIZES,
		];

		const anglePerSlot = 360 / allPrizes.length;

		allPrizes.forEach((prize, index) => {
			const slot = document.createElement("div");
			slot.className = "wheel-slot";

			if (prize.type === "leypurin") {
				slot.className += ` leypurin ${prize.color}`;
			} else {
				slot.className += " regular";
			}

			// Position the slot
			const angle = index * anglePerSlot;
			slot.style.transform = `rotate(${angle}deg)`;
			slot.style.transformOrigin = "100% 100%";

			// Add prize text
			slot.textContent = prize.name;

			slots.push(slot);
		});

		return slots;
	}

	public async spin(): Promise<SpinResult> {
		if (this.isSpinning) {
			throw new Error("Wheel is already spinning");
		}

		this.isSpinning = true;

		if (this.onSpinStart) {
			this.onSpinStart();
		}

		// Generate random result
		const allPrizes = [
			...Object.values(GAME_CONFIG.SPECIAL_PRIZES),
			...GAME_CONFIG.REGULAR_PRIZES,
		];

		const randomPrize = allPrizes[Math.floor(Math.random() * allPrizes.length)];
		const finalAngle = Math.random() * 360;

		// Animate the spin
		await this.animateSpin(finalAngle);

		this.currentPrize = randomPrize;
		this.isSpinning = false;

		if (this.onSpinComplete) {
			this.onSpinComplete(randomPrize);
		}

		return {
			finalAngle,
			landedSlot: {
				id: `slot-${Date.now()}`,
				prize: randomPrize,
				angle: finalAngle,
				width: 360 / allPrizes.length,
			},
			spinDuration: GAME_CONFIG.WHEEL.SPIN_DURATION,
			isSpecialPrize: randomPrize.type === "leypurin",
		};
	}

	private async animateSpin(finalAngle: number): Promise<void> {
		if (!this.container) return;

		// Add spinning class
		this.container.classList.add("spinning");

		// Set final rotation
		this.container.style.transform = `rotate(${finalAngle + 360 * 5}deg)`; // 5 full rotations

		// Wait for animation to complete
		return new Promise((resolve) => {
			setTimeout(() => {
				this.container?.classList.remove("spinning");
				resolve();
			}, GAME_CONFIG.WHEEL.SPIN_DURATION);
		});
	}

	public getCurrentPrize(): Prize | null {
		return this.currentPrize;
	}

	public enableSpinning(): void {
		const spinBtn = document.getElementById("spin-btn") as HTMLButtonElement;
		if (spinBtn) {
			spinBtn.disabled = false;
			spinBtn.addEventListener("click", () => this.spin());
		}
	}

	public disableSpinning(): void {
		const spinBtn = document.getElementById("spin-btn") as HTMLButtonElement;
		if (spinBtn) {
			spinBtn.disabled = true;
		}
	}

	public isCurrentlySpinning(): boolean {
		return this.isSpinning;
	}
}

// Export as PrizeWheel for compatibility
export { PrizeWheelComponent as PrizeWheel };
