// Curated exercise library — ~60 staples covering every major muscle group, all
// difficulty levels, and Indian-friendly options (gym + at-home + bodyweight).
// Each entry has the muscle metadata that drives the anatomy SVG highlights.
//
// Coach can extend by adding to this file or via a future "+ Add exercise" UI.

import type { Exercise } from "@/lib/types";

export const EXERCISES_SEED: Exercise[] = [
  // ============================================================
  // CHEST
  // ============================================================
  {
    id: "bench_press_barbell",
    name: "Barbell Bench Press",
    primary: ["chest"],
    secondary: ["front_delts", "triceps"],
    equipment: ["barbell", "bench"],
    difficulty: "intermediate",
    defaultReps: "5-8",
    cues: [
      "Plant feet, arch slightly, retract shoulder blades",
      "Bar to mid-chest, no bounce",
      "Drive through chest, exhale on press"
    ],
    source: "seed"
  },
  {
    id: "bench_press_db",
    name: "Dumbbell Bench Press",
    primary: ["chest"],
    secondary: ["front_delts", "triceps"],
    equipment: ["dumbbell", "bench"],
    difficulty: "beginner",
    defaultReps: "8-12",
    cues: [
      "DBs at chest level, elbows ~45° from torso",
      "Press up + slightly inward at top",
      "Control the eccentric"
    ],
    source: "seed"
  },
  {
    id: "incline_bench_db",
    name: "Incline Dumbbell Press",
    primary: ["chest", "front_delts"],
    secondary: ["triceps"],
    equipment: ["dumbbell", "bench"],
    difficulty: "intermediate",
    defaultReps: "8-12",
    cues: [
      "Bench at 30°",
      "Hits upper chest harder than flat",
      "No flaring elbows past 60°"
    ],
    source: "seed"
  },
  {
    id: "pushup",
    name: "Push-up",
    primary: ["chest"],
    secondary: ["front_delts", "triceps", "abs"],
    equipment: ["bodyweight"],
    difficulty: "beginner",
    defaultReps: "10-20",
    cues: [
      "Hands shoulder-width, body in straight line",
      "Lower chest to fist height from floor",
      "Squeeze glutes + brace abs"
    ],
    source: "seed"
  },
  {
    id: "cable_fly",
    name: "Cable Fly",
    primary: ["chest"],
    equipment: ["cable"],
    difficulty: "intermediate",
    defaultReps: "12-15",
    cues: [
      "Slight elbow bend, hold throughout",
      "Squeeze chest at midline",
      "Don't let cables yank arms back at top"
    ],
    source: "seed"
  },

  // ============================================================
  // BACK
  // ============================================================
  {
    id: "pullup",
    name: "Pull-up",
    primary: ["lats"],
    secondary: ["biceps", "rear_delts", "traps"],
    equipment: ["pullup_bar", "bodyweight"],
    difficulty: "intermediate",
    defaultReps: "5-10",
    cues: [
      "Full hang, retract shoulder blades to start",
      "Pull chin past bar, elbows down + back",
      "Slow eccentric — don't drop"
    ],
    source: "seed"
  },
  {
    id: "lat_pulldown",
    name: "Lat Pulldown",
    primary: ["lats"],
    secondary: ["biceps", "rear_delts"],
    equipment: ["cable", "machine"],
    difficulty: "beginner",
    defaultReps: "8-12",
    cues: [
      "Slight lean back, chest up",
      "Pull bar to upper chest, drive elbows down",
      "No torso swing"
    ],
    source: "seed"
  },
  {
    id: "barbell_row",
    name: "Barbell Bent-over Row",
    primary: ["lats", "rear_delts", "traps"],
    secondary: ["biceps", "lower_back"],
    equipment: ["barbell"],
    difficulty: "intermediate",
    defaultReps: "6-10",
    cues: [
      "Hinge ~45°, neutral spine",
      "Pull to lower ribs, squeeze upper back",
      "Don't yank with hips"
    ],
    source: "seed"
  },
  {
    id: "db_row",
    name: "Single-arm Dumbbell Row",
    primary: ["lats", "rear_delts"],
    secondary: ["biceps", "traps"],
    equipment: ["dumbbell", "bench"],
    difficulty: "beginner",
    defaultReps: "8-12",
    cues: [
      "Knee + hand on bench, flat back",
      "Pull DB to hip, elbow tight to torso",
      "Stretch fully at the bottom"
    ],
    source: "seed"
  },
  {
    id: "deadlift",
    name: "Conventional Deadlift",
    primary: ["lower_back", "glutes", "hamstrings"],
    secondary: ["lats", "traps", "forearms", "quads"],
    equipment: ["barbell"],
    difficulty: "advanced",
    defaultReps: "3-5",
    cues: [
      "Bar over mid-foot, shoulders slightly over bar",
      "Push the floor away — don't yank",
      "Lock out by squeezing glutes"
    ],
    source: "seed"
  },
  {
    id: "rdl",
    name: "Romanian Deadlift",
    primary: ["hamstrings", "glutes"],
    secondary: ["lower_back"],
    equipment: ["barbell", "dumbbell"],
    difficulty: "intermediate",
    defaultReps: "8-12",
    cues: [
      "Soft knees, hinge from hips",
      "Bar travels along thighs",
      "Stretch hams, drive hips forward to lock"
    ],
    source: "seed"
  },
  {
    id: "face_pull",
    name: "Face Pull",
    primary: ["rear_delts", "traps"],
    equipment: ["cable", "band"],
    difficulty: "beginner",
    defaultReps: "12-20",
    cues: [
      "Rope attachment, pull to forehead",
      "Elbows high, externally rotate at end",
      "Light weight, slow tempo"
    ],
    source: "seed"
  },

  // ============================================================
  // SHOULDERS
  // ============================================================
  {
    id: "ohp_barbell",
    name: "Standing Overhead Press",
    primary: ["front_delts", "side_delts"],
    secondary: ["triceps", "traps", "abs"],
    equipment: ["barbell"],
    difficulty: "intermediate",
    defaultReps: "5-8",
    cues: [
      "Bar at clavicle, elbows under bar",
      "Press straight up, glutes tight",
      "Don't lean back excessively"
    ],
    source: "seed"
  },
  {
    id: "ohp_db_seated",
    name: "Seated Dumbbell Shoulder Press",
    primary: ["front_delts", "side_delts"],
    secondary: ["triceps"],
    equipment: ["dumbbell", "bench"],
    difficulty: "beginner",
    defaultReps: "8-12",
    cues: [
      "DBs at ear height, palms forward",
      "Press up + slightly together",
      "Don't lock elbows hard"
    ],
    source: "seed"
  },
  {
    id: "lateral_raise",
    name: "Lateral Raise",
    primary: ["side_delts"],
    equipment: ["dumbbell", "cable"],
    difficulty: "beginner",
    defaultReps: "12-15",
    cues: [
      "Slight forward lean, soft elbows",
      "Lead with elbows, lift to shoulder height",
      "Pause + squeeze, don't swing"
    ],
    source: "seed"
  },
  {
    id: "rear_delt_fly",
    name: "Rear Delt Fly",
    primary: ["rear_delts"],
    equipment: ["dumbbell", "machine"],
    difficulty: "beginner",
    defaultReps: "12-15",
    cues: [
      "Hinge at hips, light DBs",
      "Fly out + back, squeeze rear delts",
      "Don't shrug traps"
    ],
    source: "seed"
  },

  // ============================================================
  // ARMS
  // ============================================================
  {
    id: "bicep_curl",
    name: "Dumbbell Bicep Curl",
    primary: ["biceps"],
    secondary: ["forearms"],
    equipment: ["dumbbell"],
    difficulty: "beginner",
    defaultReps: "10-12",
    cues: [
      "Elbows pinned to sides",
      "Supinate (palm up) at top",
      "Slow eccentric, no swing"
    ],
    source: "seed"
  },
  {
    id: "hammer_curl",
    name: "Hammer Curl",
    primary: ["biceps", "forearms"],
    equipment: ["dumbbell"],
    difficulty: "beginner",
    defaultReps: "10-12",
    cues: [
      "Neutral grip (thumbs up)",
      "Hits brachialis + brachioradialis",
      "Strict, no body english"
    ],
    source: "seed"
  },
  {
    id: "barbell_curl",
    name: "Barbell Curl",
    primary: ["biceps"],
    equipment: ["barbell"],
    difficulty: "beginner",
    defaultReps: "8-10",
    cues: [
      "Shoulder-width grip",
      "Curl in arc, don't push elbows forward",
      "Squeeze at top"
    ],
    source: "seed"
  },
  {
    id: "tricep_pushdown",
    name: "Tricep Pushdown",
    primary: ["triceps"],
    equipment: ["cable"],
    difficulty: "beginner",
    defaultReps: "10-15",
    cues: [
      "Elbows pinned, slight forward lean",
      "Push down + back, lock out fully",
      "Control on the way up"
    ],
    source: "seed"
  },
  {
    id: "skullcrusher",
    name: "Skullcrusher (Lying Tricep Extension)",
    primary: ["triceps"],
    equipment: ["barbell", "dumbbell", "bench"],
    difficulty: "intermediate",
    defaultReps: "10-12",
    cues: [
      "EZ-bar or DBs, elbows aimed at ceiling",
      "Lower to forehead, only forearms move",
      "Don't flare elbows"
    ],
    source: "seed"
  },
  {
    id: "dips",
    name: "Parallel Bar Dips",
    primary: ["chest", "triceps"],
    secondary: ["front_delts"],
    equipment: ["bodyweight"],
    difficulty: "intermediate",
    defaultReps: "6-12",
    cues: [
      "Lean forward = more chest, upright = more triceps",
      "Lower until shoulder ~ elbow level",
      "Don't shrug"
    ],
    source: "seed"
  },

  // ============================================================
  // LEGS
  // ============================================================
  {
    id: "back_squat",
    name: "Barbell Back Squat",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings", "lower_back", "abs"],
    equipment: ["barbell"],
    difficulty: "intermediate",
    defaultReps: "5-8",
    cues: [
      "Bar high or low on traps, brace hard",
      "Knees track over toes, hips back + down",
      "Drive through midfoot to stand"
    ],
    source: "seed"
  },
  {
    id: "front_squat",
    name: "Front Squat",
    primary: ["quads"],
    secondary: ["glutes", "abs", "front_delts"],
    equipment: ["barbell"],
    difficulty: "advanced",
    defaultReps: "5-8",
    cues: [
      "Bar in front rack, elbows up",
      "Upright torso — quads do the work",
      "Brace abs hard throughout"
    ],
    source: "seed"
  },
  {
    id: "goblet_squat",
    name: "Goblet Squat",
    primary: ["quads", "glutes"],
    secondary: ["abs"],
    equipment: ["dumbbell", "kettlebell"],
    difficulty: "beginner",
    defaultReps: "10-15",
    cues: [
      "DB at chest, elbows tucked",
      "Sit between heels, chest tall",
      "Great for learning depth"
    ],
    source: "seed"
  },
  {
    id: "leg_press",
    name: "Leg Press",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings"],
    equipment: ["machine"],
    difficulty: "beginner",
    defaultReps: "10-12",
    cues: [
      "Feet shoulder-width, midfoot pressure",
      "Lower until knees ~90°, no lower back rounding",
      "Don't lock knees at top"
    ],
    source: "seed"
  },
  {
    id: "lunge_walking",
    name: "Walking Lunge",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings", "calves"],
    equipment: ["dumbbell", "bodyweight"],
    difficulty: "beginner",
    defaultReps: "10/leg",
    cues: [
      "Long step, knee tracks ankle",
      "Drive through front heel",
      "Torso upright"
    ],
    source: "seed"
  },
  {
    id: "bulgarian_split_squat",
    name: "Bulgarian Split Squat",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings"],
    equipment: ["dumbbell", "bench"],
    difficulty: "intermediate",
    defaultReps: "8-12",
    cues: [
      "Rear foot on bench, front foot 2 ft out",
      "Vertical shin on front, drop straight down",
      "Brutal — start light"
    ],
    source: "seed"
  },
  {
    id: "leg_curl",
    name: "Lying Leg Curl",
    primary: ["hamstrings"],
    equipment: ["machine"],
    difficulty: "beginner",
    defaultReps: "10-15",
    cues: [
      "Pad above heels",
      "Curl heels to glutes, squeeze",
      "Slow eccentric"
    ],
    source: "seed"
  },
  {
    id: "leg_ext",
    name: "Leg Extension",
    primary: ["quads"],
    equipment: ["machine"],
    difficulty: "beginner",
    defaultReps: "12-15",
    cues: [
      "Pad on shin just above ankle",
      "Pause + squeeze at top",
      "Don't slam back down"
    ],
    source: "seed"
  },
  {
    id: "hip_thrust",
    name: "Hip Thrust",
    primary: ["glutes"],
    secondary: ["hamstrings"],
    equipment: ["barbell", "bench"],
    difficulty: "intermediate",
    defaultReps: "8-12",
    cues: [
      "Upper back on bench, chin tucked",
      "Drive through heels, full hip extension",
      "Squeeze glutes hard at top"
    ],
    source: "seed"
  },
  {
    id: "calf_raise_standing",
    name: "Standing Calf Raise",
    primary: ["calves"],
    equipment: ["machine", "dumbbell"],
    difficulty: "beginner",
    defaultReps: "12-20",
    cues: [
      "Full stretch at bottom, full squeeze at top",
      "Pause 1s at top",
      "Slow tempo"
    ],
    source: "seed"
  },

  // ============================================================
  // CORE
  // ============================================================
  {
    id: "plank",
    name: "Plank",
    primary: ["abs"],
    secondary: ["obliques", "lower_back"],
    equipment: ["bodyweight"],
    difficulty: "beginner",
    defaultReps: "30-60s",
    cues: [
      "Forearms under shoulders, body straight",
      "Brace abs HARD — don't let hips sag",
      "Breathe shallow"
    ],
    source: "seed"
  },
  {
    id: "hanging_leg_raise",
    name: "Hanging Leg Raise",
    primary: ["abs"],
    secondary: ["forearms"],
    equipment: ["pullup_bar"],
    difficulty: "intermediate",
    defaultReps: "8-15",
    cues: [
      "Hollow body, no swing",
      "Lift legs to 90° (or higher)",
      "Slow controlled descent"
    ],
    source: "seed"
  },
  {
    id: "ab_wheel",
    name: "Ab Wheel Rollout",
    primary: ["abs"],
    secondary: ["lats", "lower_back"],
    equipment: ["none"],
    difficulty: "intermediate",
    defaultReps: "6-10",
    cues: [
      "Knees on pad, hands on wheel",
      "Roll out only as far as you can return without arching",
      "Brace HARD"
    ],
    source: "seed"
  },
  {
    id: "cable_woodchop",
    name: "Cable Woodchop",
    primary: ["obliques", "abs"],
    equipment: ["cable"],
    difficulty: "beginner",
    defaultReps: "10-12/side",
    cues: [
      "Rotate from torso, not just arms",
      "Hips stable, feet planted",
      "Control return"
    ],
    source: "seed"
  },
  {
    id: "russian_twist",
    name: "Russian Twist",
    primary: ["obliques", "abs"],
    equipment: ["bodyweight", "dumbbell"],
    difficulty: "beginner",
    defaultReps: "20 total",
    cues: [
      "Lean back ~45°, feet up if you can",
      "Touch ground each side",
      "Rotate from torso, not arms"
    ],
    source: "seed"
  },

  // ============================================================
  // BODYWEIGHT / HOME
  // ============================================================
  {
    id: "burpee",
    name: "Burpee",
    primary: ["chest", "quads"],
    secondary: ["triceps", "abs", "calves"],
    equipment: ["bodyweight"],
    difficulty: "intermediate",
    defaultReps: "10",
    cues: [
      "Squat → plank → push-up → jump",
      "Land soft, move continuously",
      "Brace core to protect lower back"
    ],
    source: "seed"
  },
  {
    id: "mountain_climber",
    name: "Mountain Climber",
    primary: ["abs"],
    secondary: ["chest", "quads"],
    equipment: ["bodyweight"],
    difficulty: "beginner",
    defaultReps: "30s",
    cues: [
      "Plank position, hips stable",
      "Drive knees alternating, fast tempo",
      "Don't let butt rise"
    ],
    source: "seed"
  },
  {
    id: "jumping_jack",
    name: "Jumping Jack",
    primary: ["calves"],
    secondary: ["side_delts"],
    equipment: ["bodyweight"],
    difficulty: "beginner",
    defaultReps: "60s",
    cues: [
      "Soft landings",
      "Full range — arms touch overhead",
      "Steady pace"
    ],
    source: "seed"
  },
  {
    id: "surya_namaskar",
    name: "Surya Namaskar (1 round = 12 poses)",
    primary: ["chest", "quads", "abs"],
    secondary: ["lats", "triceps", "hamstrings", "calves"],
    equipment: ["bodyweight"],
    difficulty: "beginner",
    defaultReps: "5-12 rounds",
    cues: [
      "Sync breath to movement",
      "Land back in plank gently",
      "Modify cobra to baby cobra if lower back pinches"
    ],
    source: "seed"
  },
  {
    id: "glute_bridge",
    name: "Glute Bridge",
    primary: ["glutes"],
    secondary: ["hamstrings"],
    equipment: ["bodyweight"],
    difficulty: "beginner",
    defaultReps: "12-15",
    cues: [
      "Heels close to butt, feet flat",
      "Drive hips up, squeeze glutes hard",
      "Don't hyperextend lower back"
    ],
    source: "seed"
  },
  {
    id: "wall_sit",
    name: "Wall Sit",
    primary: ["quads"],
    equipment: ["bodyweight"],
    difficulty: "beginner",
    defaultReps: "30-60s",
    cues: [
      "Back flat against wall",
      "Knees at 90°, ankles under knees",
      "Hold tight, breathe"
    ],
    source: "seed"
  },

  // ============================================================
  // KETTLEBELL
  // ============================================================
  {
    id: "kb_swing",
    name: "Kettlebell Swing",
    primary: ["glutes", "hamstrings"],
    secondary: ["lower_back", "abs", "side_delts"],
    equipment: ["kettlebell"],
    difficulty: "intermediate",
    defaultReps: "15-20",
    cues: [
      "Hinge at hips, not a squat",
      "Snap hips forward, KB floats to chest height",
      "Don't lift with shoulders"
    ],
    source: "seed"
  },
  {
    id: "kb_goblet_squat",
    name: "Kettlebell Goblet Squat",
    primary: ["quads", "glutes"],
    secondary: ["abs"],
    equipment: ["kettlebell"],
    difficulty: "beginner",
    defaultReps: "8-12",
    cues: [
      "KB at chest, elbows in",
      "Sit straight down, chest up",
      "Drive through heels"
    ],
    source: "seed"
  },

  // ============================================================
  // CONDITIONING
  // ============================================================
  {
    id: "treadmill_incline_walk",
    name: "Incline Treadmill Walk",
    primary: ["calves", "glutes"],
    secondary: ["hamstrings", "quads"],
    equipment: ["machine"],
    difficulty: "beginner",
    defaultReps: "20-30 min",
    cues: [
      "Speed 5-6 km/h, incline 8-12%",
      "No holding the rails",
      "Heart rate ~120-140 bpm"
    ],
    source: "seed"
  },
  {
    id: "rowing_machine",
    name: "Rowing Machine",
    primary: ["lats", "quads"],
    secondary: ["biceps", "rear_delts", "lower_back"],
    equipment: ["machine"],
    difficulty: "beginner",
    defaultReps: "10-20 min",
    cues: [
      "Legs first, then back, then arms",
      "Reverse on return: arms, back, legs",
      "Catch + drive — don't yank"
    ],
    source: "seed"
  }
];
