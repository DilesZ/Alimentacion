// Tests de las líneas de metadatos sin «·» suelto (src/styles.css,
// src/pages/*.tsx) [0027-A8] [0028].
//
// El defecto H11 (el «·» colgando al final de línea o encabezando la
// siguiente) se corrigió en [0023] con .meta-item y nowrap, pero el
// separador seguía en el texto y podía encabezar la segunda línea. En
// [0027] el separador lo ponía el CSS (::before solo entre elementos)
// y el texto ya no llevaba «·», pero el separador viajaba pegado al
// dato siguiente y al partir la línea encabezaba la segunda («·
// Mediterránea · Rápido» en el hero de Inicio, «· 0,42 € por porción»
// en las tarjetas de Recetas y «· Hoy es el día 1» en el hero de
// Calendario, visto en la comprobación visual de [0027] a 1920 px).
// En [0028] no hay separador con glifo en .meta-line ni en
// .hero-kicker: la separación la hace el gap, como en las filas de
// Inicio. Como es marcado + CSS y no hay DOM en estos tests, la
// regresión se vigila en el código: el patrón viejo no puede volver a
// aparecer.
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

  it("el CSS define .meta-line con flex y gap, sin separador ::before con «·»", () => {
    const css = read("src/styles.css");
    assert.match(css, /\.meta-line\s*\{[^}]*display:\s*flex/, "falta .meta-line con display flex");
    assert.match(css, /\.meta-line\s*\{[^}]*gap:/, "falta el gap de .meta-line");
    // [0028] El ::before con «·» viajaba pegado al dato siguiente y
    // encabezaba la segunda línea al partir: no puede volver.
    assert.doesNotMatch(
      css,
      /\.meta-line\s*>\s*\*\s*\+\s*\*\s*::before\s*\{[^}]*content:\s*"·/,
      ".meta-line aún pone el «·» con ::before"
    );
    assert.doesNotMatch(
      css,
      /\.hero-kicker\s*>\s*\*\s*\+\s*\*\s*::before\s*\{[^}]*content:\s*"·/,
      ".hero-kicker aún pone el «·» con ::before"
    );
  });

  it("ninguna línea de metadatos usa separador con glifo en el CSS", () => {
    const css = stripComments(read("src/styles.css"));
    // Los únicos ::before con «·» que existían eran los de .meta-line
    // y .hero-kicker: si aparece otro, es el mismo defecto en otro
    // sitio y hay que quitarlo, no añadirlo.
    assert.doesNotMatch(css, /::before\s*\{[^}]*content:\s*"·/, "hay un ::before con «·» en el CSS");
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
