export type MealType =
  | "desayuno"
  | "media_manana"
  | "comida"
  | "merienda"
  | "cena";

export type DietPreference = "vegetariano" | "vegano" | "sin_gluten";

// Modo de vida [0020]: nivel de actividad física habitual. Determina el
// objetivo diario de energía y macros (ver lifestyleDailyTarget en
// src/lib/nutrition.ts) y el sesgo de ordenación de recetas (ver
// sortRecipesByLifestyle en src/lib/generator.ts). El modo por defecto es
// "pasivo", que reproduce exactamente el objetivo anterior (2150 kcal).
export type LifestyleMode = "pasivo" | "poco_activo" | "activo" | "muy_activo";

export interface LifestyleModeInfo {
  label: string;
  description: string;
}

export const LIFESTYLE_MODES: Record<LifestyleMode, LifestyleModeInfo> = {
  pasivo: {
    label: "Pasivo / Sedentario",
    description: "Sin ejercicio, trabajo de despacho"
  },
  poco_activo: {
    label: "Poco activo",
    description: "Paseos y 1-2 días de ejercicio ligero a la semana"
  },
  activo: {
    label: "Activo",
    description: "Ejercicio 3-5 días a la semana"
  },
  muy_activo: {
    label: "Muy activo",
    description: "Entrenamiento intenso casi a diario"
  }
};
// Comer fuera [0024]: un día libre es una comida (solo comida o cena)
// sustituida por una comida fuera de casa (chino, Burger King, Telepizza
// o personalizada). La comida externa aporta SOLO kcal al plan: sus macros
// y micros no se estiman (quedan a 0) y la UI lo indica. El resto del mes
// se reequilibra para que el total mensual siga siendo el objetivo (ver
// generateMonthlyPlan en src/lib/generator.ts).
export type EatOutMealType = "comida" | "cena";
export type EatOutPresetId = "chino" | "burger_king" | "telepizza" | "personalizado";

export interface EatOutPreset {
  label: string;
  calories: number; // kcal por persona
}

export const EAT_OUT_PRESETS: Record<Exclude<EatOutPresetId, "personalizado">, EatOutPreset> = {
  chino: { label: "Chino", calories: 900 },
  burger_king: { label: "Burger King", calories: 1100 },
  telepizza: { label: "Telepizza", calories: 1000 }
};

export interface EatOutDay {
  day: number; // 1..days del plan
  mealType: EatOutMealType;
  preset: EatOutPresetId;
  calories: number; // kcal por persona
}

// Kcal por persona de un día libre personalizado: fuera de este rango se
// recorta al límite más cercano (ver sanitizeEatOuts).
export const EAT_OUT_MIN_KCAL = 300;
export const EAT_OUT_MAX_KCAL = 2500;
// Suelo del reequilibrio [0024]: el objetivo diario reequilibrado no baja
// de 1500 kcal/persona/día. Si el suelo impide compensar del todo el
// exceso de los días libres, el mes queda por encima del objetivo y la UI
// lo muestra ("te pasas X kcal en el mes").
export const EAT_OUT_REBALANCE_FLOOR_KCAL = 1500;

export const EAT_OUT_STORAGE_KEY = "alimentacion:eat-out-v1";

export type RecipeDifficulty = "facil" | "media";

export type NutrientKey =
  | "calories"
  | "protein"
  | "carbs"
  | "fat"
  | "fiber"
  | "vitaminA"
  | "vitaminB12"
  | "vitaminC"
  | "vitaminD"
  | "vitaminE"
  | "vitaminK"
  | "iron"
  | "calcium"
  | "zinc"
  | "magnesium";

export type NutrientSet = Record<NutrientKey, number>;

export interface SupermarketProduct {
  chain: "Mercadona" | "Consum";
  storeLabel: string;
  locality: string;
  section: string;
  price: number;
  packSizeGrams: number;
  availability: "alta" | "media";
  url?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  tags: string[];
  allergens: string[];
  nutrientsPer100g: NutrientSet;
  supermarkets: SupermarketProduct[];
  alternativeIds: string[];
}

export interface RecipeIngredient {
  foodId: string;
  grams: number;
  optional?: boolean;
}

export interface RecipeStepMedia {
  id: string;
  title: string;
  image: string;
  alt: string;
}

export interface RecipeVideoConfig {
  searchQuery: string;
  youtubeVideoId?: string;
  fallbackImage: string;
  transcript: string[];
}

export interface RecipeVideoMetadata {
  title: string;
  authorName: string;
  providerName: string;
  thumbnailUrl: string;
}

export interface RecipeBudgetInsight {
  estimatedCost: number;
  costPerServing: number;
  recommendedForBudget: boolean;
  monthlyFriendly: boolean;
  expensiveAlternatives: string[];
}

export interface Recipe {
  id: string;
  title: string;
  mealType: MealType;
  servings: number;
  difficulty: RecipeDifficulty;
  preparationMinutes: number;
  tags: string[];
  cuisine: string;
  summary: string;
  steps: string[];
  ingredients: RecipeIngredient[];
  gallery: RecipeStepMedia[];
  video: RecipeVideoConfig;
  budget: RecipeBudgetInsight;
  // [0039] Modos de vida a los que va dirigida la receta. Sin este campo
  // la receta vale para todos los modos; con él, solo para los listados.
  // Las recetas densas ("alta-energia") solo existen para activo y
  // muy_activo: son las que permiten llegar a 2690/3070 kcal sin tocar
  // el plan de Pasivo (que no debe moverse) ni el de Poco activo.
  lifestyles?: LifestyleMode[];
}

export interface Restrictions {
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  allergies: string[];
}

export interface GeneratorInput {
  people: number;
  days: 30 | 31;
  monthlyBudget: number;
  restrictions: Restrictions;
  preferences: string[];
  lifestyle: LifestyleMode;
}

export interface MealPlanEntry {
  mealType: MealType;
  recipe: Recipe;
  scaledIngredients: RecipeIngredient[];
  nutrients: NutrientSet;
  notes: string[];
}

export interface DayPlan {
  day: number;
  meals: MealPlanEntry[];
  totals: NutrientSet;
}

export interface ShoppingListItem {
  foodId: string;
  productName: string;
  chain: "Mercadona" | "Consum";
  section: string;
  gramsNeeded: number;
  packsNeeded: number;
  estimatedCost: number;
  availability: "alta" | "media";
  alternatives: string[];
  url?: string;
}

export interface ShoppingSectionGroup {
  chain: "Mercadona" | "Consum";
  section: string;
  items: ShoppingListItem[];
}

export interface WeeklyShoppingPlan {
  week: number;
  startDay: number;
  endDay: number;
  shoppingList: ShoppingSectionGroup[];
  estimatedCost: number;
  reuseHighlights: string[];
  wasteTips: string[];
}

export interface NutrientProgress {
  nutrient: NutrientKey;
  target: number;
  actual: number;
  percentage: number;
}

export interface MonthlyPlan {
  input: GeneratorInput;
  days: DayPlan[];
  dailyTarget: NutrientSet;
  monthlyTarget: NutrientSet;
  monthlyTotals: NutrientSet;
  nutrientProgress: NutrientProgress[];
  shoppingList: ShoppingSectionGroup[];
  weeklyShopping: WeeklyShoppingPlan[];
  totalEstimatedCost: number;
  budgetStatus: "dentro" | "ajustado" | "excedido";
  // Días libres [0024]: los días libres saneados que se aplicaron al
  // generar este plan (pueden ser menos que los guardados si alguno era
  // inválido: día fuera de rango, comida que no es comida/cena...).
  eatOuts: EatOutDay[];
  // Objetivo diario de kcal POR PERSONA usado para cada día (longitud =
  // input.days). Sin días libres es el objetivo del modo de vida todos
  // los días; con días libres, los días posteriores a cada día libre bajan
  // (o suben, si el día libre fue más ligero que lo planeado) para que el
  // total mensual siga siendo el objetivo. Con suelo de 1500 (ver
  // EAT_OUT_REBALANCE_FLOOR_KCAL).
  dailyTargetsPerPerson: number[];
}
