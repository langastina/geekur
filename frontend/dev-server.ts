import { serve } from "bun";
import { readFileSync, existsSync } from "fs";
import { join, extname } from "path";

const port = 3002;

serve({
	port,
	async fetch(req) {
		const url = new URL(req.url);
		let pathname = url.pathname;

		// Default to index.html for root path
		if (pathname === "/") {
			pathname = "/index.html";
		}

		// Handle TypeScript files
		if (pathname.endsWith(".ts")) {
			const filePath = pathname.slice(1);
			const fullPath = join(process.cwd(), filePath);

			if (!existsSync(fullPath)) {
				return new Response("TypeScript file not found", { status: 404 });
			}

			try {
				// Compile TypeScript to JavaScript using Bun's built-in transpiler
				const result = await Bun.build({
					entrypoints: [fullPath],
					target: "browser",
					format: "esm",
					splitting: false,
					minify: false,
					sourcemap: "none",
				});

				if (!result.success) {
					console.error("TypeScript compilation failed:", result.logs);
					return new Response("TypeScript compilation failed", { status: 500 });
				}

				const compiledCode = await result.outputs[0].text();

				return new Response(compiledCode, {
					headers: {
						"Content-Type": "application/javascript",
						"Cache-Control": "no-cache",
					},
				});
			} catch (error) {
				console.error("Error compiling TypeScript:", error);
				return new Response("TypeScript compilation error", { status: 500 });
			}
		}

		// Handle other files
		const filePath = pathname.slice(1);
		const fullPath = join(process.cwd(), "public", filePath);

		// Check if file exists
		if (!existsSync(fullPath)) {
			return new Response("File not found", { status: 404 });
		}

		// Read file content
		const content = readFileSync(fullPath);
		const ext = extname(fullPath);

		// Set appropriate content type
		let contentType = "text/plain";
		switch (ext) {
			case ".html":
				contentType = "text/html";
				break;
			case ".css":
				contentType = "text/css";
				break;
			case ".js":
				contentType = "application/javascript";
				break;
			case ".json":
				contentType = "application/json";
				break;
		}

		return new Response(content, {
			headers: {
				"Content-Type": contentType,
				"Cache-Control": "no-cache",
			},
		});
	},
});

console.log(`🚀 Frontend dev server running on http://localhost:${port}`);
