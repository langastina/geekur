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

		// Create SVG wheel with equal segments
		this.createSVGWheel();
	}

	private createSVGWheel(): void {
		const segments = GAME_CONFIG.WHEEL.SEGMENTS;
		const anglePerSlot = 360 / segments.length;
		const radius = 180; // SVG radius
		const centerX = 200;
		const centerY = 200;

		// Create SVG element
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("width", "400");
		svg.setAttribute("height", "400");
		svg.setAttribute("viewBox", "0 0 400 400");
		svg.setAttribute("class", "prize-wheel");

		segments.forEach((segment, index) => {
			const startAngle = (index * anglePerSlot - 90) * (Math.PI / 180);
			const endAngle = ((index + 1) * anglePerSlot - 90) * (Math.PI / 180);

			// Calculate path for pie slice
			const x1 = centerX + radius * Math.cos(startAngle);
			const y1 = centerY + radius * Math.sin(startAngle);
			const x2 = centerX + radius * Math.cos(endAngle);
			const y2 = centerY + radius * Math.sin(endAngle);

			const largeArcFlag = anglePerSlot > 180 ? 1 : 0;

			const pathData = [
				`M ${centerX} ${centerY}`,
				`L ${x1} ${y1}`,
				`A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
				"Z",
			].join(" ");

			// Create path element
			const path = document.createElementNS(
				"http://www.w3.org/2000/svg",
				"path",
			);
			path.setAttribute("d", pathData);
			path.setAttribute("fill", segment.fillStyle);
			path.setAttribute("stroke", "white");
			path.setAttribute("stroke-width", "1");

			// Set class attribute for SVG elements
			let classNames = "wheel-segment";
			if (segment.type === "leypurin") {
				classNames += ` leypurin ${segment.color}`;
			} else {
				classNames += " regular";
			}
			path.setAttribute("class", classNames);

			svg.appendChild(path);

			// Add text label
			const textAngle = (startAngle + endAngle) / 2;
			const textRadius = radius * 0.7;
			const textX = centerX + textRadius * Math.cos(textAngle);
			const textY = centerY + textRadius * Math.sin(textAngle);

			const text = document.createElementNS(
				"http://www.w3.org/2000/svg",
				"text",
			);
			text.setAttribute("x", textX.toString());
			text.setAttribute("y", textY.toString());
			text.setAttribute("text-anchor", "middle");
			text.setAttribute("dominant-baseline", "middle");
			text.setAttribute("fill", "white");
			text.setAttribute("font-weight", "bold");
			text.setAttribute(
				"font-size",
				segment.textFontSize ? `${segment.textFontSize}px` : "12px",
			);
			text.setAttribute("text-shadow", "1px 1px 2px rgba(0,0,0,0.8)");
			text.textContent = segment.text;

			svg.appendChild(text);
		});

		this.container!.appendChild(svg);
	}

	public async spin(): Promise<SpinResult> {
		if (this.isSpinning) {
			throw new Error("Wheel is already spinning");
		}

		this.isSpinning = true;

		if (this.onSpinStart) {
			this.onSpinStart();
		}

		// Generate random result from wheel segments
		const segments = GAME_CONFIG.WHEEL.SEGMENTS;
		const randomSegment = segments[Math.floor(Math.random() * segments.length)];

		// Convert segment to Prize object
		const randomPrize: Prize = {
			id: `wheel-slot-${segments.indexOf(randomSegment)}`,
			name: randomSegment.text,
			value: randomSegment.value,
			type: randomSegment.type as "regular" | "leypurin",
			color: randomSegment.color || "regular",
		};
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

		// Calculate total rotation (5 full rotations + final angle)
		const totalRotation = finalAngle + 360 * 5;

		// Set final rotation with smooth easing
		this.container.style.transform = `rotate(${totalRotation}deg)`;
		this.container.style.transition = `transform ${GAME_CONFIG.WHEEL.SPIN_DURATION}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;

		// Wait for animation to complete
		return new Promise((resolve) => {
			setTimeout(() => {
				this.container?.classList.remove("spinning");
				// Highlight the winning slot
				this.highlightWinningSlot(finalAngle);
				resolve();
			}, GAME_CONFIG.WHEEL.SPIN_DURATION);
		});
	}

	private highlightWinningSlot(finalAngle: number): void {
		if (!this.container) return;

		// Remove any existing highlights
		const existingHighlights = this.container.querySelectorAll(".winning-slot");
		existingHighlights.forEach((slot) => slot.classList.remove("winning-slot"));

		// Find the segment that should be highlighted
		const segments = GAME_CONFIG.WHEEL.SEGMENTS;
		const anglePerSlot = 360 / segments.length;
		const slotIndex =
			Math.floor((360 - finalAngle) / anglePerSlot) % segments.length;

		// Add highlight to the winning segment
		const wheelSegments = this.container.querySelectorAll(".wheel-segment");
		if (wheelSegments[slotIndex]) {
			wheelSegments[slotIndex].classList.add("winning-slot");
		}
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
