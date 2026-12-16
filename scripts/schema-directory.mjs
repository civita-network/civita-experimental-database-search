import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const appRoot = fileURLToPath(new URL("../", import.meta.url));
const legacyRevision = "4a71713ec0f0e9fc8f1b068d32f228a188a5adf8";
const legacyFiles = new Set(["geometry_schema.json", "material_batches_schema.json", "specimens_schema.json"]);

/** @param {string} [reference] */
export function resolveSchemaDirectory(reference) {
  return resolve(reference ?? (process.env.CIVITA_SCHEMA_DIR || resolve(appRoot, "../civita-experimental-database-schema")));
}

/** @param {string} directory @param {string} file */
export function readRecordSchema(directory, file) {
  let content;
  if (legacyFiles.has(file)) {
    content = execFileSync("git", ["-C", directory, "show", `${legacyRevision}:${file}`], { encoding: "utf8" });
  } else if (file === "literature_sources.schema.json") {
    content = execFileSync(process.execPath, [resolve(directory, "build_literature_sources_schema.mjs")], { encoding: "utf8" });
  } else {
    content = readFileSync(resolve(directory, file), "utf8");
  }
  return JSON.parse(content.replace(/^\uFEFF/, ""));
}
