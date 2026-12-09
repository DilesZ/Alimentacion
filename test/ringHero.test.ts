// Tests del anillo y de la pastilla del hero (src/styles.css,
// src/pages/HomePage.tsx) [0033].
//
// Defecto 1 — el texto «100% del objetivo» dentro del anillo quedaba
// pegado al borde inferior del círculo y se veía cortado por el trazo
// (comprobaciones visuales de [0029] y [0032] a 1920 px; legible, pero
// al límite). Causa raíz: el texto del anillo tiene 4 líneas («+8» +
// la etiqueta, que parte en 2 + «2158 / 2150 kcal» + «100% del
// objetivo», ~86px de alto en una caja de 124px de ancho) y el círculo
// interior del trazo (radio 77 en un viewBox de 200, trazo de 14)
// solo dejaba ~62px de alto a ese ancho con el anillo de 180px, así
// que las esquinas de la última línea caían sobre el trazo. Arreglo:
// anillo de 192px en escritorio (180px en móvil, antes 160px) y
// tipografía ajustada (número grande 1,7rem, líneas 0,8rem, última
// 0,78rem, interlineado 1,1). El texto y el cálculo no cambian.
//
// Defecto 2 — la pastilla del hero de Inicio se leía junta («HOY
// MIÉRCOLES, 9 DE DICIEMBRE DE 2026 TU PLAN MENSUAL», comprobación
// visual de [0032] a 1920 px): los 3 spans llevan el mismo estilo y
// solo los separaba el gap de 6px, así que la fecha y la etiqueta
// parecían una sola frase. Arreglo: la última span (la etiqueta)
// lleva una divisoria a su izquierda con su propio padding. El
// separador viaja pegado a la etiqueta (es su borde, no un glifo
// ::before), así que nunca puede quedar suelto al principio de una
// línea (lección de [0028]).
//
// Como es marcado + CSS y no hay DOM en estos tests, la regresión se
// vigila en el código: los tamaños no pueden volver a los de antes y
// la geometría del bloque de texto dentro del círculo se comprueba
// con un modelo de anchura conservador (0,5em por carácter, 0,55em
// para el número grande en negrita).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");

const css = read("src/styles.css");

// viewBox 200x200, círculo r=84, trazo 14: el borde interior del
// trazo está a 84 - 14/2 = 77 unidades del viewBox.
const VIEWBOX = 200;
const INNER_RADIUS_VIEWBOX = 84 - 14 / 2;

const rem = (value: number): number => value * 16;

const ringSize = (mobile: boolean): number => {
  if (!mobile) {
    const m = css.match(/\.ring\s*\{[^}]*--ring-size:\s*([\d.]+)px/);
    assert.ok(m, "falta .ring con --ring-size en escritorio");
    return Number(m[1]);
  }
  const mediaAt = css.indexOf("@media (max-width: 640px)");
  assert.ok(mediaAt >= 0, "falta el @media (max-width: 640px)");
  const m = css.slice(mediaAt).match(/\.ring\s*\{[^}]*--ring-size:\s*([\d.]+)px/);
  assert.ok(m, "falta .ring con --ring-size en móvil");
  return Number(m[1]);
};

const ruleValue = (selector: RegExp, property: string): number => {
  const m = css.match(selector);
  assert.ok(m, `falta la regla ${selector}`);
  const value = new RegExp(`${property}:\\s*([\\d.]+)(?:rem|px)?`).exec(m[0]);
  assert.ok(value, `falta ${property} en ${selector}`);
  return Number(value[1]);
};

// Parte un texto en líneas de como mucho maxWidthPx con el modelo de
// anchura dado (greedy por palabras, como el navegador).
const wrapLines = (text: string, charWidthPx: number, maxWidthPx: number): number[] => {
  const words = text.split(" ");
  const lines: number[] = [];
  let current = 0;
  for (const word of words) {
    const wordWidth = word.length * charWidthPx;
    const next = current === 0 ? wordWidth : current + charWidthPx + wordWidth;
    if (next > maxWidthPx && current > 0) {
      lines.push(current);
      current = wordWidth;
    } else {
      current = next;
    }
  }
  if (current > 0) lines.push(current);
  return lines;
};

describe("ring [0033]: el texto cabe dentro del círculo con margen", () => {
  it("el anillo es más grande que antes (192px escritorio, 180px móvil)", () => {
    assert.equal(ringSize(false), 192, "el anillo de escritorio debe ser 192px, no 180px");
    assert.equal(ringSize(true), 180, "el anillo de móvil debe ser 180px, no 160px");
  });

  it("la tipografía del valor del anillo es más compacta que antes", () => {
    const strong = ruleValue(/\.ring__value\s+strong\s*\{[^}]*\}/, "font-size");
    const span = ruleValue(/\.ring__value\s+span\s*\{[^}]*\}/, "font-size");
    const last = ruleValue(/\.ring__value\s+span:last-child\s*\{[^}]*\}/, "font-size");
    const lineHeight = ruleValue(/\.ring__value\s*\{[^}]*\}/, "line-height");
    assert.ok(strong <= 1.75, `el número grande debe ser <= 1,75rem, no ${strong}rem`);
    assert.ok(span <= 0.8, `las líneas pequeñas deben ser <= 0,8rem, no ${span}rem`);
    assert.ok(last < span, "la última línea debe ser más pequeña que las demás");
    assert.ok(lineHeight <= 1.1, `el interlineado debe ser <= 1,1, no ${lineHeight}`);
  });

  it("las esquinas del bloque de texto quedan dentro del trazo en escritorio y en móvil", () => {
    const maxWidth = ruleValue(/\.ring__value\s*\{[^}]*\}/, "max-width");
    const strongRem = ruleValue(/\.ring__value\s+strong\s*\{[^}]*\}/, "font-size");
    const spanRem = ruleValue(/\.ring__value\s+span\s*\{[^}]*\}/, "font-size");
    const lastRem = ruleValue(/\.ring__value\s+span:last-child\s*\{[^}]*\}/, "font-size");
    const lineHeight = ruleValue(/\.ring__value\s*\{[^}]*\}/, "line-height");
    // Líneas reales del día 1 Pasivo por encima del objetivo
    // («+8» / «kcal por encima del objetivo» / «2158 / 2150 kcal» /
    // «100% del objetivo»).
    const lines: { width: number; height: number }[] = [
      { width: 2 * 0.55 * rem(strongRem), height: rem(strongRem) * lineHeight },
      ...wrapLines("kcal por encima del objetivo", 0.5 * rem(spanRem), maxWidth).map((w) => ({
        width: w,
        height: rem(spanRem) * lineHeight
      })),
      { width: 16 * 0.5 * rem(spanRem), height: rem(spanRem) * lineHeight },
      { width: 17 * 0.5 * rem(lastRem), height: rem(lastRem) * lineHeight }
    ];
    const blockHeight = lines.reduce((sum, line) => sum + line.height, 0);
    let top = -blockHeight / 2;
    for (const size of [ringSize(false), ringSize(true)]) {
      const innerRadius = (INNER_RADIUS_VIEWBOX * size) / VIEWBOX;
      let y = top;
      for (const line of lines) {
        const halfWidth = Math.min(line.width, maxWidth) / 2;
        const farthest = Math.max(Math.abs(y), Math.abs(y + line.height));
        const corner = Math.sqrt(halfWidth ** 2 + farthest ** 2);
        assert.ok(
          corner <= innerRadius - 1,
          `con anillo de ${size}px la línea de ${line.width.toFixed(0)}px toca el trazo (esquina a ${corner.toFixed(1)}px, interior a ${innerRadius.toFixed(1)}px)`
        );
        y += line.height;
      }
    }
  });

  it("el texto del anillo no cambia (solo su tamaño y el del círculo)", () => {
    const home = read("src/pages/HomePage.tsx");
    assert.match(home, /kcal por encima del objetivo/, "falta la etiqueta de exceso en el anillo");
    assert.match(home, /kcal te quedan/, "falta la etiqueta de restante en el anillo");
    assert.match(home, /% del objetivo/, "falta la línea del porcentaje en el anillo");
  });
});

describe("hero kicker [0033]: la fecha y «Tu plan mensual» se distinguen", () => {
  it("la etiqueta del hero lleva una divisoria visible a su izquierda", () => {
    assert.match(
      css,
      /\.page-hero\s+\.hero-kicker\s*>\s*span:last-child\s*\{[^}]*border-left:/,
      "falta la divisoria en la última span del hero-kicker"
    );
    assert.match(
      css,
      /\.page-hero\s+\.hero-kicker\s*>\s*span:last-child\s*\{[^}]*padding-left:/,
      "falta el padding de la divisoria en la última span del hero-kicker"
    );
  });

  it("la regla no toca la pastilla de Onboarding ni usa un glifo suelto", () => {
    const occurrences = css.match(/\.hero-kicker\s*>\s*span:last-child/g) ?? [];
    assert.equal(occurrences.length, 1, "la regla de la última span debe aparecer una sola vez, con ámbito .page-hero");
    assert.doesNotMatch(
      css,
      /\.hero-kicker[^{]*::before[^}]*content:\s*"·/,
      "el separador del hero-kicker no puede ser un ::before con «·»"
    );
    const onboarding = read("src/components/Onboarding.tsx");
    assert.match(onboarding, /Empezamos tu plan/, "la pastilla de Onboarding debe seguir existiendo");
  });

  it("el hero de Inicio sigue teniendo sus 3 datos, con la etiqueta al final", () => {
    const home = read("src/pages/HomePage.tsx");
    assert.match(home, /<span>Tu plan mensual<\/span>/, "falta la etiqueta «Tu plan mensual» en el hero de Inicio");
    assert.match(home, /formatLongDate\(dateISOForDay\(startDate, selectedDay\)\)/, "falta la fecha real en el hero de Inicio");
  });
});
