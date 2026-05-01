type DataCore = {
	name?: string;
	id?: string;
	accessControl?: string;
	access?: string[];
};

type FlowType = {
	name?: string;
	id?: string;
	description?: string;
};

const tenant = Bun.env.FLOWCORE_TENANT ?? "langastina";
const dataCore = Bun.env.FLOWCORE_DATA_CORE ?? "leypur";
const expectedFlowTypes = [
	"game-session",
	"bingo-slip",
	"wheel",
	"strategy",
	"projection",
];

async function runFlowcore(args: string[]): Promise<unknown> {
	const command = ["flowcore", ...args];
	const proc = Bun.spawn(command, {
		stdout: "pipe",
		stderr: "pipe",
	});

	const [stdout, stderr, exitCode] = await Promise.all([
		new Response(proc.stdout).text(),
		new Response(proc.stderr).text(),
		proc.exited,
	]);

	if (exitCode !== 0) {
		throw new Error(
			`Command failed (${exitCode}): ${command.join(" ")}\n${stderr || stdout}`,
		);
	}

	return parseJsonOutput(stdout);
}

function parseJsonOutput(output: string): unknown {
	const trimmed = output.trim();
	const jsonStart = trimmed.search(/[\[{]/);

	if (jsonStart === -1) {
		throw new Error(`Flowcore CLI did not return JSON. Output:\n${output}`);
	}

	return JSON.parse(trimmed.slice(jsonStart));
}

function ensureArray<T>(value: unknown, label: string): T[] {
	if (!Array.isArray(value)) {
		throw new Error(`${label} response was not an array`);
	}

	return value as T[];
}

const cores = ensureArray<DataCore>(
	await runFlowcore(["data-core", "list", "-t", tenant, "-j"]),
	"Data core list",
);

const matchingCore = cores.find((core) => core.name === dataCore);
if (!matchingCore) {
	throw new Error(
		`Missing Flowcore data core '${dataCore}' in tenant '${tenant}'. Found: ${cores
			.map((core) => core.name)
			.filter(Boolean)
			.join(", ")}`,
	);
}

const flowTypes = ensureArray<FlowType>(
	await runFlowcore([
		"flow-type",
		"list",
		"-t",
		tenant,
		"--data-core",
		dataCore,
		"-j",
	]),
	"Flow type list",
);
const flowTypeNames = new Set(flowTypes.map((flowType) => flowType.name));
const missingFlowTypes = expectedFlowTypes.filter(
	(flowType) => !flowTypeNames.has(flowType),
);

if (missingFlowTypes.length > 0) {
	throw new Error(
		`Missing Flowcore flow types for '${tenant}/${dataCore}': ${missingFlowTypes.join(
			", ",
		)}`,
	);
}

console.log("Leypur Flowcore resources verified");
console.log(JSON.stringify({
	tenant,
	dataCore: {
		id: matchingCore.id,
		name: matchingCore.name,
		accessControl: matchingCore.accessControl,
		access: matchingCore.access,
	},
	flowTypes: flowTypes
		.filter((flowType) => expectedFlowTypes.includes(flowType.name ?? ""))
		.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""))
		.map((flowType) => ({
			id: flowType.id,
			name: flowType.name,
			description: flowType.description,
		})),
}, null, 2));
