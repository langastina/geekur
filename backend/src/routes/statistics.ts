import { Hono } from "hono";
import { FlowcoreService } from "../services/FlowcoreService";
import type { GameStatistics } from "../types/Game";
import type { SimulationResult } from "../types/Statistics";

const app = new Hono();
const flowcoreService = new FlowcoreService();

// Get overall statistics
app.get("/overview", async (c) => {
	try {
		const statistics = await flowcoreService.getGameStatistics();

		return c.json({
			success: true,
			data: statistics,
		});
	} catch (error) {
		console.error("Error fetching statistics:", error);
		return c.json(
			{
				success: false,
				error: "Failed to fetch statistics",
			},
			500,
		);
	}
});

// Get recent games
app.get("/recent", async (c) => {
	try {
		const limit = parseInt(c.req.query("limit") || "10");
		const recentGames = await flowcoreService.getRecentGames(limit);

		return c.json({
			success: true,
			data: recentGames,
		});
	} catch (error) {
		console.error("Error fetching recent games:", error);
		return c.json(
			{
				success: false,
				error: "Failed to fetch recent games",
			},
			500,
		);
	}
});

// Run simulation
app.post("/simulate", async (c) => {
	try {
		const { numberOfGames = 1000 } = await c.req.json();

		const simulationResult = await flowcoreService.runSimulation(numberOfGames);

		return c.json({
			success: true,
			data: simulationResult,
		});
	} catch (error) {
		console.error("Error running simulation:", error);
		return c.json(
			{
				success: false,
				error: "Failed to run simulation",
			},
			500,
		);
	}
});

// Get performance metrics
app.get("/performance", async (c) => {
	try {
		const metrics = await flowcoreService.getPerformanceMetrics();

		return c.json({
			success: true,
			data: metrics,
		});
	} catch (error) {
		console.error("Error fetching performance metrics:", error);
		return c.json(
			{
				success: false,
				error: "Failed to fetch performance metrics",
			},
			500,
		);
	}
});

export { app as statisticsRoutes };
