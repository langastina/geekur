import { Hono } from "hono";
import { GameLogicService } from "../services/GameLogicService";
import { FlowcoreService } from "../services/FlowcoreService";
import type { GameState, GameResult } from "../types/Game";

const app = new Hono();
const gameLogicService = new GameLogicService();
const flowcoreService = new FlowcoreService();

// Create new game
app.post("/create", async (c) => {
	try {
		const gameState = await gameLogicService.createNewGame();

		// Store game in Flowcore
		await flowcoreService.createGame(gameState);

		return c.json({
			success: true,
			data: gameState,
		});
	} catch (error) {
		console.error("Error creating game:", error);
		return c.json(
			{
				success: false,
				error: "Failed to create game",
			},
			500,
		);
	}
});

// Get game by ID
app.get("/:id", async (c) => {
	try {
		const gameId = c.req.param("id");
		const gameState = await flowcoreService.getGame(gameId);

		if (!gameState) {
			return c.json(
				{
					success: false,
					error: "Game not found",
				},
				404,
			);
		}

		return c.json({
			success: true,
			data: gameState,
		});
	} catch (error) {
		console.error("Error fetching game:", error);
		return c.json(
			{
				success: false,
				error: "Failed to fetch game",
			},
			500,
		);
	}
});

// Mark bingo number
app.post("/:id/mark-number", async (c) => {
	try {
		const gameId = c.req.param("id");
		const { number } = await c.req.json();

		const gameState = await flowcoreService.getGame(gameId);
		if (!gameState) {
			return c.json(
				{
					success: false,
					error: "Game not found",
				},
				404,
			);
		}

		const updatedGameState = await gameLogicService.markNumber(
			gameState,
			number,
		);

		// Update game in Flowcore
		await flowcoreService.updateGame(updatedGameState);

		return c.json({
			success: true,
			data: updatedGameState,
		});
	} catch (error) {
		console.error("Error marking number:", error);
		return c.json(
			{
				success: false,
				error: "Failed to mark number",
			},
			500,
		);
	}
});

// Spin wheel
app.post("/:id/spin-wheel", async (c) => {
	try {
		const gameId = c.req.param("id");
		const { round } = await c.req.json();

		const gameState = await flowcoreService.getGame(gameId);
		if (!gameState) {
			return c.json(
				{
					success: false,
					error: "Game not found",
				},
				404,
			);
		}

		const spinResult = await gameLogicService.spinWheel(gameState, round);

		return c.json({
			success: true,
			data: spinResult,
		});
	} catch (error) {
		console.error("Error spinning wheel:", error);
		return c.json(
			{
				success: false,
				error: "Failed to spin wheel",
			},
			500,
		);
	}
});

// Complete game
app.post("/:id/complete", async (c) => {
	try {
		const gameId = c.req.param("id");
		const { finalPrize, stoppedAtRound } = await c.req.json();

		const gameState = await flowcoreService.getGame(gameId);
		if (!gameState) {
			return c.json(
				{
					success: false,
					error: "Game not found",
				},
				404,
			);
		}

		const gameResult = await gameLogicService.completeGame(
			gameState,
			finalPrize,
			stoppedAtRound,
		);

		// Store result in Flowcore
		await flowcoreService.storeGameResult(gameResult);

		return c.json({
			success: true,
			data: gameResult,
		});
	} catch (error) {
		console.error("Error completing game:", error);
		return c.json(
			{
				success: false,
				error: "Failed to complete game",
			},
			500,
		);
	}
});

// Get game theory recommendation
app.post("/:gameId/recommendation", async (c) => {
	try {
		const gameId = c.req.param("gameId");
		const { currentPrize } = await c.req.json();

		if (!currentPrize) {
			return c.json(
				{
					success: false,
					error: "Current prize is required",
				},
				400,
			);
		}

		const gameState = await flowcoreService.getGame(gameId);
		if (!gameState) {
			return c.json(
				{
					success: false,
					error: "Game not found",
				},
				404,
			);
		}

		const recommendation = gameLogicService.getGameTheoryRecommendation(
			gameState,
			currentPrize,
		);

		return c.json({
			success: true,
			data: recommendation,
		});
	} catch (error) {
		console.error("Error getting game theory recommendation:", error);
		return c.json(
			{
				success: false,
				error: "Failed to get recommendation",
			},
			500,
		);
	}
});

export { app as gameRoutes };
