# PulseBoard — SaaS Analytics Admin (Full-Stack)

A real, full-stack admin console for a fictional SaaS: **authentication**, a **live
analytics dashboard**, and full **CRUD** over a **Supabase (PostgreSQL)** backend — with a
polished dark, data-dense UI. Built as a portfolio piece to show end-to-end product
engineering, not just front-end.

🔗 **Live demo:** https://yagami-reverse.github.io/pulseboard/
🔑 Demo login is created in Supabase (see setup) — e.g. `admin@pulseboard.app`.

![PulseBoard preview](./screenshot.png)

---

## ✨ What it demonstrates

- **Auth & protected routes** — Supabase email/password sign-in, session handling, redirect guards
- **Live dashboard** — KPIs (MRR, active customers, revenue, churn) + area / bar / donut charts (Recharts) computed from **real DB rows**
- **Full CRUD** — create / edit / delete customers with modals, validation, and optimistic refresh
- **Data table UX** — search, status filters, sortable columns, empty/loading/error states
- **Row Level Security** — anonymous users get nothing; only authenticated admins read/write
- **Polished UI** — dark theme, glass panels, tabular figures, responsive sidebar, accessible focus/labels

## 🧱 Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 · TypeScript · Vite · Tailwind CSS · React Router · Recharts · framer-motion |
| Backend | **Supabase** — PostgreSQL, Auth, auto REST API, Row Level Security |
| Hosting | GitHub Pages (static frontend) + Supabase Cloud (backend) |

## 🚀 Setup (≈ 5 minutes)

1. **Create a Supabase project** at [supabase.com](https://supabase.com) (free tier).
2. **Run the schema:** open **SQL Editor**, paste [`supabase/schema.sql`](./supabase/schema.sql), Run. It creates tables, RLS policies, and demo data.
3. **Create an admin user:** **Authentication → Users → Add user** (e.g. `admin@pulseboard.app` + a password, tick *Auto Confirm*).
4. **Set env vars** — copy `.env.example` → `.env.local`:
   ```bash
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
5. Run it:
   ```bash
   npm install
   npm run dev      # http://localhost:5173/pulseboard/
   ```

## 📦 Deploy (GitHub Pages)

The included Actions workflow builds and deploys on every push to `main`. Because the
frontend needs the Supabase URL/anon key at **build time**, add them as repository
**Variables** (Settings → Secrets and variables → Actions → *Variables*):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

> The anon key is browser-public by design — Row Level Security is what protects your data.

---

*Portfolio concept. Company names and figures are fictional demo data.*
