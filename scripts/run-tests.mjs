// Ejecuta los tests sin dependencias nuevas.
//
// Empaqueta cada test/*.test.ts con esbuild (ya instalado como
// dependencia de Vite, asi que `npm ci` lo deja en
// node_modules/.bin/esbuild) y ejecuta cada bundle con el runner de
// tests de Node (`node --test`). El código de salida es distinto de cero
// si algún bundle falla.
// [0026-C-a] Antes solo se empaquetaba test/generator.test.ts; ahora se
// recorren todos los test/*.test.ts (generator + dates).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const esbuildBin = join(
  root,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "esbuild.cmd" : "esbuild",
);
const testFiles = readdirSync(join(root, "test"))
  .filter((file) => file.endsWith(".test.ts"))
  .sort();
if (testFiles.length === 0) {
  console.error("No hay archivos test/*.test.ts.");
  process.exit(1);
}

const outDir = mkdtempSync(join(tmpdir(), "alimentacion-tests-"));
let failed = false;

try {
  for (const testFile of testFiles) {
    const bundle = join(outDir, basename(testFile, ".ts") + ".mjs");
    console.log(`\n=== ${testFile} ===`);
    try {
      execFileSync(
        esbuildBin,
        [join("test", testFile), "--bundle", "--platform=node", "--format=esm", `--outfile=${bundle}`],
        { cwd: root, stdio: "inherit" },
      );
    } catch (error) {
      console.error(`No se pudo empaquetar ${testFile}. ¿Falta \`npm ci\`? (esbuild debe estar en node_modules/.bin)`);
      console.error(error instanceof Error ? error.message : error);
      failed = true;
      continue;
    }
    const run = spawnSync(process.execPath, ["--test", bundle], { stdio: "inherit" });
    if ((run.status ?? 1) !== 0) {
      failed = true;
    }
  }
} finally {
  rmSync(outDir, { recursive: true, force: true });
}

process.exit(failed ? 1 : 0);
