// Tests del enlace profundo ?receta= (src/lib/recipeLinks.ts) [0031].
//
// La C-d leía el parámetro solo al montar (estado inicial) y solo
// escribía la URL desde el estado. Al navegar dentro de la SPA a otro
// ?receta= (Atrás/Adelante, o un enlace desde Inicio estando ya en
// /recetas), la página ya estaba montada y el detalle se quedaba en la
// receta anterior, y la URL se reescribía con la selección vieja
// (comprobación visual de [0030] a 1920 px: /recetas?receta=
// breakfast-yogurt abría el detalle de breakfast-milk). La decisión de
// reconciliar URL y estado vive en reconcileRecipeSelection, pura y
// probada aquí; el efecto de RecipesPage solo la aplica. La carga
// nueva (montaje) ya funcionaba y se reproduce con jsdom en la
// verificación local de la pieza (ver medidas-0031.txt): aquí se
// vigila la decisión, que es donde estaba el defecto.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  recipeDetailIdFromSearchParams,
  reconcileRecipeSelection,
  RECIPE_DETAIL_PARAM
} from "../src/lib/recipeLinks";

const validIds = ["breakfast-milk", "breakfast-yogurt", "lunch-pollo"];

describe("recipeDetailIdFromSearchParams", () => {
  it("devuelve el id cuando es una receta del catálogo", () => {
    const params = new URLSearchParams(`${RECIPE_DETAIL_PARAM}=breakfast-yogurt`);
    assert.equal(recipeDetailIdFromSearchParams(params, validIds), "breakfast-yogurt");
  });

  it("devuelve null con un id desconocido", () => {
    const params = new URLSearchParams(`${RECIPE_DETAIL_PARAM}=no-existe`);
    assert.equal(recipeDetailIdFromSearchParams(params, validIds), null);
  });

  it("devuelve null sin parámetro", () => {
    assert.equal(recipeDetailIdFromSearchParams(new URLSearchParams(""), validIds), null);
  });
});

describe("reconcileRecipeSelection [0031]", () => {
  it("montaje con enlace válido y selección igual: no se hace nada", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-yogurt",
        lastUrlId: "breakfast-yogurt",
        urlParam: "breakfast-yogurt",
        selectedId: "breakfast-yogurt"
      }),
      { action: "none" }
    );
  });

  it("navegación dentro de la SPA a otro ?receta=: manda la URL", () => {
    // La regresión de [0030]: la página ya montada ignoraba el cambio
    // de URL y el detalle se quedaba en breakfast-milk.
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-yogurt",
        lastUrlId: "breakfast-milk",
        urlParam: "breakfast-yogurt",
        selectedId: "breakfast-milk"
      }),
      { action: "select", id: "breakfast-yogurt" }
    );
  });

  it("Atrás del navegador a otro ?receta=: manda la URL", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-milk",
        lastUrlId: "breakfast-yogurt",
        urlParam: "breakfast-milk",
        selectedId: "breakfast-yogurt"
      }),
      { action: "select", id: "breakfast-milk" }
    );
  });

  it("clic en una tarjeta: manda el estado y se escribe la URL", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-milk",
        lastUrlId: "breakfast-milk",
        urlParam: "breakfast-milk",
        selectedId: "breakfast-yogurt"
      }),
      { action: "write-url", id: "breakfast-yogurt" }
    );
  });

  it("cambio de filtro que mueve la selección: manda el estado", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-yogurt",
        lastUrlId: "breakfast-yogurt",
        urlParam: "breakfast-yogurt",
        selectedId: "lunch-pollo"
      }),
      { action: "write-url", id: "lunch-pollo" }
    );
  });

  it("id desconocido en la URL: no cambia la selección, se corrige la URL", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: null,
        lastUrlId: "breakfast-milk",
        urlParam: "no-existe",
        selectedId: "breakfast-milk"
      }),
      { action: "write-url", id: "breakfast-milk" }
    );
  });

  it("sin parámetro en la URL: la URL refleja la selección, como antes", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: null,
        lastUrlId: null,
        urlParam: null,
        selectedId: "breakfast-milk"
      }),
      { action: "write-url", id: "breakfast-milk" }
    );
  });

  it("URL y selección ya coinciden: no se hace nada", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-milk",
        lastUrlId: "breakfast-milk",
        urlParam: "breakfast-milk",
        selectedId: "breakfast-milk"
      }),
      { action: "none" }
    );
  });
});

describe("reconcileRecipeSelection [0032]: push frente a replace", () => {
  it("clic del usuario en una tarjeta distinta: push-url (crea entrada de historial)", () => {
    // La regresión de [0031]: el clic escribía la URL con replace, así
    // que Atrás no volvía a la receta anterior (salía de la web o se
    // quedaba en la misma receta, comprobación visual de [0031]).
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-milk",
        lastUrlId: "breakfast-milk",
        urlParam: "breakfast-milk",
        selectedId: "breakfast-yogurt",
        userPicked: true
      }),
      { action: "push-url", id: "breakfast-yogurt" }
    );
  });

  it("montaje sin parámetro: write-url (replace, sin entrada nueva)", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: null,
        lastUrlId: null,
        urlParam: null,
        selectedId: "breakfast-milk",
        userPicked: false
      }),
      { action: "write-url", id: "breakfast-milk" }
    );
  });

  it("cambio de filtro que mueve la selección: write-url (replace)", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-yogurt",
        lastUrlId: "breakfast-yogurt",
        urlParam: "breakfast-yogurt",
        selectedId: "lunch-pollo",
        userPicked: false
      }),
      { action: "write-url", id: "lunch-pollo" }
    );
  });

  it("navegación por historial: manda la URL aunque haya clic previo", () => {
    // Atrás/Adelante cambian la URL: la decisión es select, nunca
    // push, para no duplicar la entrada a la que se acaba de llegar.
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-milk",
        lastUrlId: "breakfast-yogurt",
        urlParam: "breakfast-milk",
        selectedId: "breakfast-yogurt",
        userPicked: true
      }),
      { action: "select", id: "breakfast-milk" }
    );
  });

  it("misma receta: no se hace nada, ni push ni replace", () => {
    // Pulsar la tarjeta de la receta ya seleccionada no crea entrada.
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-milk",
        lastUrlId: "breakfast-milk",
        urlParam: "breakfast-milk",
        selectedId: "breakfast-milk",
        userPicked: true
      }),
      { action: "none" }
    );
  });

  it("id desconocido en la URL con clic previo: se corrige con replace", () => {
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: null,
        lastUrlId: "breakfast-milk",
        urlParam: "no-existe",
        selectedId: "breakfast-milk",
        userPicked: true
      }),
      { action: "write-url", id: "breakfast-milk" }
    );
  });

  it("sin userPicked la decisión es la de antes: write-url", () => {
    // El parámetro es opcional y por defecto false: los usos que no
    // distinguen el origen siguen escribiendo con replace.
    assert.deepEqual(
      reconcileRecipeSelection({
        urlId: "breakfast-milk",
        lastUrlId: "breakfast-milk",
        urlParam: "breakfast-milk",
        selectedId: "breakfast-yogurt"
      }),
      { action: "write-url", id: "breakfast-yogurt" }
    );
  });
});
