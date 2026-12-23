# AC Report

A professional camera assistant (AC) shot-logging web app built with **React 19**, **Vite 7**, and **Supabase** for film and TV productions.

## Features
- **Auth & Crew Onboarding:** Email/password login, signup, and Crew ID setup via Supabase Auth.
- **Project Dashboard & Settings:** Create, edit, and delete projects with production, director, and DOP metadata, plus dark/light (outdoor) mode.
- **Dual-Camera Shot Logging:** Cam A / Cam B tabs with "Copy Settings from Camera A", scroll-wheel dials for lens/T-stop/focus/height/mount/meter readings, VFX and lighting tags, and lighting/camera notes.
- **Live DoF Calculator:** Hyperfocal, near, far, and total depth-of-field calculations based on camera sensor CoC.
- **Reference Photos & Annotation:** Client-side compression, canvas markup editor (draw/undo/color), and Supabase Storage upload with automatic fallback to inline data URLs.
- **Draft Autosave:** Debounced `localStorage` recovery for unsaved shots per project.
- **Real-Time Shot History & Stats:** Live Supabase subscriptions, search/filter toolbar, paired Cam A/B cards, swipe-to-delete, and shot/storage/top-lens stats.
- **Digital Slate:** Full-screen clapper slate with live clock, tap-to-flash sync clap, and current shot specs.
- **Exports (Lazy-Loaded):** CSV, JSON backup, and card-based A4 PDF camera reports (2 shot cards per page, sorted by scene/take/camera).

## Getting Started

### Prerequisites
- Node.js (LTS recommended) and npm
- A Supabase project

### Installation
```bash
npm install
```

### Environment Variables
Create a `.env` file in the project root:
```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

### Supabase Setup
1. Ensure your project has the `projects` and `reports` tables (with RLS policies and realtime enabled on `reports`).
2. Run [`db/init_lenses.sql`](db/init_lenses.sql) in the Supabase SQL Editor to create and seed the `lenses` catalog.
3. Run [`db/init_storage.sql`](db/init_storage.sql) in the Supabase SQL Editor to create the `shot-photos` Storage bucket and RLS policies. (If skipped, photos still save inline as compressed data URLs.)

### Scripts
- `npm run dev` — Start the Vite dev server
- `npm run build` — Build for production into `dist/`
- `npm run preview` — Preview the production build
- `npm run lint` — Run ESLint
- `node scripts/check_db.js` — Ping Supabase using credentials from `.env`
- `node scripts/generateLensSql.js` — Regenerate `db/init_lenses.sql` from `lensData.json`
