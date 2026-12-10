// Tests de las miniaturas de paso distinguibles y legibles
// (src/lib/recipeArt.ts getStepArt, src/data/catalog.ts buildGallery,
// src/pages/RecipesPage.tsx, src/styles.css) [0034].
//
// El defecto (conocido de la C-c, visto de nuevo en la comprobación
// visual de [0033]): la galería dibujaba el título y el texto del paso
// en fuente 30 sobre un lienzo de 1280 px, que a 112 px de ancho se
// volvía microtexto ilegible (~2,6 px) e idéntico en los 4 pasos; y en
// modo cocina la imagen heredaba los 112 px de la miniatura porque
// .cook-mode__media solo fijaba max-width, así que también se veía
// diminuta. Desde la [0034] cada paso lleva la ilustración de plato
// con su número grande en una pastilla (sin texto del paso), el número
// además en HTML junto a la miniatura, y el modo cocina muestra la
// ilustración a ancho completo.
//
// Sin DOM: se comprueban los datos que alimentan el detalle (las
// imágenes de la galería) y las reglas de CSS y el marcado que las
// presentan; el renderizado se verifica visualmente.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { recipes } from "../src/data/catalog";
import { getStepArt, getRecipeArtPictogram } from "../src/lib/recipeArt";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");

// La imagen es `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`.
const decodeStepSvg = (image: string): string =>
  decodeURIComponent(image.replace("data:image/svg+xml;charset=UTF-8,", ""));

const textContents = (svg: string): string[] =>
  [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((match) => match[1]);

const textFontSizes = (svg: string): number[] =>
  [...svg.matchAll(/<text[^>]*font-size="(\d+)"[^>]*>/g)].map((match) => Number(match[1]));

describe("miniaturas de paso [0034]", () => {
  it("(a) las 117 recetas tienen galería con una imagen por paso (máx. 6), sin microtexto: el único texto es el número de paso, en grande", () => {
    // [0040] Los pasos pasan de 4 a 5-8 (media 6,1) al partir cada
    // paso multi-acción en una acción por paso; la galería se genera
    // con steps.slice(0, 6), así que tiene mín(pasos, 6) imágenes y
    // los pasos 7-8 usan la pastilla de número sola. Cada imagen
    // sigue siendo el SVG con un único texto grande: el número.
    // [0041] Al partir los pasos con "y" que quedaban, los pasos
    // pasan a 5-10 (media 7,7); los pasos 7-10 usan la pastilla.
    assert.equal(recipes.length, 117);
    for (const recipe of recipes) {
      assert.equal(recipe.gallery.length, Math.min(recipe.steps.length, 6), `${recipe.id}: la galería debería tener mín(pasos, 6) imágenes (pasos: ${recipe.steps.length})`);
      recipe.gallery.forEach((media, index) => {
        const svg = decodeStepSvg(media.image);
        // El único texto de la imagen es el número de paso.
        assert.deepEqual(textContents(svg), [`${index + 1}`], `${recipe.id}: la imagen del paso ${index + 1} debe llevar solo su número como texto`);
        // Y ese número es grande (fuente 76 en un lienzo de 800 px de
        // ancho: ~10,6 px a 112 px de ancho, ~34 px en modo cocina).
        // Ningún texto por debajo de 40 puede volver a colarse.
        for (const size of textFontSizes(svg)) {
          assert.ok(size >= 40, `${recipe.id}: la imagen del paso ${index + 1} lleva texto en fuente ${size}, microtexto`);
        }
        // El texto del paso no está dentro de la imagen.
        assert.ok(!svg.includes(recipe.steps[index].slice(0, 12)), `${recipe.id}: la imagen del paso ${index + 1} aún lleva el texto del paso`);
      });
    }
  });

  it("(b) los pasos con imagen de una misma receta se distinguen entre sí: sus imágenes son distintas", () => {
    // [0040] Con pasos 5-8 la galería tiene hasta 6 imágenes (antes
    // 4); la regla es la misma: una imagen distinta por paso.
    for (const recipe of recipes) {
      const images = recipe.gallery.map((media) => media.image);
      assert.equal(new Set(images).size, recipe.gallery.length, `${recipe.id}: los pasos con imagen comparten la misma imagen`);
    }
  });

  it("(c) getStepArt usa el pictograma del ingrediente principal y el número de paso, sin URLs externas", () => {
    const recipe = recipes[0];
    const pictogram = getRecipeArtPictogram(recipe);
    assert.ok(pictogram.length > 0, "la receta de ejemplo debe tener pictograma");
    for (let step = 1; step <= 6; step++) {
      const image = getStepArt(recipe.mealType, recipe.ingredients[0].foodId, step);
      assert.ok(image.startsWith("data:image/svg+xml"), `paso ${step}: no es data URI SVG`);
      assert.ok(!image.includes("http://") && !image.includes("https://"), `paso ${step}: contiene una URL externa`);
      assert.deepEqual(textContents(decodeStepSvg(image)), [`${step}`], `paso ${step}: el único texto debe ser su número`);
    }
    // El mismo paso con otro ingrediente principal cambia la ilustración.
    assert.notEqual(
      getStepArt(recipe.mealType, recipe.ingredients[0].foodId, 1),
      getStepArt(recipe.mealType, "chicken", 1),
      "el pictograma debe depender del ingrediente principal"
    );
  });
});

describe("presentación de las miniaturas de paso [0034]", () => {
  it("(d) el detalle muestra el número de paso en HTML junto a la miniatura (envoltorio + pastilla)", () => {
    const source = read("src/pages/RecipesPage.tsx");
    assert.ok(source.includes("recipe-step__media-wrap"), "RecipesPage no envuelve la miniatura para el número de paso");
    assert.ok(source.includes("recipe-step__number"), "RecipesPage no muestra el número de paso junto a la miniatura");
    assert.ok(source.includes('aria-hidden="true"'), "el número en HTML debe ir oculto a los lectores de pantalla (la lista ya anuncia la posición)");
  });

  it("(e) en modo cocina la ilustración ocupa todo el ancho del panel, no los 112 px de la miniatura", () => {
    const css = read("src/styles.css");
    const rule = css.match(/\.cook-mode__media\s*\{[^}]*\}/);
    assert.ok(rule, "styles.css no define .cook-mode__media");
    assert.ok(rule[0].includes("width: 100%"), ".cook-mode__media no fija width: 100% (heredaría los 112 px de la miniatura)");
    assert.ok(rule[0].includes("max-width: 360px"), ".cook-mode__media no fija max-width: 360px");
  });

  it("(f) la pastilla del número de paso existe en el CSS y va en la esquina de la miniatura", () => {
    const css = read("src/styles.css");
    const rule = css.match(/\.recipe-step__number\s*\{[^}]*\}/);
    assert.ok(rule, "styles.css no define .recipe-step__number");
    assert.ok(rule[0].includes("position: absolute"), "la pastilla del número no va posicionada sobre la miniatura");
    assert.ok(rule[0].includes("border-radius: 50%"), "la pastilla del número no es un círculo");
    assert.ok(css.includes(".recipe-step__media-wrap"), "styles.css no define el envoltorio de la miniatura");
  });
});
