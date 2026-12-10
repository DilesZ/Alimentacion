// Tests de que «Cancelar» en la vista previa cierra el selector
// completo (src/pages/HomePage.tsx, src/pages/CalendarPage.tsx) [0031].
//
// En [0030-B2] el «Cancelar» de la vista previa solo limpiaba la
// candidata (setPreviewCandidate(null)) y volvía a la lista: había que
// pulsar «Cerrar» aparte (comprobación visual de [0030] a 1920 px).
// Ahora cierra también el selector (setSwapTarget(null)), igual que
// «Cerrar». Como es cableado JSX y no hay DOM en estos tests, la
// regresión se vigila en el código, como test/metaLine.test.ts y
// test/flowUi.test.ts.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");

// El onCancel que se pasa al panel de vista previa, con su cuerpo.
const previewOnCancel = (page: string): string => {
  const source = read(page);
  const panelAt = source.indexOf("<SwapPreviewPanel");
  assert.ok(panelAt >= 0, `${page} no usa SwapPreviewPanel`);
  const cancelAt = source.indexOf("onCancel=", panelAt);
  assert.ok(cancelAt >= 0, `${page}: SwapPreviewPanel sin onCancel`);
  return source.slice(cancelAt, cancelAt + 300);
};

describe("swapCancel [0031]", () => {
  it("en Inicio, «Cancelar» en la vista previa cierra el selector", () => {
    const handler = previewOnCancel("src/pages/HomePage.tsx");
    assert.match(handler, /setPreviewCandidate\(null\)/, "no limpia la vista previa");
    assert.match(handler, /setSwapTarget\(null\)/, "no cierra el selector");
  });

  it("en Calendario, «Cancelar» en la vista previa cierra el selector", () => {
    const handler = previewOnCancel("src/pages/CalendarPage.tsx");
    assert.match(handler, /setPreviewCandidate\(null\)/, "no limpia la vista previa");
    assert.match(handler, /setSwapTarget\(null\)/, "no cierra el selector");
  });

  it("en Calendario, el «Cancelar» de debajo no se duplica mientras se ve la vista previa", () => {
    const source = read("src/pages/CalendarPage.tsx");
    assert.match(
      source,
      /\{previewCandidate \? null : \(\s*<button[^>]*className="btn btn--ghost"/,
      "el «Cancelar» del selector se sigue viendo duplicado con el de la vista previa"
    );
  });

  it("[0044 línea 3] en Inicio, el botón de «Cambiar» dice «Cancelar» cuando el selector está abierto, no «Cerrar»", () => {
    // Observación pendiente desde la [0037]: el botón de cierre del
    // selector de «Cambiar» decía «Cerrar» mientras la vista previa
    // del mismo flujo ya dice «Cancelar» (SwapPreviewPanel). En
    // Calendario el cierre ya era «Cancelar»; solo Inicio tenía el
    // «Cerrar».
    const source = read("src/pages/HomePage.tsx");
    assert.ok(source.includes('{swapOpen ? "Cancelar" : "Cambiar"}'), "el botón Cambiar/Cancelar de Inicio no dice «Cancelar» al abrir");
    assert.ok(!source.includes('"Cerrar"'), "Inicio aún tiene un botón «Cerrar»");
  });
});
