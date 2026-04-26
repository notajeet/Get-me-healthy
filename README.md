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

### ✅ v0.2 — Sprint 1 (current)
- **Light + Dark mode** with sun/moon toggle on every screen, no flash on load, system-preference aware
- **Macro target editor** — coach picks a client → builds **phases** (Cut · Maintenance · Bulk) with date ranges; the active phase auto-applies based on today's date
- **Plan builder** — coach edits meals, time slots, options, food items + qty, and supplements directly in the app; no more spreadsheets
- Reusable food picker bottom-sheet
- v0.2 changes save to localStorage in the coach's browser (Supabase wiring lands in v0.3)

### 🔜 v0.3 — Sprint 2 (workouts)
- Curated exercise library with 5–15 sec loop videos
- Muscle-target overlay (anatomy view showing what's working)
- Drag-drop weekly schedule
- Client-side set/rep/weight logging with rest timer

### 🔜 v0.4 — Sprint 3 (AI coach)
- In-app chat that knows the client's plan + last 7 days of logs
- Answers food swaps, hunger questions, technique cues
- Flags suggestions for coach approval (never silently changes plans)

### 🔜 v0.5 — Sprint 4 (Focus Shield)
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
| `src/lib/seed-amandeep.ts` | Demo plan data — replaced by DB once Phase 1.5 lands |
| `supabase/seed-foods.sql` | Add more foods to the master DB |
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
