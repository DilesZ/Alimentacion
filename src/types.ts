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
}
