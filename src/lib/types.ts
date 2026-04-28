// Shared domain types used across client + coach views.

export type FoodCategory = "protein" | "carb" | "veg" | "fruit" | "fat" | "snack" | "drink";
export type FoodSource = "ifct" | "usda" | "off" | "custom" | "seed";

/** Per-serving micronutrients. All in mg unless noted. Optional — older foods may lack them. */
export interface Micros {
  fiber?: number;       // g
  sugar?: number;       // g
  sodium?: number;      // mg
  potassium?: number;   // mg
  calcium?: number;     // mg
  iron?: number;        // mg
  magnesium?: number;   // mg
  zinc?: number;        // mg
  vitA?: number;        // µg RAE
  vitC?: number;        // mg
  vitD?: number;        // µg
  vitE?: number;        // mg
  vitK?: number;        // µg
  vitB12?: number;      // µg
  folate?: number;      // µg
  omega3?: number;      // g
  cholesterol?: number; // mg
}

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
  /** Optional barcode (EAN/UPC) for packaged products. */
  barcode?: string;
  /** Origin of this entry — drives badge in the UI ("Indian DB", "Off", "Custom"). */
  source?: FoodSource;
  /** Micronutrients per `per` units. Coverage varies. */
  micros?: Micros;
  /** Optional brand for packaged foods (e.g. "Amul", "Britannia"). */
  brand?: string;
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

// =====================================================================
// AI Coach (v0.5) — chat history + flagged suggestions for coach review
// =====================================================================

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string; // ISO
  /** When the assistant flagged a suggestion at the end of this turn. */
  suggestionId?: string;
}

export type SuggestionStatus = "pending" | "approved" | "rejected";
export type SuggestionKind =
  | "macro_change"
  | "meal_swap"
  | "workout_change"
  | "schedule_change"
  | "other";

/** A change the AI Coach proposed that needs the human coach's nod. */
export interface AISuggestion {
  id: string;
  clientId: string;
  kind: SuggestionKind;
  title: string;       // 1-line summary
  rationale: string;   // 2-3 sentences explaining why
  payload?: Record<string, unknown>; // optional structured proposal
  status: SuggestionStatus;
  createdAt: string;
  decidedAt?: string;
  /** Original client question that prompted this suggestion. */
  fromQuestion?: string;
}

// =====================================================================
// Workouts (v0.4) — exercise library, sessions, set logs
// =====================================================================

/** Muscle groups we render on the MuscleAnatomy SVG. Keep names matched to SVG paths. */
export type MuscleGroup =
  | "chest" | "front_delts" | "side_delts" | "rear_delts"
  | "biceps" | "triceps" | "forearms"
  | "abs" | "obliques"
  | "traps" | "lats" | "lower_back"
  | "glutes" | "quads" | "hamstrings" | "calves" | "adductors";

export type Equipment =
  | "barbell" | "dumbbell" | "cable" | "machine" | "bodyweight"
  | "kettlebell" | "band" | "bench" | "pullup_bar" | "none";

export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Exercise {
  id: string;
  name: string;
  /** Short coach cues — bullet form, 2-4 lines. */
  cues: string[];
  /** Primary muscles worked (drives anatomy highlight). */
  primary: MuscleGroup[];
  /** Synergists / stabilisers. */
  secondary?: MuscleGroup[];
  equipment: Equipment[];
  difficulty: Difficulty;
  /** Optional video URL — Cloudflare Stream / YouTube embed / mp4. */
  videoUrl?: string;
  thumbnailUrl?: string;
  /** Where this came from. */
  source?: "seed" | "wger" | "custom";
  /** Default rep target ("8-12", "AMRAP", "30s", etc.) — coach can override per workout. */
  defaultReps?: string;
}

/** A single working set logged by the client. */
export interface SetLog {
  id: string;
  reps: number;
  weight: number; // kg (0 for bodyweight)
  rpe?: number;   // 1-10 perceived exertion
  done: boolean;
  doneAt?: string; // ISO
}

/** An exercise inside a workout. Coach-assigned target sets/reps live here. */
export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  targetSets: number;
  targetReps: string; // free text e.g. "8-12", "AMRAP", "30s"
  restSec: number;
  note?: string;
  sets: SetLog[];
}

/** A workout is a coach-assigned session for a specific calendar day. */
export interface Workout {
  id: string;
  clientId: string;
  date: string; // ISO yyyy-mm-dd
  name: string; // e.g. "Push Day", "Lower A"
  exercises: WorkoutExercise[];
  startedAt?: string; // ISO when client first logged a set
  finishedAt?: string;
}

// A coach-defined cutting/bulking/maintenance window with its own macro targets.
// `endDate === null` means "open-ended" (current/future). Phases must be sorted by startDate.
export interface MacroPhase {
  id: string;
  name: string;
  startDate: string; // ISO yyyy-mm-dd
  endDate: string | null;
  targets: Targets;
  note?: string;
}

// Coach's authored content for a single client. In Phase 1.5 this becomes a Supabase
// row in `plans` + child tables; for now it lives in localStorage on the coach's browser.
export interface ClientPlanData {
  clientId: string;
  updatedAt: string;
  phases: MacroPhase[];
  meals: Meal[];
  supps: Supplement[];
  /** A weekly workout template — repeating same workouts each week until coach updates. */
  workouts?: Workout[];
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
