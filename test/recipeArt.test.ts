// Tests de las ilustraciones de plato por receta (src/lib/recipeArt.ts)
// [0026-C-b].
//
// Se ejecutan con `npm test` (ver scripts/run-tests.mjs), igual que
// test/generator.test.ts y test/dates.test.ts: esbuild + runner de Node,
// sin dependencias nuevas. No hay DOM en estos tests: se comprueba la
// función pura que genera la ilustración (data URI SVG determinista); el
// renderizado en las tarjetas se verifica visualmente.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { recipes } from "../src/data/catalog";
import {
  getEatOutCardArt,
  getRecipeArtPictogram,
  getRecipeCardArt,
  getRecipeCardPictogram,
  recipePictogramForFood
} from "../src/lib/recipeArt";
import type { MealType, Recipe } from "../src/types";

const decodeArt = (art: string): string => decodeURIComponent(art.split(",")[1] ?? "");

// El xmlns del SVG contiene "http://www.w3.org/2000/svg": no es una
// referencia externa, es la declaración del espacio de nombres. Para
// comprobar que no hay hotlinking se quita antes de buscar URLs.
const withoutXmlns = (svg: string): string => svg.replace('xmlns="http://www.w3.org/2000/svg"', "");

const MEAL_COLORS: Record<MealType, [string, string]> = {
  desayuno: ["#0f766e", "#2dd4bf"],
  media_manana: ["#2563eb", "#60a5fa"],
  comida: ["#ea580c", "#fb923c"],
  merienda: ["#7c3aed", "#a78bfa"],
  cena: ["#1d4ed8", "#38bdf8"]
};

describe("ilustraciones de plato [0026-C-b]", () => {
  it("(a) las 117 recetas tienen ilustración: data URI SVG, sin URLs externas, con el color de su hueco", () => {
    assert.equal(recipes.length, 117);
    for (const recipe of recipes) {
      const art = getRecipeCardArt(recipe);
      assert.ok(art.startsWith("data:image/svg+xml"), `${recipe.id}: no es data URI SVG`);
      assert.ok(art.length > 500, `${recipe.id}: ilustración sospechosamente corta (${art.length})`);
      const svg = withoutXmlns(decodeArt(art));
      assert.ok(!svg.includes("http://") && !svg.includes("https://"), `${recipe.id}: contiene URL externa`);
      assert.ok(!svg.includes("<image"), `${recipe.id}: referencia una imagen externa`);
      assert.ok(!svg.includes("<text"), `${recipe.id}: lleva texto dentro (el título ya está en la tarjeta)`);
      const [primary, secondary] = MEAL_COLORS[recipe.mealType];
      assert.ok(svg.includes(primary), `${recipe.id}: falta el color primario del hueco`);
      assert.ok(svg.includes(secondary), `${recipe.id}: falta el color secundario del hueco`);
      // El plato está: círculo blanco con su aro.
      assert.ok(svg.includes('r="148"'), `${recipe.id}: no se dibuja el plato`);
    }
  });

  it("(b) la ilustración es determinista: la misma receta da siempre el mismo data URI", () => {
    for (const recipe of recipes) {
      assert.equal(getRecipeCardArt(recipe), getRecipeCardArt(recipe), recipe.id);
    }
    assert.equal(getEatOutCardArt("comida"), getEatOutCardArt("comida"));
    assert.equal(getEatOutCardArt("cena"), getEatOutCardArt("cena"));
  });

  it("(c) cada receta usa un pictograma propio del ingrediente principal (ninguna cae en el genérico)", () => {
    const pictograms = new Set<string>();
    for (const recipe of recipes) {
      const pictogram = getRecipeArtPictogram(recipe);
      pictograms.add(pictogram);
      assert.notEqual(pictogram, "generico", `${recipe.id}: ingrediente principal sin pictograma`);
    }
    // 17 pictogramas en el tipo (16 propios + genérico); 15 propios en
    // uso, uno por ingrediente principal. [0039] añade "bacon":
    // dinner-bacon-huevo-patata lo encabeza y antes caía en el genérico.
    // "pizza" es un resto de [0026] sin uso desde que lunch-pizza
    // cambió de concepto en [0036]; ningún alimento apunta a él.
    assert.ok(pictograms.size >= 15, `solo ${pictograms.size} pictogramas distintos`);
  });

  it("(d) comer fuera tiene su propia ilustración (bolsa para llevar), distinta por hueco y distinta de cualquier receta", () => {
    const lunch = getEatOutCardArt("comida");
    const dinner = getEatOutCardArt("cena");
    for (const art of [lunch, dinner]) {
      assert.ok(art.startsWith("data:image/svg+xml"));
      assert.ok(!withoutXmlns(decodeArt(art)).includes("http"));
    }
    assert.notEqual(lunch, dinner, "comer fuera en comida y cena no se distinguen");
    const recipeArts = new Set(recipes.map((recipe) => getRecipeCardArt(recipe)));
    assert.ok(!recipeArts.has(lunch), "la ilustración de comer fuera coincide con una receta");
    assert.ok(!recipeArts.has(dinner), "la ilustración de comer fuera coincide con una receta");
  });

  it("(e) robustez: receta sin ingredientes o con ingrediente desconocido no rompe (pictograma genérico)", () => {
    const empty = {
      id: "prueba-sin-ingredientes",
      title: "Prueba",
      mealType: "comida",
      ingredients: []
    } as unknown as Recipe;
    assert.equal(getRecipeArtPictogram(empty), "generico");
    const artEmpty = getRecipeCardArt(empty);
    assert.ok(artEmpty.startsWith("data:image/svg+xml"));

    const unknown = {
      id: "prueba-ingrediente-nuevo",
      title: "Prueba",
      mealType: "cena",
      ingredients: [{ foodId: "ingrediente_que_no_existe", grams: 100 }]
    } as unknown as Recipe;
    assert.equal(getRecipeArtPictogram(unknown), "generico");
    assert.ok(getRecipeCardArt(unknown).startsWith("data:image/svg+xml"));

    assert.equal(recipePictogramForFood("no_existe"), "generico");
    // Alimentos eliminados del catálogo en [0036] (pavo, salmón, pescado,
    // sardinas, harina, pan sin gluten) ya no tienen pictograma propio:
    // caen en el genérico, como cualquier id desconocido.
    assert.equal(recipePictogramForFood("turkey"), "generico");
    assert.equal(recipePictogramForFood("salmon"), "generico");
    assert.equal(recipePictogramForFood("fish"), "generico");
  });

  it("(f) [0042] la cubertería decorativa no se corta en la miniatura cuadrada de Inicio", () => {
    // La miniatura de Inicio es cuadrada (56 px en escritorio, 48 px en
    // móvil) con object-fit: cover sobre el lienzo 800×450: el recorte
    // deja ver solo la franja central x ∈ [175, 625]. Antes el tenedor
    // (x 162–189) y el cuchillo (x 604–630) quedaban partidos por ese
    // recorte y dejaban una franja blanca en los bordes verticales de
    // la miniatura, que se leía como el cuadrado recortado por el borde
    // de la tarjeta. La cubertería debe vivir entera dentro de la
    // ventana; el plato (x 252–548) ya está dentro y no se toca.
    const arts = recipes.map((recipe) => getRecipeCardArt(recipe));
    arts.push(getEatOutCardArt("comida"), getEatOutCardArt("cena"));
    for (const art of arts) {
      const svg = decodeArt(art);
      const groups = [...svg.matchAll(/<g fill="rgba\(255,255,255,0\.75\)">(.*?)<\/g>/gs)].map((m) => m[1]);
      assert.equal(groups.length, 2, "se esperan dos grupos de cubertería (tenedor y cuchillo)");
      for (const group of groups) {
        for (const m of group.matchAll(/<rect x="(\d+)"[^>]*width="(\d+)"/g)) {
          const x = Number(m[1]);
          const right = x + Number(m[2]);
          assert.ok(x >= 175 && right <= 625, `rect de cubertería fuera de la ventana cuadrada: x=${x} ancho=${m[2]}`);
        }
        for (const m of group.matchAll(/d="([^"]+)"/g)) {
          for (const p of m[1].matchAll(/(\d+) (\d+)/g)) {
            const x = Number(p[1]);
            assert.ok(x >= 175 && x <= 625, `punto de cubertería fuera de la ventana cuadrada: x=${x}`);
          }
        }
      }
    }
    // Las posiciones antiguas, partidas por el recorte, ya no están.
    const svg = decodeArt(arts[0]);
    assert.ok(!svg.includes('x="162"'), "sigue el tenedor antiguo en x=162");
    assert.ok(!svg.includes('x="611"'), "sigue el cuchillo antiguo en x=611");
  });

  it("(g) [0043] las 16 recetas de tostada se distinguen por su cobertura", () => {
    // Las 16 recetas encabezadas por whole_bread usaban la misma
    // tostada; ahora la tarjeta muestra la cobertura (segundo
    // ingrediente, tercero si el segundo es mantequilla). 8
    // coberturas distintas: plátano, huevo, queso, jamón, mermelada,
    // tomate, pollo y chocolate.
    const tostadas = recipes.filter((recipe) => recipe.ingredients[0]?.foodId === "whole_bread");
    assert.equal(tostadas.length, 16);
    // 8 pictogramas de cobertura distintos. (Las artes difieren
    // además por hueco —el degradado—, así que se cuentan
    // pictogramas, no data URIs.)
    const pictograms = new Set(tostadas.map((recipe) => getRecipeCardPictogram(recipe)));
    assert.equal(pictograms.size, 8, `las 16 tostadas deberían dar 8 pictogramas distintos, dan ${pictograms.size}`);
    for (const pictogram of ["tostada-platano", "tostada-huevo", "tostada-queso", "tostada-jamon", "tostada-mermelada", "tostada-tomate", "tostada-pollo", "tostada-chocolate"]) {
      assert.ok(pictograms.has(pictogram), `falta la variante ${pictogram}`);
    }
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const expected: Record<string, string> = {
      "breakfast-milk": "tostada-platano",
      "breakfast-tostada-huevo": "tostada-huevo",
      "snack-galletas": "tostada-queso",
      "lunch-sandwich": "tostada-jamon",
      "breakfast-pan-mermelada": "tostada-mermelada",
      // La mermelada va tercera (segundo: mantequilla).
      "snack-tostada-mermelada": "tostada-mermelada",
      "lunch-pizza": "tostada-tomate",
      "lunch-wrap": "tostada-pollo",
      "snack-chocolate-leche": "tostada-chocolate"
    };
    for (const [id, pictogram] of Object.entries(expected)) {
      assert.equal(getRecipeCardPictogram(byId.get(id)!), pictogram, `${id}: cobertura esperada ${pictogram}`);
    }
    // La tostada sola (sin cobertura conocida) sigue existiendo como
    // variante, y el pictograma base por ingrediente no cambia: la
    // galería de pasos sigue usando la tostada base.
    assert.equal(getRecipeArtPictogram(byId.get("breakfast-milk")!), "tostada");
    assert.equal(recipePictogramForFood("whole_bread"), "tostada");
  });

  it("(h) [0043] boniato, patata, pollo y cuenco de avena llevan sus marcas identificadoras", () => {
    // Cada pictograma redibujado lleva colores/formas que solo él
    // tiene en su hueco, así que la comprobación es por contenido del
    // SVG, no por el nombre. Los huecos elegidos son desayuno/comida
    // para que el degradado no aporte los colores buscados.
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const svgOf = (id: string): string => decodeArt(getRecipeCardArt(byId.get(id)!));
    // Boniato: piel pardo-anaranjada + pulpa naranja de la mitad cortada.
    const boniato = svgOf("breakfast-quinoa-fruta");
    assert.ok(boniato.includes("#b45309"), "boniato: falta la piel pardo-anaranjada");
    assert.ok(boniato.includes("#ea580c"), "boniato: falta la pulpa naranja de la mitad cortada");
    // Patata: piel tostada pálida + cuña de pulpa pálida; ojos oscuros.
    const patata = svgOf("lunch-pasta-brocoli");
    assert.ok(patata.includes("#d9a441"), "patata: falta la piel tostada pálida");
    assert.ok(patata.includes("#fde68a"), "patata: falta la cuña de pulpa pálida");
    assert.ok(patata.includes("#8a5a1e"), "patata: faltan los ojos");
    // Pollo: hueso claro con dos nudillos + marcas de plancha.
    const pollo = svgOf("lunch-arroz-pollo");
    assert.ok(pollo.includes("#f5e6d3"), "pollo: falta el hueso claro");
    assert.ok(pollo.includes('stroke="#7c2d12"'), "pollo: faltan las marcas de plancha");
    // Avena: cuenco terracota con superficie de avena + cuchara.
    const avena = svgOf("breakfast-avena");
    assert.ok(avena.includes("#ecd9a7"), "avena: falta la superficie de avena del cuenco");
    assert.ok(avena.includes("#cbd5e1"), "avena: falta la cuchara");
    // Los cuatro son distintos entre sí y distintos de la tostada.
    const arts = new Set([boniato, patata, pollo, avena, svgOf("breakfast-milk")]);
    assert.equal(arts.size, 5, "boniato, patata, pollo, avena y tostada comparten ilustración");
  });

  it("(i) [0044 línea 3] las tortillas de patata enseñan una tortilla con patata, no un huevo frito", () => {
    // Las 4 recetas de tortilla de patata se encabezan por huevo y la
    // tarjeta mostraba el huevo frito (nota menor de la comprobación
    // visual de la [0043]). Ahora su pictograma es "tortilla-patata":
    // tortilla dorada con dados de patata a la vista. La «Mini
    // tortilla de huevo» no lleva patata y se queda con el huevo.
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const tortillas = ["breakfast-tortilla", "breakfast-tortilla-queso", "dinner-tortilla-patata", "dinner-tortilla-queso-bacon"];
    for (const id of tortillas) {
      const recipe = byId.get(id)!;
      assert.equal(getRecipeCardPictogram(recipe), "tortilla-patata", `${id}: debería usar el pictograma de tortilla de patata`);
      // El pictograma base por ingrediente no cambia: sigue siendo
      // huevo (primer ingrediente); la tortilla solo vive en la
      // tarjeta y en la galería de pasos.
      assert.equal(getRecipeArtPictogram(recipe), "huevo", `${id}: el pictograma base debería seguir siendo huevo`);
      const svg = decodeArt(getRecipeCardArt(recipe));
      assert.ok(svg.includes("#e6a817"), `${id}: la tarjeta no lleva la tortilla dorada`);
      assert.notEqual(
        getRecipeCardArt(recipe),
        getRecipeCardArt(byId.get("breakfast-panqueques")!),
        `${id}: la tortilla de patata comparte ilustración con la tortilla de huevo`
      );
      // La galería de pasos (modo cocina) enseña la misma tortilla.
      const stepSvg = decodeURIComponent(recipe.gallery[0].image.split(",")[1] ?? "");
      assert.ok(stepSvg.includes("#e6a817"), `${id}: la galería del paso 1 no lleva la tortilla dorada`);
    }
    assert.equal(
      getRecipeCardPictogram(byId.get("breakfast-panqueques")!),
      "huevo",
      "la mini tortilla de huevo (sin patata) debería seguir con el huevo frito"
    );
    // Las recetas de patata propiamente dichas no se tocan.
    assert.equal(getRecipeCardPictogram(byId.get("lunch-pasta-brocoli")!), "patata");
  });
});
