// Tests del marcado y CSS del nivel B [0030] (sin DOM: se vigilan en
// el código, como test/metaLine.test.ts).
//
// - B3: el detalle de Recetas es un panel lateral en escritorio
//   (.recipes-layout con dos columnas y .recipe-detail fijo) y apila en
//   móvil (≤900 px, donde la vista sigue bajando al detalle).
// - B4: la casilla de «comprado» existe y la fila tachada atenúa precio
//   y detalles (el nombre ya lo tachaba .cart-row--done).
// - B5: esqueletos con brillo, sin animación con prefers-reduced-motion.
// - B6: el modo cocina enseña el paso en grande con su contador.
// - B1: el onboarding usa la puerta (OnboardingGate) y no las rutas
//   directas; B7: la exportación no toca el formato de la copia (ver
//   test/backup.test.ts: formatVersion sigue siendo 1).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");

describe("flowUi [0030]", () => {
  it("B3: panel lateral en escritorio (≥901 px) y apilado en móvil", () => {
    const css = read("src/styles.css");
    assert.match(css, /@media \(min-width: 901px\)\s*\{[^}]*\.recipes-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) 400px/s, "falta .recipes-layout con dos columnas en escritorio");
    assert.match(css, /\.recipe-detail\s*\{[^}]*position:\s*sticky/, "falta .recipe-detail fijo al hacer scroll");
    const page = read("src/pages/RecipesPage.tsx");
    assert.match(page, /className="recipes-layout"/, "Recetas no envuelve lista y detalle en .recipes-layout");
    assert.match(page, /className="section-card recipe-detail"/, "el detalle no lleva .recipe-detail");
    assert.match(page, /matchMedia\("\(max-width: 900px\)"\)/, "el desplazamiento al detalle no se limita a móvil");
  });

  it("B4: casilla de comprado y fila tachada con precio y detalles atenuados", () => {
    const css = read("src/styles.css");
    assert.match(css, /\.cart-row__check input\s*\{[^}]*accent-color:\s*var\(--color-accent\)/, "falta la casilla de comprado");
    assert.match(css, /\.cart-row--done \.cart-row__price/, "la fila tachada no atenúa el precio");
    const page = read("src/pages/ShoppingPage.tsx");
    assert.match(page, /CHECKED_STORAGE_KEY/, "Compras no usa la clave de tachado");
    assert.match(page, /Restablecer comprados/, "falta el botón «Restablecer comprados»");
  });

  it("B5: esqueletos con brillo y sin animación con prefers-reduced-motion", () => {
    const css = read("src/styles.css");
    assert.match(css, /@keyframes skeleton-shimmer/, "falta la animación del esqueleto");
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.skeleton\s*\{[^}]*animation:\s*none/, "el esqueleto no se queda quieto con prefers-reduced-motion");
    assert.match(css, /\.skeleton--thumb/, "falta el esqueleto de miniatura");
    assert.match(read("src/pages/HomePage.tsx"), /dayLoading/, "Inicio no usa el esqueleto al cambiar de día");
    assert.match(read("src/pages/CalendarPage.tsx"), /weekLoading/, "Calendario no usa el esqueleto al cambiar de semana");
  });

  it("B6: modo cocina con paso en grande y contador", () => {
    const css = read("src/styles.css");
    assert.match(css, /\.cook-mode__step\s*\{[^}]*font-size:\s*1\.4rem/, "falta el paso en grande del modo cocina");
    const page = read("src/pages/RecipesPage.tsx");
    assert.match(page, /Modo cocina/, "falta el botón «Modo cocina»");
    assert.match(page, /Paso \{cookStep \+ 1\} de \{selectedRecipe\.steps\.length\}/, "falta el contador de pasos");
    assert.match(page, /Salir del modo cocina/, "falta salir del modo cocina");
  });

  it("B1: la puerta del onboarding envuelve las rutas en App", () => {
    const app = read("src/App.tsx");
    assert.match(app, /OnboardingGate/, "App no usa la puerta del onboarding");
    assert.match(app, /<OnboardingGate>/, "la puerta no envuelve las rutas");
    const onboarding = read("src/components/Onboarding.tsx");
    assert.match(onboarding, /Puedes cambiarlo luego en Configura tu plan/, "falta el texto de que se puede cambiar luego");
    assert.match(onboarding, /Saltar/, "el onboarding no se puede saltar");
  });

  it("B7: exportar la lista no toca la copia de seguridad", () => {
    const page = read("src/pages/ShoppingPage.tsx");
    assert.match(page, /Exportar lista \(\.txt\)/, "falta exportar como texto");
    assert.match(page, /Exportar lista \(\.csv\)/, "falta exportar como CSV");
    assert.match(page, /No es una copia de seguridad del plan/, "falta aclarar que no es la copia de seguridad");
  });
});
