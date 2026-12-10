import {
  FoodItem,
  LifestyleMode,
  MealType,
  NutrientSet,
  Recipe,
  RecipeBudgetInsight,
  RecipeStepMedia,
  RecipeVideoConfig
} from "../types";
import { getStepArt, isTortillaDePatata } from "../lib/recipeArt";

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
    alternativeIds: []
  },
  {
    id: "soy_milk",
    name: "Bebida de soja fortificada",
    category: "bebidas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: ["soja"],
    nutrientsPer100g: n({ calories: 45, protein: 3.2, carbs: 2.5, fat: 2, calcium: 120, vitaminB12: 0.38, vitaminD: 1.2, vitaminA: 60, vitaminE: 0.9 }),
    supermarkets: [product("Mercadona", "Bebidas vegetales", 1.35, 1000, "alta", "https://tienda.mercadona.es/product/29314/bebida-soja-0-azucares-hacendado-brick"), product("Consum", "Bebidas vegetales", 1.49, 1000)],
    alternativeIds: ["milk"]
  },
  {
    id: "whole_bread",
    name: "Pan integral",
    category: "panaderia",
    tags: ["vegetariano"],
    allergens: ["gluten"],
    nutrientsPer100g: n({ calories: 247, protein: 8.8, carbs: 41, fat: 3.4, fiber: 7, iron: 2.7, magnesium: 82, zinc: 1.2 }),
    supermarkets: [product("Mercadona", "Panadería", 1.5, 350, "alta", "https://tienda.mercadona.es/product/12049.1/pan-integral-trigo-100"), product("Consum", "Panadería", 1.75, 400)],
    alternativeIds: []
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
    alternativeIds: ["chia", "walnuts"]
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
    id: "walnuts",
    name: "Nueces peladas",
    category: "frutos_secos",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: ["frutos secos"],
    nutrientsPer100g: n({ calories: 654, protein: 15.2, carbs: 13.7, fat: 65.2, fiber: 6.7, vitaminE: 0.7, calcium: 98, iron: 2.9, zinc: 3.1, magnesium: 158 }),
    supermarkets: [product("Mercadona", "Frutos secos", 2.25, 200, "alta", "https://tienda.mercadona.es/product/18341/nuez-troceada-pelada-hacendado-paquete"), product("Consum", "Frutos secos", 2.6, 200)],
    alternativeIds: ["almonds"]
  },
  {
    id: "flaxseed",
    name: "Semillas de lino dorado",
    category: "semillas",
    tags: ["vegetariano", "vegano", "sin_gluten"],
    allergens: [],
    nutrientsPer100g: n({ calories: 534, protein: 18.3, carbs: 28.9, fat: 42.2, fiber: 27.3, calcium: 255, iron: 5.7, zinc: 4.3, magnesium: 392, vitaminE: 0.3 }),
    supermarkets: [product("Mercadona", "Semillas y superalimentos", 1.19, 150, "alta"), product("Consum", "Dietéticos", 1.35, 150)],
    alternativeIds: ["chia"]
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
    alternativeIds: ["tofu"]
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
    alternativeIds: []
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
    id: "mermelada",
    name: "Mermelada",
    category: "desayunos",
    tags: ["vegetariano", "vegano"],
    allergens: [],
    nutrientsPer100g: n({ calories: 278, protein: 0.4, carbs: 69, fat: 0.1, fiber: 1, iron: 1.6 }),
    supermarkets: [product("Mercadona", "Mermeladas y confituras", 1.85, 350, "alta", "https://tienda.mercadona.es/product/15091/mermelada-fresa-hacendado-tarro"), product("Consum", "Mermeladas", 2.05, 350)],
    alternativeIds: []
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
    id: "bacon",
    name: "Bacon",
    category: "carnes",
    tags: [],
    allergens: [],
    nutrientsPer100g: n({ calories: 541, protein: 37, carbs: 1.4, fat: 42, vitaminB12: 1.1, iron: 1.4 }),
    supermarkets: [product("Mercadona", "Charcutería", 3.45, 200, "alta", "https://tienda.mercadona.es/product/7791/bacon-hacendado-cintas-pack-2"), product("Consum", "Bacon", 3.65, 200)],
    alternativeIds: ["ham"]
  },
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
// ingrediente principal de la receta (primer ingrediente), salvo la
// tortilla de patata [0044 línea 3]: se encabeza por huevo pero su
// pictograma es la tortilla con patata (isTortillaDePatata), el mismo
// que la tarjeta, para que el modo cocina no enseñe un huevo frito.
const buildGallery = (id: string, title: string, mealType: MealType, ingredients: Array<[string, number]>, steps: string[]): RecipeStepMedia[] =>
  steps.slice(0, 6).map((_, index) => ({
    id: `${id}-step-${index + 1}`,
    title: `Paso ${index + 1}`,
    image: getStepArt(
      mealType,
      ingredients[0]?.[0] ?? "",
      index + 1,
      isTortillaDePatata(title, ingredients.map(([foodId]) => foodId)) ? "tortilla-patata" : undefined
    ),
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
  cuisine = "mediterranea",
  // [0039] Modos a los que va dirigida la receta (ver Recipe.lifestyles).
  lifestyles?: LifestyleMode[]
): Recipe => {
  const budget = buildBudgetInsight(ingredients, 1);
  const gallery = buildGallery(id, title, mealType, ingredients, steps);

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
    budget,
    ...(lifestyles ? { lifestyles } : {})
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
      "Corta el plátano en rodajas.",
      "Ponlo junto a la rebanada de pan en la cesta de la airfryer.",
      "Cocina 5 minutos en la airfryer a 180 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "breakfast-yogurt",
    "Huevo en molde en airfryer con tomate y leche",
    "desayuno",
    11,
    ["vegetariano", "sin_gluten"],
    [["egg", 100], ["tomato", 50], ["milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca el huevo en un molde apto para airfryer.",
      "Añade el tomate en dados.",
      "Cocina 8 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "breakfast-pan-mermelada",
    "Tostada en airfryer con mermelada",
    "desayuno",
    7,
    ["vegetariano"],
    [["whole_bread", 40], ["mermelada", 20], ["milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon la rebanada de pan en la cesta de la airfryer.",
      "Tuesta 4 minutos en la airfryer a 180 °C.",
      "Dale la vuelta a mitad en la airfryer.",
      "Al sacarlo de la airfryer, úntalo con mermelada.",
      "Sírvela con un vaso de leche."
    ]
  ),
  recipe(
    "breakfast-cereales",
    "Plátano asado en airfryer con almendras",
    "desayuno",
    11,
    ["vegano", "sin_gluten"],
    [["banana", 100], ["almonds", 20], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano.",
      "Córtalo por la mitad.",
      "Ponlo con las almendras por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 8 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvelo con un vaso de bebida de soja."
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
      "Pon el pan en la cesta de la airfryer.",
      "Casca el huevo en un molde apto para airfryer pequeño junto al tomate.",
      "Cocina 7 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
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
      "Bate el huevo con las espinacas picadas en un molde apto para airfryer.",
      "Cocina 9 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "breakfast-fruta",
    "Manzana asada en airfryer con almendras",
    "desayuno",
    13,
    ["vegano", "sin_gluten"],
    [["apple", 150], ["almonds", 20], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana en gajos.",
      "Ponla con las almendras.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvela con un vaso de bebida de soja."
    ]
  ),
  recipe(
    "breakfast-avena",
    "Avena horneada en airfryer con bebida de soja",
    "desayuno",
    15,
    ["vegetariano"],
    [["oats", 30], ["soy_milk", 150], ["flaxseed", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Mezcla la avena con la bebida de soja en un molde apto para airfryer.",
      "Espolvorea las semillas de lino por encima.",
      "Cocina 12 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que esté firme y la superficie dorada antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "breakfast-tortilla",
    "Tortilla pequeña de patata en airfryer con leche",
    "desayuno",
    17,
    ["vegetariano", "sin_gluten"],
    [["egg", 100], ["potato", 50], ["milk", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados finos.",
      "Caliéntalos 4 minutos en el microondas.",
      "Bate el huevo con la patata ya blanda en un molde apto para airfryer.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "breakfast-soja-cacao",
    "Plátano asado en airfryer con cacao",
    "desayuno",
    11,
    ["vegano", "sin_gluten"],
    [["banana", 100], ["cocoa_powder", 10], ["soy_milk", 200]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano.",
      "Córtalo por la mitad.",
      "Espolvorea el cacao por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 8 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvelo con un vaso de bebida de soja."
    ]
  ),
  recipe(
    "breakfast-bol-fruta",
    "Manzana y plátano asados en airfryer con chía",
    "desayuno",
    12,
    ["vegano", "sin_gluten"],
    [["apple", 80], ["banana", 60], ["chia", 20], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana y el plátano en trozos.",
      "Ponlos con la chía.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 9 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvelo con un vaso de bebida de soja."
    ]
  ),
  recipe(
    "breakfast-tofu-revuelto",
    "Tofu en dados en airfryer con tomate",
    "desayuno",
    13,
    ["vegano", "sin_gluten"],
    [["tofu", 100], ["tomato", 50]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados.",
      "Añade el tomate en trozos.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "breakfast-batido-soja",
    "Garbanzos crujientes en airfryer con tomate",
    "desayuno",
    13,
    ["vegano", "sin_gluten"],
    [["chickpeas", 60], ["tomato", 50], ["tofu", 50]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Sécalos bien.",
      "Corta el tofu en dados.",
      "Ponlos con el tomate y el tofu.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "breakfast-quinoa-fruta",
    "Boniato asado en airfryer con almendras",
    "desayuno",
    15,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 150], ["almonds", 10], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Ponlo con las almendras por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 12 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvelo con un vaso de bebida de soja."
    ]
  ),
  // [0039] DESAYUNOS DENSOS (solo activo y muy_activo): el techo de
  // desayuno era 238 kcal y el presupuesto de Muy activo es 307 kcal
  // (Activo 269). Estas 6 recetas (277-363 kcal, <= 0,88 €/ración)
  // suben el techo y dan profundidad al rung alto sin tocar Pasivo ni
  // Poco activo (campo `lifestyles`). Dentro de los topes de porción
  // de la [0036] (huevo 100 g, pan 60 g, avena sin tope de gramos).
  recipe(
    "breakfast-avena-leche",
    "Avena horneada en airfryer con leche",
    "desayuno",
    15,
    ["vegetariano", "alta-energia"],
    [["oats", 70], ["milk", 150]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Mezcla la avena con la leche en un molde apto para airfryer.",
      "Cocina 12 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que esté firme y la superficie dorada antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] OLEADA BARATA (solo activo y muy_activo): la primera oleada
  // llegó a Activo (99,9 %) pero Muy activo se quedó en 90,2 % y el
  // coste en 262,56 €: el rung alto era poco profundo y caro (pollo y
  // queso, 2,35-3,13 €/ración), así que el optimizador mezclaba con
  // recetas medias. Esta oleada usa legumbres, huevo, patata y aceite
  // (las kcal más baratas del catálogo, 0,05-0,15 €/100 kcal) para dar
  // profundidad barata al rung alto: 1 desayuno más, 2 medias mañanas,
  // 3 comidas, 2 meriendas y 4 cenas, todas <= 1,42 €/ración.
  // [0039] La pastilla decía "vegano", pero la avena no lleva el tag
  // "vegano" en el catálogo de alimentos (decisión [0023]: la avena no
  // vale como vegana) y el filtro vegano mira los alimentos, no la
  // pastilla: la receta nunca se servía a veganos y la pastilla mentía.
  // Se corrige a "vegetariano"; las veganas densas de desayuno son de
  // tofu (más abajo), no de avena.
  recipe(
    "breakfast-avena-platano",
    "Avena en airfryer con plátano",
    "desayuno",
    11,
    ["vegetariano", "alta-energia"],
    [["oats", 80], ["banana", 80]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon la avena con el plátano en rodajas en un molde apto para airfryer con 50 ml de agua.",
      "Cocina 8 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que esté firme y la superficie dorada antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-avena-platano-almendras",
    "Avena horneada en airfryer con plátano y almendras",
    "desayuno",
    15,
    ["vegetariano", "alta-energia"],
    [["oats", 60], ["banana", 80], ["almonds", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Mezcla la avena con el plátano en rodajas y las almendras en un molde apto para airfryer.",
      "Cocina 12 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que esté firme y la superficie dorada antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-huevo-pan-leche",
    "Huevo en molde en airfryer con pan y leche",
    "desayuno",
    12,
    ["vegetariano", "alta-energia"],
    [["egg", 100], ["whole_bread", 40], ["milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca el huevo en un molde apto para airfryer.",
      "Añade la leche.",
      "Pon la rebanada de pan al lado en la cesta de la airfryer.",
      "Cocina 9 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-tostada-queso-tomate",
    "Tostada gratinada en airfryer con queso y tomate",
    "desayuno",
    10,
    ["vegetariano", "alta-energia"],
    [["whole_bread", 60], ["cheese", 40], ["tomato", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan en la cesta de la airfryer con el tomate en rodajas y el queso por encima.",
      "Cocina 7 minutos en la airfryer a 180 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-avena-leche-platano",
    "Avena horneada en airfryer con leche y plátano",
    "desayuno",
    15,
    ["vegetariano", "alta-energia"],
    [["oats", 50], ["milk", 150], ["banana", 80]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Mezcla la avena con la leche y el plátano en rodajas en un molde apto para airfryer.",
      "Cocina 12 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que esté firme y la superficie dorada antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-huevo-queso-tomate",
    "Huevo en molde en airfryer con queso y tomate",
    "desayuno",
    12,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["egg", 100], ["cheese", 40], ["tomato", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca el huevo en un molde apto para airfryer.",
      "Añade el tomate en dados con el queso por encima.",
      "Cocina 9 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] DESAYUNOS DENSOS VEGANOS Y SIN GLUTEN (solo activo y
  // muy_activo): el vegano-Muy activo se quedaba en 89 % porque su
  // desayuno más alto era 220 kcal (la avena no es vegana en este
  // catálogo, decisión [0023]) y el sin-gluten-Muy en 94,9 % porque su
  // desayuno más alto era 272 kcal. Dos revueltos de tofu (390-402 kcal,
  // veganos, con 35-36 g de proteína) y dos de huevo con patata/boniato
  // y queso (417-435 kcal, sin gluten) suben ambos techos por encima del
  // presupuesto de Muy activo (307 kcal) con profundidad.
  recipe(
    "breakfast-tofu-tomate",
    "Tofu revuelto en airfryer con tomate",
    "desayuno",
    13,
    ["vegano", "alta-energia"],
    [["tofu", 200], ["tomato", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Desmenuza el tofu en un molde apto para airfryer con el tomate en dados y el aceite por encima.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que el tofu esté dorado y caliente por dentro antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-tofu-espinacas-tomate",
    "Tofu revuelto en airfryer con espinacas y tomate",
    "desayuno",
    13,
    ["vegano", "alta-energia"],
    [["tofu", 200], ["spinach", 50], ["tomato", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Desmenuza el tofu en un molde apto para airfryer con las espinacas y el tomate en dados y el aceite por encima.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que el tofu esté dorado y caliente por dentro antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-tortilla-queso",
    "Tortilla de patata en airfryer con queso",
    "desayuno",
    17,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["egg", 100], ["potato", 200], ["cheese", 40]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados finos.",
      "Caliéntalos 4 minutos en el microondas.",
      "Bate el huevo con la patata ya blanda y el queso en un molde apto para airfryer.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-huevo-boniato-queso",
    "Huevo en molde en airfryer con boniato y queso",
    "desayuno",
    16,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["egg", 100], ["sweet_potato", 200], ["cheese", 40]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta el boniato en dados finos.",
      "Caliéntalos 4 minutos en el microondas.",
      "Casca el huevo en un molde apto para airfryer con el boniato ya blando y el queso por encima.",
      "Cocina 9 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] Segunda oleada vegana (solo activo y muy_activo): con la
  // primera oleada el vegano-Muy activo subió del 89 % al 95,9 %, pero
  // el desayuno vegano seguía siendo el hueco más bajo (máx. 402 kcal
  // frente a 435 del resto). Dos revueltos de tofu con patata/boniato
  // (530-548 kcal) suben el techo vegano de desayuno y dan profundidad
  // al rung alto. Son también sin gluten por sus alimentos (tofu,
  // patata, boniato, aceite), así que ayudan al sin-gluten-Muy.
  recipe(
    "breakfast-tofu-patata",
    "Tofu revuelto en airfryer con patata",
    "desayuno",
    17,
    ["vegano", "alta-energia"],
    [["tofu", 200], ["potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados finos.",
      "Caliéntalos 4 minutos en el microondas.",
      "Desmenuza el tofu en un molde apto para airfryer con la patata ya blanda y el aceite por encima.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que el tofu esté dorado y caliente por dentro antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "breakfast-tofu-boniato",
    "Tofu revuelto en airfryer con boniato",
    "desayuno",
    17,
    ["vegano", "alta-energia"],
    [["tofu", 200], ["sweet_potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta el boniato en dados finos.",
      "Caliéntalos 4 minutos en el microondas.",
      "Desmenuza el tofu en un molde apto para airfryer con el boniato ya blando y el aceite por encima.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que el tofu esté dorado y caliente por dentro antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // SNACKS / MEDIA MAÑANA - en airfryer
  // [0023] snack-yogurt: título duplicado con snack-barrita-leche (360 g,
  // merienda); esta es la ración pequeña de media mañana (150 g, para picar).
  recipe(
    "snack-yogurt",
    "Garbanzos crujientes en airfryer para picar",
    "media_manana",
    15,
    ["vegano", "sin_gluten"],
    [["chickpeas", 100], ["olive_oil", 10], ["tofu", 50]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Sécalos bien.",
      "Corta el tofu en dados.",
      "Mézclalos con el aceite y el tofu.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 12 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que queden crujientes por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "snack-fruta",
    "Manzana asada en airfryer",
    "media_manana",
    13,
    ["vegano", "sin_gluten"],
    [["apple", 200], ["almonds", 20], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana en gajos.",
      "Ponla con las almendras.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvela con un vaso de bebida de soja."
    ]
  ),
  recipe(
    "snack-galletas",
    "Tostada en airfryer con queso",
    "media_manana",
    9,
    ["vegetariano"],
    [["whole_bread", 40], ["cheese", 30]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan.",
      "Coloca el queso por encima en la cesta de la airfryer.",
      "Cocina 6 minutos en la airfryer a 180 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sirve caliente."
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
    11,
    ["vegano", "sin_gluten"],
    [["banana", 100], ["cocoa_powder", 10], ["chia", 20], ["soy_milk", 200]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano.",
      "Córtalo por la mitad.",
      "Añade la chía.",
      "Espolvorea el cacao por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 8 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvelo con un vaso de bebida de soja."
    ]
  ),
  recipe(
    "snack-chia-soja",
    "Boniato en dados en airfryer con tofu y chía",
    "media_manana",
    16,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 150], ["olive_oil", 10], ["chia", 20], ["tofu", 50]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y el tofu en trozos.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Espolvorea la chía por encima.",
      "Cocina 13 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  // [0039] MEDIAS MAÑANAS DENSAS (solo activo y muy_activo): el techo
  // era 290 kcal y el presupuesto de Muy activo es 368 kcal (Activo
  // 323). Estas 5 recetas (334-411 kcal, <= 1,38 €/ración) suben el
  // techo y dan profundidad al rung alto. Solo 5 recetas en el hueco
  // antes; ahora 10 en el catálogo, 5 de ellas densas.

  // [0039] snack-tostada-huevo-queso era una copia exacta de la receta
  // base snack-galletas-leche (mismo título, ingredientes y pasos): se
  // diferencia con tomate y aceite (513 kcal, sigue en el rung denso).
  recipe(
    "snack-tostada-huevo-queso",
    "Tostada en airfryer con huevo, queso y tomate",
    "media_manana",
    12,
    ["vegetariano", "alta-energia"],
    [["whole_bread", 60], ["egg", 100], ["cheese", 40], ["tomato", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan en la cesta de la airfryer.",
      "Casca el huevo en un molde apto para airfryer pequeño con el queso por encima y el tomate en rodajas al lado.",
      "Cocina 9 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] Segunda oleada vegana (solo activo y muy_activo): la media
  // mañana vegana era el segundo hueco más bajo (máx. 424 kcal). Dos
  // medias mañanas de legumbres con boniato (492-588 kcal) suben su
  // techo y dan profundidad al rung alto vegano. También sin gluten por
  // sus alimentos.
  recipe(
    "snack-garbanzos-boniato-aceite",
    "Garbanzos en airfryer con boniato y aceite",
    "media_manana",
    19,
    ["vegano", "alta-energia"],
    [["chickpeas", 200], ["sweet_potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Escurre los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-lentejas-boniato-aceite",
    "Lentejas en airfryer con boniato y aceite",
    "media_manana",
    19,
    ["vegano", "alta-energia"],
    [["lentils", 200], ["sweet_potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Escurre las lentejas.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] El título era idéntico al de la receta base snack-fruta-seca
  // (merienda): esta densa lleva aceite y no nueces, así que el título
  // refleja sus ingredientes reales.
  recipe(
    "snack-boniato-almendras",
    "Boniato en dados en airfryer con garbanzos y almendras",
    "media_manana",
    16,
    ["vegano", "sin_gluten", "alta-energia"],
    [["sweet_potato", 200], ["almonds", 20], ["olive_oil", 10], ["chickpeas", 100]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Ponlo con los garbanzos y las almendras por encima.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 13 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-platano-avena-almendras",
    "Plátano asado en airfryer con avena y almendras",
    "media_manana",
    13,
    ["vegetariano", "alta-energia"],
    [["banana", 150], ["oats", 40], ["almonds", 10], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano.",
      "Córtalo por la mitad.",
      "Ponlo con la avena y las almendras por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvelo con un vaso de bebida de soja."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-tostada-hummus",
    "Tostada en airfryer con hummus",
    "media_manana",
    9,
    ["vegetariano", "alta-energia"],
    [["hummus", 80], ["whole_bread", 60], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon la rebanada de pan en la cesta de la airfryer.",
      "Tuesta 6 minutos en la airfryer a 180 °C.",
      "Dale la vuelta a mitad en la airfryer.",
      "Al sacarlo de la airfryer, unta el hummus.",
      "Añade el aceite por encima.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] OLEADA BARATA (solo activo y muy_activo): 2 medias mañanas
  // baratas (lentejas y boniato con garbanzos, <= 0,40 €/ración) para
  // dar profundidad al rung alto de media mañana.
  recipe(
    "snack-lentejas-aceite",
    "Lentejas crujientes en airfryer con aceite",
    "media_manana",
    13,
    ["vegano", "sin_gluten", "alta-energia"],
    [["lentils", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre las lentejas.",
      "Sécalas bien.",
      "Mézclalas con el aceite.",
      "Ponlas en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que queden crujientes por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-boniato-garbanzos",
    "Boniato en dados en airfryer con garbanzos",
    "media_manana",
    16,
    ["vegano", "sin_gluten", "alta-energia"],
    [["sweet_potato", 200], ["chickpeas", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Ponlo con los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 13 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // COMIDAS - en airfryer
  recipe(
    "lunch-pasta-tomate",
    "Pollo en airfryer con patata, pan y zanahoria",
    "comida",
    21,
    [],
    [["chicken", 200], ["potato", 200], ["whole_bread", 60], ["carrot", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados.",
      "Ponlos con la zanahoria y el pan al lado.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-arroz-pollo",
    "Pollo en airfryer con boniato, brócoli y pan",
    "comida",
    21,
    [],
    [["chicken", 130], ["sweet_potato", 200], ["broccoli", 180], ["whole_bread", 60], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y el boniato en dados.",
      "Ponlos con el brócoli y el pan al lado.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-lentejas",
    "Hamburguesa de lentejas en airfryer con patata",
    "comida",
    17,
    ["vegetariano", "sin_gluten"],
    [["lentils", 200], ["potato", 200], ["egg", 50], ["olive_oil", 10], ["flaxseed", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Aplasta las lentejas con un tenedor junto con el huevo, forma una hamburguesa.",
      "Ponla junto a la patata en dados en la cesta de la airfryer.",
      "Espolvorea el lino molido por encima.",
      "Cocina 14 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-ensalada",
    "Pollo en airfryer con tomate y queso",
    "comida",
    19,
    ["sin_gluten"],
    [["chicken", 200], ["tomato", 150], ["cheese", 40], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y el tomate en gajos.",
      "Ponlos con el queso por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-pasta-pollo",
    "Tofu en airfryer con boniato, tomate y garbanzos",
    "comida",
    19,
    ["vegano", "sin_gluten"],
    [["tofu", 200], ["sweet_potato", 200], ["tomato", 100], ["chickpeas", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos.",
      "Ponlos con el tomate y los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-huevos-patatas",
    "Huevos en molde en airfryer con patata y leche",
    "comida",
    19,
    ["vegetariano", "sin_gluten"],
    [["egg", 100], ["potato", 200], ["milk", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Casca los huevos en un molde apto para airfryer junto a la patata.",
      "Cocina 16 minutos en la airfryer a 190 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-sandwich",
    "Sándwich caliente en airfryer de jamón y queso",
    "comida",
    10,
    [],
    [["whole_bread", 60], ["ham", 80], ["cheese", 40], ["tomato", 50], ["butter", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Monta el sándwich con el jamón, el queso y el tomate,.",
      "Úntalo por fuera con mantequilla en la cesta de la airfryer.",
      "Cocina 7 minutos en la airfryer a 180 °C.",
      "Dale la vuelta a mitad en la airfryer para que se dore por los dos lados.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-pizza",
    "Pan con tomate y queso gratinado en airfryer",
    "comida",
    10,
    ["vegetariano"],
    [["whole_bread", 80], ["tomato_sauce", 80], ["cheese", 40], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Pon el pan en la cesta de la airfryer.",
      "Reparte por encima la salsa de tomate y el queso en la cesta de la airfryer.",
      "Cocina 7 minutos en la airfryer a 190 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-arroz-frito",
    "Garbanzos crujientes en airfryer con patata",
    "comida",
    19,
    ["vegano", "sin_gluten"],
    [["chickpeas", 200], ["potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Sécalos bien.",
      "Corta la patata en dados.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-wrap",
    "Sándwich caliente en airfryer de pollo y queso",
    "comida",
    13,
    [],
    [["whole_bread", 60], ["chicken", 150], ["cheese", 40], ["lettuce", 30]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Monta el sándwich con el pollo, el queso y la lechuga en la cesta de la airfryer.",
      "Cocina 10 minutos en la airfryer a 190 °C.",
      "Dale la vuelta a mitad en la airfryer para que se dore por los dos lados.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-menestra",
    "Verduras en airfryer con garbanzos",
    "comida",
    19,
    ["vegano", "sin_gluten"],
    [["broccoli", 180], ["potato", 200], ["carrot", 120], ["chickpeas", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta las verduras en trozos.",
      "Ponlas con los garbanzos escurridos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-guiso-lentejas",
    "Lentejas en airfryer con boniato",
    "comida",
    21,
    ["vegano", "sin_gluten"],
    [["lentils", 200], ["sweet_potato", 200], ["onion", 80], ["tomato", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y la cebolla en juliana.",
      "Mézclalos con las lentejas escurridas.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 18 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-quinoa-ensalada",
    "Pollo en airfryer con calabaza y tomate",
    "comida",
    19,
    ["sin_gluten"],
    [["chicken", 200], ["pumpkin", 200], ["tomato", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la calabaza en dados.",
      "Ponlos con el tomate.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-sopa-fideos",
    "Huevos en molde en airfryer con patata y tomate",
    "comida",
    18,
    ["vegetariano", "sin_gluten"],
    [["egg", 100], ["potato", 200], ["tomato", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Casca los huevos en un molde apto para airfryer con el tomate.",
      "Cocina 15 minutos en la airfryer a 190 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-boniato-pollo",
    "Boniato y patata en airfryer con pollo y brócoli",
    "comida",
    21,
    ["sin_gluten"],
    [["sweet_potato", 200], ["chicken", 150], ["broccoli", 180], ["potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el boniato y la patata en dados y el pollo en trozos.",
      "Ponlos con el brócoli.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  // [0043-L1] Lino en vez de zanahoria: la zanahoria salía del hueco
  // (no está en el título) y 10 g de lino molido espolvoreado aportan
  // 2,28 g de ALA por ración con +12,4 kcal y +0,93 g de proteína
  // (zanahoria 100 g: 41 kcal; lino 10 g: 53,4 kcal). Mantiene 5
  // ingredientes: con 6 la receta saldría del plan
  // (isRecipePlanCompliant exige <= 5). Precedente: lunch-lentejas y
  // lunch-tofu-verduras ya espolvorean el lino por encima.
  recipe(
    "lunch-garbanzos-tomate",
    "Garbanzos en airfryer con tomate y cebolla",
    "comida",
    16,
    ["vegano", "sin_gluten"],
    [["chickpeas", 200], ["tomato_sauce", 150], ["onion", 80], ["olive_oil", 10], ["flaxseed", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Mézclalos con la salsa de tomate y la cebolla en un molde apto para airfryer.",
      "Espolvorea el lino molido por encima.",
      "Cocina 13 minutos en la airfryer a 190 °C sin remover ni darle la vuelta.",
      "Comprueba que esté bien caliente y la salsa burbujeante antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-arroz-lentejas",
    "Lentejas en airfryer con zanahoria y patata",
    "comida",
    21,
    ["vegano", "sin_gluten"],
    [["lentils", 200], ["carrot", 120], ["potato", 200], ["onion", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata y la zanahoria en dados.",
      "Mézclalas con las lentejas escurridas y la cebolla.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 18 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-tofu-verduras",
    "Tofu en airfryer con brócoli, boniato y almendras",
    "comida",
    19,
    ["vegano", "sin_gluten"],
    [["tofu", 160], ["broccoli", 180], ["sweet_potato", 200], ["almonds", 20], ["olive_oil", 10], ["flaxseed", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos.",
      "Ponlos con el brócoli.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Espolvorea las semillas de lino por encima.",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-ensalada-garbanzos",
    "Garbanzos en airfryer con tomate asado",
    "comida",
    16,
    ["vegano", "sin_gluten"],
    [["chickpeas", 200], ["tomato", 150], ["onion", 50], ["olive_oil", 10], ["walnuts", 20]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Sécalos bien.",
      "Corta el tomate en gajos.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Añade las nueces troceadas por encima.",
      "Cocina 13 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-pasta-brocoli",
    "Patata en airfryer con huevo y queso",
    "comida",
    19,
    ["vegetariano", "sin_gluten"],
    [["potato", 200], ["egg", 100], ["cheese", 40], ["milk", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Casca los huevos en un molde apto para airfryer con el queso por encima.",
      "Cocina 16 minutos en la airfryer a 190 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-pollo-arroz-rapido",
    "Pollo troceado en airfryer con patata y zanahoria",
    "comida",
    19,
    ["sin_gluten"],
    [["chicken", 150], ["potato", 200], ["carrot", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados.",
      "Ponlos con la zanahoria en la cesta de la airfryer.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-pisto-huevo",
    "Huevo en molde en airfryer con patata, tomate y leche",
    "comida",
    19,
    ["vegetariano", "sin_gluten"],
    [["potato", 200], ["tomato", 150], ["egg", 100], ["milk", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata y el tomate en dados.",
      "Casca los huevos en un molde apto para airfryer con la patata y el tomate.",
      "Cocina 16 minutos en la airfryer a 190 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "lunch-quinoa-verduras",
    "Boniato y calabaza en airfryer con garbanzos",
    "comida",
    19,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 200], ["pumpkin", 240], ["broccoli", 120], ["chickpeas", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato y la calabaza en dados.",
      "Ponlos con el brócoli y los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  // [0039] OLEADA BARATA (solo activo y muy_activo): 3 comidas densas
  // y baratas (garbanzos/lentejas con patata o boniato, <= 1,39 €) para
  // cubrir el presupuesto de comida de Muy activo (793 kcal tras
  // reservar los boosters) sin subir el coste mensual.
  recipe(
    "lunch-garbanzos-boniato-huevo",
    "Garbanzos con boniato y huevo en airfryer",
    "comida",
    17,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["chickpeas", 200], ["sweet_potato", 200], ["egg", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Escurre los garbanzos.",
      "Casca el huevo en un molde apto para airfryer.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 14 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Comprueba que el huevo cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "lunch-lentejas-patata-huevo",
    "Lentejas con patata y huevo en airfryer",
    "comida",
    17,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["lentils", 200], ["potato", 200], ["egg", 100], ["olive_oil", 10], ["tomato", 150]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata y el tomate en dados.",
      "Escurre las lentejas.",
      "Casca el huevo en un molde apto para airfryer.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 14 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Comprueba que el huevo cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "lunch-garbanzos-patata-bacon",
    "Garbanzos con patata y bacon en airfryer",
    "comida",
    19,
    ["alta-energia"],
    [["chickpeas", 200], ["potato", 200], ["bacon", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla con los garbanzos y el bacon.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] COMIDAS DENSAS VEGANAS (solo activo y muy_activo): el
  // vegano-Muy activo se quedaba en 89 % también por la comida: su
  // techo era 763 kcal y solo tenía profundidad en el rung bajo. Tres
  // comidas de legumbres con tofu (735-873 kcal, 48-56 g de proteína)
  // suben el techo y dan profundidad al rung alto vegano.
  recipe(
    "lunch-garbanzos-patata-tofu",
    "Garbanzos en airfryer con patata y tofu",
    "comida",
    19,
    ["vegano", "alta-energia"],
    [["chickpeas", 200], ["potato", 200], ["tofu", 150], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados y el tofu en trozos.",
      "Escurre los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "lunch-lentejas-patata-tofu",
    "Lentejas en airfryer con patata y tofu",
    "comida",
    19,
    ["vegano", "alta-energia"],
    [["lentils", 200], ["potato", 200], ["tofu", 150], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados y el tofu en trozos.",
      "Escurre las lentejas.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "lunch-tofu-patata-garbanzos-tomate",
    "Tofu en airfryer con patata, garbanzos y tomate",
    "comida",
    19,
    ["vegano", "alta-energia"],
    [["tofu", 200], ["potato", 200], ["chickpeas", 200], ["tomato", 80], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el tofu en dados y la patata en dados.",
      "Ponlos con los garbanzos y el tomate.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // MERIENDAS - en airfryer
  recipe(
    "snack-merienda-yogurt",
    "Tostada en airfryer con queso y patata",
    "merienda",
    13,
    ["vegetariano"],
    [["whole_bread", 60], ["cheese", 40], ["potato", 150], ["tomato", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Pon el pan con el queso y el tomate por encima en la cesta de la airfryer.",
      "Cocina 10 minutos en la airfryer a 180 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "snack-arroz-leche",
    "Tostada en airfryer con plátano asado y chocolate",
    "merienda",
    11,
    ["vegetariano"],
    [["whole_bread", 50], ["banana", 150], ["chocolate", 30], ["milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pela el plátano.",
      "Córtalo por la mitad.",
      "Pon el chocolate por encima en la cesta de la airfryer.",
      "Cocina 8 minutos en la airfryer a 180 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sírvela con un vaso de leche."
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
    13,
    ["vegano", "sin_gluten"],
    [["apple", 200], ["almonds", 20], ["cocoa_powder", 10], ["soy_milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la manzana en gajos.",
      "Ponla con las almendras.",
      "Espolvorea el cacao por encima.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 180 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sírvela con un vaso de bebida de soja."
    ]
  ),
  recipe(
    "snack-galletas-leche",
    "Tostada en airfryer con huevo y queso",
    "merienda",
    13,
    ["vegetariano"],
    [["whole_bread", 60], ["egg", 100], ["cheese", 40]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan en la cesta de la airfryer.",
      "Casca el huevo en un molde apto para airfryer pequeño con el queso.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  // [0023] snack-yogur-fruta: título duplicado con snack-galletas-leche;
  // esta lleva patata (130 g) y menos queso (60 g), así que el título la
  // distingue.
  recipe(
    "snack-yogur-fruta",
    "Tostada en airfryer con huevo, queso y patata",
    "merienda",
    13,
    ["vegetariano"],
    [["egg", 100], ["cheese", 40], ["whole_bread", 60], ["potato", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca los huevos en un molde apto para airfryer con el queso.",
      "Corta la patata en dados.",
      "Pon el pan al lado.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "snack-tostada-mermelada",
    "Tostada en airfryer con mantequilla y mermelada",
    "merienda",
    8,
    ["vegetariano"],
    [["whole_bread", 60], ["butter", 10], ["mermelada", 20], ["milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan en la cesta de la airfryer, sin amontonar.",
      "Tuesta 5 minutos en la airfryer a 180 °C.",
      "Al sacarlo de la airfryer, úntalo con mantequilla y mermelada.",
      "Sírvela con un vaso de leche."
    ]
  ),
  recipe(
    "snack-barrita-leche",
    "Garbanzos crujientes en airfryer",
    "merienda",
    16,
    ["vegano", "sin_gluten"],
    [["chickpeas", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Sécalos bien.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 13 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "snack-fruta-seca",
    "Boniato en dados en airfryer con tofu, almendras y nueces",
    "merienda",
    16,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 200], ["almonds", 20], ["walnuts", 20], ["tofu", 50]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y el tofu en trozos.",
      "Ponlos con las almendras y las nueces por encima.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 13 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "snack-cereales-leche",
    "Patata en airfryer con queso",
    "merienda",
    19,
    ["vegetariano", "sin_gluten"],
    [["potato", 200], ["cheese", 40], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla con el queso por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "snack-chocolate-leche",
    "Tostada en airfryer con plátano y chocolate",
    "merienda",
    9,
    ["vegetariano"],
    [["whole_bread", 60], ["chocolate", 30], ["butter", 10], ["banana", 100], ["milk", 100]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan con el plátano y el chocolate por encima en la cesta de la airfryer.",
      "Cocina 6 minutos en la airfryer a 180 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sírvela con un vaso de leche."
    ]
  ),
  recipe(
    "snack-soja-cacao",
    "Tofu en dados en airfryer con boniato y garbanzos",
    "merienda",
    15,
    ["vegano", "sin_gluten"],
    [["tofu", 150], ["sweet_potato", 150], ["chickpeas", 100], ["tomato", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos.",
      "Añade los garbanzos y el tomate.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 12 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "snack-hummus-verdura",
    "Hummus con zanahoria asada en airfryer",
    "merienda",
    13,
    ["vegano", "sin_gluten"],
    [["hummus", 80], ["carrot", 150], ["olive_oil", 10], ["chickpeas", 100]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la zanahoria en bastones.",
      "Escurre los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 10 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  // [0039] MERIENDAS DENSAS (solo activo y muy_activo): el techo era
  // 571 kcal y el presupuesto de Muy activo es 614 kcal (Activo 538).
  // Estas 5 recetas (563-653 kcal, <= 1,93 €/ración) suben el techo y
  // dan profundidad al rung alto.
  recipe(
    "snack-tostada-gratinada-huevo",
    "Tostada gratinada en airfryer con huevo y queso",
    "merienda",
    13,
    ["vegetariano", "alta-energia"],
    [["whole_bread", 80], ["egg", 100], ["cheese", 60], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Pon el pan en la cesta de la airfryer.",
      "Casca el huevo en un molde apto para airfryer pequeño con el queso por encima.",
      "Cocina 10 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-patata-queso-bacon",
    "Patata en airfryer con queso y bacon",
    "merienda",
    19,
    ["alta-energia"],
    [["potato", 200], ["cheese", 60], ["bacon", 50]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla con el queso y el bacon por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-garbanzos-queso",
    "Garbanzos crujientes en airfryer con queso",
    "merienda",
    15,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["chickpeas", 200], ["olive_oil", 10], ["cheese", 40]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Sécalos bien.",
      "Mézclalos con el aceite.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 12 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que queden crujientes por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] El título era idéntico al de la receta base lunch-pasta-
  // brocoli (comida, con leche): esta densa lleva aceite y más queso
  // (60 g) y no lleva leche, así que el título refleja sus ingredientes.
  recipe(
    "snack-patata-huevo-queso",
    "Patata en airfryer con huevo, queso y aceite",
    "merienda",
    17,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["potato", 200], ["egg", 100], ["cheese", 60], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla en la cesta.",
      "Casca el huevo en un molde apto para airfryer con el queso por encima.",
      "Cocina 14 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] Segunda oleada vegana (solo activo y muy_activo): la
  // merienda vegana tenía solo 8 recetas y su rung alto dependía de
  // dos (637 y 615 kcal). Esta merienda (804 kcal) da un tercer rung
  // alto vegano en merienda. También sin gluten por sus alimentos.
  recipe(
    "snack-garbanzos-tofu-boniato",
    "Garbanzos en airfryer con tofu y boniato",
    "merienda",
    19,
    ["vegano", "alta-energia"],
    [["chickpeas", 200], ["tofu", 150], ["sweet_potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en dados.",
      "Escurre los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-tofu-boniato-almendras",
    "Tofu en dados en airfryer con boniato y almendras",
    "merienda",
    17,
    ["vegano", "sin_gluten", "alta-energia"],
    [["tofu", 150], ["sweet_potato", 200], ["almonds", 20], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en dados.",
      "Ponlos con las almendras por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 14 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] OLEADA BARATA (solo activo y muy_activo): 2 meriendas
  // veganas y baratas (garbanzos con patata o boniato, <= 0,55 €) para
  // dar profundidad al rung alto de merienda.
  recipe(
    "snack-garbanzos-patata",
    "Garbanzos en airfryer con patata",
    "merienda",
    17,
    ["vegano", "sin_gluten", "alta-energia"],
    [["chickpeas", 200], ["potato", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla con los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 14 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "snack-garbanzos-boniato",
    "Garbanzos en airfryer con boniato",
    "merienda",
    16,
    ["vegano", "sin_gluten", "alta-energia"],
    [["chickpeas", 200], ["sweet_potato", 200], ["olive_oil", 10], ["chia", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Ponlo con los garbanzos.",
      "Espolvorea la chía por encima.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 13 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // CENAS - en airfryer
  recipe(
    "dinner-omelette",
    "Tortilla en airfryer con pan y leche",
    "cena",
    15,
    ["vegetariano"],
    [["egg", 100], ["whole_bread", 60], ["milk", 50], ["tofu", 50]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Bate los huevos en un molde apto para airfryer.",
      "Corta el tofu en dados.",
      "Pon el tofu en el molde.",
      "Pon el pan al lado.",
      "Cocina 12 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-tortilla-patata",
    "Tortilla de patata en airfryer con pan y leche",
    "cena",
    25,
    ["vegetariano"],
    [["egg", 100], ["potato", 200], ["whole_bread", 60], ["milk", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la patata en dados finos.",
      "Caliéntalos 4 minutos en el microondas.",
      "Bate los huevos con la patata ya blanda en un molde apto para airfryer.",
      "Pon el pan al lado.",
      "Cocina 18 minutos en la airfryer a 190 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-sopa",
    "Calabaza y zanahoria en airfryer con garbanzos y champiñones",
    "cena",
    19,
    ["vegano", "sin_gluten"],
    [["pumpkin", 240], ["carrot", 180], ["chickpeas", 200], ["olive_oil", 10], ["uv_mushrooms", 100]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la calabaza y la zanahoria en dados.",
      "Ponlas con los garbanzos y los champiñones.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-pescado",
    "Pollo en airfryer con patata y tomate",
    "cena",
    21,
    [],
    [["chicken", 150], ["potato", 200], ["tomato", 150], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados.",
      "Ponlos con el tomate en la cesta de la airfryer.",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-pollo-asado",
    "Pollo en airfryer con patata y zanahoria",
    "cena",
    21,
    ["sin_gluten"],
    [["chicken", 200], ["potato", 200], ["carrot", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados.",
      "Ponlos con la zanahoria.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-crema",
    "Boniato y brócoli en airfryer con tofu",
    "cena",
    19,
    ["vegano", "sin_gluten"],
    [["sweet_potato", 200], ["broccoli", 180], ["tofu", 150], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados y el tofu en trozos.",
      "Ponlos con el brócoli.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-huevos-cocidos",
    "Huevos en molde en airfryer con pan y queso",
    "cena",
    15,
    ["vegetariano"],
    [["egg", 100], ["whole_bread", 60], ["cheese", 40], ["butter", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca los huevos en un molde apto para airfryer.",
      "Pon el pan con queso al lado.",
      "Cocina 12 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-arroz-blanco",
    "Pollo en airfryer con boniato y pan",
    "cena",
    21,
    [],
    [["chicken", 160], ["sweet_potato", 200], ["whole_bread", 60], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y el boniato en dados.",
      "Ponlos con el pan al lado.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-pasta-carbonara",
    "Huevo en molde en airfryer con bacon y queso",
    "cena",
    15,
    ["sin_gluten"],
    [["egg", 100], ["bacon", 60], ["cheese", 40]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Casca los huevos en un molde apto para airfryer con el bacon en tiras y el queso.",
      "Cocina 12 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-ensalada-vegana",
    "Garbanzos en airfryer con calabaza y zanahoria",
    "cena",
    17,
    ["vegano", "sin_gluten"],
    [["chickpeas", 200], ["pumpkin", 240], ["carrot", 180], ["olive_oil", 10], ["tofu", 50]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta la calabaza y la zanahoria en dados.",
      "Corta el tofu en dados.",
      "Ponlas con los garbanzos y el tofu.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 14 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-tostadas",
    "Tostadas en airfryer con jamón y queso",
    "cena",
    12,
    [],
    [["whole_bread", 80], ["ham", 80], ["cheese", 40], ["butter", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Monta las tostadas con el jamón y el queso y úntalas por fuera con mantequilla en la cesta de la airfryer.",
      "Cocina 9 minutos en la airfryer a 180 °C sin darle la vuelta, para que no se caiga la cobertura.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-sardinas",
    "Huevos en molde en airfryer con patata y espinacas",
    "cena",
    18,
    ["vegetariano"],
    [["egg", 100], ["potato", 200], ["spinach", 50], ["cheese", 40], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Casca los huevos en un molde apto para airfryer con las espinacas y el queso.",
      "Cocina 15 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  recipe(
    "dinner-tofu-plancha",
    "Tofu en airfryer con boniato, brócoli y garbanzos",
    "cena",
    19,
    ["vegano", "sin_gluten"],
    [["tofu", 150], ["sweet_potato", 200], ["broccoli", 180], ["chickpeas", 120], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos.",
      "Ponlos con el brócoli y los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  // [0043-L1] Lino en vez de cebolla: la cebolla no está en el título
  // ni en los pasos (solo como aromático) y 10 g de lino espolvoreado
  // aportan 2,28 g de ALA por ración con +33,4 kcal y +1,28 g de
  // proteína (cebolla 50 g: 20 kcal; lino 10 g: 53,4 kcal), acercando
  // la ración al presupuesto de la cena. Mantiene 5 ingredientes: con
  // 6 la receta saldría del plan (isRecipePlanCompliant exige <= 5).
  recipe(
    "dinner-garbanzos-espinacas",
    "Garbanzos en airfryer con brócoli y tomate",
    "cena",
    16,
    ["vegano", "sin_gluten"],
    [["chickpeas", 200], ["broccoli", 100], ["tofu", 50], ["olive_oil", 10], ["flaxseed", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Escurre los garbanzos.",
      "Sécalos bien.",
      "Corta el tofu en dados.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Espolvorea el lino molido por encima.",
      "Cocina 13 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  ),
  // [0039] CENAS DENSAS (solo activo y muy_activo): el techo era 734
  // kcal y el presupuesto de Muy activo es 890 kcal (Activo 780).
  // Estas 6 recetas (757-850 kcal, <= 2,97 €/ración) suben el techo y
  // dan profundidad al rung alto; además aportan 45-70 g de proteína
  // por ración, lo que acerca la proteína de Muy activo a su objetivo
  // (136 g/día; hoy 132,6 g). Una de ellas es vegana (tofu).
  recipe(
    "dinner-pollo-patata-huevo",
    "Pollo en airfryer con patata, huevo y queso",
    "cena",
    21,
    ["alta-energia"],
    [["chicken", 150], ["potato", 200], ["cheese", 40], ["egg", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados.",
      "Casca el huevo en un molde apto para airfryer con el queso por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Comprueba que el huevo cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-pollo-boniato-huevo",
    "Pollo en airfryer con boniato, huevo y queso",
    "cena",
    21,
    ["alta-energia"],
    [["chicken", 150], ["sweet_potato", 200], ["cheese", 40], ["egg", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y el boniato en dados.",
      "Casca el huevo en un molde apto para airfryer con el queso por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Comprueba que el huevo cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-bacon-huevo-patata",
    "Bacon en airfryer con huevo, patata y queso",
    "cena",
    19,
    ["alta-energia"],
    [["bacon", 80], ["egg", 100], ["potato", 200], ["cheese", 40]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla con el bacon en la cesta.",
      "Casca el huevo en un molde apto para airfryer con el queso por encima.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Comprueba que el huevo cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-tofu-boniato-garbanzos",
    "Tofu en airfryer con boniato y garbanzos",
    "cena",
    19,
    ["vegano", "sin_gluten", "alta-energia"],
    [["tofu", 200], ["sweet_potato", 200], ["chickpeas", 100], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en dados.",
      "Escurre los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-pollo-patata-bacon",
    "Pollo en airfryer con patata y bacon",
    "cena",
    21,
    ["alta-energia"],
    [["chicken", 150], ["potato", 200], ["bacon", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el pollo en trozos y la patata en dados.",
      "Ponlos con el bacon.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 18 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-tortilla-queso-bacon",
    "Tortilla de patata en airfryer con queso y bacon",
    "cena",
    21,
    ["alta-energia"],
    [["egg", 100], ["cheese", 60], ["potato", 200], ["bacon", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 180 °C durante 3 minutos.",
      "Corta la patata en dados finos.",
      "Caliéntalos 4 minutos en el microondas.",
      "Bate el huevo con la patata ya blanda, el queso y el bacon en un molde apto para airfryer.",
      "Cocina 14 minutos en la airfryer a 180 °C sin remover ni darle la vuelta.",
      "Comprueba que cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] OLEADA BARATA (solo activo y muy_activo): 4 cenas densas y
  // baratas (garbanzos/lentejas con patata o boniato, <= 1,42 €) para
  // cubrir el presupuesto de cena de Muy activo (890 kcal) sin subir
  // el coste mensual; dos son veganas.
  recipe(
    "dinner-garbanzos-patata-huevo",
    "Garbanzos en airfryer con patata y huevo",
    "cena",
    19,
    ["vegetariano", "sin_gluten", "alta-energia"],
    [["chickpeas", 200], ["potato", 200], ["egg", 100], ["olive_oil", 20]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Escurre los garbanzos.",
      "Casca el huevo en un molde apto para airfryer.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Comprueba que el huevo cuaje antes de sacar de la airfryer.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-garbanzos-patata-bacon",
    "Garbanzos en airfryer con patata y bacon",
    "cena",
    19,
    ["alta-energia"],
    [["chickpeas", 200], ["potato", 200], ["bacon", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla con los garbanzos y el bacon.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-lentejas-patata-bacon",
    "Lentejas en airfryer con patata y bacon",
    "cena",
    19,
    ["alta-energia"],
    [["lentils", 200], ["potato", 200], ["bacon", 50], ["olive_oil", 10], ["flaxseed", 20]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta la patata en dados.",
      "Ponla con las lentejas y el bacon.",
      "Espolvorea el lino molido por encima.",
      "Ponlo en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-garbanzos-boniato-bacon",
    "Garbanzos en airfryer con boniato y bacon",
    "cena",
    19,
    ["alta-energia"],
    [["chickpeas", 200], ["sweet_potato", 200], ["bacon", 50], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 200 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Ponlo con los garbanzos y el bacon.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 200 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] CENA VEGANA DENSA (solo activo y muy_activo): el vegano
  // solo tenía una cena densa (tofu-boniato-garbanzos, 757 kcal) y el
  // vegano-Muy activo se quedaba en 85,1 %. Esta cena (849 kcal,
  // 1,87 €) da un segundo rung alto vegano en cena.
  recipe(
    "dinner-garbanzos-boniato-tofu",
    "Garbanzos en airfryer con boniato y tofu",
    "cena",
    19,
    ["vegano", "sin_gluten", "alta-energia"],
    [["chickpeas", 200], ["sweet_potato", 200], ["tofu", 150], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en dados.",
      "Escurre los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar.",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0039] CENAS DENSAS VEGANAS (solo activo y muy_activo): el
  // generador solo servía 1 cena distinta en vegano-Muy activo (la
  // única que llegaba al presupuesto de cena): con estas 3 cenas
  // (786-825 kcal, 48-57 g de proteína) el rung alto vegano en cena
  // pasa de 2 a 5 recetas.
  recipe(
    "dinner-tofu-patata-garbanzos",
    "Tofu en airfryer con patata y garbanzos",
    "cena",
    19,
    ["vegano", "sin_gluten", "alta-energia"],
    [["tofu", 150], ["potato", 200], ["chickpeas", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y la patata en dados.",
      "Escurre los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  recipe(
    "dinner-lentejas-boniato-tofu",
    "Lentejas en airfryer con boniato y tofu",
    "cena",
    19,
    ["vegano", "sin_gluten", "alta-energia"],
    [["lentils", 200], ["sweet_potato", 200], ["tofu", 200], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en dados.",
      "Escurre las lentejas.",
      "Ponlo en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0047-L2] Lino molido en la cena vegana más servida de Muy activo:
  // dinner-garbanzos-boniato-lentejas pasa de 820,4 a 873,8 kcal
  // (+53,4) y de 0,08 a 2,36 g de ALA por ración (+2,28), con +1,83 g
  // de proteína. Es la cena con más usos en vegetariano-Muy activo
  // (x7/mes antes del cambio, x8 después: el mejor ajuste al hueco
  // la hace más atractiva al generador). Medido, el ALA de
  // vegetariano-Muy activo sube de 1,64 a 2,17 g/día (+0,53; el
  // cálculo directo +2,28 × 7 / 30 sobreestima un poco porque el
  // re-picking desplaza otras cenas con algo de ALA). El hueco lo
  // admite: presupuesto de cena en Muy activo 890,3 kcal, la
  // desviación baja de 69,9 a 16,5 kcal, así que el refuerzo es
  // kcal-neutro en el sentido del generador (mejora el ajuste al
  // hueco en vez de empeorarlo). Mantiene 5 ingredientes:
  // con 6 saldría del plan. La receta lleva puerta activo/muy_activo,
  // así que Pasivo y Poco activo no se mueven. Precedente [0043-L1]:
  // lunch-garbanzos-tomate y dinner-garbanzos-espinacas espolvorean el
  // lino molido por encima.
  recipe(
    "dinner-garbanzos-boniato-lentejas",
    "Garbanzos en airfryer con boniato y lentejas",
    "cena",
    19,
    ["vegano", "sin_gluten", "alta-energia"],
    [["chickpeas", 200], ["sweet_potato", 200], ["lentils", 200], ["olive_oil", 10], ["flaxseed", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el boniato en dados.",
      "Escurre los garbanzos y las lentejas.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Espolvorea el lino molido por encima.",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ],
    "mediterranea",
    ["activo", "muy_activo"]
  ),
  // [0045] Cena vegana nueva para cerrar vegano–Poco activo en 30/30
  // días: 679,4 kcal (presupuesto cena Poco activo 690,2), proteína
  // 41,7 g y calcio 598,5 mg, comparable a tofu-plancha (lo que
  // desplaza). Barata sin ser la más barata (1,87 €) para no servirse
  // sin parar como la cena de 0,96 € de la simulación c2.
  recipe(
    "dinner-tofu-garbanzos",
    "Tofu en airfryer con garbanzos y boniato",
    "cena",
    19,
    ["vegano", "sin_gluten"],
    [["chickpeas", 150], ["tofu", 150], ["sweet_potato", 150], ["olive_oil", 10]],
    [
      "Precalienta la airfryer a 190 °C durante 3 minutos.",
      "Corta el tofu en dados y el boniato en trozos.",
      "Ponlos con los garbanzos.",
      "Ponlos en la cesta de la airfryer sin amontonar (en dos tandas si no cabe).",
      "Cocina 16 minutos en la airfryer a 190 °C.",
      "Agita la cesta de la airfryer a mitad para que se dore por igual.",
      "Saca de la airfryer.",
      "Sirve caliente."
    ]
  )
];
