// Exportar la lista de la compra [0030-B7] (nivel B, propuesta [0026]
// B8, hallazgos C5/G7).
//
// La lista solo vivía en la pantalla (y en «Imprimir»): si se borran
// los datos del navegador, la lista desaparece con el plan. Exportar
// descarga la lista del mes como texto plano o como CSV, sin servicios
// externos y sin costes. Es OTRA cosa que la copia de seguridad de C-e:
// la copia guarda el ESTADO (configuración, días libres, cambios,
// carrito) y esta exportación guarda LA LISTA (productos, cantidades,
// precios). La UI lo dice así para no confundirlas.
//
// El contenido es la lista MENSUAL completa (todos los grupos, con los
// cambios manuales ya aplicados, igual que la vista de Compras), no la
// semana visible: la compra se hace con la lista del mes. El tachado
// de B4 no se exporta (es una marca de trabajo en la pantalla, no
// parte de la lista) y el carrito tampoco (son envases seleccionados,
// no la lista).
//
// El CSV usa «;» como separador y coma decimal (formato español, el
// que abre bien Excel en es-ES) y entrecomilla los campos que llevan
// «;», comillas o salto de línea. Este módulo es puro: construye texto,
// no descarga nada (la descarga vive en la página, mismo patrón que
// downloadBackupText en src/lib/backup.ts).
import { formatNumber } from "./nutrition";
import type { ShoppingSectionGroup } from "../types";

export interface ShoppingExportMeta {
  startDateLabel: string;
  endDateLabel: string;
  people: number;
  days: number;
}

/** Nombre de archivo de la exportación (con la fecha de hoy). */
export function shoppingExportFileName(kind: "txt" | "csv", today: Date = new Date()): string {
  const stamp = today.toISOString().slice(0, 10);
  return `lista-compra-${stamp}.${kind}`;
}

/** Lista mensual como texto plano (productos con cantidades y precios). */
export function buildShoppingText(
  groups: ShoppingSectionGroup[],
  totalCost: number,
  meta: ShoppingExportMeta
): string {
  const lines: string[] = [
    "Lista de la compra — Planificador Saludable",
    `Plan del ${meta.startDateLabel} al ${meta.endDateLabel} · ${meta.days} días · ${meta.people} ${meta.people === 1 ? "persona" : "personas"}`,
    ""
  ];
  for (const group of groups) {
    lines.push(`${group.chain} · ${group.section}`);
    for (const item of group.items) {
      lines.push(
        `  - ${item.productName} — ${formatNumber(item.gramsNeeded)} g (${item.packsNeeded} ${item.packsNeeded === 1 ? "envase" : "envases"}) — ${formatNumber(item.estimatedCost)} €`
      );
    }
    lines.push("");
  }
  lines.push(`Total del mes: ${formatNumber(totalCost)} €`);
  return lines.join("\n");
}

const csvField = (value: string | number): string => {
  const text = String(value);
  return /[;"\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Lista mensual como CSV (separador «;», coma decimal, formato es-ES). */
export function buildShoppingCsv(groups: ShoppingSectionGroup[]): string {
  const lines = ["producto;cadena;sección;gramos;envases;precio €"];
  for (const group of groups) {
    for (const item of group.items) {
      lines.push(
        [
          csvField(item.productName),
          csvField(group.chain),
          csvField(group.section),
          csvField(formatNumber(item.gramsNeeded)),
          csvField(item.packsNeeded),
          csvField(formatNumber(item.estimatedCost))
        ].join(";")
      );
    }
  }
  return lines.join("\n");
}

/** Descarga un texto como archivo (mismo patrón que downloadBackupText). */
export function downloadText(text: string, fileName: string, mimeType: string): void {
  if (typeof document === "undefined" || typeof URL === "undefined") {
    throw new Error("La descarga no está disponible aquí.");
  }
  const blob = new Blob([text], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
