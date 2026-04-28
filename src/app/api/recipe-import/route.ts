// POST /api/recipe-import  body: { url }
//
// Fetches the URL server-side, scans the HTML for JSON-LD `<script>` blocks, and
// returns the first Recipe schema (https://schema.org/Recipe) it finds. We only
// pull what we need: name, ingredients[], yield, nutrition (when present).
// We do NOT scrape arbitrary blog HTML — recipes that don't publish JSON-LD won't
// import. That's a deliberate scope cap to keep the parser predictable.

import { NextResponse } from "next/server";

interface NutritionLD {
  calories?: string;
  proteinContent?: string;
  carbohydrateContent?: string;
  fatContent?: string;
  fiberContent?: string;
  sodiumContent?: string;
  sugarContent?: string;
}

interface RecipeLD {
  "@type"?: string | string[];
  name?: string;
  recipeIngredient?: string[];
  ingredients?: string[];
  recipeYield?: string | number | string[];
  totalTime?: string;
  nutrition?: NutritionLD;
  image?: string | string[] | { url?: string };
}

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

function isRecipeType(t: unknown): boolean {
  if (typeof t === "string") return t.toLowerCase().includes("recipe");
  if (Array.isArray(t)) return t.some(x => typeof x === "string" && x.toLowerCase().includes("recipe"));
  return false;
}

function parseNumber(s: string | undefined): number | null {
  if (!s) return null;
  const m = s.match(/[\d.]+/);
  if (!m) return null;
  const n = parseFloat(m[0]);
  return Number.isFinite(n) ? n : null;
}

function pickImage(img: RecipeLD["image"]): string | null {
  if (!img) return null;
  if (typeof img === "string") return img;
  if (Array.isArray(img)) {
    const first = img[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "url" in first) return (first as { url?: string }).url ?? null;
  }
  if (typeof img === "object" && img !== null && "url" in img) return img.url ?? null;
  return null;
}

function findRecipe(json: unknown): RecipeLD | null {
  if (!json || typeof json !== "object") return null;
  const obj = json as Record<string, unknown>;
  if (isRecipeType(obj["@type"])) return obj as RecipeLD;
  // @graph wrapper from sites like NYT Cooking
  const graph = obj["@graph"];
  if (Array.isArray(graph)) {
    for (const node of graph) {
      const found = findRecipe(node);
      if (found) return found;
    }
  }
  // arrays at top level
  if (Array.isArray(json)) {
    for (const node of json as unknown[]) {
      const found = findRecipe(node);
      if (found) return found;
    }
  }
  return null;
}

export async function POST(req: Request) {
  let body: { url?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  const url = body.url?.trim();
  if (!url || !/^https?:\/\//i.test(url)) {
    return NextResponse.json({ error: "URL must start with http(s)://" }, { status: 400 });
  }

  let html: string;
  try {
    const r = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; GetMeHealthyBot/0.3; +https://getmehealthy.in)",
        Accept: "text/html,application/xhtml+xml"
      },
      // Cache 1h on the edge.
      next: { revalidate: 3600 }
    });
    if (!r.ok) {
      return NextResponse.json({ error: `Recipe site returned ${r.status}` }, { status: 502 });
    }
    html = await r.text();
  } catch {
    return NextResponse.json({ error: "Could not reach the URL" }, { status: 502 });
  }

  // Pull every <script type="application/ld+json">…</script> block.
  const blocks = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) ?? [];

  let recipe: RecipeLD | null = null;
  for (const block of blocks) {
    const inner = block.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "");
    try {
      const parsed = JSON.parse(inner.trim());
      const found = findRecipe(parsed);
      if (found) {
        recipe = found;
        break;
      }
    } catch {
      /* skip malformed JSON */
    }
  }

  if (!recipe) {
    return NextResponse.json(
      { error: "No recipe schema on that page. The site might use plain HTML instead of JSON-LD." },
      { status: 404 }
    );
  }

  const out: ParsedRecipe = {
    name: typeof recipe.name === "string" ? recipe.name.trim() : "Imported recipe",
    ingredients: (recipe.recipeIngredient ?? recipe.ingredients ?? []).map(s => s.trim()).filter(Boolean),
    yield: Array.isArray(recipe.recipeYield)
      ? recipe.recipeYield.join(", ")
      : recipe.recipeYield != null
      ? String(recipe.recipeYield)
      : null,
    totalTime: recipe.totalTime ?? null,
    image: pickImage(recipe.image),
    nutrition: {
      kcal: parseNumber(recipe.nutrition?.calories),
      p: parseNumber(recipe.nutrition?.proteinContent),
      c: parseNumber(recipe.nutrition?.carbohydrateContent),
      f: parseNumber(recipe.nutrition?.fatContent),
      fiber: parseNumber(recipe.nutrition?.fiberContent),
      sodium: parseNumber(recipe.nutrition?.sodiumContent),
      sugar: parseNumber(recipe.nutrition?.sugarContent)
    },
    source: url
  };

  return NextResponse.json({ recipe: out });
}
