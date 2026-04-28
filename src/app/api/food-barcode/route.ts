// GET /api/food-barcode?code=8901234567890
//
// Looks up a packaged-food barcode against Open Food Facts (free, no auth) and
// maps the response into our `Food` shape. We hit OFF server-side so the browser
// never has to deal with CORS or chase down their schema.

import { NextResponse } from "next/server";
import type { Food, Micros } from "@/lib/types";

interface OffNutriments {
  "energy-kcal_100g"?: number;
  "energy-kcal_serving"?: number;
  proteins_100g?: number;
  carbohydrates_100g?: number;
  fat_100g?: number;
  fiber_100g?: number;
  sugars_100g?: number;
  salt_100g?: number;
  sodium_100g?: number;
  iron_100g?: number;
  calcium_100g?: number;
  potassium_100g?: number;
  magnesium_100g?: number;
  zinc_100g?: number;
  "vitamin-a_100g"?: number;
  "vitamin-c_100g"?: number;
  "vitamin-d_100g"?: number;
  "vitamin-e_100g"?: number;
  "vitamin-b12_100g"?: number;
  cholesterol_100g?: number;
}

interface OffProduct {
  product_name?: string;
  brands?: string;
  serving_quantity?: number;
  serving_size?: string;
  nutriments?: OffNutriments;
  categories_tags?: string[];
}

interface OffResponse {
  status: 0 | 1;
  product?: OffProduct;
  status_verbose?: string;
}

function pickCategory(tags: string[] | undefined): Food["cat"] {
  const t = (tags ?? []).join(" ");
  if (/\b(meat|fish|dairy|paneer|eggs|protein)\b/i.test(t)) return "protein";
  if (/\b(bread|rice|pasta|cereal|grain|noodle|biscuit)\b/i.test(t)) return "carb";
  if (/\b(vegetable|veggie)\b/i.test(t)) return "veg";
  if (/\b(fruit)\b/i.test(t)) return "fruit";
  if (/\b(oil|butter|nuts|seeds|fats)\b/i.test(t)) return "fat";
  if (/\b(beverage|drink|water|juice|tea|coffee)\b/i.test(t)) return "drink";
  return "snack";
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim();
  if (!code || !/^\d{8,14}$/.test(code)) {
    return NextResponse.json({ error: "Invalid barcode" }, { status: 400 });
  }

  const url = `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,serving_quantity,serving_size,nutriments,categories_tags`;
  let off: OffResponse;
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": "GetMeHealthy/0.3 (https://getmehealthy.in)" },
      // Cache for 24h on the edge — barcode data rarely changes.
      next: { revalidate: 86400 }
    });
    if (!r.ok) {
      return NextResponse.json({ error: "OFF unreachable" }, { status: 502 });
    }
    off = (await r.json()) as OffResponse;
  } catch {
    return NextResponse.json({ error: "OFF fetch failed" }, { status: 502 });
  }

  if (off.status !== 1 || !off.product) {
    return NextResponse.json({ error: "Product not found", barcode: code }, { status: 404 });
  }

  const p = off.product;
  const n = p.nutriments ?? {};
  const name = (p.product_name ?? "Unknown product").trim();
  const brand = p.brands?.split(",")[0]?.trim();

  // OFF reports per-100g; we keep the same convention so existing math works.
  const micros: Micros = {};
  if (n.fiber_100g != null) micros.fiber = round(n.fiber_100g);
  if (n.sugars_100g != null) micros.sugar = round(n.sugars_100g);
  if (n.sodium_100g != null) micros.sodium = round(n.sodium_100g * 1000); // OFF reports g; we want mg
  if (n.salt_100g != null && micros.sodium == null) micros.sodium = round((n.salt_100g * 1000) / 2.5);
  if (n.iron_100g != null) micros.iron = round(n.iron_100g * 1000);
  if (n.calcium_100g != null) micros.calcium = round(n.calcium_100g * 1000);
  if (n.potassium_100g != null) micros.potassium = round(n.potassium_100g * 1000);
  if (n.magnesium_100g != null) micros.magnesium = round(n.magnesium_100g * 1000);
  if (n.zinc_100g != null) micros.zinc = round(n.zinc_100g * 1000);
  if (n["vitamin-a_100g"] != null) micros.vitA = round(n["vitamin-a_100g"] * 1_000_000); // g→µg
  if (n["vitamin-c_100g"] != null) micros.vitC = round(n["vitamin-c_100g"] * 1000);
  if (n["vitamin-d_100g"] != null) micros.vitD = round(n["vitamin-d_100g"] * 1_000_000);
  if (n["vitamin-e_100g"] != null) micros.vitE = round(n["vitamin-e_100g"] * 1000);
  if (n["vitamin-b12_100g"] != null) micros.vitB12 = round(n["vitamin-b12_100g"] * 1_000_000);
  if (n.cholesterol_100g != null) micros.cholesterol = round(n.cholesterol_100g * 1000);

  const food: Food = {
    id: `off_${code}`,
    name: brand ? `${name} (${brand})` : name,
    brand,
    barcode: code,
    per: 100,
    unit: "g",
    p: round(n.proteins_100g ?? 0),
    c: round(n.carbohydrates_100g ?? 0),
    f: round(n.fat_100g ?? 0),
    kcal: Math.round(n["energy-kcal_100g"] ?? 0),
    cat: pickCategory(p.categories_tags),
    source: "off",
    micros: Object.keys(micros).length ? micros : undefined
  };

  return NextResponse.json({ food });
}

function round(n: number): number {
  return +n.toFixed(2);
}
