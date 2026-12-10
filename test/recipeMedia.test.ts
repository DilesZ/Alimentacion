// Tests de la galería por pasos y el vídeo del detalle de receta
// (src/lib/recipeMedia.ts) [0026-C-c].
//
// Se ejecutan con `npm test` (ver scripts/run-tests.mjs), igual que
// test/generator.test.ts, test/dates.test.ts y test/recipeArt.test.ts:
// esbuild + runner de Node, sin dependencias nuevas. No hay DOM en
// estos tests: se comprueban los datos que alimentan el detalle
// (galería del catálogo y puerta de vídeo verificado); el renderizado
// en Recetas se verifica visualmente.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { recipes } from "../src/data/catalog";
import { getVerifiedVideoId, VERIFIED_VIDEO_IDS, youtubePrivacyEmbedUrl } from "../src/lib/recipeMedia";
import type { Recipe } from "../src/types";

describe("galería por pasos [0026-C-c]", () => {
  it("(a) las 118 recetas tienen galería: una imagen por paso (máx. 6), data URI SVG, sin URLs externas", () => {
    assert.equal(recipes.length, 118);
    for (const recipe of recipes) {
      assert.equal(
        recipe.gallery.length,
        Math.min(recipe.steps.length, 6),
        `${recipe.id}: la galería debe tener un elemento por paso (máx. 6)`
      );
      recipe.gallery.forEach((media, index) => {
        assert.equal(media.id, `${recipe.id}-step-${index + 1}`, `${recipe.id}: id de galería`);
        assert.equal(media.title, `Paso ${index + 1}`, `${recipe.id}: título de galería`);
        assert.ok(media.image.startsWith("data:image/svg+xml"), `${recipe.id}: la imagen del paso ${index + 1} no es data URI SVG`);
        assert.ok(media.alt.includes(`paso ${index + 1}`), `${recipe.id}: el alt del paso ${index + 1} no dice qué paso es`);
        assert.ok(!media.image.includes("http://") && !media.image.includes("https://"), `${recipe.id}: la imagen del paso ${index + 1} contiene una URL externa`);
      });
    }
  });

  it("(b) ninguna receta tiene más pasos que su galería cubre sin avisar: los pasos sin imagen son como mucho los que pasan de 6", () => {
    const withoutImage = recipes.filter((recipe) => recipe.steps.length > recipe.gallery.length);
    for (const recipe of withoutImage) {
      assert.ok(recipe.steps.length > 6, `${recipe.id}: tiene pasos sin imagen sin pasar de 6`);
    }
  });
});

describe("vídeo del detalle [0026-C-c]", () => {
  it("(c) hoy ninguna receta tiene vídeo verificado: el único ID del catálogo era un vídeo privado y se eliminó", () => {
    assert.deepEqual(VERIFIED_VIDEO_IDS, {});
    assert.equal(recipes.filter((recipe) => getVerifiedVideoId(recipe) !== undefined).length, 0);
    for (const recipe of recipes) {
      assert.equal(recipe.video.youtubeVideoId, undefined, `${recipe.id}: trae un ID de vídeo sin verificar`);
    }
    // El ID privado eliminado no debe reaparecer en ninguna receta.
    assert.ok(!recipes.some((recipe) => recipe.video.youtubeVideoId === "o3SxDMZTuKs"));
  });

  it("(d) getVerifiedVideoId solo devuelve IDs con formato válido y en la lista de verificados", () => {
    const fake: Recipe = {
      ...recipes[0],
      id: "receta-de-prueba",
      video: { ...recipes[0].video, youtubeVideoId: "dQw4w9WgXcQ" }
    };
    // Sin entrada en la lista, no hay vídeo aunque el formato sea válido.
    assert.equal(getVerifiedVideoId(fake), undefined);
    // Con entrada en la lista (ficticia, solo para el test), sí.
    assert.equal(getVerifiedVideoId(fake, { "receta-de-prueba": "dQw4w9WgXcQ" }), "dQw4w9WgXcQ");
    // Un ID de otra receta no vale para esta.
    assert.equal(getVerifiedVideoId(fake, { otra: "dQw4w9WgXcQ" }), undefined);
    // Formato inválido (corto, con caracteres fuera del alfabeto de YouTube) nunca vale.
    const bad: Recipe = { ...fake, video: { ...fake.video, youtubeVideoId: "no-valido!" } };
    assert.equal(getVerifiedVideoId(bad, { "receta-de-prueba": "no-valido!" }), undefined);
    const short: Recipe = { ...fake, video: { ...fake.video, youtubeVideoId: "abc" } };
    assert.equal(getVerifiedVideoId(short, { "receta-de-prueba": "abc" }), undefined);
  });

  it("(e) la URL de incrustación usa el modo de privacidad mejorada, sin autoplay ni vídeos relacionados de otros canales", () => {
    const url = youtubePrivacyEmbedUrl("dQw4w9WgXcQ");
    assert.equal(url, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0");
    assert.ok(!url.includes("autoplay"), "la URL no debe pedir autoplay");
  });
});
