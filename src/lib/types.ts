// Shared domain types used across client + coach views.

export type FoodCategory = "protein" | "carb" | "veg" | "fruit" | "fat";

export interface Food {
  id: string;
  name: string;
  per: number;
  unit: "g" | "ml" | "pc" | "slice" | "scoop";
  p: number;
  c: number;
  f: number;
  kcal: number;
  cat: FoodCategory;
}

export interface MealItem {
  foodId: string;
  qty: number;
}

export interface MealOption {
  name: string;
  items: MealItem[];
}

export interface Meal {
  id: string;
  name: string;
  time: string;
  icon: string;
  options: MealOption[];
}

export interface MacroTotals {
  p: number;
  c: number;
  f: number;
  kcal: number;
}

export interface Targets {
  p: number;
  c: number;
  f: number;
  kcal: number;
}

export interface Supplement {
  id: string;
  name: string;
  emoji: string;
}

// Persisted daily state (per client, per day).
export interface DayState {
  mealsDone: Record<string, boolean>;
  chosenOption: Record<string, number>;
  swaps: Record<string, MealItem>; // key = `${mealId}_${optIdx}_${itemIdx}`
  water: number; // bubbles filled (0-8, each = 0.5L)
  steps: number;
  supps: Record<string, boolean>;
}

// Coach dashboard row.
export interface ClientSummary {
  id: string;
  name: string;
  avatarColor: string;
  adherence: number; // 0-100 %
  streak: number;
  status: "green" | "yellow" | "red";
  lastActive: string;
}

export interface ClientDetail extends ClientSummary {
  weightSeries: { date: string; kg: number }[];
  proteinAvg: number;
  proteinTarget: number;
  proteinHits: number; // days hit / 7
  kcalAvg: number;
  kcalTarget: number;
  workoutsCompleted: number;
  workoutsPlanned: number;
  stepsAvg: number;
  newPhotos: number;
  lastNote: { text: string; at: string };
}
