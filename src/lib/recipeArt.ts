// Ilustraciones de plato por receta [0026-C-b].
//
// Cada receta muestra una ilustración SVG determinista en su tarjeta
// (Inicio, Calendario y Recetas, más el detalle de Recetas): un plato
// sobre un degradado del color del hueco, con un pictograma simple del
// ingrediente principal (primer ingrediente de la receta). Sin texto
// dentro de la imagen (el título ya está en la tarjeta), sin URLs
// externas y sin fotos: todo se genera en el build, cero costes.
//
// Decisión documentada (ver docs/tecnica.md [0026-C-b]): fotos CC de
// Wikimedia Commons solo existen para una minoría de platos genéricos
// (tortilla de patatas, hummus, sardinas...) y ninguna se parece al plato
// concreto en airfryer ("Pollo en airfryer con boniato, brócoli y pan");
// curar 117 fotos con licencia, descarga y recorte es trabajo futuro, no
// de esta pieza. La ilustración cubre las 117 recetas por igual.
//
// La paleta por hueco es la misma que `buildRecipeCardSvg` en
// src/data/catalog.ts (galería por pasos); si cambia una, cambia la otra.
import type { MealType, Recipe } from "../types";

const PALETTE: Record<MealType, [string, string]> = {
  desayuno: ["#0f766e", "#2dd4bf"],
  media_manana: ["#2563eb", "#60a5fa"],
  comida: ["#ea580c", "#fb923c"],
  merienda: ["#7c3aed", "#a78bfa"],
  cena: ["#1d4ed8", "#38bdf8"]
};

// Pictogramas: formas simples, sin emoji (los emoji renderizan distinto
// según el sistema y no son accesibles como imagen). Cada pictograma se
// dibuja dentro del plato (centro 400,235; radio interior 128).
export type RecipePictogram =
  | "tostada"
  | "huevo"
  | "garbanzos"
  | "boniato"
  | "pollo"
  | "tofu"
  | "manzana"
  | "platano"
  | "lentejas"
  | "patata"
  | "avena"
  | "pizza"
  | "brocoli"
  | "hummus"
  | "calabaza"
  | "bacon"
  | "generico";

// Ingrediente principal (primer ingrediente de la receta) -> pictograma.
// Solo aparecen los 15 ingredientes que realmente encabezan alguna de
// las recetas. Cualquier otro ingrediente cae en
// "generico" (ensalada): la ilustración nunca falla por un ingrediente
// nuevo. [0036] Los alias de alimentos eliminados (pavo -> pollo,
// salmón -> pescado, pan sin gluten -> tostada) se quitaron con el
// catálogo sin pescado; los pictogramas "pescado" y "sardinas" también
// se eliminaron de la biblioteca (ninguna receta los usa ya).
// [0039] "bacon": dinner-bacon-huevo-patata lo encabeza y caía en el
// genérico; ahora tiene pictograma propio (dos tiras).
const FOOD_PICTOGRAM: Record<string, RecipePictogram> = {
  whole_bread: "tostada",
  egg: "huevo",
  chickpeas: "garbanzos",
  sweet_potato: "boniato",
  chicken: "pollo",
  tofu: "tofu",
  apple: "manzana",
  banana: "platano",
  lentils: "lentejas",
  potato: "patata",
  oats: "avena",
  broccoli: "brocoli",
  hummus: "hummus",
  pumpkin: "calabaza",
  bacon: "bacon"
};

export const recipePictogramForFood = (foodId: string): RecipePictogram =>
  FOOD_PICTOGRAM[foodId] ?? "generico";

export const getRecipeArtPictogram = (recipe: Recipe): RecipePictogram =>
  recipePictogramForFood(recipe.ingredients[0]?.foodId ?? "");

// Cada pictograma es el contenido SVG dentro del plato. Coordenadas
// absolutas sobre viewBox 0 0 800 450 (plato centrado en 400,235).
const PICTOGRAMS: Record<RecipePictogram, string> = {
  tostada: `<g><rect x="338" y="158" width="124" height="150" rx="20" fill="#e8a558" /><rect x="350" y="170" width="100" height="126" rx="14" fill="#f7dcab" /><rect x="382" y="212" width="36" height="26" rx="5" fill="#ffd94d" /><circle cx="372" cy="196" r="5" fill="#d97706" /><circle cx="428" cy="196" r="5" fill="#d97706" /></g>`,
  huevo: `<g><ellipse cx="400" cy="238" rx="108" ry="74" fill="#ffffff" stroke="#e5e7eb" stroke-width="3" /><circle cx="400" cy="238" r="36" fill="#f59e0b" /><circle cx="388" cy="226" r="12" fill="#fbbf24" /></g>`,
  garbanzos: `<g fill="#e0a458"><circle cx="352" cy="198" r="21" /><circle cx="412" cy="188" r="21" /><circle cx="458" cy="222" r="21" /><circle cx="378" cy="252" r="21" /><circle cx="432" cy="258" r="21" /><circle cx="340" cy="242" r="21" /><circle cx="468" cy="196" r="21" /></g><g fill="#a16207"><circle cx="358" cy="192" r="6" /><circle cx="418" cy="182" r="6" /><circle cx="384" cy="246" r="6" /></g>`,
  boniato: `<g><rect x="372" y="140" width="56" height="190" rx="16" fill="#e07b39" transform="rotate(-18 400 235)" /><rect x="372" y="140" width="56" height="190" rx="16" fill="#f59e0b" /><rect x="372" y="140" width="56" height="190" rx="16" fill="#d97742" transform="rotate(18 400 235)" /></g>`,
  pollo: `<g transform="rotate(-24 400 235)"><ellipse cx="388" cy="240" rx="64" ry="50" fill="#d97742" /><ellipse cx="372" cy="228" rx="34" ry="24" fill="#e07b39" /><rect x="442" y="212" width="34" height="12" rx="6" fill="#f5e6d3" transform="rotate(35 459 218)" /><circle cx="478" cy="196" r="11" fill="#f5e6d3" /><circle cx="468" cy="212" r="11" fill="#f5e6d3" /></g>`,
  tofu: `<g><rect x="322" y="182" width="70" height="70" rx="10" fill="#f5efe0" stroke="#d9c9a8" stroke-width="3" /><rect x="404" y="192" width="70" height="70" rx="10" fill="#f5efe0" stroke="#d9c9a8" stroke-width="3" /><rect x="362" y="256" width="70" height="70" rx="10" fill="#efe6cc" stroke="#d9c9a8" stroke-width="3" /></g>`,
  manzana: `<g><circle cx="400" cy="242" r="60" fill="#dc2626" /><ellipse cx="378" cy="222" rx="16" ry="26" fill="#ef4444" opacity="0.7" transform="rotate(-20 378 222)" /><rect x="396" y="168" width="8" height="26" rx="4" fill="#92400e" transform="rotate(8 400 181)" /><ellipse cx="428" cy="176" rx="22" ry="11" fill="#16a34a" transform="rotate(-28 428 176)" /></g>`,
  platano: `<g><path d="M332 296 Q398 168 472 262" fill="none" stroke="#facc15" stroke-width="36" stroke-linecap="round" /><circle cx="332" cy="296" r="10" fill="#92400e" /><circle cx="472" cy="262" r="10" fill="#92400e" /></g>`,
  lentejas: `<g><circle cx="356" cy="191" r="15" fill="#a16207" /><circle cx="400" cy="191" r="15" fill="#92400e" /><circle cx="444" cy="191" r="15" fill="#b45309" /><circle cx="356" cy="235" r="15" fill="#92400e" /><circle cx="400" cy="235" r="15" fill="#a16207" /><circle cx="444" cy="235" r="15" fill="#92400e" /><circle cx="356" cy="279" r="15" fill="#b45309" /><circle cx="400" cy="279" r="15" fill="#92400e" /><circle cx="444" cy="279" r="15" fill="#a16207" /></g>`,
  patata: `<g><circle cx="356" cy="212" r="40" fill="#f2c14e" stroke="#d9a521" stroke-width="3" /><circle cx="448" cy="212" r="40" fill="#f2c14e" stroke="#d9a521" stroke-width="3" /><circle cx="402" cy="268" r="40" fill="#f2c14e" stroke="#d9a521" stroke-width="3" /></g><g fill="#b45309"><circle cx="344" cy="200" r="5" /><circle cx="460" cy="224" r="5" /><circle cx="392" cy="256" r="5" /></g>`,
  avena: `<g><path d="M306 222 A94 64 0 0 0 494 222 Z" fill="#e2e8f0" /><ellipse cx="400" cy="222" rx="94" ry="20" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3" /><ellipse cx="400" cy="222" rx="78" ry="14" fill="#ecd9a7" /><circle cx="372" cy="220" r="8" fill="#7c3aed" /><circle cx="404" cy="224" r="8" fill="#dc2626" /><circle cx="432" cy="218" r="8" fill="#16a34a" /></g>`,
  pizza: `<g><path d="M400 138 L484 306 L316 306 Z" fill="#fbbf24" /><path d="M316 306 L484 306 L484 322 Q400 340 316 322 Z" fill="#d97742" /><circle cx="400" cy="212" r="13" fill="#dc2626" /><circle cx="372" cy="266" r="13" fill="#dc2626" /><circle cx="430" cy="266" r="13" fill="#dc2626" /><circle cx="404" cy="252" r="7" fill="#16a34a" /></g>`,
  brocoli: `<g><rect x="344" y="248" width="16" height="52" rx="7" fill="#16a34a" /><rect x="392" y="252" width="16" height="52" rx="7" fill="#16a34a" /><rect x="440" y="248" width="16" height="52" rx="7" fill="#16a34a" /><circle cx="352" cy="216" r="36" fill="#22c55e" /><circle cx="400" cy="204" r="38" fill="#4ade80" /><circle cx="448" cy="216" r="36" fill="#22c55e" /></g><g fill="#15803d"><circle cx="340" cy="204" r="6" /><circle cx="412" cy="192" r="6" /><circle cx="458" cy="206" r="6" /></g>`,
  hummus: `<g><path d="M296 218 A104 62 0 0 0 504 218 Z" fill="#f5e6c8" /><ellipse cx="400" cy="218" rx="104" ry="20" fill="#fff7e6" stroke="#e5d3a8" stroke-width="3" /><ellipse cx="400" cy="218" rx="86" ry="14" fill="#f0dcae" /><path d="M360 218 q20 -8 40 0 t40 0" fill="none" stroke="#e0a458" stroke-width="4" stroke-linecap="round" /><circle cx="380" cy="214" r="5" fill="#dc2626" /><circle cx="424" cy="220" r="5" fill="#dc2626" /></g>`,
  calabaza: `<g><path d="M400 148 L470 300 L330 300 Z" fill="#f97316" /><path d="M400 168 L448 292 L352 292 Z" fill="#fb923c" /><ellipse cx="400" cy="252" rx="8" ry="14" fill="#fde68a" /><ellipse cx="382" cy="272" rx="7" ry="12" fill="#fde68a" transform="rotate(-15 382 272)" /><ellipse cx="418" cy="272" rx="7" ry="12" fill="#fde68a" transform="rotate(15 418 272)" /></g>`,
  bacon: `<g><g transform="rotate(-8 400 215)"><rect x="306" y="196" width="188" height="34" rx="17" fill="#dc2626" /><rect x="306" y="208" width="188" height="10" rx="5" fill="#fca5a5" /></g><g transform="rotate(6 400 265)"><rect x="306" y="248" width="188" height="34" rx="17" fill="#b91c1c" /><rect x="306" y="260" width="188" height="10" rx="5" fill="#fca5a5" /></g></g>`,
  // Genérico (ensalada): el fallback cuando el ingrediente principal no
  // tiene pictograma propio. Nunca se ve un rectángulo vacío ni un plato
  // sin nada.
  generico: `<g><ellipse cx="360" cy="220" rx="52" ry="34" fill="#22c55e" transform="rotate(-24 360 220)" /><ellipse cx="440" cy="212" rx="52" ry="34" fill="#4ade80" transform="rotate(18 440 212)" /><ellipse cx="400" cy="268" rx="56" ry="32" fill="#16a34a" transform="rotate(-6 400 268)" /><circle cx="380" cy="232" r="13" fill="#dc2626" /><circle cx="428" cy="246" r="13" fill="#dc2626" /><circle cx="404" cy="206" r="10" fill="#f59e0b" /></g>`
};

// Comer fuera [0024]: la receta es sintética (no está en el catálogo) y
// el plato no es uno concreto (chino, Burger King, Telepizza o
// personalizado). La ilustración es una bolsa de comida para llevar:
// honesta (no finge un plato que no es) y distinta de cualquier receta.
const EAT_OUT_MARKUP = `<g><path d="M336 176 L464 176 L452 332 L348 332 Z" fill="#e8dcc3" stroke="#c9b896" stroke-width="3" /><rect x="336" y="164" width="128" height="24" rx="8" fill="#d9c9a8" /><path d="M372 176 q0 -26 28 -26 q28 0 28 26" fill="none" stroke="#92400e" stroke-width="6" stroke-linecap="round" /></g>`;

const encodeSvg = (svg: string) => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

// Tenedor y cuchillo flanqueando el plato (mismo lenguaje que las
// ilustraciones de página de media.ts): decorativos, sin texto.
//
// [0042] Los dos cubiertos viven DENTRO de la ventana del recorte
// cuadrado de la miniatura de Inicio: esa miniatura es 1:1 (56 px en
// escritorio, 48 px en móvil) con object-fit: cover sobre este lienzo
// de 800×450, así que solo se ve la franja central x ∈ [175, 625].
// Antes el tenedor (x 162–189) y el cuchillo (x 604–630) quedaban
// partidos por ese recorte y dejaban una franja blanca en los bordes
// verticales de la miniatura, que se leía como el cuadrado recortado
// por el borde de la tarjeta (defecto preexistente desde [0026-C-b]:
// la tarjeta no recorta nada, la miniatura está entera dentro, con
// 13 px de margen en escritorio y 11 px en móvil). El tenedor va a
// x 210–237 y el cuchillo a x 563–589: enteros dentro de la ventana,
// sin tocar el plato (x 252–548) y simétricos respecto a su centro
// (400). En las vistas 16:9 (galería de pasos, detalle, Calendario)
// no hay recorte y la cubertería solo se acerca 48 px al plato.
const CUTLERY = `<g fill="rgba(255,255,255,0.75)"><rect x="210" y="196" width="7" height="46" rx="3.5" /><rect x="220" y="196" width="7" height="46" rx="3.5" /><rect x="230" y="196" width="7" height="46" rx="3.5" /><rect x="210" y="236" width="27" height="14" rx="5" /><rect x="217" y="250" width="13" height="104" rx="6.5" /></g><g fill="rgba(255,255,255,0.75)"><path d="M573 192 L589 192 L589 262 Q589 284 575 284 L569 284 Q563 262 569 240 L569 208 Q569 196 573 192 Z" /><rect x="570" y="284" width="13" height="70" rx="6.5" /></g>`;

const buildPlateSvg = (mealType: MealType, inner: string, extra = ""): string => {
  const [primary, secondary] = PALETTE[mealType];
  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${primary}" />
          <stop offset="100%" stop-color="${secondary}" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)" />
      <circle cx="690" cy="70" r="60" fill="rgba(255,255,255,0.16)" />
      <circle cx="110" cy="390" r="80" fill="rgba(255,255,255,0.10)" />
      <ellipse cx="400" cy="398" rx="155" ry="16" fill="rgba(0,0,0,0.14)" />
      <circle cx="400" cy="235" r="148" fill="#ffffff" />
      <circle cx="400" cy="235" r="132" fill="none" stroke="#e5e7eb" stroke-width="3" />
      ${inner}
      ${CUTLERY}
      ${extra}
    </svg>
  `);
};

// Miniatura de paso [0034]: la misma ilustración de plato que la
// tarjeta, con el número de paso grande en una pastilla (círculo blanco
// con el dígito en el color del hueco) y SIN el texto del paso. La
// galería de la C-c dibujaba el título y el texto del paso en fuente
// 30 sobre un lienzo de 1280 px, que a 112 px de ancho se volvía
// microtexto ilegible (~2,6 px) e idéntico en los 4 pasos: las 4
// miniaturas de un mismo detalle no se distinguían entre sí (defecto
// conocido de la C-c, visto de nuevo en la comprobación visual de
// [0033]). El número es lo que distingue cada paso a simple vista; la
// ilustración del plato es la misma en los 4 porque es el mismo plato.
// El detalle añade además el número en HTML junto a la miniatura, y el
// modo cocina ya muestra «Paso X de N» en grande.
export const getStepArt = (mealType: MealType, firstFoodId: string, stepNumber: number): string => {
  const [primary] = PALETTE[mealType];
  const badge = `<g><circle cx="94" cy="82" r="56" fill="#ffffff" /><circle cx="94" cy="82" r="56" fill="none" stroke="${primary}" stroke-width="6" /><text x="94" y="82" text-anchor="middle" dominant-baseline="central" font-size="76" font-family="Arial, sans-serif" font-weight="800" fill="${primary}">${stepNumber}</text></g>`;
  return buildPlateSvg(mealType, PICTOGRAMS[recipePictogramForFood(firstFoodId)], badge);
};

// Caché por (hueco, pictograma): la misma receta genera la misma
// ilustración en Inicio, Calendario y Recetas sin re-codificar el SVG en
// cada render (117 tarjetas en Recetas). Pura y determinista: sin Date,
// sin Math.random, sin red.
const cache = new Map<string, string>();

export const getRecipeCardArt = (recipe: Recipe): string => {
  const key = `recipe:${recipe.id}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const art = buildPlateSvg(recipe.mealType, PICTOGRAMS[getRecipeArtPictogram(recipe)]);
  cache.set(key, art);
  return art;
};

export const getEatOutCardArt = (mealType: MealType): string => {
  const key = `eat-out:${mealType}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const art = buildPlateSvg(mealType, EAT_OUT_MARKUP);
  cache.set(key, art);
  return art;
};
