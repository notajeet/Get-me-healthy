// Seed data for Amandeep, ported from the personalised Google Doc.
// In Phase 1 this will move into Supabase tables (plans + meal_templates).

import type { Meal, Targets, Supplement } from "./types";

export const TARGETS: Targets = { p: 70, c: 160, f: 55, kcal: 1600 };

export const PLAN: { meals: Meal[] } = {
  meals: [
    {
      id: "breakfast",
      name: "Breakfast",
      time: "8–9 AM",
      icon: "🌅",
      options: [
        {
          name: "Option 1 · Poha Bowl",
          items: [
            { foodId: "poha", qty: 40 },
            { foodId: "mixed_veggies", qty: 150 },
            { foodId: "olive_oil", qty: 6 },
            { foodId: "whey", qty: 25 }
          ]
        },
        {
          name: "Option 2 · Oats + Whey",
          items: [
            { foodId: "whey", qty: 25 },
            { foodId: "cow_milk", qty: 200 },
            { foodId: "papaya", qty: 250 },
            { foodId: "oats", qty: 40 }
          ]
        },
        {
          name: "Option 3 · Besan Chilla",
          items: [
            { foodId: "besan", qty: 50 },
            { foodId: "mixed_veggies", qty: 150 },
            { foodId: "whey", qty: 25 },
            { foodId: "olive_oil", qty: 5 }
          ]
        },
        {
          name: "Option 4 · Egg Toast",
          items: [
            { foodId: "egg_whole", qty: 2 },
            { foodId: "egg_white", qty: 3 },
            { foodId: "white_bread", qty: 1 },
            { foodId: "mixed_veggies", qty: 150 }
          ]
        },
        {
          name: "Option 5 · Chicken & Rice",
          items: [
            { foodId: "chicken_breast", qty: 100 },
            { foodId: "white_rice", qty: 40 },
            { foodId: "mixed_veggies", qty: 150 }
          ]
        }
      ]
    },
    {
      id: "lunch",
      name: "Lunch",
      time: "1–2 PM",
      icon: "🍛",
      options: [
        {
          name: "Chicken + Rice",
          items: [
            { foodId: "chicken_breast", qty: 200 },
            { foodId: "white_rice", qty: 50 },
            { foodId: "bell_pepper", qty: 100 },
            { foodId: "carrot", qty: 60 },
            { foodId: "green_beans", qty: 80 },
            { foodId: "olive_oil", qty: 5 }
          ]
        },
        {
          name: "Paneer + Chapati",
          items: [
            { foodId: "paneer_lf", qty: 200 },
            { foodId: "chapati", qty: 2 },
            { foodId: "bell_pepper", qty: 100 },
            { foodId: "carrot", qty: 60 },
            { foodId: "green_beans", qty: 80 },
            { foodId: "olive_oil", qty: 5 }
          ]
        },
        {
          name: "Basa + Potato",
          items: [
            { foodId: "basa", qty: 200 },
            { foodId: "potato", qty: 200 },
            { foodId: "bell_pepper", qty: 100 },
            { foodId: "carrot", qty: 60 },
            { foodId: "green_beans", qty: 80 },
            { foodId: "olive_oil", qty: 5 }
          ]
        },
        {
          name: "Eggs + Pasta",
          items: [
            { foodId: "egg_whole", qty: 2 },
            { foodId: "egg_white", qty: 3 },
            { foodId: "pasta", qty: 50 },
            { foodId: "bell_pepper", qty: 100 },
            { foodId: "carrot", qty: 60 },
            { foodId: "green_beans", qty: 80 },
            { foodId: "olive_oil", qty: 5 }
          ]
        }
      ]
    },
    {
      id: "snack",
      name: "Snack",
      time: "5 PM",
      icon: "🥤",
      options: [
        { name: "1 scoop Whey", items: [{ foodId: "whey", qty: 30 }] },
        { name: "200g Mixed Fruit", items: [{ foodId: "mixed_fruits", qty: 200 }] },
        { name: "300ml Low-fat Milk", items: [{ foodId: "cow_milk", qty: 300 }] },
        { name: "150g Dahi", items: [{ foodId: "curd", qty: 150 }] }
      ]
    },
    {
      id: "dinner",
      name: "Dinner",
      time: "8–9 PM",
      icon: "🌙",
      options: [
        {
          name: "Sourdough Sandwich",
          items: [
            { foodId: "white_bread", qty: 4 },
            { foodId: "mixed_veggies", qty: 150 },
            { foodId: "cheese_slice", qty: 1 },
            { foodId: "olive_oil", qty: 5 }
          ]
        },
        {
          name: "Dal + Rice",
          items: [
            { foodId: "dal", qty: 40 },
            { foodId: "white_rice", qty: 70 }
          ]
        },
        {
          name: "Eggs + Roti",
          items: [
            { foodId: "egg_white", qty: 3 },
            { foodId: "egg_whole", qty: 2 },
            { foodId: "chapati", qty: 2 },
            { foodId: "olive_oil", qty: 6 }
          ]
        }
      ]
    }
  ]
};

export const SUPPS: Supplement[] = [
  { id: "fish_oil", name: "Fish Oil", emoji: "🐟" },
  { id: "zinc", name: "Zinc", emoji: "🧪" },
  { id: "d3", name: "Vitamin D3 (60,000 IU weekly)", emoji: "☀️" },
  { id: "mag", name: "Magnesium Glycinate", emoji: "💊" }
];
