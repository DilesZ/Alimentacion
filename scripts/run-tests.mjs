// Ejecuta los tests del generador sin dependencias nuevas.
//
// Empaqueta test/generator.test.ts con esbuild (ya instalado como
// dependencia de Vite, asi que `npm ci` lo deja en
// node_modules/.bin/esbuild) y ejecuta el bundle con el runner de
// tests de Node (`node --test`). El código de salida es el del runner.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const esbuildBin = join(
  root,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "esbuild.cmd" : "esbuild",
);
const outDir = mkdtempSync(join(tmpdir(), "alimentacion-tests-"));
const bundle = join(outDir, "generator.test.mjs");

try {
  execFileSync(
    esbuildBin,
    ["test/generator.test.ts", "--bundle", "--platform=node", "--format=esm", `--outfile=${bundle}`],
    { cwd: root, stdio: "inherit" },
  );
  const run = spawnSync(process.execPath, ["--test", bundle], { stdio: "inherit" });
  process.exit(run.status ?? 1);
} catch (error) {
  console.error("No se pudieron ejecutar los tests. ¿Falta `npm ci`? (esbuild debe estar en node_modules/.bin)");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
