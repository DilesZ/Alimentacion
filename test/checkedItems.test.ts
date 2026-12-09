// Tests del tachado de «comprado» en Compras
// (src/lib/checkedItems.ts) [0030-B4].
//
// Marcar como comprado no cambia totales ni carrito: es solo una marca
// por producto. El mapa solo guarda los marcados; desmarcar borra la
// entrada (el mapa no crece con productos desmarcados).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  checkedCount,
  isChecked,
  resetChecked,
  sanitizeChecked,
  toggleChecked
} from "../src/lib/checkedItems";

describe("checkedItems", () => {
  it("empieza vacío: nada marcado", () => {
    assert.equal(isChecked({}, "garbanzos"), false);
    assert.equal(checkedCount({}), 0);
  });

  it("marcar y desmarcar alterna el estado sin mutar el mapa", () => {
    const before = {};
    const marked = toggleChecked(before, "garbanzos");
    assert.equal(isChecked(marked, "garbanzos"), true);
    assert.equal(checkedCount(marked), 1);
    assert.equal(isChecked(before, "garbanzos"), false);
    const unmarked = toggleChecked(marked, "garbanzos");
    assert.equal(isChecked(unmarked, "garbanzos"), false);
    assert.deepEqual(unmarked, {});
  });

  it("varios productos marcados cuentan por separado", () => {
    let items = toggleChecked({}, "garbanzos");
    items = toggleChecked(items, "arroz");
    items = toggleChecked(items, "huevos");
    assert.equal(checkedCount(items), 3);
    items = toggleChecked(items, "arroz");
    assert.equal(checkedCount(items), 2);
    assert.equal(isChecked(items, "arroz"), false);
    assert.equal(isChecked(items, "huevos"), true);
  });

  it("«Restablecer comprados» desmarca todo", () => {
    let items = toggleChecked({}, "garbanzos");
    items = toggleChecked(items, "arroz");
    assert.deepEqual(resetChecked(), {});
    assert.equal(checkedCount(resetChecked()), 0);
    assert.equal(isChecked(items, "garbanzos"), true);
  });

  it("sanear descarta lo que no es un marcado válido", () => {
    assert.deepEqual(sanitizeChecked({ garbanzos: true, arroz: false, huevos: "sí", nada: 1 }), {
      garbanzos: true
    });
    assert.deepEqual(sanitizeChecked(null), {});
    assert.deepEqual(sanitizeChecked([]), {});
    assert.deepEqual(sanitizeChecked("garbanzos"), {});
  });
});
