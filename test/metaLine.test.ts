// Tests de las líneas de metadatos sin «·» suelto (src/styles.css,
// src/pages/*.tsx) [0027-A8].
//
// El defecto H11 (el «·» colgando al final de línea o encabezando la
// siguiente) se corrigió en [0023] con .meta-item y nowrap, pero el
// separador seguía en el texto y podía encabezar la segunda línea. En
// [0027] el separador lo pone el CSS (::before solo entre elementos) y
// el texto ya no lleva «·». Como es marcado + CSS y no hay DOM en estos
// tests, la regresión se vigila en el código: el patrón viejo no puede
// volver a aparecer y el nuevo existe en el CSS.
//
// Lo que SÍ puede llevar «·»: comentarios del código, las etiquetas de
// los <option> de «Comer fuera» (un option no admite marcado) y la
// prosa de los avisos (frases, no líneas de metadatos).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");
const stripComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");

const pages = [
  "src/pages/HomePage.tsx",
  "src/pages/CalendarPage.tsx",
  "src/pages/ShoppingPage.tsx",
  "src/pages/RecipesPage.tsx"
];

describe("metaLine", () => {
  it("el patrón viejo (.meta-item con «·» dentro del dato) ya no se usa en las páginas ni en el CSS", () => {
    for (const page of pages) {
      // Las menciones en comentarios (historia del cambio) no son uso:
      // se comprueba el marcado, no la documentación.
      const source = stripComments(read(page));
      assert.doesNotMatch(source, /meta-item/, `${page} aún usa .meta-item`);
      assert.doesNotMatch(source, /aria-hidden="true">·/, `${page} aún lleva el «·» como span oculto`);
    }
    assert.doesNotMatch(read("src/styles.css"), /\.meta-item\s*\{/, "styles.css aún define .meta-item");
  });

  it("el CSS define .meta-line con separador ::before solo entre elementos", () => {
    const css = read("src/styles.css");
    assert.match(css, /\.meta-line\s*\{[^}]*display:\s*flex/, "falta .meta-line con display flex");
    assert.match(css, /\.meta-line\s*>\s*\*\s*\+\s*\*\s*::before\s*\{[^}]*content:\s*"·/, "falta el ::before con «·» entre elementos");
  });

  it("en el marcado de las páginas el «·» solo queda en <option> y en prosa de avisos", () => {
    for (const page of pages) {
      const source = stripComments(read(page));
      const lines = source.split("\n");
      for (const line of lines) {
        if (!line.includes("·")) continue;
        const inOption = /<option[^>]*>.*·/.test(line);
        // Prosa de avisos: frases con «·» dentro de un literal de
        // texto (rebalanceo, notas de comer fuera). No son líneas de
        // metadatos: no van en .meta-line ni en .meta-item.
        const inProse = /`[^`]*·[^`]*`/.test(line) || /"[^"]*·[^"]*"/.test(line);
        assert.ok(
          inOption || inProse,
          `${page}: «·» fuera de <option> y de prosa: ${line.trim()}`
        );
      }
    }
  });
});
