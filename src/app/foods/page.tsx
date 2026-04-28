"use client";

// Foods hub — browse the curated DB, search, scan a barcode, or import a recipe.
// Users land here from the Today view ("+ Browse foods") or the coach plan-builder.
// Custom foods saved here become globally pickable (via foodById / FoodPicker).

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BarcodeScanner from "@/components/BarcodeScanner";
import RecipeImporter from "@/components/RecipeImporter";
import ThemeToggle from "@/components/ThemeToggle";
import Toast, { showToast } from "@/components/Toast";
import {
  addCustomFood,
  allFoods,
  findByBarcode,
  searchFoods
} from "@/lib/food-db";
import type { Food } from "@/lib/types";

const CATS: { key: "all" | Food["cat"]; label: string }[] = [
  { key: "all", label: "All" },
  { key: "protein", label: "Protein" },
  { key: "carb", label: "Carbs" },
  { key: "veg", label: "Veggies" },
  { key: "fruit", label: "Fruits" },
  { key: "fat", label: "Fats" },
  { key: "snack", label: "Snacks" },
  { key: "drink", label: "Drinks" }
];

export default function FoodsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]["key"]>("all");
  const [scanOpen, setScanOpen] = useState(false);
  const [recipeOpen, setRecipeOpen] = useState(false);
  const [scanLookup, setScanLookup] = useState<{ status: "idle" | "loading" | "error"; msg?: string }>({ status: "idle" });
  const [foods, setFoods] = useState<Food[]>([]);

  useEffect(() => {
    setFoods(allFoods());
  }, []);

  const filtered = useMemo(() => {
    const base = q ? searchFoods(q, 200) : foods;
    if (cat === "all") return base;
    return base.filter(f => f.cat === cat);
  }, [q, foods, cat]);

  async function handleBarcode(code: string) {
    setScanOpen(false);
    setScanLookup({ status: "loading" });
    // Already in DB?
    const existing = findByBarcode(code);
    if (existing) {
      setFoods(allFoods());
      setScanLookup({ status: "idle" });
      showToast(`Found: ${existing.name}`);
      return;
    }
    try {
      const r = await fetch(`/api/food-barcode?code=${encodeURIComponent(code)}`);
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Lookup failed");
      const food = data.food as Food;
      addCustomFood(food);
      setFoods(allFoods());
      setScanLookup({ status: "idle" });
      showToast(`Added: ${food.name}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Lookup failed";
      setScanLookup({ status: "error", msg });
    }
  }

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-24">
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/today" className="text-textDim text-sm">← Back</Link>
        <ThemeToggle />
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          Food library
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">
          {foods.length} foods
        </h1>
        <p className="text-textDim text-sm mt-1">
          Indian-first DB · scan packets · import recipes
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-2.5 mt-4 anim-in" style={{ animationDelay: "80ms" }}>
        <button
          onClick={() => setScanOpen(true)}
          className="card rounded-xl p-4 flex items-center gap-3 active:scale-[0.98]"
        >
          <div className="text-2xl">📷</div>
          <div className="text-left">
            <div className="font-semibold text-sm">Scan barcode</div>
            <div className="text-[11px] text-textDim">Open Food Facts</div>
          </div>
        </button>
        <button
          onClick={() => setRecipeOpen(true)}
          className="card rounded-xl p-4 flex items-center gap-3 active:scale-[0.98]"
        >
          <div className="text-2xl">🔗</div>
          <div className="text-left">
            <div className="font-semibold text-sm">Import recipe</div>
            <div className="text-[11px] text-textDim">Paste a URL</div>
          </div>
        </button>
      </div>

      {scanLookup.status === "loading" && (
        <div className="mt-3 card rounded-xl p-3 text-sm text-textDim animate-pulse">
          Looking up barcode…
        </div>
      )}
      {scanLookup.status === "error" && (
        <div className="mt-3 text-sm text-fat bg-fat/10 border border-fat/20 rounded-xl p-3">
          {scanLookup.msg}
        </div>
      )}

      {/* Search */}
      <div className="mt-5">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search 100+ foods…"
          className="w-full px-3.5 py-3 bg-surface1 border border-line2 rounded-xl text-sm outline-none focus:border-protein"
        />
      </div>

      {/* Category chips */}
      <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {CATS.map(c => (
          <button
            key={c.key}
            onClick={() => setCat(c.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
              cat === c.key
                ? "bg-text text-bg border-text"
                : "bg-surface1 text-textDim border-line2"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="mt-3">
        {filtered.length === 0 ? (
          <div className="text-textDim text-sm py-10 text-center">
            No food matches. Scan a packet or import a recipe to add one.
          </div>
        ) : (
          filtered.map(f => <FoodRow key={f.id} food={f} />)
        )}
      </div>

      <BarcodeScanner
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onCode={handleBarcode}
      />
      <RecipeImporter
        open={recipeOpen}
        onClose={() => setRecipeOpen(false)}
        onSaved={() => {
          setRecipeOpen(false);
          setFoods(allFoods());
          showToast("Recipe saved ✓");
        }}
      />
      <Toast />
    </main>
  );
}

function FoodRow({ food }: { food: Food }) {
  const sourceBadge =
    food.source === "off"
      ? { label: "Scanned", color: "#a78bfa" }
      : food.source === "custom"
      ? { label: "Custom", color: "#22d3a5" }
      : food.source === "ifct"
      ? { label: "Indian", color: "#f59e0b" }
      : food.source === "usda"
      ? { label: "USDA", color: "#60a5fa" }
      : null;
  return (
    <div className="py-2.5 border-b border-line1 last:border-b-0">
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">
            {food.name}
            {food.brand && (
              <span className="text-textFaint text-[11px] ml-1.5">· {food.brand}</span>
            )}
          </div>
          <div className="text-[11px] text-textDim font-display mt-0.5">
            per {food.per}{food.unit} · {food.kcal} kcal · {food.p}P {food.c}C {food.f}F
            {food.micros?.fiber != null && <span className="ml-1.5">· {food.micros.fiber}g fiber</span>}
          </div>
        </div>
        {sourceBadge && (
          <span
            className="text-[9px] uppercase tracking-[0.3px] font-bold px-1.5 py-0.5 rounded"
            style={{ background: `${sourceBadge.color}22`, color: sourceBadge.color }}
          >
            {sourceBadge.label}
          </span>
        )}
      </div>
    </div>
  );
}
