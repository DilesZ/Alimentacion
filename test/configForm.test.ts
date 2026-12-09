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
//
// [0029] El justify-self: start de la [0028] corrigió el ancho del
// botón, pero no su altura: en vertical seguía con align-self: stretch
// (el valor por defecto de grid) y se estiraba a lo alto de su fila,
// que marca el ítem más alto de esa fila (el fieldset de preferencias).
// Tras la [0028] el botón seguía viéndose como un bloque verde muy
// alto que abarcaba la altura de las dos filas de campos
// (comprobación visual de [0028] a 1920 px). El arreglo es
// align-self: start en la misma regla.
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

  it("el botón del formulario no se estira a lo alto de su celda [0029]", () => {
    const css = read("src/styles.css");
    // justify-self: start (puesto en [0028]) solo fija el eje
    // horizontal: en vertical el ítem de grid sigue con
    // align-self: stretch por defecto y se estira a lo alto de su
    // fila, que marca el ítem más alto (el fieldset de preferencias).
    assert.match(
      css,
      /\.form-grid\s*>\s*\.btn\s*\{[^}]*align-self:\s*start/,
      "falta .form-grid > .btn con align-self: start"
    );
    // El botón sigue midiendo su contenido: la altura mínima normal
    // de .btn (44px) no puede desaparecer ni crecer.
    const btn = /\.btn\s*\{[^}]*\}/.exec(css);
    assert.ok(btn, "falta la regla .btn");
    assert.match(btn[0], /min-height:\s*44px/, ".btn ha perdido su min-height de 44px");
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
