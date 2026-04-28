# Get Me Healthy

Your personal coaching app — meals, workouts, progress. Built for Instagram coaches who currently send spreadsheets and Google Docs and want something clients actually open.

This README is written **for a non-developer**. You won't run a single terminal command. The cloud builds and hosts everything.

---

## What's in this folder

```
.
├── src/                  # Application code (React + Next.js)
│   ├── app/              # Pages: /, /today, /coach, /login
│   ├── components/       # UI building blocks (rings, meal cards, etc.)
│   └── lib/              # Types, food database, Supabase clients
├── supabase/             # Database setup
│   ├── schema.sql        # Run once — creates all tables + security rules
│   └── seed-foods.sql    # Run once — fills the food DB with ~45 starter foods
├── public/               # Static assets (icons, manifest, service worker)
├── package.json          # Project dependencies (Vercel reads this)
├── README.md             # You are here
└── .env.local.example    # Template for the secret keys
```

You don't need to edit any of these to deploy. Just upload and follow the steps.

---

## The deployment journey (one-time, ~30 minutes)

You'll create three free accounts, plug them together, and end up with a live URL. **No coding.** Just clicking buttons in three websites.

### Step 1 — GitHub (3 min)

GitHub stores the code. Vercel watches GitHub and rebuilds the live app every time the code changes.

1. Go to **github.com** → **Sign up** (use your normal email).
2. Once logged in, click **+ → New repository** (top-right).
3. Name it `get-me-healthy`. Keep it **Private**. Don't tick anything else.
4. Click **Create repository**.
5. On the next screen, find the link **"uploading an existing file"** (in the "quick setup" box). Click it.
6. Drag the **entire contents of this folder** (`Get Me Healthy/`) onto the page. **Important:** drag the *contents* — i.e. select all files and folders inside, not the wrapper folder itself.
7. Wait for it to finish uploading.
8. Scroll down, click **Commit changes**.

Your code now lives on GitHub.

### Step 2 — Supabase (10 min)

Supabase is your database, login system, and file storage — all in one.

1. Go to **supabase.com** → **Start your project** → sign in with GitHub.
2. Click **New project**.
   - **Name:** Get Me Healthy
   - **Database password:** click the generate button → **save the password somewhere safe** (you won't need it for normal use, but keep it).
   - **Region:** Mumbai (`ap-south-1`) — closest to your Indian clients.
   - **Plan:** Free.
3. Click **Create new project**. Wait ~2 minutes for it to provision.
4. Once ready, **set up the database**:
   - Left sidebar → **SQL Editor** → **+ New query**.
   - Open `supabase/schema.sql` from this folder, copy ALL of it, paste into the SQL Editor.
   - Click **Run** (bottom right). Wait for "Success. No rows returned."
   - **+ New query** again. Open `supabase/seed-foods.sql`, copy, paste, **Run**.
5. **Get your keys** — left sidebar → **Project Settings** → **API**.
   - Copy the **Project URL** (looks like `https://xxxxx.supabase.co`).
   - Copy the **anon / public** key (long string starting with `eyJ...`).
   - Copy the **service_role** key (longer string, also `eyJ...`). **This one is secret. Never paste it into code.**
   - Keep this tab open — you'll need these in Step 3.

### Step 3 — Vercel (5 min)

Vercel hosts the app. It builds your code from GitHub and serves it on the internet.

1. Go to **vercel.com** → **Sign Up** → sign in with GitHub. Allow Vercel to read your repos.
2. Click **Add New… → Project**.
3. Find `get-me-healthy` in the list → click **Import**.
4. Vercel auto-detects it's a Next.js project. Don't change any settings.
5. Expand **Environment Variables**. Add three:

   | Name                              | Value                                |
   | --------------------------------- | ------------------------------------ |
   | `NEXT_PUBLIC_SUPABASE_URL`        | Your Project URL from Supabase       |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | Your anon key from Supabase          |
   | `SUPABASE_SERVICE_ROLE_KEY`       | Your service_role key from Supabase  |

6. Click **Deploy**. Wait ~2 minutes.
7. When done, you'll see your live URL: something like `get-me-healthy-xxxx.vercel.app`. Click it. The app is live.

### Step 4 — Custom domain (5 min)

Make the URL `getmehealthy.in` instead of the long Vercel one.

1. In Vercel → your project → **Settings** → **Domains**.
2. Type `getmehealthy.in` → **Add**.
3. Vercel shows you 1–2 DNS records (an `A` record and/or a `CNAME`). Copy them.
4. Go to your domain registrar (where you bought `getmehealthy.in`) → **DNS settings**.
5. Add the records Vercel gave you. Save.
6. Wait 5–60 minutes for DNS to propagate.
7. Visit `getmehealthy.in`. Done.

### Step 5 — Tell Supabase about the domain (1 min)

1. In Supabase → **Authentication** → **URL Configuration**.
2. **Site URL:** `https://getmehealthy.in`
3. **Redirect URLs:** add both `https://getmehealthy.in/auth/callback` and `https://get-me-healthy-xxxx.vercel.app/auth/callback` (the Vercel one too, for previews).
4. Save.

### Step 6 — Turn on the AI Coach (optional, 5 min) ✨

The AI Coach (in-app chat at `/chat`) is powered by Claude. Until you add an API key, the chat shows "AI Coach is offline." Skip this step if you're not ready to spend money yet — everything else still works.

1. Go to **console.anthropic.com** → sign up (with your normal email, NOT GitHub — Anthropic uses email-based accounts).
2. Once in, top-right → **Settings** → **Billing** → load **$5 minimum** (covers ~10,000 client questions on Haiku, lasts months for a small client base).
3. Left sidebar → **API Keys** → **Create Key** → name it `gmh-prod` → copy the long string starting with `sk-ant-...`. **Save it now** — Anthropic only shows it once.
4. Go to **vercel.com** → your project → **Settings** → **Environment Variables**.
5. Add a new variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** paste the `sk-ant-...` key
   - **Environment:** check all three (Production, Preview, Development)
6. **Save**, then go to **Deployments** → top row → ⋯ → **Redeploy** to pick up the new var.
7. After ~2 min the AI Coach is live. Test by going to `/chat` and asking "What's a high-protein snack?"

**Costs:** Claude Haiku 4.5 is ~$1/million input tokens and ~$5/million output. A typical client question + answer = ~3,000 tokens total = roughly ₹0.20 per question. 50 clients × 5 questions/day = ~₹1500/month worst case. Way cheaper than Healthify's AI add-on.

---

## You're live. What now?

### Make yourself a coach

Right now anyone signing up becomes a `client` by default. To make yourself a coach:

1. Sign up at `getmehealthy.in/login` with your real email.
2. Check your inbox → click the magic link → you're in.
3. In Supabase → **Table Editor** → `profiles`. Find your row.
4. Change `role` from `client` to `coach`. Save.
5. Refresh the app. You now see the coach dashboard.

### Add your first client (Amandeep)

1. Have Amandeep sign up at `getmehealthy.in/login` with his email.
2. In Supabase → `coach_clients` → **Insert row**:
   - `coach_id`: your profile ID (from the `profiles` table)
   - `client_id`: Amandeep's profile ID
3. He'll now show up on your dashboard. Build him a plan via the (upcoming) plan-builder UI.

### Install the app on a phone

1. Open `getmehealthy.in` on the phone.
2. iOS: **Share → Add to Home Screen**.
3. Android: **Install app** prompt appears, or three-dot menu → **Add to Home Screen**.
4. The app launches full-screen, no browser bars.

---

## What's done, what's next

### ✅ v0.1 — Phase 0
- Project scaffolded
- Today view (animated meal cards, swap, water/steps, supplements)
- Coach dashboard (client list, progress bars, drill-down with charts)
- Database schema with row-level security
- Magic-link auth
- PWA installable

### ✅ v0.2 — Sprint 1
- **Light + Dark mode** with sun/moon toggle on every screen, no flash on load, system-preference aware
- **Macro target editor** — coach picks a client → builds **phases** (Cut · Maintenance · Bulk) with date ranges; the active phase auto-applies based on today's date
- **Plan builder** — coach edits meals, time slots, options, food items + qty, and supplements directly in the app; no more spreadsheets
- Reusable food picker bottom-sheet
- v0.2 changes save to localStorage in the coach's browser (Supabase wiring lands in v0.3)

### ✅ v0.3 — The food brain
- **Curated 100+ Indian-first food DB** with full macros + key micros (fiber, iron, calcium, B12, etc.) — sourced from ICMR-NIN IFCT + USDA FoodData Central
- **Barcode scanner** — phone camera scans packet barcodes, looks them up against Open Food Facts (3M+ products), auto-saves to library
- **Recipe importer** — paste any recipe URL with JSON-LD nutrition data (NYT Cooking, AllRecipes, BBC Good Food, etc.) → preview → save as a custom food
- **Micronutrients view** on Today: vitamins/minerals progress vs ICMR RDA, sodium tracked as a cap
- **/foods library page** — browse, search, filter by category, see source badge per food (Indian DB / USDA / Custom / Scanned)
- **Quick-add** — "↻ Repeat yesterday's day" one-tap on Today

### ✅ v0.4 — The workout brain
- **Curated exercise library** — 50+ staples covering chest, back, shoulders, arms, legs, core; barbell + dumbbell + bodyweight + kettlebell + machine. Includes Surya Namaskar, Bulgarian split squat, hip thrust, and more.
- **Muscle anatomy SVG** — every exercise opens with a stylised front+back body, with the target muscles glowing green and synergists in purple. Toggle front/back/both.
- **Coaching cues** per exercise (3-bullet form), default sets/reps, video placeholder
- **Coach assigns weekly workouts** at `/coach/clients/[id]/workouts` — tap a weekday tab, pick exercises from the library, set sets/reps/rest. Repeats every week.
- **Client logs sets live** at `/workout` — sets/reps/weight, "last time you did this" hint pulled from prior sessions, **rest timer** with phone vibration when it hits zero.
- **Today's workout card** on Today view — opens the live session in one tap

### ✅ v0.5 — The AI coach (current)
- **In-app chat** at `/chat` — Claude Haiku streaming, knows the client's active phase + targets + today's macros + last 7 days + today's workout + the foods they've been eating
- **Plan-change protocol** — AI never silently rewrites plans. When the client asks for something that affects future days ("drop carbs by 20g", "add a 5th meal", "swap chicken for tofu permanently"), the AI flags it via a `<<<SUGGESTION>>>` protocol and tells them: "I've flagged this for Ajeet."
- **Coach review queue** at `/coach/suggestions` — pending suggestions appear as cards with the original question, AI rationale, kind badge (Macros / Meal / Workout / Schedule). Approve or reject with one tap.
- **Coach dashboard badge** — sparkle icon ✨ next to the theme toggle shows the pending count.
- **Suggested starter prompts** on first open
- **Conversation persistence** — last 60 turns kept in localStorage; "Clear" button to reset.
- Costs ~₹40-150/month for 50 active clients on Haiku 4.5.

### 🔜 v0.6 — Sprint 4 (Focus Shield)
- Android: block Swiggy/Zomato during chosen windows
- iOS: same, after Apple Family Controls letter approves

### 🔜 Phase 1.5 — wire the UI to live Supabase data
- Today view writes meal logs / swaps to DB
- Coach dashboard reads real client adherence
- Plan-builder writes to `plans` + `plan_meals` etc. instead of localStorage

---

## Files you'll touch occasionally

| File | When |
|---|---|
| `src/data/foods-seed.ts` | Add foods to the curated Indian-first DB (~120 entries) |
| `src/data/exercises-seed.ts` | Add exercises to the curated library (~50 entries with muscle metadata) |
| `src/components/MuscleAnatomy.tsx` | Stylised body SVG — adjust paths if you want different anatomy art |
| `src/app/api/ai-coach/chat/route.ts` | Tweak the AI Coach's system prompt + tone |
| `src/lib/ai-context.ts` | Tweak what the AI sees about the client |
| `src/lib/seed-amandeep.ts` | Demo plan data — replaced by DB once Phase 1.5 lands |
| `src/lib/nutrition.ts` | Tweak RDAs (default = ICMR-NIN 2020 adult) |
| `supabase/seed-foods.sql` | Add more foods to the master Supabase DB (Phase 1.5 sync) |
| `tailwind.config.ts` | Tweak brand colors |
| `src/app/globals.css` | Tweak the light/dark CSS variables |
| `public/manifest.json` | App name + theme color shown on Add to Home Screen |
| `public/icon.svg` | App icon |

When you change a file in GitHub (web editor — pencil icon), Vercel rebuilds and redeploys within ~90 seconds. No terminal needed.

---

## When something breaks

- **Vercel build fails:** open the deployment in Vercel → check the build log. Most failures are typos in env vars.
- **App loads but says "Supabase not configured":** env vars are missing or wrong in Vercel. Re-paste, redeploy.
- **Magic link doesn't arrive:** check spam. Then check **Supabase → Authentication → Logs** for errors. Common issue: the email domain isn't verified.
- **Login link goes to a dead page:** Site URL or Redirect URLs in Supabase don't match your live domain. Step 5 above.

---

## Credits & stack

- **Next.js 14** — React framework
- **TypeScript** — typed JavaScript
- **Tailwind CSS** — styling
- **Supabase** — Postgres database + auth + storage
- **Recharts** — charts on the coach dashboard
- **Vercel** — hosting

All free tiers cover early use (~50 clients, low traffic). Costs scale gracefully.
