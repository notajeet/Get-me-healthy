"use client";

interface Props {
  water: number;
  steps: number;
  onWater: (n: number) => void;
  onSteps: () => void;
}

export default function QuickStrip({ water, steps, onWater, onSteps }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2.5 anim-in" style={{ animationDelay: "220ms" }}>
      <div className="card rounded-[18px] p-3.5">
        <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">
          💧 Water
        </div>
        <div className="font-display text-[22px] font-bold mt-1">
          {(water * 0.5).toFixed(1)}
          <small className="text-[13px] text-textDim font-medium ml-0.5">/ 4 L</small>
        </div>
        <div className="flex gap-1 mt-2.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <button
              key={i}
              onClick={() => onWater(i + 1 === water ? i : i + 1)}
              className={`flex-1 h-5 rounded-md border transition-all ${
                i < water
                  ? "border-blue-500"
                  : "bg-white/[0.06] border-white/[0.08]"
              }`}
              style={
                i < water
                  ? { background: "linear-gradient(180deg, #60a5fa, #3b82f6)" }
                  : undefined
              }
              aria-label={`Glass ${i + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="card rounded-[18px] p-3.5">
        <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">
          👟 Steps
        </div>
        <div className="font-display text-[22px] font-bold mt-1">
          {steps.toLocaleString()}
          <small className="text-[13px] text-textDim font-medium ml-0.5">/ 8000</small>
        </div>
        <div className="h-1.5 bg-white/[0.06] rounded-full mt-3.5 overflow-hidden">
          <div
            className="h-full transition-[width] duration-[400ms] ease-[ease]"
            style={{
              width: `${Math.min(100, (steps / 8000) * 100)}%`,
              background: "linear-gradient(90deg, #f59e0b, #ef4444)"
            }}
          />
        </div>
        <button
          onClick={onSteps}
          className="w-full mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-protein border border-protein/20 bg-protein/10 active:scale-[0.98] transition-transform"
        >
          + Log steps
        </button>
      </div>
    </div>
  );
}
