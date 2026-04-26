import type { Food } from "./types";

// Subset of the coach's 127-item food database, ported from the seed spreadsheet.
// Macros are per `per` units of `unit`. Used for live macro totals + the swap modal.

export const FOOD_DB: Food[] = [
  // Proteins
  { id: "chicken_breast", name: "Chicken Breast", per: 100, unit: "g", p: 27, c: 0, f: 4, kcal: 144, cat: "protein" },
  { id: "chicken_thigh", name: "Chicken Thighs", per: 100, unit: "g", p: 24, c: 0, f: 8, kcal: 168, cat: "protein" },
  { id: "paneer_lf", name: "Low-fat Paneer", per: 100, unit: "g", p: 18, c: 10, f: 1, kcal: 121, cat: "protein" },
  { id: "paneer", name: "Paneer", per: 100, unit: "g", p: 18, c: 1, f: 25, kcal: 301, cat: "protein" },
  { id: "egg_whole", name: "Whole Egg", per: 1, unit: "pc", p: 6, c: 1, f: 5, kcal: 73, cat: "protein" },
  { id: "egg_white", name: "Egg White", per: 1, unit: "pc", p: 3, c: 0, f: 0, kcal: 12, cat: "protein" },
  { id: "basa", name: "Basa Fish", per: 100, unit: "g", p: 23, c: 0, f: 3, kcal: 119, cat: "protein" },
  { id: "salmon", name: "Salmon", per: 100, unit: "g", p: 20, c: 0, f: 13, kcal: 197, cat: "protein" },
  { id: "tuna", name: "Tuna", per: 100, unit: "g", p: 23, c: 0, f: 5, kcal: 137, cat: "protein" },
  { id: "prawns", name: "Prawns", per: 100, unit: "g", p: 21, c: 0, f: 1, kcal: 93, cat: "protein" },
  { id: "tofu", name: "Tofu", per: 100, unit: "g", p: 8, c: 2, f: 4, kcal: 76, cat: "protein" },
  { id: "soy_chunks", name: "Soy Chunks", per: 100, unit: "g", p: 52, c: 33, f: 1, kcal: 349, cat: "protein" },
  { id: "whey", name: "Whey Protein", per: 30, unit: "g", p: 24, c: 4, f: 2, kcal: 130, cat: "protein" },
  { id: "curd", name: "Curd (Dahi)", per: 100, unit: "g", p: 3, c: 4, f: 3, kcal: 55, cat: "protein" },
  { id: "cow_milk", name: "Cow Milk", per: 100, unit: "ml", p: 3, c: 5, f: 3, kcal: 59, cat: "protein" },

  // Carbs
  { id: "white_rice", name: "White Rice", per: 100, unit: "g", p: 7, c: 80, f: 1, kcal: 357, cat: "carb" },
  { id: "brown_rice", name: "Brown Rice", per: 100, unit: "g", p: 8, c: 77, f: 3, kcal: 367, cat: "carb" },
  { id: "oats", name: "Oats", per: 100, unit: "g", p: 12, c: 66, f: 9, kcal: 393, cat: "carb" },
  { id: "poha", name: "Poha", per: 100, unit: "g", p: 8, c: 76, f: 2, kcal: 354, cat: "carb" },
  { id: "chapati", name: "Chapati (medium)", per: 1, unit: "pc", p: 2, c: 13, f: 1, kcal: 69, cat: "carb" },
  { id: "potato", name: "White Potato", per: 100, unit: "g", p: 2, c: 17, f: 0, kcal: 76, cat: "carb" },
  { id: "sweet_potato", name: "Sweet Potato", per: 100, unit: "g", p: 2, c: 20, f: 0, kcal: 88, cat: "carb" },
  { id: "pasta", name: "Pasta", per: 100, unit: "g", p: 13, c: 75, f: 2, kcal: 370, cat: "carb" },
  { id: "white_bread", name: "White Bread", per: 1, unit: "slice", p: 2, c: 12, f: 1, kcal: 65, cat: "carb" },
  { id: "brown_bread", name: "Brown Bread", per: 1, unit: "slice", p: 2, c: 12, f: 1, kcal: 65, cat: "carb" },
  { id: "besan", name: "Besan (Chickpea flour)", per: 100, unit: "g", p: 22, c: 58, f: 6, kcal: 380, cat: "carb" },
  { id: "dal", name: "Dal", per: 100, unit: "g", p: 25, c: 59, f: 2, kcal: 354, cat: "carb" },
  { id: "rajma", name: "Rajma (Kidney Beans)", per: 100, unit: "g", p: 24, c: 60, f: 1, kcal: 345, cat: "carb" },
  { id: "chickpeas", name: "Chickpeas (Chole)", per: 100, unit: "g", p: 19, c: 61, f: 6, kcal: 374, cat: "carb" },

  // Veggies
  { id: "mixed_veggies", name: "Mixed Veggies", per: 100, unit: "g", p: 1, c: 10, f: 0, kcal: 44, cat: "veg" },
  { id: "broccoli", name: "Broccoli", per: 100, unit: "g", p: 3, c: 7, f: 0, kcal: 40, cat: "veg" },
  { id: "bell_pepper", name: "Bell Pepper", per: 100, unit: "g", p: 1, c: 6, f: 0, kcal: 31, cat: "veg" },
  { id: "carrot", name: "Carrot", per: 100, unit: "g", p: 1, c: 10, f: 0, kcal: 44, cat: "veg" },
  { id: "green_beans", name: "Green Beans", per: 100, unit: "g", p: 2, c: 7, f: 0, kcal: 35, cat: "veg" },
  { id: "cucumber", name: "Cucumber", per: 100, unit: "g", p: 1, c: 4, f: 0, kcal: 20, cat: "veg" },
  { id: "mushroom", name: "Mushroom", per: 100, unit: "g", p: 3, c: 3, f: 0, kcal: 24, cat: "veg" },

  // Fruits
  { id: "mixed_fruits", name: "Mixed Fruits", per: 100, unit: "g", p: 1, c: 17, f: 0, kcal: 72, cat: "fruit" },
  { id: "papaya", name: "Papaya", per: 100, unit: "g", p: 1, c: 11, f: 0, kcal: 48, cat: "fruit" },
  { id: "banana", name: "Banana", per: 100, unit: "g", p: 1, c: 23, f: 0, kcal: 96, cat: "fruit" },
  { id: "apple", name: "Apple", per: 100, unit: "g", p: 0, c: 14, f: 0, kcal: 56, cat: "fruit" },

  // Fats
  { id: "olive_oil", name: "Olive Oil", per: 100, unit: "g", p: 0, c: 0, f: 90, kcal: 810, cat: "fat" },
  { id: "ghee", name: "Ghee / Butter", per: 100, unit: "g", p: 0, c: 0, f: 80, kcal: 720, cat: "fat" },
  { id: "cheese_slice", name: "Cheese Slice", per: 1, unit: "pc", p: 2, c: 1, f: 5, kcal: 57, cat: "fat" },
  { id: "almonds", name: "Almonds", per: 100, unit: "g", p: 21, c: 10, f: 49, kcal: 565, cat: "fat" },
  { id: "peanut_butter", name: "Peanut Butter", per: 100, unit: "g", p: 25, c: 20, f: 50, kcal: 630, cat: "fat" }
];

export const foodById = (id: string): Food | undefined => FOOD_DB.find(f => f.id === id);

import type { MealItem, MacroTotals } from "./types";

export function itemMacros(item: MealItem): MacroTotals {
  const f = foodById(item.foodId);
  if (!f) return { p: 0, c: 0, f: 0, kcal: 0 };
  const m = item.qty / f.per;
  return {
    p: +(f.p * m).toFixed(1),
    c: +(f.c * m).toFixed(1),
    f: +(f.f * m).toFixed(1),
    kcal: Math.round(f.kcal * m)
  };
}
