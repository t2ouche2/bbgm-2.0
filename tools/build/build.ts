import fs from "node:fs/promises";
import path from "node:path";
import { buildCss } from "./buildCss.ts";
import { buildJs } from "./buildJs.ts";
import { buildSw } from "./buildSw.ts";
import { copyFiles } from "./copyFiles.ts";
import { buildIndexHtml } from "./buildIndexHtml.ts";
import { reset } from "./reset.ts";
import { createJsonSchemaFile } from "./createJsonSchemaFile.ts";
import type { Sport } from "../lib/getSport.ts";

export const build = async (sport: Sport, versionNumber: string) => {
	console.log(`Building ${sport} ${versionNumber}`);

	await reset();
	await copyFiles(sport);
	await createJsonSchemaFile(sport);

	const modulepreloadPaths = await buildJs(sport, versionNumber);

	const cssReplaces = (await buildCss()) ?? [];
	await buildIndexHtml({
		cssReplaces,
		modulepreloadPaths,
		sport,
		versionNumber,
		watch: false,
	});

	await buildSw();

	// Cloudflare Pages rejects individual static assets larger than 25 MiB.
	const maxAssetBytes = 25 * 1024 * 1024;
	const checkDirectory = async (directory: string) => {
		for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
			const filename = path.join(directory, entry.name);
			if (entry.isDirectory()) {
				await checkDirectory(filename);
			} else {
				const { size } = await fs.stat(filename);
				if (size > maxAssetBytes) {
					throw new Error(
						`Cloudflare Pages asset limit exceeded: ${filename} is ${(size / 1024 / 1024).toFixed(2)} MiB (maximum 25 MiB)`,
					);
				}
			}
		}
	};
	await checkDirectory("build");
};
