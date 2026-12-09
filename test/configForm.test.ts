// Tests del formulario «Configura tu plan» (src/styles.css,
// src/pages/HomePage.tsx) [0028].
//
// Defecto visto en la comprobación visual de [0027] a 1920 px: las 4
// píldoras de preferencias (Mediterránea / Alto en proteína / Rápido /
// Vegetal) se veían enormes, solapadas y con las etiquetas cortadas
// («Rá…», «Veg…»), y el botón «Generar nuevo plan» salía como un
// bloque desproporcionado. Las píldoras de restricciones (Vegetariano /
// Vegano / Sin gluten) se veían normales.
//
// Causa raíz: la regla de tamaño de los campos del formulario
// (.form-group input: width 100%, min-height 44px, padding) alcanzaba
// también a los checkbox dentro de las etiquetas .chip del fieldset de
// preferencias (el fieldset lleva class form-group), así que la casilla
// se hinchaba y la píldora crecía con ella. Las restricciones no están
// dentro de ningún .form-group y por eso se libraban. Y el botón es
// hijo directo de la rejilla .form-grid, que estira sus ítems a todo el
// ancho de la celda.
//
// Como es marcado + CSS y no hay DOM en estos tests, la regresión se
// vigila en el código: la regla de tamaño no puede volver a alcanzar a
// las casillas, y el botón no puede volver a estirarse.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");

describe("configForm", () => {
  it("la regla de tamaño de los campos del formulario excluye casillas y radios", () => {
    const css = read("src/styles.css");
    // La regla que daba width: 100% y min-height a los campos no
    // puede volver a aplicarse a un input sin distinguir su tipo.
    assert.match(
      css,
      /\.form-group\s+input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\)/,
      ".form-group input vuelve a llevar el tamaño de campo sin excluir casillas"
    );
    assert.match(
      css,
      /\.field\s+input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\)/,
      ".field input vuelve a llevar el tamaño de campo sin excluir casillas"
    );
    assert.doesNotMatch(
      css,
      /\.form-group\s+input\s*,/,
      "hay una regla .form-group input sin :not() que alcanzaría a las casillas"
    );
  });

  it("el botón del formulario no se estira a todo el ancho de su celda", () => {
    const css = read("src/styles.css");
    assert.match(
      css,
      /\.form-grid\s*>\s*\.btn\s*\{[^}]*justify-self:\s*start/,
      "falta .form-grid > .btn con justify-self: start"
    );
  });

  it("preferencias y restricciones comparten la misma píldora (.chip)", () => {
    const home = read("src/pages/HomePage.tsx");
    // Las 4 preferencias van en <label className="chip"> dentro del
    // fieldset, igual que las 3 restricciones en la toolbar: si una
    // cambia de clase, las píldoras dejan de verse iguales.
    const preferenceLabels = (home.match(/<label key=\{option\} className="chip">/g) ?? []).length;
    assert.equal(preferenceLabels, 1, "las preferencias ya no usan <label className=\"chip\">");
    const restrictionLabels = (home.match(/<label className="chip">\s*<input\s*$/gm) ?? []).length;
    assert.ok(restrictionLabels >= 3, `las restricciones ya no usan <label className="chip"> (${restrictionLabels})`);
  });

  it("la píldora (.chip) no fija un ancho que pueda recortar la etiqueta", () => {
    const css = read("src/styles.css");
    const chip = /\.chip\s*\{[^}]*\}/.exec(css);
    assert.ok(chip, "falta la regla .chip");
    assert.doesNotMatch(chip[0], /width\s*:/, ".chip fija un ancho");
    assert.doesNotMatch(chip[0], /text-overflow/, ".chip recorta el texto");
  });
});
