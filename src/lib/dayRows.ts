// Filas compactas del día en Inicio [0026-C-d].
//
// El diario estilo MyFitnessPal: una fila por hueco de comida
// (desayuno, media mañana, comida, merienda, cena) con «nombre · ración · kcal» en la
// primera línea y macros en la segunda, en vez de las 4 tarjetas grandes
// de .meal-card. Este módulo es el modelo puro de la fila: a partir de la
// entrada del día (ya con los cambios manuales aplicados, como la usa
// HomePage) construye exactamente lo que la fila muestra, sin tocar el
// generador ni las recetas. Que sea puro permite probar que la fila no
// pierde información respecto a la tarjeta: misma receta, mismas kcal,
// mismos macros (ver test/dayRows.test.ts).
//
// Qué lleva cada fila (decisión de diseño, la propuesta no lo cerraba):
// - Miniatura de 56 px con la misma ilustración de plato de [0026-C-b]
//   (mismo data URI que la tarjeta: ni un byte nuevo, sin URLs externas).
//   Para comer fuera, la bolsa para llevar de [0026-C-b].
// - Primera línea: etiqueta del hueco, título (enlace al detalle en
//   Recetas), ración y kcal por persona, estas últimas a la derecha.
// - Segunda línea: ventana horaria del hueco, proteína, hidratos,
//   grasas y minutos de preparación. [0037] La ventana («10:30–13:00»)
//   va primera en la línea: es la misma que gobierna «Ahora toca»
//   (MEAL_WINDOWS en nextMeal.ts, única fuente de verdad), para que se
//   vea a qué hora va cada comida y por qué toca esa. También en comer
//   fuera: la ventana es del hueco, no de la receta, y el día libre
//   también se come a su hora.
// - Distintivos solo de estado o dieta: «Comer fuera», «Cambiada a mano»,
//   «Vegetariano», «Sin gluten». La pastilla «Airfryer» NO se repite en
//   cada fila: las 68 recetas la llevan y el encabezado de la sección ya
//   dice «Todas se cocinan en airfryer» una sola vez.
// - La lista de ingredientes (máx. 4 + «+N más») NO va en la fila: es lo
//   que hace compacta la fila y sigue a un clic en el detalle de la
//   receta, donde están los ingredientes completos y los pasos.
// - Sin el glifo «·» en ninguna cadena de este módulo: la separación
//   entre datos la hace el CSS (flex con gap), así que el separador no
//   puede quedar colgando al final de una línea ni encabezando la
//   siguiente (defecto H11 de la propuesta, arrastrado desde [0022]/[0023]
//   por el .meta-item con nowrap). En la fila no hay nada que pueda
//   colgar: la línea solo parte ENTRE datos completos.
// - «Qué toca ahora» NO es de esta pieza (es A2 del nivel A): no se
//   añade ninguna marca de siguiente comida ni de comida hecha.
import { mealLabels } from "../data/catalog";
import { isEatOutRecipe } from "./generator";
import { mealTimeWindow } from "./nextMeal";
import { getEatOutCardArt, getRecipeCardArt } from "./recipeArt";
import type { DayPlan, MealType, Recipe } from "../types";

// Comer fuera [0024]: solo comida o cena pueden ser un día libre.
export const EAT_OUT_MEAL_TYPES: MealType[] = ["comida", "cena"];

export interface DayRow {
  mealType: MealType;
  slotLabel: string;
  recipeId: string;
  title: string;
  servings: number;
  servingLabel: string;
  caloriesPerPerson: number;
  proteinPerPerson: number;
  carbsPerPerson: number;
  fatPerPerson: number;
  // Minutos de preparación; null en comer fuera (la receta sintética
  // tiene 0 minutos y la tarjeta antigua tampoco los mostraba).
  preparationMinutes: number | null;
  // Ventana horaria del hueco («10:30–13:00», desde MEAL_WINDOWS en
  // nextMeal.ts): se muestra en la segunda línea de la fila [0037].
  timeWindow: string;
  isEatOut: boolean;
  isSwapped: boolean;
  isVegetarian: boolean;
  isGlutenFree: boolean;
  // Miniatura de la fila: ilustración de plato o bolsa de comer fuera.
  art: string;
  // Solo comida y cena pueden marcarse como comer fuera (en Calendario,
  // como hasta ahora: Inicio no marca días libres, solo enlaza).
  canEatOut: boolean;
  // Recetas elegibles para «Cambiar» en este hueco, sin la actual.
  swapCandidateIds: string[];
  swapAvailable: boolean;
}

export const servingLabel = (servings: number): string =>
  servings === 1 ? "1 ración" : `${servings} raciones`;

export interface BuildDayRowsOptions {
  people: number;
  overrides: Record<string, string>;
  allowedByMeal: Record<MealType, Recipe[]>;
}

export function buildDayRows(day: DayPlan, options: BuildDayRowsOptions): DayRow[] {
  const people = options.people > 0 ? options.people : 1;
  return day.meals.map((meal) => {
    const tags = meal.recipe.tags.join(" ").toLowerCase();
    const isEatOut = isEatOutRecipe(meal.recipe);
    const candidates = (options.allowedByMeal[meal.mealType] ?? []).filter(
      (recipe) => recipe.id !== meal.recipe.id
    );
    return {
      mealType: meal.mealType,
      slotLabel: mealLabels[meal.mealType],
      recipeId: meal.recipe.id,
      title: meal.recipe.title,
      servings: meal.recipe.servings,
      servingLabel: servingLabel(meal.recipe.servings),
      caloriesPerPerson: meal.nutrients.calories / people,
      proteinPerPerson: meal.nutrients.protein / people,
      carbsPerPerson: meal.nutrients.carbs / people,
      fatPerPerson: meal.nutrients.fat / people,
      preparationMinutes: isEatOut ? null : meal.recipe.preparationMinutes,
      timeWindow: mealTimeWindow(meal.mealType),
      isEatOut,
      isSwapped: Boolean(options.overrides[`${day.day}:${meal.mealType}`]),
      isVegetarian: tags.includes("vegano") || tags.includes("vegan") || tags.includes("vegetariano"),
      isGlutenFree:
        tags.includes("sin gluten") || tags.includes("sin_gluten") || tags.includes("gluten-free"),
      art: isEatOut ? getEatOutCardArt(meal.mealType) : getRecipeCardArt(meal.recipe),
      canEatOut: EAT_OUT_MEAL_TYPES.includes(meal.mealType),
      swapCandidateIds: candidates.map((recipe) => recipe.id),
      swapAvailable: !isEatOut && candidates.length > 0
    };
  });
}
