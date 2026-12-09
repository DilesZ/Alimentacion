import {
  FoodItem,
  MealType,
  NutrientSet,
  Recipe,
  RecipeBudgetInsight,
  RecipeStepMedia,
  RecipeVideoConfig
} from "../types";
import { getStepArt } from "../lib/recipeArt";

const zeroNutrients: NutrientSet = {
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
};

const n = (values: Partial<NutrientSet>): NutrientSet => ({
  ...zeroNutrients,
  ...values
});

const product = (
  chain: "Mercadona" | "Consum",
  section: string,
  price: number,
  packSizeGrams: number,
  availability: "alta" | "media" = "alta",
  mercadonaUrl?: string
) => ({
  chain,
  storeLabel: `${chain} Paiporta`,
  locality: "Paiporta, Valencia",
  section,
  price,
  packSizeGrams,
  availability,
  url: mercadonaUrl
});

export const mealLabels: Record<MealType, string> = {
  desayuno: "Desayuno",
  media_manana: "Media mañana",
  comida: "Comida",
  merienda: "Merienda",
  cena: "Cena"
};

export const foods: FoodItem[] = [
  {
    id: "oats",
    name: "Copos de avena integral",
    category: "cereales",
    tags: ["vegetariano"],
    allergens: ["gluten"],
    nutrientsPer100g: n({ calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9, fiber: 10.6, iron: 4.7, zinc: 4, magnesium: 177, vitaminB12: 0, vitaminE: 0.4 }),
    supermarkets: [product("Mercadona", "Cereales y desayuno", 2.1, 500, "alta", "https://tienda.mercadona.es/product/86368/copos-avena-hacendado-paquete"), product("Consum", "Desayuno y galletas", 1.95, 500)],
    alternativeIds: ["brown_rice"]
  },
  {
    id: "greek_yogurt",
    name: "Yogur griego natural",
    category: "lacteos",
    tags: ["vegetariano", "sin_gluten"],
    allergens: ["lactosa"],
    nutrientsPer100g: n({ calories: 97, protein: 9, carbs: 3.9, fat: 5, calcium: 120, vitaminB12: 0.5, vitaminA: 40, zinc: 0.6, magnesium: 11 }),
    supermarkets: [product("Mercadona", "Refrigerados", 2.2, 1000, "alta", "https://tienda.mercadona.es/product/20512/yogur-griego-natural-hacendado-bote"), product("Consum", "Yogures y postres", 2.1, 500)],
    alternativeIds: ["soy_milk"]
  },
  {
    id: "soy_milk",
    name: "Bebida de soja fortificada",
    category: "bebidas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: ["soja"],
    nutrientsPer100g: n({ calories: 45, protein: 3.2, carbs: 2.5, fat: 2, calcium: 120, vitaminB12: 0.38, vitaminD: 1.2, vitaminA: 60, vitaminE: 0.9 }),
    supermarkets: [product("Mercadona", "Bebidas vegetales", 1.35, 1000, "alta", "https://tienda.mercadona.es/product/29314/bebida-soja-0-azucares-hacendado-brick"), product("Consum", "Bebidas vegetales", 1.49, 1000)],
    alternativeIds: ["greek_yogurt"]
  },
  {
    id: "whole_bread",
    name: "Pan integral",
    category: "panaderia",
    tags: ["vegetariano"],
    allergens: ["gluten"],
    nutrientsPer100g: n({ calories: 247, protein: 8.8, carbs: 41, fat: 3.4, fiber: 7, iron: 2.7, magnesium: 82, zinc: 1.2 }),
    supermarkets: [product("Mercadona", "Panadería", 1.5, 350, "alta", "https://tienda.mercadona.es/product/12049.1/pan-integral-trigo-100"), product("Consum", "Panadería", 1.75, 400)],
    alternativeIds: ["gluten_free_bread"]
  },
  {
    id: "gluten_free_bread",
    name: "Pan sin gluten",
    category: "panaderia",
    tags: ["vegetariano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 265, protein: 5, carbs: 48, fat: 5, fiber: 6, iron: 1.5, magnesium: 28 }),
    supermarkets: [product("Mercadona", "Panadería", 2.85, 300, "alta", "https://tienda.mercadona.es/product/82735/hogaza-sin-gluten-cortada-paquete"), product("Consum", "Especialidades sin gluten", 3.05, 300)],
    alternativeIds: ["whole_bread"]
  },
  {
    id: "egg",
    name: "Huevo",
    category: "proteinas",
    tags: ["vegetariano", "sin_gluten"],
    allergens: ["huevo"],
    nutrientsPer100g: n({ calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5, vitaminA: 140, vitaminB12: 1.1, vitaminD: 2.2, vitaminE: 1.1, iron: 1.8, zinc: 1.1 }),
    supermarkets: [product("Mercadona", "Huevos", 3.55, 600, "alta", "https://tienda.mercadona.es/product/30167/huevos-tamanos-diferentes-paquete")],
    alternativeIds: ["tofu"]
  },
  {
    id: "avocado",
    name: "Aguacate",
    category: "frutas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 160, protein: 2, carbs: 8.5, fat: 14.7, fiber: 6.7, vitaminE: 2.1, vitaminK: 21, magnesium: 29 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 2.99, 500, "alta", "https://tienda.mercadona.es/product/3830/aguacate-pieza"), product("Consum", "Frutas y verduras", 3.1, 500)],
    alternativeIds: ["olive_oil"]
  },
  {
    id: "banana",
    name: "Plátano",
    category: "frutas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6, vitaminC: 8.7, vitaminB12: 0, magnesium: 27 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 1.55, 1000, "alta", "https://tienda.mercadona.es/product/3824/banana-pieza"), product("Consum", "Frutas y verduras", 1.85, 1000)],
    alternativeIds: ["orange", "kiwi"]
  },
  {
    id: "orange",
    name: "Naranja",
    category: "frutas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1, fiber: 2.4, vitaminC: 53, calcium: 40, vitaminA: 11 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 1.85, 1000, "alta", "https://tienda.mercadona.es/product/3235/naranja-mesa-pieza"), product("Consum", "Frutas y verduras", 2.25, 1000)],
    alternativeIds: ["kiwi", "banana"]
  },
  {
    id: "kiwi",
    name: "Kiwi",
    category: "frutas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 61, protein: 1.1, carbs: 14.7, fat: 0.5, fiber: 3, vitaminC: 92.7, vitaminE: 1.5, vitaminK: 40, magnesium: 17 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 3.25, 500, "alta", "https://tienda.mercadona.es/product/3820/kiwi-verde-pieza"), product("Consum", "Frutas y verduras", 2.95, 500)],
    alternativeIds: ["orange"]
  },
  {
    id: "almonds",
    name: "Almendras naturales",
    category: "frutos_secos",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: ["frutos secos"],
    nutrientsPer100g: n({ calories: 579, protein: 21.2, carbs: 21.7, fat: 49.9, fiber: 12.5, vitaminE: 25.6, calcium: 269, iron: 3.7, zinc: 3.1, magnesium: 270 }),
    supermarkets: [product("Mercadona", "Frutos secos", 2.55, 200, "alta", "https://tienda.mercadona.es/product/23575/almendra-natural-hacendado-sin-piel-paquete"), product("Consum", "Frutos secos", 2.7, 200)],
    alternativeIds: ["chia"]
  },
  {
    id: "chia",
    name: "Semillas de chía",
    category: "semillas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 486, protein: 16.5, carbs: 42.1, fat: 30.7, fiber: 34.4, calcium: 631, iron: 7.7, zinc: 4.6, magnesium: 335 }),
    supermarkets: [product("Mercadona", "Semillas y superalimentos", 2.45, 250, "alta", "https://tienda.mercadona.es/product/5464/semillas-chia-hacendado-paquete"), product("Consum", "Dietéticos", 2.7, 250)],
    alternativeIds: ["almonds"]
  },
  {
    id: "spinach",
    name: "Espinaca fresca",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, vitaminA: 469, vitaminC: 28, vitaminE: 2, vitaminK: 483, iron: 2.7, calcium: 99, magnesium: 79 }),
    supermarkets: [product("Mercadona", "Verduras refrigeradas", 1.55, 300, "alta", "https://tienda.mercadona.es/product/69730/espinacas-cortadas-paquete"), product("Consum", "Verduras refrigeradas", 1.65, 300)],
    alternativeIds: ["broccoli"]
  },
  {
    id: "broccoli",
    name: "Brócoli",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 34, protein: 2.8, carbs: 6.6, fat: 0.4, fiber: 2.6, vitaminA: 31, vitaminC: 89, vitaminK: 102, calcium: 47, iron: 0.7, magnesium: 21 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 1.9, 500, "alta", "https://tienda.mercadona.es/product/69580/brocoli-pieza"), product("Consum", "Frutas y verduras", 2.05, 500)],
    alternativeIds: ["spinach"]
  },
  {
    id: "lentils",
    name: "Lentejas cocidas",
    category: "legumbres",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 7.9, iron: 3.3, zinc: 1.3, magnesium: 36 }),
    supermarkets: [product("Mercadona", "Legumbres cocidas", 0.9, 570, "alta", "https://tienda.mercadona.es/product/26030/lenteja-cocida-hacendado-tarro"), product("Consum", "Conservas vegetales", 1.05, 400)],
    alternativeIds: ["chickpeas", "tofu"]
  },
  {
    id: "chickpeas",
    name: "Garbanzos cocidos",
    category: "legumbres",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6, fiber: 7.6, iron: 2.9, zinc: 1.5, magnesium: 48, calcium: 49 }),
    supermarkets: [product("Mercadona", "Legumbres cocidas", 0.85, 570, "alta", "https://tienda.mercadona.es/product/26029/garbanzo-cocido-hacendado-tarro"), product("Consum", "Conservas vegetales", 1.09, 400)],
    alternativeIds: ["lentils", "tofu"]
  },
  {
    id: "quinoa",
    name: "Quinoa cocida",
    category: "cereales",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 120, protein: 4.4, carbs: 21.3, fat: 1.9, fiber: 2.8, iron: 1.5, zinc: 1.1, magnesium: 64 }),
    supermarkets: [product("Mercadona", "Arroces y quinoa", 1.4, 250, "alta", "https://tienda.mercadona.es/product/22278/quinoa-cocida-blanca-roja-sabroz-brillante-pack-2"), product("Consum", "Dietéticos", 2.85, 250)],
    alternativeIds: ["brown_rice"]
  },
  {
    id: "brown_rice",
    name: "Arroz integral cocido",
    category: "cereales",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 123, protein: 2.7, carbs: 25.6, fat: 1, fiber: 1.8, iron: 0.6, magnesium: 44, zinc: 0.8 }),
    supermarkets: [product("Mercadona", "Arroces", 1.65, 1000, "alta", "https://tienda.mercadona.es/product/5184/arroz-integral-largo-hacendado-paquete"), product("Consum", "Arroces", 1.7, 500)],
    alternativeIds: ["quinoa", "oats"]
  },
  {
    id: "salmon",
    name: "Salmón fresco",
    category: "pescado",
    tags: ["sin_gluten"],
    allergens: ["pescado"],
    nutrientsPer100g: n({ calories: 208, protein: 20, carbs: 0, fat: 13, vitaminD: 10, vitaminB12: 3.2, vitaminE: 2, iron: 0.8, zinc: 0.6, magnesium: 27 }),
    supermarkets: [product("Mercadona", "Pescadería", 5.8, 300, "alta", "https://tienda.mercadona.es/product/87204/filete-salmon-bandeja"), product("Consum", "Pescadería", 6.15, 300)],
    alternativeIds: ["sardines", "chicken"]
  },
  {
    id: "sardines",
    name: "Sardinas en conserva",
    category: "pescado",
    tags: ["sin_gluten"],
    allergens: ["pescado"],
    nutrientsPer100g: n({ calories: 208, protein: 24.6, carbs: 0, fat: 11.5, vitaminD: 4.8, vitaminB12: 8.9, calcium: 382, iron: 2.9, zinc: 1.3, magnesium: 39 }),
    supermarkets: [product("Mercadona", "Conservas de pescado", 2.3, 120, "alta", "https://tienda.mercadona.es/product/18252/sardinas-aceite-oliva-hacendado-pack-2"), product("Consum", "Conservas de pescado", 2.45, 120)],
    alternativeIds: ["salmon", "chicken"]
  },
  {
    id: "tofu",
    name: "Tofu firme enriquecido con calcio",
    category: "proteinas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: ["soja"],
    nutrientsPer100g: n({ calories: 144, protein: 17.3, carbs: 3.2, fat: 8.7, calcium: 350, iron: 2.7, zinc: 1.4, magnesium: 30 }),
    supermarkets: [product("Mercadona", "Refrigerados veganos", 2.2, 250, "alta", "https://tienda.mercadona.es/product/51097/tofu-firme-frias-paquete"), product("Consum", "Vegetal refrigerado", 2.35, 250)],
    alternativeIds: ["chickpeas", "egg"]
  },
  {
    id: "chicken",
    name: "Pechuga de pollo",
    category: "carnes",
    tags: ["sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 165, protein: 31, carbs: 0, fat: 3.6, vitaminB12: 0.3, iron: 1, zinc: 1, magnesium: 29 }),
    supermarkets: [product("Mercadona", "Aves", 4.25, 400, "alta", "https://tienda.mercadona.es/product/8667/pechuga-pollo-92-hacendado-lonchas-paquete"), product("Consum", "Carnicería", 4.45, 400)],
    alternativeIds: ["turkey", "tofu"]
  },
  {
    id: "turkey",
    name: "Pavo loncheado bajo en sal",
    category: "carnes",
    tags: ["sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 104, protein: 17, carbs: 2, fat: 2, vitaminB12: 0.8, zinc: 1.2, iron: 1 }),
    supermarkets: [product("Mercadona", "Charcutería", 2.15, 200, "alta", "https://tienda.mercadona.es/product/60243/pechuga-pavo-bajo-sal-hacendado-finas-lonchas-paquete"), product("Consum", "Charcutería", 2.25, 200)],
    alternativeIds: ["chicken", "tofu"]
  },
  {
    id: "sweet_potato",
    name: "Boniato",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 86, protein: 1.6, carbs: 20.1, fat: 0.1, fiber: 3, vitaminA: 709, vitaminC: 2.4, magnesium: 25 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 1.85, 1000, "alta", "https://tienda.mercadona.es/product/69239/batata-pieza"), product("Consum", "Frutas y verduras", 1.95, 1000)],
    alternativeIds: ["pumpkin", "carrot"]
  },
  {
    id: "carrot",
    name: "Zanahoria",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 41, protein: 0.9, carbs: 9.6, fat: 0.2, fiber: 2.8, vitaminA: 835, vitaminC: 5.9, vitaminK: 13.2, magnesium: 12 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 1.15, 1000, "alta", "https://tienda.mercadona.es/product/69586/zanahorias-paquete"), product("Consum", "Frutas y verduras", 1.25, 1000)],
    alternativeIds: ["pumpkin", "sweet_potato"]
  },
  {
    id: "hummus",
    name: "Hummus clásico",
    category: "refrigerados",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: ["sesamo"],
    nutrientsPer100g: n({ calories: 166, protein: 7.9, carbs: 14.3, fat: 9.6, fiber: 6, iron: 2.4, calcium: 49, magnesium: 29 }),
    supermarkets: [product("Mercadona", "Refrigerados", 1.55, 240, "alta", "https://tienda.mercadona.es/product/80858/hummus-garbanzos-hacendado-receta-clasica-tarrina"), product("Consum", "Refrigerados", 1.65, 240)],
    alternativeIds: ["chickpeas", "tofu"]
  },
  {
    id: "olive_oil",
    name: "Aceite de oliva virgen extra",
    category: "aceites",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 884, fat: 100, vitaminE: 14, vitaminK: 60 }),
    supermarkets: [product("Mercadona", "Aceites", 4.95, 1000, "alta", "https://tienda.mercadona.es/product/4740/aceite-oliva-virgen-extra-hacendado-botella")],
    alternativeIds: ["avocado"]
  },
  {
    id: "tomato",
    name: "Tomate",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, vitaminA: 42, vitaminC: 14, vitaminK: 7.9 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 1.85, 1000, "alta", "https://tienda.mercadona.es/product/69971/tomates-malla"), product("Consum", "Frutas y verduras", 1.95, 1000)],
    alternativeIds: ["pumpkin"]
  },
  {
    id: "uv_mushrooms",
    name: "Champiñones expuestos a UV",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1, vitaminD: 10, vitaminB12: 0, magnesium: 9 }),
    supermarkets: [product("Mercadona", "Setas y verduras", 2.15, 300, "alta", "https://tienda.mercadona.es/product/69519/champinon-laminado-limpio-bandeja"), product("Consum", "Setas y verduras", 2.25, 300)],
    alternativeIds: ["broccoli", "spinach"]
  },
  {
    id: "nutritional_yeast",
    name: "Levadura nutricional fortificada",
    category: "dieteticos",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 325, protein: 45, carbs: 35, fat: 5, fiber: 20, vitaminB12: 17, zinc: 7, iron: 5, magnesium: 180 }),
    supermarkets: [product("Mercadona", "Dietéticos", 3.45, 150, "media", "https://tienda.mercadona.es/product/35517/levadura-nutricional-copos-deliplus-paquete"), product("Consum", "Dietéticos", 3.7, 150, "media")],
    alternativeIds: ["soy_milk"]
  },
  {
    id: "pumpkin",
    name: "Calabaza",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 26, protein: 1, carbs: 6.5, fat: 0.1, fiber: 0.5, vitaminA: 426, vitaminC: 9, vitaminE: 1.1, magnesium: 12 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 1.6, 1000, "alta", "https://tienda.mercadona.es/product/69853/media-calabaza-cacahuete-12-pieza"), product("Consum", "Frutas y verduras", 1.7, 1000)],
    alternativeIds: ["sweet_potato", "carrot"]
  },
  {
    id: "whole_pasta",
    name: "Pasta integral",
    category: "pastas",
    tags: ["vegetariano"],
    allergens: ["gluten"],
    nutrientsPer100g: n({ calories: 348, protein: 13, carbs: 67, fat: 2.5, fiber: 8, iron: 3.6, magnesium: 85, zinc: 1.8 }),
    supermarkets: [product("Mercadona", "Pastas", 1.25, 500, "alta", "https://tienda.mercadona.es/product/35777/pasta-penne-integral-hacendado-paquete"), product("Consum", "Pastas", 1.35, 500)],
    alternativeIds: []
  },
  // NUEVOS ALIMENTOS PARA RECETAS SIMPLES
  {
    id: "milk",
    name: "Leche",
    category: "lacteos",
    tags: ["vegetariano"],
    allergens: ["lactosa"],
    nutrientsPer100g: n({ calories: 42, protein: 3.4, carbs: 5, fat: 1, calcium: 125, vitaminB12: 0.5 }),
    supermarkets: [product("Mercadona", "Refrigerados", 0.84, 1000, "alta", "https://tienda.mercadona.es/product/10382/leche-semidesnatada-hacendado-brick"), product("Consum", "Leche y derivados", 1.25, 1000)],
    alternativeIds: ["soy_milk"]
  },
  {
    id: "cocoa_powder",
    name: "Cacao en polvo",
    category: "desayunos",
    tags: ["vegetariano", "vegano"],
    allergens: [],
    nutrientsPer100g: n({ calories: 228, protein: 20, carbs: 58, fat: 14, iron: 13.9, magnesium: 228 }),
    supermarkets: [product("Mercadona", "Cereales y desayuno", 2.45, 200, "alta", "https://tienda.mercadona.es/product/22580/cacao-puro-polvo-chocolatera-0-azucares-anadidos-bote"), product("Consum", "Cacao y chocolates", 2.65, 200)],
    alternativeIds: []
  },
  {
    id: "cookies",
    name: "Galletas",
    category: "desayunos",
    tags: ["vegetariano"],
    allergens: ["gluten", "huevo"],
    nutrientsPer100g: n({ calories: 484, protein: 7, carbs: 64, fat: 23, fiber: 2, iron: 3 }),
    supermarkets: [product("Mercadona", "Galletas", 1.35, 800, "alta", "https://tienda.mercadona.es/product/14132/galletas-maria-dorada-hacendado-paquete"), product("Consum", "Galletas", 1.7, 400)],
    alternativeIds: ["cereals"]
  },
  {
    id: "mermelada",
    name: "Mermelada",
    category: "desayunos",
    tags: ["vegetariano", "vegano"],
    allergens: [],
    nutrientsPer100g: n({ calories: 278, protein: 0.4, carbs: 69, fat: 0.1, fiber: 1, iron: 1.6 }),
    supermarkets: [product("Mercadona", "Mermeladas y confituras", 1.85, 350, "alta", "https://tienda.mercadona.es/product/15091/mermelada-fresa-hacendado-tarro"), product("Consum", "Mermeladas", 2.05, 350)],
    alternativeIds: ["honey"]
  },
  {
    id: "butter",
    name: "Mantequilla",
    category: "lacteos",
    tags: ["vegetariano"],
    allergens: ["lactosa"],
    nutrientsPer100g: n({ calories: 717, protein: 0.9, carbs: 0.1, fat: 81, vitaminA: 684 }),
    supermarkets: [product("Mercadona", "Refrigerados", 2.25, 250, "alta", "https://tienda.mercadona.es/product/20716/mantequilla-sin-sal-anadida-hacendado-pastilla"), product("Consum", "Mantequilla y margarina", 2.45, 250)],
    alternativeIds: ["olive_oil"]
  },
  {
    id: "cereals",
    name: "Cereales de desayuno",
    category: "cereales",
    tags: ["vegetariano"],
    allergens: ["gluten"],
    nutrientsPer100g: n({ calories: 379, protein: 7, carbs: 84, fat: 1.8, fiber: 7, iron: 14 }),
    supermarkets: [product("Mercadona", "Cereales y desayuno", 2.15, 375, "alta", "https://tienda.mercadona.es/product/9362/cereales-copos-maiz-corn-flakes-hacendado-caja"), product("Consum", "Cereales", 2.35, 375)],
    alternativeIds: ["oats"]
  },
  {
    id: "apple",
    name: "Manzana",
    category: "frutas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, vitaminC: 4.6 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 2.25, 1000, "alta", "https://tienda.mercadona.es/product/3028/manzana-golden-pieza"), product("Consum", "Frutas", 2.45, 1000)],
    alternativeIds: ["banana", "orange"]
  },
  {
    id: "flour",
    name: "Harina",
    category: "cereales",
    tags: ["vegetariano", "vegano"],
    allergens: ["gluten"],
    nutrientsPer100g: n({ calories: 364, protein: 10, carbs: 76, fat: 1, fiber: 2.7, iron: 4.6 }),
    supermarkets: [product("Mercadona", "Harinas", 0.85, 1000, "alta", "https://tienda.mercadona.es/product/29100/harina-trigo-hacendado-paquete"), product("Consum", "Harinas", 0.95, 1000)],
    alternativeIds: ["oats"]
  },
  {
    id: "honey",
    name: "Miel",
    category: "dulces",
    tags: ["vegetariano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 304, protein: 0.3, carbs: 82, fat: 0, iron: 0.4 }),
    supermarkets: [product("Mercadona", "Miel y derivados", 3.45, 500, "alta", "https://tienda.mercadona.es/product/15430/miel-flores-hacendado-bote"), product("Consum", "Miel", 3.65, 500)],
    alternativeIds: ["mermelada"]
  },
  {
    id: "tomato_sauce",
    name: "Salsa de tomate",
    category: "salsas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 32, protein: 1.3, carbs: 6.5, fat: 0.3, fiber: 1.5, vitaminC: 7 }),
    supermarkets: [product("Mercadona", "Salsas", 1.15, 390, "alta", "https://tienda.mercadona.es/product/52859/salsa-tomate-con-albahaca-hacendado-tarro"), product("Consum", "Salsas", 1.25, 390)],
    alternativeIds: ["tomato"]
  },
  {
    id: "potato",
    name: "Patata",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 77, protein: 2, carbs: 17, fat: 0.1, fiber: 2 }),
    supermarkets: [product("Mercadona", "Patatas", 1.35, 1500, "alta", "https://tienda.mercadona.es/product/69555/patatas-bag-malla")],
    alternativeIds: ["sweet_potato"]
  },
  {
    id: "ham",
    name: "Jamón cocido",
    category: "carnes",
    tags: [],
    allergens: [],
    nutrientsPer100g: n({ calories: 96, protein: 17, carbs: 1.5, fat: 2.5, vitaminB12: 1, iron: 1.2 }),
    supermarkets: [product("Mercadona", "Charcutería", 3.85, 200, "alta", "https://tienda.mercadona.es/product/59256/jamon-cocido-hacendado-lonchas-paquete"), product("Consum", "Jamón cocido", 4.15, 200)],
    alternativeIds: ["chicken"]
  },
  {
    id: "cheese",
    name: "Queso fundido",
    category: "lacteos",
    tags: ["vegetariano"],
    allergens: ["lactosa", "leche"],
    nutrientsPer100g: n({ calories: 300, protein: 17, carbs: 3, fat: 24, calcium: 500, vitaminB12: 1.5 }),
    supermarkets: [product("Mercadona", "Quesos", 2.65, 200, "alta", "https://tienda.mercadona.es/product/50371/queso-lonchas-fundido-sandwich-mezcla-hacendado-paquete"), product("Consum", "Quesos", 2.85, 200)],
    alternativeIds: []
  },
  {
    id: "lettuce",
    name: "Lechuga",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 15, protein: 1.4, carbs: 2.9, fat: 0.2, fiber: 1.3, vitaminA: 370, vitaminC: 18 }),
    supermarkets: [product("Mercadona", "Verduras refrigeradas", 1.45, 300, "alta", "https://tienda.mercadona.es/product/69670/lechuga-iceberg-paquete"), product("Consum", "Lechugas", 1.55, 300)],
    alternativeIds: ["spinach"]
  },
  {
    id: "chocolate",
    name: "Chocolate con leche",
    category: "dulces",
    tags: ["vegetariano"],
    allergens: ["leche", "gluten"],
    nutrientsPer100g: n({ calories: 535, protein: 8, carbs: 59, fat: 30, iron: 2 }),
    supermarkets: [product("Mercadona", "Chocolate", 1.85, 200, "alta", "https://tienda.mercadona.es/product/80517/chocolate-con-leche-classic-hacendado-tableta"), product("Consum", "Chocolates", 2.05, 200)],
    alternativeIds: []
  },
  {
    id: "condensed_milk",
    name: "Leche condensada",
    category: "dulces",
    tags: ["vegetariano"],
    allergens: ["leche"],
    nutrientsPer100g: n({ calories: 321, protein: 8, carbs: 54, fat: 8, calcium: 284 }),
    supermarkets: [product("Mercadona", "Leche condensada", 1.65, 250, "alta", "https://tienda.mercadona.es/product/60347/leche-condensada-hacendado-bote"), product("Consum", "Leche condensada", 1.85, 250)],
    alternativeIds: ["honey"]
  },
  {
    id: "cereals_bar",
    name: "Barrita de cereales",
    category: "snacks",
    tags: ["vegetariano"],
    allergens: ["gluten", "frutos secos"],
    nutrientsPer100g: n({ calories: 400, protein: 6, carbs: 70, fat: 10, fiber: 4, iron: 5 }),
    supermarkets: [product("Mercadona", "Barritas", 1.45, 120, "alta", "https://tienda.mercadona.es/product/9350/barritas-cereales-hacendado-chocolate-con-leche-caja"), product("Consum", "Barritas", 1.65, 120)],
    alternativeIds: ["cookies"]
  },
  {
    id: "onion",
    name: "Cebolla",
    category: "verduras",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, fiber: 1.7, vitaminC: 7.4 }),
    supermarkets: [product("Mercadona", "Frutas y verduras", 0.95, 1000, "alta", "https://tienda.mercadona.es/product/69079/cebollas-malla"), product("Consum", "Verduras", 1.05, 1000)],
    alternativeIds: ["carrot"]
  },
  {
    id: "fish",
    name: "Pescado blanco",
    category: "pescado",
    tags: ["sin_gluten"],
    allergens: ["pescado"],
    nutrientsPer100g: n({ calories: 86, protein: 18.5, carbs: 0, fat: 1, vitaminB12: 2, vitaminD: 1 }),
    supermarkets: [product("Mercadona", "Pescadería", 5.45, 400, "alta", "https://tienda.mercadona.es/product/62228/filetes-merluza-cabo-sin-piel-hacendado-ultracongelados-paquete"), product("Consum", "Pescado fresco", 5.85, 400)],
    alternativeIds: ["chicken", "egg"]
  },
  {
    id: "rice",
    name: "Arroz blanco",
    category: "cereales",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, iron: 0.2 }),
    supermarkets: [product("Mercadona", "Arroces", 1.25, 1000, "alta", "https://tienda.mercadona.es/product/5063/arroz-largo-hacendado-paquete"), product("Consum", "Arroces", 1.35, 1000)],
    alternativeIds: ["brown_rice", "whole_pasta"]
  },
  {
    id: "bacon",
    name: "Bacon",
    category: "carnes",
    tags: [],
    allergens: [],
    nutrientsPer100g: n({ calories: 541, protein: 37, carbs: 1.4, fat: 42, vitaminB12: 1.1, iron: 1.4 }),
    supermarkets: [product("Mercadona", "Charcutería", 3.45, 200, "alta", "https://tienda.mercadona.es/product/7791/bacon-hacendado-cintas-pack-2"), product("Consum", "Bacon", 3.65, 200)],
    alternativeIds: ["ham"]
  },
  {
    id: "pasta",
    name: "Fideos",
    category: "pastas",
    tags: ["vegetariano"],
    allergens: ["gluten"],
    nutrientsPer100g: n({ calories: 370, protein: 13, carbs: 75, fat: 1.5, fiber: 3, iron: 4 }),
    supermarkets: [product("Mercadona", "Pastas", 0.95, 500, "alta", "https://tienda.mercadona.es/product/13577/fideo-cabello-angel-hacendado-paquete"), product("Consum", "Pastas", 1.05, 500)],
    alternativeIds: ["rice"]
  }
];

export const foodMap = Object.fromEntries(foods.map((food) => [food.id, food])) as Record<string, FoodItem>;

const round = (value: number) => Math.round(value * 100) / 100;

const encodeSvg = (svg: string) => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

const shorten = (value: string, maxLength: number) =>
  value.length <= maxLength ? value : `${value.slice(0, maxLength - 1).trimEnd()}...`;

// Solo las recetas que existen en `recipes` pueden tener video.
// Los IDs de video de recetas que no existen se eliminaron para no
// mostrar videos huerfanos; no se inventan IDs nuevos.
// [0026-C-c] El único ID que había, "snack-yogurt": "o3SxDMZTuKs"
// ("Garbanzos crujientes en airfryer para picar"), se eliminó tras
// verificarlo el 2026-12-09 con yt-dlp (dos clientes de reproductor:
// web y android; un vídeo público de control sí resolvió): es un
// vídeo PRIVADO de YouTube y no lo puede reproducir nadie sin el
// permiso del propietario. La lista queda vacía a propósito: un ID
// solo entra aquí tras verificarlo como público y adecuado, y además
// debe entrar en VERIFIED_VIDEO_IDS (src/lib/recipeMedia.ts); sin esa
// segunda entrada no se muestra ningún vídeo.
const recipeVideoIds: Partial<Record<string, string>> = {};

const buildRecipeCardSvg = (title: string, subtitle: string, accentKey: MealType) => {
  const palette: Record<MealType, [string, string]> = {
    desayuno: ["#0f766e", "#2dd4bf"],
    media_manana: ["#2563eb", "#60a5fa"],
    comida: ["#ea580c", "#fb923c"],
    merienda: ["#7c3aed", "#a78bfa"],
    cena: ["#1d4ed8", "#38bdf8"]
  };
  const [primary, secondary] = palette[accentKey];

  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${primary}" />
          <stop offset="100%" stop-color="${secondary}" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" rx="36" fill="url(#g)" />
      <circle cx="1140" cy="140" r="88" fill="rgba(255,255,255,0.16)" />
      <circle cx="180" cy="620" r="132" fill="rgba(255,255,255,0.12)" />
      <rect x="84" y="96" width="1112" height="528" rx="32" fill="rgba(255,255,255,0.12)" />
      <text x="126" y="250" font-size="60" font-family="Arial, sans-serif" font-weight="700" fill="#ffffff">${shorten(title, 32)}</text>
      <text x="126" y="332" font-size="30" font-family="Arial, sans-serif" fill="rgba(255,255,255,0.92)">${shorten(
        subtitle,
        56
      )}</text>
      <text x="126" y="564" font-size="25" font-family="Arial, sans-serif" fill="rgba(255,255,255,0.82)">Planificador Saludable · Paso visual</text>
    </svg>
  `);
};

const getIngredientFractionalCost = (foodId: string, grams: number) => {
  const food = foodMap[foodId];
  const cheapestProduct = [...food.supermarkets].sort(
    (left, right) => left.price / left.packSizeGrams - right.price / right.packSizeGrams
  )[0];

  return round((cheapestProduct.price / cheapestProduct.packSizeGrams) * grams);
};

const buildBudgetInsight = (ingredients: Array<[string, number]>, servings: number): RecipeBudgetInsight => {
  const estimatedCost = round(ingredients.reduce((sum, [foodId, grams]) => sum + getIngredientFractionalCost(foodId, grams), 0));
  const costPerServing = round(estimatedCost / servings);
  const expensiveAlternatives = ingredients
    .filter(([foodId, grams]) => getIngredientFractionalCost(foodId, grams) >= 1.6)
    .flatMap(([foodId]) => foodMap[foodId].alternativeIds.map((id) => foodMap[id]?.name).filter(Boolean))
    .slice(0, 4);

  return {
    estimatedCost,
    costPerServing,
    recommendedForBudget: costPerServing <= 3.5,
    monthlyFriendly: costPerServing * 30 <= 250,
    expensiveAlternatives
  };
};

// [0034] La galería ya no dibuja el texto del paso dentro de la
// imagen: a 112 px de ancho se volvía microtexto ilegible (~2,6 px) e
// idéntico en los 4 pasos. Cada paso lleva ahora la ilustración de
// plato de recipeArt con su número grande en una pastilla (getStepArt),
// sin texto del paso; el texto del paso ya está en el detalle, junto a
// la miniatura, y el número también va en HTML. El pictograma es el del
// ingrediente principal de la receta (primer ingrediente).
const buildGallery = (id: string, title: string, mealType: MealType, firstFoodId: string, steps: string[]): RecipeStepMedia[] =>
  steps.slice(0, 6).map((_, index) => ({
    id: `${id}-step-${index + 1}`,
    title: `Paso ${index + 1}`,
    image: getStepArt(mealType, firstFoodId, index + 1),
    alt: `Ilustración del paso ${index + 1} para ${title}`
  }));

const buildVideoConfig = (id: string, title: string, mealType: MealType, steps: string[]): RecipeVideoConfig => ({
  searchQuery: `${title} receta saludable facil`,
  youtubeVideoId: recipeVideoIds[id],
  fallbackImage: buildRecipeCardSvg(title, "Video no disponible ahora. Sigue la versión paso a paso.", mealType),
  transcript: steps.map((step, index) => `Paso ${index + 1}. ${step}`)
});

const recipe = (
  id: string,
  title: string,
  mealType: MealType,
  preparationMinutes: number,
  tags: string[],
  ingredients: Array<[string, number]>,
  steps: string[],
  cuisine = "mediterranea"
): Recipe => {
  const budget = buildBudgetInsight(ingredients, 1);
  const gallery = buildGallery(id, title, mealType, ingredients[0]?.[0] ?? "", steps);

  return {
    id,
    title,
    mealType,
    servings: 1,
    difficulty: preparationMinutes <= 15 ? "facil" : "media",
    preparationMinutes,
    tags: ["airfryer", ...tags, ...(budget.recommendedForBudget ? ["económica"] : [])],
    cuisine,
    summary: `${title} lista en ${preparationMinutes} minutos, con ${ingredients.length} ingredientes principales y enfoque económico.`,
    steps,
    ingredients: ingredients.map(([foodId, grams]) => ({ foodId, grams })),
    gallery,
    video: buildVideoConfig(id, title, mealType, steps),
    budget
  };
};

export const recipes: Recipe[] = [
  // DESAYUNOS - ligeros, en airfryer (~150-200 kcal)
  recipe(
    "breakfast-milk",
    "Tostada en airfryer con plátano asado y vaso de leche",
    "desayuno",
    8,
    ["vegetariano"],
    [["whole_bread", 40], ["banana", 80], ["milk", 150]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta el plátano en rodajas y ponlo junto a la rebanada de pan en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 5 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-yogurt",
    "Huevo en molde en airfryer con tomate y leche",
    "desayuno",
    10,
    ["vegetariano", "sin_gluten"],
    [["egg", 100], ["tomato", 50], ["milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca el huevo en un molde y añade el tomate en dados en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 8 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-pan-mermelada",
    "Tostada en airfryer con mermelada",
    "desayuno",
    6,
    ["vegetariano"],
    [["whole_bread", 40], ["mermelada", 20]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon la rebanada de pan  en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 4 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-cereales",
    "Plátano asado en airfryer con almendras",
    "desayuno",
    10,
    ["vegano", "sin_gluten"],
    [["banana", 150], ["almonds", 15]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano, córtalo por la mitad y ponlo con las almendras por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 8 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-tostada-huevo",
    "Tostada en airfryer con huevo y tomate",
    "desayuno",
    10,
    ["vegetariano"],
    [["whole_bread", 40], ["egg", 50], ["tomato", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan; casca el huevo en un molde pequeño junto al tomate en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 7 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-panqueques",
    "Mini tortilla de huevo en airfryer con espinacas y leche",
    "desayuno",
    12,
    ["vegetariano", "sin_gluten"],
    [["egg", 100], ["spinach", 50], ["milk", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Bate el huevo con las espinacas picadas en un molde en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 9 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-fruta",
    "Manzana asada en airfryer con almendras",
    "desayuno",
    12,
    ["vegano", "sin_gluten"],
    [["apple", 150], ["almonds", 15]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana en gajos y ponla con las almendras en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-avena",
    "Avena horneada en airfryer con bebida de soja",
    "desayuno",
    15,
    ["vegetariano"],
    [["oats", 30], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Mezcla la avena con la bebida de soja en un molde en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 12 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-tortilla",
    "Tortilla pequeña de patata en airfryer con leche",
    "desayuno",
    15,
    ["vegetariano", "sin_gluten"],
    [["egg", 100], ["potato", 50], ["milk", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Bate el huevo con la patata en dados finos en un molde en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-soja-cacao",
    "Plátano asado en airfryer con cacao",
    "desayuno",
    10,
    ["vegano", "sin_gluten"],
    [["banana", 150], ["cocoa_powder", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano, córtalo por la mitad y espolvorea el cacao por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 8 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-bol-fruta",
    "Manzana y plátano asados en airfryer con chía",
    "desayuno",
    12,
    ["vegano", "sin_gluten"],
    [["apple", 100], ["banana", 80], ["chia", 20]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana y el plátano en trozos y ponlos con la chía en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 9 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-tofu-revuelto",
    "Tofu en dados en airfryer con tomate",
    "desayuno",
    12,
    ["vegano", "sin_gluten"],
    [["tofu", 100], ["tomato", 50]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados, añade el tomate en trozos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-batido-soja",
    "Garbanzos crujientes en airfryer con tomate",
    "desayuno",
    12,
    ["vegano", "sin_gluten"],
    [["chickpeas", 100], ["tomato", 50]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos, sécalos bien y ponlos con el tomate en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "breakfast-quinoa-fruta",
    "Boniato asado en airfryer con almendras",
    "desayuno",
    15,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 150], ["almonds", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y ponlo con las almendras por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 12 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  // SNACKS / MEDIA MAÑANA - en airfryer
  // [0023] snack-yogurt: título duplicado con snack-barrita-leche (360 g,
  // merienda); esta es la ración pequeña de media mañana (150 g, para picar).
  recipe(
    "snack-yogurt",
    "Garbanzos crujientes en airfryer para picar",
    "media_manana",
    12,
    ["vegano", "sin_gluten"],
    [["chickpeas", 150], ["olive_oil", 5]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos, sécalos bien y ponlos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 12 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-fruta",
    "Manzana asada en airfryer",
    "media_manana",
    12,
    ["vegano", "sin_gluten"],
    [["apple", 200], ["almonds", 15]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana en gajos y ponla con las almendras en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-galletas",
    "Tostada en airfryer con queso",
    "media_manana",
    8,
    ["vegetariano"],
    [["whole_bread", 40], ["cheese", 30]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan y coloca el queso por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 6 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  // [0023] snack-barrita: título e ingredientes idénticos a
  // breakfast-soja-cacao; esta lleva chía (15 g, vegana y sin gluten como
  // el resto), así que el título refleja sus ingredientes reales. La avena
  // no vale: tiene gluten y no es vegana, rompería las etiquetas.
  recipe(
    "snack-barrita",
    "Plátano asado en airfryer con cacao y chía",
    "media_manana",
    10,
    ["vegano", "sin_gluten"],
    [["banana", 150], ["cocoa_powder", 10], ["chia", 15]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano, córtalo por la mitad, añade la chía y espolvorea el cacao por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 8 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-chia-soja",
    "Boniato en dados en airfryer",
    "media_manana",
    15,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 200], ["olive_oil", 5]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y ponlo en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 13 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  // COMIDAS - en airfryer
  recipe(
    "lunch-pasta-tomate",
    "Pollo en airfryer con patata, pan y zanahoria",
    "comida",
    20,
    [],
    [["chicken", 225], ["potato", 520], ["whole_bread", 100], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados; ponlos con la zanahoria y el pan al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-arroz-pollo",
    "Pollo en airfryer con boniato, brócoli y pan",
    "comida",
    20,
    [],
    [["chicken", 131], ["sweet_potato", 455], ["broccoli", 180], ["whole_bread", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y el boniato en dados; ponlos con el brócoli y el pan al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-lentejas",
    "Hamburguesa de lentejas en airfryer con patata",
    "comida",
    18,
    ["vegetariano", "sin_gluten"],
    [["lentils", 300], ["potato", 260], ["egg", 50], ["olive_oil", 5]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Tritura las lentejas con el huevo, forma una hamburguesa y ponla junto a la patata en dados en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 14 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-ensalada",
    "Pollo en airfryer con tomate y queso",
    "comida",
    18,
    ["sin_gluten"],
    [["chicken", 200], ["tomato", 150], ["cheese", 60], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y el tomate en gajos; ponlos con el queso por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-pasta-pollo",
    "Tofu en airfryer con boniato, tomate y garbanzos",
    "comida",
    18,
    ["vegano", "sin_gluten"],
    [["tofu", 250], ["sweet_potato", 325], ["tomato", 100], ["chickpeas", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos; ponlos con el tomate y los garbanzos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-huevos-patatas",
    "Huevos en molde en airfryer con patata y leche",
    "comida",
    18,
    ["vegetariano", "sin_gluten"],
    [["egg", 250], ["potato", 455], ["milk", 100], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata en dados; casca los huevos en un molde junto a la patata en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-sandwich",
    "Sándwich caliente en airfryer de jamón y queso",
    "comida",
    10,
    [],
    [["whole_bread", 100], ["ham", 80], ["cheese", 60], ["tomato", 50], ["butter", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Monta el sándwich con el jamón, el queso y el tomate, y úntalo por fuera con mantequilla en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 7 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-pizza",
    "Pizza en airfryer con tomate y queso",
    "comida",
    20,
    ["vegetariano"],
    [["flour", 264], ["tomato_sauce", 150], ["cheese", 100], ["olive_oil", 5]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Estira la masa de harina con agua y aceite, añade la salsa de tomate y el queso en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 15 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-arroz-frito",
    "Garbanzos crujientes en airfryer con patata",
    "comida",
    18,
    ["vegano", "sin_gluten"],
    [["chickpeas", 420], ["potato", 390], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre y seca los garbanzos; corta la patata en dados y ponlo todo en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-wrap",
    "Pan enrollado en airfryer de pollo y queso",
    "comida",
    12,
    [],
    [["whole_bread", 100], ["chicken", 150], ["cheese", 80], ["lettuce", 50]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Enrolla el pollo y el queso en el pan con la lechuga y ponlo en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-menestra",
    "Verduras en airfryer con garbanzos",
    "comida",
    18,
    ["vegano", "sin_gluten"],
    [["broccoli", 180], ["potato", 325], ["carrot", 120], ["chickpeas", 300], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta las verduras en trozos y ponlas con los garbanzos escurridos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-guiso-lentejas",
    "Lentejas en airfryer con boniato",
    "comida",
    20,
    ["vegano", "sin_gluten"],
    [["lentils", 360], ["sweet_potato", 390], ["onion", 80], ["tomato", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y la cebolla en juliana; mézclalos con las lentejas escurridas en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-quinoa-ensalada",
    "Pollo en airfryer con calabaza y tomate",
    "comida",
    18,
    ["sin_gluten"],
    [["chicken", 250], ["pumpkin", 300], ["tomato", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la calabaza en dados; ponlos con el tomate en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-sopa-fideos",
    "Pescado blanco en airfryer con patata",
    "comida",
    18,
    ["sin_gluten"],
    [["fish", 200], ["potato", 455], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados y ponla junto al pescado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-boniato-pollo",
    "Boniato y patata en airfryer con pollo y brócoli",
    "comida",
    20,
    ["sin_gluten"],
    [["sweet_potato", 455], ["chicken", 146], ["broccoli", 180], ["potato", 260], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el boniato y la patata en dados y el pollo en trozos; ponlos con el brócoli en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-garbanzos-tomate",
    "Garbanzos en airfryer con tomate y cebolla",
    "comida",
    15,
    ["vegano", "sin_gluten"],
    [["chickpeas", 420], ["tomato_sauce", 150], ["onion", 80], ["carrot", 96], ["olive_oil", 5]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Escurre los garbanzos y mézclalos con la salsa de tomate, la cebolla y la zanahoria en un molde en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 13 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-arroz-lentejas",
    "Lentejas en airfryer con zanahoria y patata",
    "comida",
    20,
    ["vegano", "sin_gluten"],
    [["lentils", 360], ["carrot", 180], ["potato", 390], ["onion", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata y la zanahoria en dados; mézclalas con las lentejas escurridas y la cebolla en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-tofu-verduras",
    "Tofu en airfryer con brócoli, boniato y almendras",
    "comida",
    18,
    ["vegano", "sin_gluten"],
    [["tofu", 162], ["broccoli", 180], ["sweet_potato", 455], ["almonds", 20], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos; ponlos con el brócoli en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-ensalada-garbanzos",
    "Garbanzos en airfryer con tomate asado",
    "comida",
    15,
    ["vegano", "sin_gluten"],
    [["chickpeas", 360], ["tomato", 150], ["onion", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre y seca los garbanzos; corta el tomate en gajos y ponlo todo en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 13 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-pasta-brocoli",
    "Patata en airfryer con huevo y queso",
    "comida",
    18,
    ["vegetariano", "sin_gluten"],
    [["potato", 520], ["egg", 250], ["cheese", 80], ["milk", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata en dados; casca los huevos en un molde con el queso por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-pollo-arroz-rapido",
    "Pavo en airfryer con patata y zanahoria",
    "comida",
    18,
    ["sin_gluten"],
    [["turkey", 200], ["potato", 455], ["carrot", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pavo en tiras y la patata en dados; ponlos con la zanahoria en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-pisto-huevo",
    "Huevo en molde en airfryer con patata, tomate y leche",
    "comida",
    18,
    ["vegetariano", "sin_gluten"],
    [["potato", 390], ["tomato", 150], ["egg", 200], ["milk", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata y el tomate en dados; casca los huevos en un molde con todo en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "lunch-quinoa-verduras",
    "Boniato y calabaza en airfryer con garbanzos",
    "comida",
    18,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 325], ["pumpkin", 240], ["broccoli", 120], ["chickpeas", 240], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato y la calabaza en dados; ponlos con el brócoli y los garbanzos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  // MERIENDAS - en airfryer
  recipe(
    "snack-merienda-yogurt",
    "Tostada en airfryer con queso y patata",
    "merienda",
    12,
    ["vegetariano"],
    [["whole_bread", 100], ["cheese", 90], ["potato", 260], ["tomato", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados; pon el pan con el queso y el tomate por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-arroz-leche",
    "Tostada en airfryer con plátano asado y chocolate",
    "merienda",
    10,
    ["vegetariano"],
    [["whole_bread", 50], ["banana", 200], ["chocolate", 30]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano, córtalo por la mitad y pon el chocolate por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 8 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  // [0023] snack-fruta-chocolate: título duplicado con breakfast-fruta
  // (misma manzana con almendras); esta lleva cacao (el ID ya apuntaba a
  // chocolate) y menos almendras (20 g), así que el título refleja sus
  // ingredientes reales.
  recipe(
    "snack-fruta-chocolate",
    "Manzana asada en airfryer con cacao y almendras",
    "merienda",
    12,
    ["vegano", "sin_gluten"],
    [["apple", 200], ["almonds", 20], ["cocoa_powder", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana en gajos, ponla con las almendras y espolvorea el cacao por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-galletas-leche",
    "Tostada en airfryer con huevo y queso",
    "merienda",
    12,
    ["vegetariano"],
    [["whole_bread", 100], ["egg", 150], ["cheese", 80]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan; casca el huevo en un molde pequeño con el queso en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  // [0023] snack-yogur-fruta: título duplicado con snack-galletas-leche;
  // esta lleva patata (130 g) y menos queso (60 g), así que el título la
  // distingue.
  recipe(
    "snack-yogur-fruta",
    "Tostada en airfryer con huevo, queso y patata",
    "merienda",
    12,
    ["vegetariano"],
    [["egg", 150], ["cheese", 60], ["whole_bread", 100], ["potato", 130]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca los huevos en un molde con el queso; corta la patata en dados y pon el pan al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-tostada-mermelada",
    "Tostada en airfryer con mantequilla y mermelada",
    "merienda",
    6,
    ["vegetariano"],
    [["whole_bread", 100], ["butter", 15], ["mermelada", 40]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan y úntalo con mantequilla al sacarlo en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 5 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-barrita-leche",
    "Garbanzos crujientes en airfryer",
    "merienda",
    14,
    ["vegano", "sin_gluten"],
    [["chickpeas", 360], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos, sécalos bien y ponlos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 13 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-fruta-seca",
    "Boniato en dados en airfryer con almendras",
    "merienda",
    15,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 390], ["almonds", 40]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y ponlo con las almendras por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 13 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-cereales-leche",
    "Patata en airfryer con queso",
    "merienda",
    18,
    ["vegetariano", "sin_gluten"],
    [["potato", 520], ["cheese", 100], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados y ponla con el queso por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-chocolate-leche",
    "Tostada en airfryer con plátano y chocolate",
    "merienda",
    8,
    ["vegetariano"],
    [["whole_bread", 100], ["chocolate", 40], ["butter", 10], ["banana", 150]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan con el plátano y el chocolate por encima en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 6 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-soja-cacao",
    "Tofu en dados en airfryer con boniato y garbanzos",
    "merienda",
    14,
    ["vegano", "sin_gluten"],
    [["tofu", 200], ["sweet_potato", 260], ["chickpeas", 120], ["tomato", 100], ["olive_oil", 5]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos; añade los garbanzos y el tomate en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 12 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "snack-hummus-verdura",
    "Hummus con zanahoria asada en airfryer",
    "merienda",
    12,
    ["vegano", "sin_gluten"],
    [["hummus", 200], ["carrot", 240], ["olive_oil", 5]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la zanahoria en bastones en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 10 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  // CENAS - en airfryer
  recipe(
    "dinner-omelette",
    "Tortilla en airfryer con pan y leche",
    "cena",
    15,
    ["vegetariano"],
    [["egg", 250], ["whole_bread", 188], ["milk", 50], ["butter", 15]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Bate los huevos en un molde y pon el pan al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 12 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-tortilla-patata",
    "Tortilla de patata en airfryer con pan y leche",
    "cena",
    20,
    ["vegetariano"],
    [["egg", 300], ["potato", 520], ["whole_bread", 125], ["milk", 100], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Bate los huevos con la patata en dados finos en un molde y pon el pan al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-sopa",
    "Calabaza y zanahoria en airfryer con garbanzos",
    "cena",
    18,
    ["vegano", "sin_gluten"],
    [["pumpkin", 240], ["carrot", 180], ["chickpeas", 180], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la calabaza y la zanahoria en dados; ponlas con los garbanzos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-pescado",
    "Pescado blanco en airfryer con patata y pan",
    "cena",
    20,
    [],
    [["fish", 162], ["potato", 520], ["whole_bread", 125], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados y ponla junto al pescado y el pan al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-pollo-asado",
    "Pollo en airfryer con patata y zanahoria",
    "cena",
    20,
    ["sin_gluten"],
    [["chicken", 225], ["potato", 520], ["carrot", 180], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados; ponlos con la zanahoria en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-crema",
    "Boniato y brócoli en airfryer con tofu",
    "cena",
    18,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 455], ["broccoli", 180], ["tofu", 202], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y el tofu en trozos; ponlos con el brócoli en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-huevos-cocidos",
    "Huevos en molde en airfryer con pan y queso",
    "cena",
    15,
    ["vegetariano"],
    [["egg", 250], ["whole_bread", 125], ["cheese", 60], ["butter", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca los huevos en un molde y pon el pan con queso al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 12 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-arroz-blanco",
    "Pollo en airfryer con boniato y pan",
    "cena",
    20,
    [],
    [["chicken", 162], ["sweet_potato", 520], ["whole_bread", 125], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y el boniato en dados; ponlos con el pan al lado en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 18 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-pasta-carbonara",
    "Huevo en molde en airfryer con bacon y queso",
    "cena",
    15,
    ["sin_gluten"],
    [["egg", 250], ["bacon", 60], ["cheese", 60]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca los huevos en un molde con el bacon en tiras y el queso en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 12 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-ensalada-vegana",
    "Verduras en airfryer con garbanzos y tomate",
    "cena",
    15,
    ["vegano", "sin_gluten"],
    [["chickpeas", 240], ["pumpkin", 240], ["carrot", 180], ["tomato", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la calabaza y la zanahoria en dados; ponlas con los garbanzos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 14 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-tostadas",
    "Tostadas en airfryer con jamón y queso",
    "cena",
    12,
    [],
    [["whole_bread", 150], ["ham", 80], ["cheese", 60], ["butter", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Monta las tostadas con el jamón y el queso y úntalas por fuera con mantequilla en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 9 minutos en la airfryer a 180 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-sardinas",
    "Sardinas en airfryer con patata",
    "cena",
    15,
    ["sin_gluten"],
    [["sardines", 120], ["potato", 520], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados y ponla junto a las sardinas en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 13 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-tofu-plancha",
    "Tofu en airfryer con boniato, brócoli y garbanzos",
    "cena",
    18,
    ["vegano", "sin_gluten"],
    [["tofu", 182], ["sweet_potato", 390], ["broccoli", 180], ["chickpeas", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos; ponlos con el brócoli y los garbanzos en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 16 minutos en la airfryer a 190 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
  recipe(
    "dinner-garbanzos-espinacas",
    "Garbanzos en airfryer con espinacas y tomate",
    "cena",
    15,
    ["vegano", "sin_gluten"],
    [["chickpeas", 420], ["spinach", 100], ["tomato", 150], ["onion", 50], ["olive_oil", 15]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre y seca los garbanzos; corta el tomate en gajos y ponlo todo en la airfryer, en una sola capa y con un poco de aceite.",
      "Cocina 13 minutos en la airfryer a 200 °C; a mitad, remueve o da la vuelta para que se dore por igual.",
      "Saca de la airfryer y sirve caliente."
    ]
  ),
];
