// Tests de la vista móvil a 390 px (src/styles.css) [0038].
//
// Auditoría móvil 2026-12-09 con Playwright y emulación iPhone 13
// (390×844) sobre main 0ff1c8db: el documento medía 504 px en Inicio
// y Recetas y 546 px en Calendario, frente a 390 px de pantalla.
// Causa raíz: `.meta-line > *` lleva `white-space: nowrap` (regla de
// [0027-A8], pensada para datos cortos: «30 días», «5 semanas»,
// «Pasivo / Sedentario»). Dos frases largas iban dentro de un span
// de `.meta-line` y no podían partirse: la nota del pie («Plan del
// miércoles, 9 de diciembre de 2026 al jueves, 7 de enero de 2027»,
// 488 px) y la fecha del héroe del Calendario (la misma frase, que
// dejaba el Calendario en 546 px). Su min-content ensanchaba toda la
// página: el viewport de layout se expandía y la barra inferior fija
// (left: 0; right: 0, tan ancha como el viewport) dejaba «Compras»
// fuera de la pantalla, sin poder pulsarla. La barra era víctima, no
// culpable: no se toca.
//
// Como es solo CSS y no hay DOM en estos tests, la regresión se
// vigila en el código: las dos frases tienen que poder partirse y la
// barra inferior tiene que seguir abarcando el viewport con sus 4
// botones. La verificación real (documento a 390 px en Inicio,
// Calendario y Recetas, con los 4 botones visibles) se hace con la
// auditoría Playwright de ~/workspace/verificacion-movil/.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");

describe("mobileOverflow [0038]", () => {
  it("la nota del pie puede partirse: su span no hereda el nowrap de .meta-line", () => {
    const css = read("src/styles.css");
    assert.match(
      css,
      /\.app-footer__note\.meta-line\s*>\s*span\s*\{[^}]*white-space:\s*normal/,
      "falta la excepción [0038] para la nota del pie"
    );
  });

  it("la fecha del héroe del Calendario puede partirse: sus spans no heredan el nowrap de .meta-line", () => {
    const css = read("src/styles.css");
    assert.match(
      css,
      /\.page-hero\s+\.meta-line\s*>\s*span\s*\{[^}]*white-space:\s*normal/,
      "falta la excepción [0038] para las meta-line del héroe"
    );
  });

  it("la regla base sigue: los datos cortos de .meta-line no se parten a mitad", () => {
    const css = read("src/styles.css");
    assert.match(
      css,
      /\.meta-line\s*>\s*\*\s*\{[^}]*white-space:\s*nowrap/,
      "la regla base .meta-line > * con nowrap ha desaparecido"
    );
  });

  it("la barra inferior sigue fija a todo el ancho con sus 4 botones, solo en móvil", () => {
    const css = read("src/styles.css");
    assert.match(css, /\.bottom-nav\s*\{[^}]*display:\s*none/, "la barra inferior ya no está oculta en escritorio");
    assert.match(
      css,
      /@media\s*\(max-width:\s*640px\)[\s\S]*?\.bottom-nav\s*\{[^}]*display:\s*grid/,
      "la barra inferior ya no aparece en móvil (≤640 px)"
    );
    assert.match(
      css,
      /\.bottom-nav\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/,
      "la barra inferior ya no reparte sus 4 botones a partes iguales"
    );
    assert.match(
      css,
      /\.bottom-nav\s*\{[^}]*position:\s*fixed[^}]*left:\s*0[^}]*right:\s*0/,
      "la barra inferior ya no está fijada a todo el ancho"
    );
  });

  it("las acciones de copia de seguridad envuelven en móvil y no fuerzan el ancho", () => {
    const css = read("src/styles.css");
    assert.match(
      css,
      /\.backup-section__actions\s*\{[^}]*display:\s*flex[^}]*flex-wrap:\s*wrap/,
      "las acciones de copia ya no envuelven"
    );
    assert.match(
      css,
      /@media\s*\(max-width:\s*640px\)[\s\S]*?\.backup-section__actions\s+\.btn\s*\{[^}]*flex:\s*1\s+1\s+auto/,
      "los botones de copia ya no se estiran a lo ancho en móvil"
    );
  });

  it("el marcado sigue poniendo la nota del pie y la fecha del héroe en .meta-line (la excepción CSS tiene a quién aplicarse)", () => {
    const layout = read("src/components/MainLayout.tsx");
    assert.match(
      layout,
      /className="app-footer__note meta-line"/,
      "MainLayout ya no pone la nota del pie en .meta-line"
    );
    const calendar = read("src/pages/CalendarPage.tsx");
    assert.match(
      calendar,
      /Del \{formatLongDate\(startDate\)\} al \{formatLongDate\(planEndDate\)\}/,
      "CalendarPage ya no muestra la fecha del plan en el héroe"
    );
  });
});
