// Tests de la exportación de la lista de la compra
// (src/lib/shoppingExport.ts) [0030-B7].
//
// La lista mensual completa como texto plano o CSV, sin servicios
// externos. El CSV usa «;» y coma decimal (formato es-ES) y
// entrecomilla los campos con «;», comillas o saltos de línea.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildShoppingCsv,
  buildShoppingText,
  shoppingExportFileName
} from "../src/lib/shoppingExport";
import type { ShoppingSectionGroup } from "../src/types";

const groups: ShoppingSectionGroup[] = [
  {
    chain: "Mercadona",
    section: "Legumbres",
    items: [
      {
        foodId: "garbanzos",
        productName: "Garbanzos cocidos",
        chain: "Mercadona",
        section: "Legumbres",
        gramsNeeded: 1200,
        packsNeeded: 2,
        estimatedCost: 2.4,
        availability: "alta",
        alternatives: []
      }
    ]
  },
  {
    chain: "Consum",
    section: "Fruta",
    items: [
      {
        foodId: "platano",
        productName: "Plátano; maduro",
        chain: "Consum",
        section: "Fruta",
        gramsNeeded: 800,
        packsNeeded: 1,
        estimatedCost: 1.05,
        availability: "media",
        alternatives: ["Manzana"]
      }
    ]
  }
];

const meta = { startDateLabel: "9 de diciembre de 2026", endDateLabel: "7 de enero de 2027", people: 1, days: 30 };

describe("buildShoppingText", () => {
  it("lista los grupos con productos, cantidades y precios, y el total", () => {
    const text = buildShoppingText(groups, 3.45, meta);
    assert.match(text, /Lista de la compra/);
    assert.match(text, /Mercadona · Legumbres/);
    assert.match(text, /Garbanzos cocidos/);
    assert.match(text, /1200 g \(2 envases\)/);
    assert.match(text, /2,4 €/);
    assert.match(text, /Total del mes: 3,45 €/);
    assert.match(text, /9 de diciembre de 2026/);
  });

  it("con la lista vacía solo quedan cabecera y total 0", () => {
    const text = buildShoppingText([], 0, meta);
    assert.match(text, /Lista de la compra/);
    assert.match(text, /Total del mes: 0 €/);
    assert.doesNotMatch(text, /Mercadona/);
  });
});

describe("buildShoppingCsv", () => {
  it("cabecera y una fila por producto con «;» y coma decimal", () => {
    const csv = buildShoppingCsv(groups);
    const lines = csv.split("\n");
    assert.equal(lines[0], "producto;cadena;sección;gramos;envases;precio €");
    assert.match(lines[1], /Garbanzos cocidos;Mercadona;Legumbres;1200;2;2,4/);
  });

  it("entrecomilla el producto que lleva «;» en el nombre", () => {
    const csv = buildShoppingCsv(groups);
    assert.match(csv, /"Plátano; maduro";Consum;Fruta;800;1;1,05/);
  });

  it("con la lista vacía solo queda la cabecera", () => {
    assert.equal(buildShoppingCsv([]), "producto;cadena;sección;gramos;envases;precio €");
  });
});

describe("shoppingExportFileName", () => {
  it("lleva la fecha y la extensión según el formato", () => {
    const day = new Date("2026-12-09T10:00:00Z");
    assert.equal(shoppingExportFileName("txt", day), "lista-compra-2026-12-09.txt");
    assert.equal(shoppingExportFileName("csv", day), "lista-compra-2026-12-09.csv");
  });
});
