"use client";

// Bottom-sheet UI to paste a recipe URL → preview parsed JSON-LD → save it as a
// custom Food (so it's pickable everywhere). Pure UI; the parser lives in the
// /api/recipe-import server route.

import { useState } from "react";
import type { Food } from "@/lib/types";
import { addCustomFood } from "@/lib/food-db";

interface ParsedRecipe {
  name: string;
  ingredients: string[];
  yield: string | null;
  totalTime: string | null;
  image: string | null;
  nutrition: {
    kcal: number | null;
    p: number | null;
    c: number | null;
    f: number | null;
    fiber: number | null;
    sodium: number | null;
    sugar: number | null;
  };
  source: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (food: Food) => void;
}

export default function RecipeImporter({ open, onClose, onSaved }: Props) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<ParsedRecipe | null>(null);
  const [servings, setServings] = useState<number>(1);

  async function fetchRecipe() {
    setLoading(true);
    setError(null);
    setRecipe(null);
    try {
      const r = await fetch("/api/recipe-import", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Couldn't import");
      setRecipe(data.recipe as ParsedRecipe);
      // Try to seed servings from yield text ("4 servings" → 4)
      const yieldNum = data.recipe?.yield?.match(/\d+/)?.[0];
      setServings(yieldNum ? parseInt(yieldNum, 10) : 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  function save() {
    if (!recipe) return;
    const n = recipe.nutrition;
    const div = Math.max(1, servings);
    const food: Food = {
      id: `recipe_${Date.now().toString(36)}`,
      name: recipe.name,
      per: 1,
      unit: "pc",
      p: Math.round(((n.p ?? 0) / div) * 10) / 10,
      c: Math.round(((n.c ?? 0) / div) * 10) / 10,
      f: Math.round(((n.f ?? 0) / div) * 10) / 10,
      kcal: Math.round((n.kcal ?? 0) / div),
      cat: "snack",
      source: "custom",
      micros: {
        ...(n.fiber != null ? { fiber: +(n.fiber / div).toFixed(1) } : {}),
        ...(n.sodium != null ? { sodium: +(n.sodium / div).toFixed(0) } : {}),
        ...(n.sugar != null ? { sugar: +(n.sugar / div).toFixed(1) } : {})
      }
    };
    addCustomFood(food);
    onSaved(food);
    setUrl("");
    setRecipe(null);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 flex items-end justify-center z-[100]"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-t-[24px] p-[18px] pb-7 max-h-[88vh] overflow-y-auto"
        style={{
          background: "var(--c-bg2)",
          borderTop: "1px solid var(--c-line-2)",
          animation: "slideUp 350ms cubic-bezier(0.22,1,0.36,1)"
        }}
      >
        <div className="w-10 h-1 rounded-full bg-line3 mx-auto mb-3.5" />
        <div className="font-display font-bold text-lg">Import recipe</div>
        <div className="text-[12px] text-textDim mt-1 mb-3">
          Paste a recipe URL. Works on most blogs that publish nutrition info (search results, NYT Cooking, AllRecipes, BBC Good Food, etc.).
        </div>

        <div className="flex gap-2">
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://…"
            inputMode="url"
            className="flex-1 px-3 py-2.5 bg-surface1 border border-line2 rounded-lg text-sm outline-none focus:border-protein"
          />
          <button
            onClick={fetchRecipe}
            disabled={loading || !url}
            className="px-4 py-2.5 rounded-lg bg-protein text-bg font-semibold text-sm disabled:opacity-40"
          >
            {loading ? "…" : "Import"}
          </button>
        </div>

        {error && (
          <div className="mt-3 text-sm text-fat bg-fat/10 border border-fat/20 rounded-lg p-3">
            {error}
          </div>
        )}

        {recipe && (
          <div className="mt-4 space-y-3">
            <div className="card rounded-xl p-3 flex gap-3">
              {recipe.image && (
                // Plain <img> on purpose — Next/Image needs domain config; we accept any blog.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={recipe.image}
                  alt=""
                  className="w-16 h-16 rounded-lg object-cover bg-surface2"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-base leading-tight truncate">
                  {recipe.name}
                </div>
                <div className="text-[11px] text-textDim mt-1">
                  {recipe.yield && <span>{recipe.yield} · </span>}
                  {recipe.totalTime && <span>{recipe.totalTime} · </span>}
                  {recipe.ingredients.length} ingredients
                </div>
              </div>
            </div>

            <div className="bg-surface1 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim mb-1.5">
                Servings (we'll divide nutrition by this)
              </div>
              <input
                type="number"
                value={servings}
                onChange={e => setServings(Math.max(1, parseInt(e.target.value || "1", 10)))}
                min={1}
                className="w-24 px-3 py-2 bg-bg2 border border-line2 rounded-lg text-base font-display font-bold outline-none focus:border-protein"
              />
              <div className="text-[12px] text-textDim mt-2 font-display">
                Per serving: {Math.round((recipe.nutrition.kcal ?? 0) / Math.max(1, servings))} kcal ·{" "}
                {Math.round((recipe.nutrition.p ?? 0) / Math.max(1, servings))}P{" "}
                {Math.round((recipe.nutrition.c ?? 0) / Math.max(1, servings))}C{" "}
                {Math.round((recipe.nutrition.f ?? 0) / Math.max(1, servings))}F
              </div>
            </div>

            {recipe.ingredients.length > 0 && (
              <details className="bg-surface1 rounded-xl p-3">
                <summary className="text-[12px] font-semibold text-textDim cursor-pointer">
                  Ingredients ({recipe.ingredients.length})
                </summary>
                <ul className="mt-2 text-[12px] text-textDim space-y-1 list-disc pl-5">
                  {recipe.ingredients.map((ing, i) => (
                    <li key={i}>{ing}</li>
                  ))}
                </ul>
              </details>
            )}

            <button
              onClick={save}
              className="w-full py-3 rounded-xl bg-protein text-bg font-semibold text-sm active:scale-[0.98]"
            >
              Save to my food library
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
