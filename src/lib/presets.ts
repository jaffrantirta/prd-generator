import type { TechStack } from "./types";

export const APP_TYPES = [
  "Web App (SaaS)",
  "Internal Tool",
  "Mobile-first App",
  "E-commerce",
  "Dashboard / Analytics",
  "API / Backend Service",
  "Landing Page / Marketing",
] as const;

export const STACK_OPTIONS: Record<keyof TechStack, string[]> = {
  frontend: [
    "Next.js (App Router)",
    "React + Vite",
    "Vue / Nuxt",
    "SvelteKit",
    "Flutter",
    "React Native",
    "HTML + Alpine.js",
  ],
  backend: [
    "Next.js API Routes",
    "Node.js (Express/Fastify)",
    "Laravel",
    "Go (Fiber/Echo)",
    "Python (FastAPI)",
    "Supabase (BaaS)",
    "Firebase (BaaS)",
  ],
  database: [
    "Neon (PostgreSQL)",
    "Supabase (PostgreSQL)",
    "PlanetScale (MySQL)",
    "MongoDB Atlas",
    "SQLite / Turso",
    "Firebase Firestore",
    "Redis (Upstash)",
  ],
  deployment: [
    "Vercel",
    "Netlify",
    "Railway",
    "Fly.io",
    "VPS (Docker)",
    "Cloudflare Pages",
    "AWS",
  ],
};

// Pre-set stack per tipe aplikasi — dipakai sebagai default sebelum AI assist.
export const STACK_PRESETS: Record<string, TechStack> = {
  "Web App (SaaS)": {
    frontend: "Next.js (App Router)",
    backend: "Next.js API Routes",
    database: "Neon (PostgreSQL)",
    deployment: "Vercel",
  },
  "Internal Tool": {
    frontend: "React + Vite",
    backend: "Node.js (Express/Fastify)",
    database: "Neon (PostgreSQL)",
    deployment: "Railway",
  },
  "Mobile-first App": {
    frontend: "Flutter",
    backend: "Supabase (BaaS)",
    database: "Supabase (PostgreSQL)",
    deployment: "Fly.io",
  },
  "E-commerce": {
    frontend: "Next.js (App Router)",
    backend: "Next.js API Routes",
    database: "PlanetScale (MySQL)",
    deployment: "Vercel",
  },
  "Dashboard / Analytics": {
    frontend: "Next.js (App Router)",
    backend: "Python (FastAPI)",
    database: "Neon (PostgreSQL)",
    deployment: "Vercel",
  },
  "API / Backend Service": {
    frontend: "—",
    backend: "Go (Fiber/Echo)",
    database: "Neon (PostgreSQL)",
    deployment: "Fly.io",
  },
  "Landing Page / Marketing": {
    frontend: "Next.js (App Router)",
    backend: "Next.js API Routes",
    database: "—",
    deployment: "Vercel",
  },
};

// Opsi fitur MVP per tipe aplikasi (tag pills).
export const FEATURE_PRESETS: Record<string, string[]> = {
  "Web App (SaaS)": [
    "Autentikasi user (email/OAuth)",
    "Dashboard utama",
    "Manajemen subscription/billing",
    "Notifikasi email",
    "Pengaturan profil & tim",
    "Export data (CSV/PDF)",
  ],
  "Internal Tool": [
    "Login dengan SSO perusahaan",
    "Role-based access control",
    "CRUD data utama",
    "Audit log aktivitas",
    "Import/export bulk data",
    "Pencarian & filter",
  ],
  "Mobile-first App": [
    "Onboarding singkat",
    "Push notification",
    "Mode offline",
    "Autentikasi (social login)",
    "Sinkronisasi antar device",
    "Dark mode",
  ],
  "E-commerce": [
    "Katalog produk & pencarian",
    "Keranjang belanja",
    "Checkout & pembayaran",
    "Manajemen pesanan",
    "Notifikasi status pesanan",
    "Review & rating produk",
  ],
  "Dashboard / Analytics": [
    "Visualisasi data (chart)",
    "Filter rentang tanggal",
    "Export laporan",
    "Alert/threshold otomatis",
    "Integrasi sumber data",
    "Shareable dashboard link",
  ],
  "API / Backend Service": [
    "Autentikasi API key/JWT",
    "Rate limiting",
    "Dokumentasi API (OpenAPI)",
    "Webhook events",
    "Logging & monitoring",
    "Versioning endpoint",
  ],
  "Landing Page / Marketing": [
    "Hero section dengan CTA",
    "Form capture email/leads",
    "Testimoni & social proof",
    "SEO optimization",
    "Analytics tracking",
    "Halaman pricing",
  ],
};

export const DEFAULT_FEATURES = [
  "Autentikasi user",
  "CRUD data utama",
  "Dashboard",
  "Notifikasi",
  "Pencarian & filter",
  "Export data",
];

export const ADVANTAGE_OPTIONS = [
  "UI lebih sederhana",
  "Support bahasa lokal",
  "Open source",
  "Lebih murah dari kompetitor",
  "Setup lebih cepat (no-config)",
  "Fokus pada satu use case spesifik",
  "Privasi data lebih baik",
  "Integrasi AI bawaan",
];

export const STYLE_VIBE_OPTIONS = [
  "Minimalis & clean",
  "Dark mode",
  "Playful & colorful",
  "Korporat profesional",
  "Glassmorphism",
  "Neo-brutalist",
  "Retro / terminal",
  "Soft pastel",
];

export const RETENTION_OPTIONS = [
  "Data tersimpan (riwayat & progress)",
  "Notifikasi berkala",
  "Integrasi dengan tools harian",
  "Konten/insight baru tiap kembali",
  "Habit loop (streak, reminder)",
  "Kolaborasi dengan tim",
  "Laporan rutin otomatis",
];
