"use client";

// Stylised front + back body with each muscle group as a separate path.
// `targets` highlights the primary muscles (bright); `secondary` softens them.
// Theme-aware via CSS vars: outline + idle muscles use `--c-line-3`/`--c-text-faint`,
// targeted muscles get the brand protein colour.

import type { MuscleGroup } from "@/lib/types";

interface Props {
  targets: MuscleGroup[];
  secondary?: MuscleGroup[];
  /** "front" | "back" | "both". Default both, side-by-side. */
  view?: "front" | "back" | "both";
  className?: string;
}

const PRIMARY = "#22d3a5";
const SECONDARY = "#a78bfa";

function fillFor(
  group: MuscleGroup,
  targets: MuscleGroup[],
  secondary: MuscleGroup[]
): string {
  if (targets.includes(group)) return PRIMARY;
  if (secondary.includes(group)) return SECONDARY;
  return "var(--c-surface-3)";
}

function opacityFor(
  group: MuscleGroup,
  targets: MuscleGroup[],
  secondary: MuscleGroup[]
): number {
  if (targets.includes(group)) return 1;
  if (secondary.includes(group)) return 0.55;
  return 0.6;
}

export default function MuscleAnatomy({
  targets,
  secondary = [],
  view = "both",
  className = ""
}: Props) {
  const showFront = view === "front" || view === "both";
  const showBack = view === "back" || view === "both";

  return (
    <svg
      viewBox={
        view === "both" ? "0 0 420 500" : view === "front" ? "0 0 200 500" : "200 0 200 500"
      }
      className={className}
      style={{ width: "100%", height: "auto" }}
    >
      {/* ---------- FRONT VIEW (x: 0 - 200) ---------- */}
      {showFront && <FrontBody targets={targets} secondary={secondary} />}

      {/* ---------- BACK VIEW (x: 220 - 420) ---------- */}
      {showBack && (
        <g transform={view === "both" ? "translate(220, 0)" : "translate(0, 0)"}>
          <BackBody targets={targets} secondary={secondary} />
        </g>
      )}

      {view === "both" && (
        <>
          <text
            x={100}
            y={490}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            letterSpacing={1.2}
            fill="var(--c-text-dim)"
          >
            FRONT
          </text>
          <text
            x={320}
            y={490}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            letterSpacing={1.2}
            fill="var(--c-text-dim)"
          >
            BACK
          </text>
        </>
      )}
    </svg>
  );
}

// =====================================================================
// Front body
// =====================================================================

function FrontBody({
  targets,
  secondary
}: {
  targets: MuscleGroup[];
  secondary: MuscleGroup[];
}) {
  const f = (g: MuscleGroup) => fillFor(g, targets, secondary);
  const o = (g: MuscleGroup) => opacityFor(g, targets, secondary);
  const outline = "var(--c-line-3)";

  return (
    <g>
      {/* Body silhouette outline */}
      <BodyOutlineFront stroke={outline} />

      {/* Front delts (shoulders) */}
      <ellipse cx={62} cy={108} rx={14} ry={12} fill={f("front_delts")} opacity={o("front_delts")} />
      <ellipse cx={138} cy={108} rx={14} ry={12} fill={f("front_delts")} opacity={o("front_delts")} />

      {/* Side delts — partial peeks at outer edge */}
      <ellipse cx={50} cy={106} rx={6} ry={10} fill={f("side_delts")} opacity={o("side_delts")} />
      <ellipse cx={150} cy={106} rx={6} ry={10} fill={f("side_delts")} opacity={o("side_delts")} />

      {/* Traps (visible front portion above clavicle) */}
      <path d="M88 88 Q100 80 112 88 L112 96 Q100 92 88 96 Z" fill={f("traps")} opacity={o("traps")} />

      {/* Chest (pectoralis) — left + right */}
      <path
        d="M72 110 Q72 108 76 108 L98 110 Q98 130 96 138 Q90 144 78 142 Q70 138 70 128 Z"
        fill={f("chest")} opacity={o("chest")}
      />
      <path
        d="M128 110 Q128 108 124 108 L102 110 Q102 130 104 138 Q110 144 122 142 Q130 138 130 128 Z"
        fill={f("chest")} opacity={o("chest")}
      />

      {/* Biceps */}
      <ellipse cx={48} cy={140} rx={9} ry={18} fill={f("biceps")} opacity={o("biceps")} />
      <ellipse cx={152} cy={140} rx={9} ry={18} fill={f("biceps")} opacity={o("biceps")} />

      {/* Forearms */}
      <ellipse cx={46} cy={185} rx={8} ry={20} fill={f("forearms")} opacity={o("forearms")} />
      <ellipse cx={154} cy={185} rx={8} ry={20} fill={f("forearms")} opacity={o("forearms")} />

      {/* Abs — 6-pack stack (3 rows of 2) */}
      {[0, 1, 2].map(row => (
        <g key={row}>
          <rect
            x={88}
            y={150 + row * 17}
            width={11}
            height={13}
            rx={3}
            fill={f("abs")}
            opacity={o("abs")}
          />
          <rect
            x={101}
            y={150 + row * 17}
            width={11}
            height={13}
            rx={3}
            fill={f("abs")}
            opacity={o("abs")}
          />
        </g>
      ))}

      {/* Lower abs (V-cut) */}
      <path d="M88 200 L100 220 L112 200 Z" fill={f("abs")} opacity={o("abs")} />

      {/* Obliques */}
      <path d="M75 158 Q72 178 80 200 L86 200 L86 158 Z" fill={f("obliques")} opacity={o("obliques")} />
      <path d="M125 158 Q128 178 120 200 L114 200 L114 158 Z" fill={f("obliques")} opacity={o("obliques")} />

      {/* Quads (left + right) */}
      <path
        d="M82 252 Q78 320 82 360 Q90 365 96 360 Q98 320 96 252 Z"
        fill={f("quads")} opacity={o("quads")}
      />
      <path
        d="M118 252 Q122 320 118 360 Q110 365 104 360 Q102 320 104 252 Z"
        fill={f("quads")} opacity={o("quads")}
      />

      {/* Adductors (inner thigh) */}
      <path d="M97 252 Q95 305 99 350 L101 350 Q105 305 103 252 Z" fill={f("adductors")} opacity={o("adductors")} />

      {/* Calves front (partial — tibialis area) */}
      <ellipse cx={88} cy={410} rx={7} ry={26} fill={f("calves")} opacity={o("calves") * 0.7} />
      <ellipse cx={112} cy={410} rx={7} ry={26} fill={f("calves")} opacity={o("calves") * 0.7} />
    </g>
  );
}

// =====================================================================
// Back body
// =====================================================================

function BackBody({
  targets,
  secondary
}: {
  targets: MuscleGroup[];
  secondary: MuscleGroup[];
}) {
  const f = (g: MuscleGroup) => fillFor(g, targets, secondary);
  const o = (g: MuscleGroup) => opacityFor(g, targets, secondary);
  const outline = "var(--c-line-3)";

  return (
    <g>
      <BodyOutlineFront stroke={outline} />

      {/* Traps (full back) */}
      <path
        d="M85 85 Q100 78 115 85 L120 130 Q100 138 80 130 Z"
        fill={f("traps")} opacity={o("traps")}
      />

      {/* Rear delts */}
      <ellipse cx={62} cy={108} rx={14} ry={12} fill={f("rear_delts")} opacity={o("rear_delts")} />
      <ellipse cx={138} cy={108} rx={14} ry={12} fill={f("rear_delts")} opacity={o("rear_delts")} />

      {/* Lats */}
      <path
        d="M72 130 Q66 165 76 200 L94 200 L94 130 Z"
        fill={f("lats")} opacity={o("lats")}
      />
      <path
        d="M128 130 Q134 165 124 200 L106 200 L106 130 Z"
        fill={f("lats")} opacity={o("lats")}
      />

      {/* Triceps (back of upper arm) */}
      <ellipse cx={48} cy={140} rx={9} ry={20} fill={f("triceps")} opacity={o("triceps")} />
      <ellipse cx={152} cy={140} rx={9} ry={20} fill={f("triceps")} opacity={o("triceps")} />

      {/* Forearms */}
      <ellipse cx={46} cy={185} rx={8} ry={20} fill={f("forearms")} opacity={o("forearms")} />
      <ellipse cx={154} cy={185} rx={8} ry={20} fill={f("forearms")} opacity={o("forearms")} />

      {/* Lower back (erector spinae) */}
      <path
        d="M92 200 L92 240 Q100 244 108 240 L108 200 Z"
        fill={f("lower_back")} opacity={o("lower_back")}
      />

      {/* Glutes */}
      <ellipse cx={88} cy={258} rx={14} ry={14} fill={f("glutes")} opacity={o("glutes")} />
      <ellipse cx={112} cy={258} rx={14} ry={14} fill={f("glutes")} opacity={o("glutes")} />

      {/* Hamstrings */}
      <path
        d="M82 282 Q78 330 84 360 Q90 365 95 360 Q97 330 96 282 Z"
        fill={f("hamstrings")} opacity={o("hamstrings")}
      />
      <path
        d="M118 282 Q122 330 116 360 Q110 365 105 360 Q103 330 104 282 Z"
        fill={f("hamstrings")} opacity={o("hamstrings")}
      />

      {/* Calves */}
      <ellipse cx={88} cy={410} rx={9} ry={28} fill={f("calves")} opacity={o("calves")} />
      <ellipse cx={112} cy={410} rx={9} ry={28} fill={f("calves")} opacity={o("calves")} />
    </g>
  );
}

// =====================================================================
// Shared body silhouette (head + torso + limb outlines)
// =====================================================================

function BodyOutlineFront({ stroke }: { stroke: string }) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={1.5} strokeLinejoin="round">
      {/* Head */}
      <ellipse cx={100} cy={50} rx={22} ry={26} />
      {/* Neck */}
      <path d="M92 73 L92 92 L108 92 L108 73" />
      {/* Torso */}
      <path
        d="M52 100
           Q60 95 80 92
           L120 92
           Q140 95 148 100
           L150 130
           Q140 155 130 200
           Q126 230 120 250
           L80 250
           Q74 230 70 200
           Q60 155 50 130
           Z"
      />
      {/* Left arm */}
      <path
        d="M52 105
           Q42 130 40 165
           Q40 200 42 220
           L52 220
           Q54 200 56 165
           Q58 135 60 110"
      />
      {/* Right arm */}
      <path
        d="M148 105
           Q158 130 160 165
           Q160 200 158 220
           L148 220
           Q146 200 144 165
           Q142 135 140 110"
      />
      {/* Left leg */}
      <path
        d="M82 250
           L78 360
           L82 440
           L96 440
           L98 360
           L98 250"
      />
      {/* Right leg */}
      <path
        d="M118 250
           L122 360
           L118 440
           L104 440
           L102 360
           L102 250"
      />
    </g>
  );
}
