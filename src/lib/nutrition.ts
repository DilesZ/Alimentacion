import { foodMap } from "../data/catalog";
import { LifestyleMode, NutrientKey, NutrientProgress, NutrientSet, RecipeIngredient } from "../types";

export const nutrientLabels: Record<NutrientKey, string> = {
  calories: "Energia",
  protein: "Proteinas",
  carbs: "Hidratos",
  fat: "Grasas",
  fiber: "Fibra",
  vitaminA: "Vitamina A",
  vitaminB12: "Vitamina B12",
  vitaminC: "Vitamina C",
  vitaminD: "Vitamina D",
  vitaminE: "Vitamina E",
  vitaminK: "Vitamina K",
  iron: "Hierro",
  calcium: "Calcio",
  zinc: "Zinc",
  magnesium: "Magnesio"
};

export const nutrientUnits: Record<NutrientKey, string> = {
  calories: "kcal",
  protein: "g",
  carbs: "g",
  fat: "g",
  fiber: "g",
  vitaminA: "mcg",
  vitaminB12: "mcg",
  vitaminC: "mg",
  vitaminD: "mcg",
  vitaminE: "mg",
  vitaminK: "mcg",
  iron: "mg",
  calcium: "mg",
  zinc: "mg",
  magnesium: "mg"
};

export const nutrientKeys = Object.keys(nutrientLabels) as NutrientKey[];

export const emptyNutrients = (): NutrientSet => ({
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fiber: 0,
  vitaminA: 0,
  vitaminB12: 0,
  vitaminC: 0,
  vitaminD: 0,
  vitaminE: 0,
  vitaminK: 0,
  iron: 0,
  calcium: 0,
  zinc: 0,
  magnesium: 0
});

export const defaultDailyTarget = (): NutrientSet => ({
  calories: 2150,
  protein: 95,
  carbs: 280,
  fat: 72,
  fiber: 30,
  vitaminA: 900,
  vitaminB12: 2.4,
  vitaminC: 90,
  vitaminD: 15,
  vitaminE: 15,
  vitaminK: 120,
  iron: 14,
  calcium: 1000,
  zinc: 10,
  magnesium: 400
});

// Objetivos diarios por modo de vida [0020] (por persona y día). Solo
// cambian energía y macros; la fibra (30 g) y los micronutrientes son los
// mismos en todos los modos, sin escalar: se heredan de
// defaultDailyTarget(). Los valores de "pasivo" son exactamente los de
// defaultDailyTarget(), así que el plan por defecto no cambia.
// COHERENCIA MACROS ↔ KCAL [0021]: los gramos de macros suman (4/4/9) el
// objetivo de kcal de cada modo, con redondeo a gramos enteros: pasivo
// 95×4 + 280×4 + 72×9 = 2148 (−2 kcal), poco_activo 2380 exacto, activo
// 2690 exacto y muy_activo 136×4 + 400×4 + 103×9 = 3071 (+1 kcal). Antes
// de [0021] sumaban un 5,7 % menos (p. ej. 2028 en vez de 2150).
const lifestyleEnergyMacros: Record<LifestyleMode, { calories: number; protein: number; carbs: number; fat: number }> = {
  pasivo: { calories: 2150, protein: 95, carbs: 280, fat: 72 },
  poco_activo: { calories: 2380, protein: 105, carbs: 310, fat: 80 },
  activo: { calories: 2690, protein: 119, carbs: 351, fat: 90 },
  muy_activo: { calories: 3070, protein: 136, carbs: 400, fat: 103 }
};

export const lifestyleDailyTarget = (mode: LifestyleMode): NutrientSet => {
  const macros = lifestyleEnergyMacros[mode] ?? lifestyleEnergyMacros.pasivo;
  return { ...defaultDailyTarget(), ...macros };
};

export const addNutrients = (left: NutrientSet, right: NutrientSet): NutrientSet => {
  const total = emptyNutrients();

  for (const key of nutrientKeys) {
    total[key] = round(left[key] + right[key]);
  }

  return total;
};

export const multiplyNutrients = (nutrients: NutrientSet, factor: number): NutrientSet => {
  const scaled = emptyNutrients();

  for (const key of nutrientKeys) {
    scaled[key] = round(nutrients[key] * factor);
  }

  return scaled;
};

export const ingredientsToNutrients = (ingredients: RecipeIngredient[]): NutrientSet => {
  return ingredients.reduce((totals, ingredient) => {
    const food = foodMap[ingredient.foodId];
    if (!food) {
      return totals;
    }

    const ratio = ingredient.grams / 100;
    const contribution = multiplyNutrients(food.nutrientsPer100g, ratio);
    return addNutrients(totals, contribution);
  }, emptyNutrients());
};

export const percentage = (actual: number, target: number): number => {
  if (target === 0) {
    return 0;
  }

  return round((actual / target) * 100);
};

export const buildProgress = (actual: NutrientSet, target: NutrientSet): NutrientProgress[] =>
  nutrientKeys.map((nutrient) => ({
    nutrient,
    actual: round(actual[nutrient]),
    target: round(target[nutrient]),
    percentage: percentage(actual[nutrient], target[nutrient])
  }));

export const formatNumber = (value: number): string => {
  if (value >= 100) {
    return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 }).format(value);
  }

  if (value >= 10) {
    return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(value);
  }

  return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(value);
};

export const round = (value: number): number => Math.round(value * 100) / 100;

// ---------------------------------------------------------------------------
// Omega-3 [0043-L1]
// ---------------------------------------------------------------------------
// El catálogo no guarda omega-3 por alimento: la estimación es externa y
// conservadora (solo los 4 alimentos con ALA relevante del catálogo; el
// resto aporta trazas). Valores USDA por 100 g, los mismos que usan los
// scripts de medidas desde la [0041].
//
// ALA (ácido alfa-linolénico, omega-3 vegetal): AI 1,6 g/día en hombres
// y 1,1 g/día en mujeres (IOM/EFSA). EPA+DHA (omega-3 de cadena larga):
// AI EFSA 250 mg/día en adultos. El ALA NO sustituye al EPA+DHA: la
// conversión ALA→EPA es ~5-10 % y a DHA <1 %. David no come pescado
// (decisión firme desde 2026-12-09), así que sin suplemento el EPA+DHA
// del plan es 0 en todos los modos.
//
// Aceite de algas como ingrediente: NO encaja. El aceite de algas que se
// vende en España es en cápsulas (no hay aceite líquido de cocina a
// precio razonable) y no es un ingrediente de airfryer: no se cocina con
// él ni se espolvorea en una receta. La vía realista es el suplemento
// diario en cápsulas, visible como línea propia del día (pendiente de
// UI), fuera de las recetas. Producto de referencia verificado el
// 2026-12-10 en farmacia online española (Farmacia Barata):
// Omegor Veg (Uga Nutraceuticals), 60 cápsulas por 26,02 €, 1 cápsula
// al día = 250 mg DHA + 125 mg EPA = 375 mg EPA+DHA, 0,43 €/día,
// 13,01 €/mes. Alternativa más barata por mes: IVB Vegan Omega 3+
// Duplo, 36,91 € por 180 cápsulas, 2 al día = 750 mg EPA+DHA,
// 0,41 €/día, 12,30 €/mes. No consta aceite de algas en Mercadona
// (su omega-3 es de pescado, no vegano): se compra en farmacia,
// parafarmacia online o herbolario. El suplemento NO entra en el coste
// de la compra de la app (totalEstimatedCost): se suma aparte y se
// comprueba contra el mismo presupuesto de 250 €/persona (ver
// monthlyCostWithAlgaeOil y test/omega3.test.ts).
export const ALA_PER_100G: Record<string, number> = {
  flaxseed: 22.8,
  chia: 17.8,
  walnuts: 9.1,
  olive_oil: 0.76
};

export const ALA_ADEQUATE_INTAKE_G_PER_DAY = 1.6;
export const EPA_DHA_ADEQUATE_INTAKE_MG_PER_DAY = 250;

export const alaInGrams = (ingredients: RecipeIngredient[]): number =>
  round(
    ingredients.reduce(
      (total, ingredient) => total + ((ALA_PER_100G[ingredient.foodId] ?? 0) * ingredient.grams) / 100,
      0
    )
  );

export interface AlgaeOilSupplement {
  productName: string;
  brand: string;
  capsulesPerPack: number;
  priceEur: number;
  capsulesPerDay: number;
  epaMgPerDay: number;
  dhaMgPerDay: number;
  monthlyCostEur: number;
  whereToBuy: string;
  sourceUrl: string;
  verifiedOn: string;
}

export const ALGAE_OIL_SUPPLEMENT: AlgaeOilSupplement = {
  productName: "Omegor Veg Omega 3 Vegetal",
  brand: "Uga Nutraceuticals",
  capsulesPerPack: 60,
  priceEur: 26.02,
  capsulesPerDay: 1,
  epaMgPerDay: 125,
  dhaMgPerDay: 250,
  monthlyCostEur: 13.01,
  whereToBuy:
    "Farmacia / parafarmacia online en España (verificado en Farmacia Barata); no consta en Mercadona",
  sourceUrl: "https://www.farmaciabarata.es/omega-3/omegorvegomega3vegetal60cap.html",
  verifiedOn: "2026-12-10"
};

export const ALGAE_OIL_ALTERNATIVE: AlgaeOilSupplement = {
  productName: "IVB Vegan Omega 3+ Duplo",
  brand: "IVB Wellness Lab",
  capsulesPerPack: 180,
  priceEur: 36.91,
  capsulesPerDay: 2,
  epaMgPerDay: 250,
  dhaMgPerDay: 500,
  monthlyCostEur: 12.3,
  whereToBuy: "Farmacia / parafarmacia online en España (verificado en Farmacia Market)",
  sourceUrl: "https://www.farmaciamarket.es/ivb-vegan-omega-3-90-90-capsulas-duplo-promocion.html",
  verifiedOn: "2026-12-10"
};

// EPA+DHA diarios que aporta el suplemento de referencia (mg/día).
export const algaeOilEpaDhaMgPerDay = (supplement: AlgaeOilSupplement = ALGAE_OIL_SUPPLEMENT): number =>
  supplement.epaMgPerDay + supplement.dhaMgPerDay;

// Coste mensual total (comida del plan + suplemento diario de algas).
// El suplemento se suma aparte: no es un ingrediente de ninguna receta
// ni entra en totalEstimatedCost del generador.
export const monthlyCostWithAlgaeOil = (
  foodCostEur: number,
  supplement: AlgaeOilSupplement = ALGAE_OIL_SUPPLEMENT
): number => round(foodCostEur + supplement.monthlyCostEur);
