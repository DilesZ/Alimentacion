// Tests de «Qué toca ahora» y de la marca de «hecha»
// (src/lib/nextMeal.ts) [0027-A2].
//
// La siguiente comida es la primera cuya ventana aún no ha terminado,
// con la hora local del navegador. La marca de hecha es solo estado
// local por fecha: no cambia el plan, así que aquí solo se prueba el
// modelo puro (qué comida toca a cada hora y que la marca se pone y se
// quita sin tocar otras fechas).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { currentOrNextMeal, isMealDone, toggleDoneMeal, type DoneMealsMap } from "../src/lib/nextMeal";

const at = (hour: number, minute = 0): Date => {
  const date = new Date(2026, 11, 9, hour, minute);
  return date;
};

describe("currentOrNextMeal", () => {
  it("antes del desayuno toca desayuno", () => {
    assert.equal(currentOrNextMeal(at(6, 30)), "desayuno");
  });

  it("dentro de la ventana del desayuno toca desayuno", () => {
    assert.equal(currentOrNextMeal(at(9, 0)), "desayuno");
  });

  it("a media mañana toca media mañana, no la comida", () => {
    // [0036] La media mañana tiene ventana propia (10:30-13:00) al
    // activarse el hueco en el generador: antes, a las 11:00, tocaba
    // la comida aunque la media mañana aún no hubiera pasado.
    assert.equal(currentOrNextMeal(at(11, 0)), "media_manana");
    assert.equal(currentOrNextMeal(at(12, 30)), "media_manana");
  });

  it("dentro de la ventana de la comida toca comida", () => {
    assert.equal(currentOrNextMeal(at(15, 0)), "comida");
  });

  it("entre comida y merienda toca merienda", () => {
    assert.equal(currentOrNextMeal(at(16, 30)), "merienda");
  });

  it("dentro de la ventana de la cena toca cena", () => {
    assert.equal(currentOrNextMeal(at(21, 0)), "cena");
  });

  it("después de la cena no queda ninguna comida: el día ha terminado", () => {
    assert.equal(currentOrNextMeal(at(23, 30)), null);
  });
});

describe("toggleDoneMeal / isMealDone", () => {
  it("marca una comida como hecha y la desmarca al pulsar otra vez", () => {
    let map: DoneMealsMap = {};
    map = toggleDoneMeal(map, "2026-12-09", "comida");
    assert.equal(isMealDone(map, "2026-12-09", "comida"), true);
    assert.equal(isMealDone(map, "2026-12-09", "cena"), false);
    map = toggleDoneMeal(map, "2026-12-09", "comida");
    assert.equal(isMealDone(map, "2026-12-09", "comida"), false);
  });

  it("la marca es por fecha: no se arrastra a otro día", () => {
    const map = toggleDoneMeal({}, "2026-12-09", "desayuno");
    assert.equal(isMealDone(map, "2026-12-10", "desayuno"), false);
  });

  it("al quitar la última marca del día, la fecha desaparece del mapa", () => {
    let map = toggleDoneMeal({}, "2026-12-09", "cena");
    map = toggleDoneMeal(map, "2026-12-09", "cena");
    assert.deepEqual(map, {});
  });

  it("no muta el mapa de entrada", () => {
    const before: DoneMealsMap = { "2026-12-09": ["comida"] };
    const after = toggleDoneMeal(before, "2026-12-09", "cena");
    assert.deepEqual(before, { "2026-12-09": ["comida"] });
    assert.deepEqual(after, { "2026-12-09": ["comida", "cena"] });
  });
});
