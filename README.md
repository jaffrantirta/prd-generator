# PRD Generator

Wizard berbasis web untuk menulis Product Requirements Document (PRD) secara terstruktur dan cepat — tanpa mulai dari blank page. Jawab 7 pertanyaan kunci, dan dapatkan PRD Markdown siap pakai yang bisa langsung di-copy. Tanpa login.

## Fitur

- **Wizard 8 step** dengan progress indicator dan navigasi back/next (state dipertahankan).
- **AI Assist** (OpenAI-compatible API, base URL custom): deteksi tipe aplikasi, rekomendasi tech stack, dan saran 5 fitur MVP.
- **Hybrid input**: pilih dari opsi pre-filled / tag pill, atau ketik sendiri.
- **Output Markdown** dirender visual dengan efek typewriter + tombol Copy Markdown satu klik.
- **Persistence opsional** via Neon (PostgreSQL) + Drizzle ORM (`POST /api/prd`, `GET /api/prd/[id]`).

## Setup

```bash
npm install
cp .env.example .env.local
# isi OPENAI_API_KEY + OPENAI_BASE_URL + OPENAI_MODEL (wajib untuk AI assist)
# isi DATABASE_URL (opsional, untuk fitur simpan PRD)
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

> Tanpa `OPENAI_API_KEY`, wizard tetap berfungsi penuh secara manual — hanya tombol AI assist yang menampilkan error.

## Database (opsional)

Schema ada di `src/db/schema.ts`. Setelah mengisi `DATABASE_URL` (Neon):

```bash
npx drizzle-kit push      # development
npx drizzle-kit migrate   # production
```

## Tech Stack

- **Frontend/Backend:** Next.js 16 (App Router) + Tailwind CSS v4
- **AI:** OpenAI-compatible API (base URL & model via env) via server-side route `/api/ai-suggest` — API key tidak pernah ter-expose ke client
- **Database:** Neon (serverless PostgreSQL) + Drizzle ORM
- **Deployment:** Vercel
