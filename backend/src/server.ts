import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { gameRoutes } from "./routes/game";
import { statisticsRoutes } from "./routes/statistics";

const app = new Hono();

// Middleware
app.use("*", logger());
app.use(
	"*",
	cors({
		origin: [
			"http://localhost:3000",
			"http://localhost:3002",
			"http://localhost:5173",
		],
		allowHeaders: ["Content-Type", "Authorization"],
		allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
	}),
);

// Health check
app.get("/health", (c) => {
	return c.json({
		status: "healthy",
		timestamp: new Date().toISOString(),
		service: "geekur-backend",
	});
});

// Routes
app.route("/api/game", gameRoutes);
app.route("/api/statistics", statisticsRoutes);

// 404 handler
app.notFound((c) => {
	return c.json({ error: "Not Found" }, 404);
});

// Error handler
app.onError((err, c) => {
	console.error("Server error:", err);
	return c.json(
		{
			error: "Internal Server Error",
			message: err.message,
		},
		500,
	);
});

const port = process.env.PORT || 3001;

console.log(`🚀 Gekkur Backend Server starting on port ${port}`);

export default {
	port,
	fetch: app.fetch,
};
