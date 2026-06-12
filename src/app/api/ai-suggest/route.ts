import OpenAI from "openai";
import { NextResponse } from "next/server";
import type { AiSuggestRequest } from "@/lib/types";
import { APP_TYPES, STACK_OPTIONS, STYLE_VIBE_OPTIONS } from "@/lib/presets";

const MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

function buildPrompt(body: AiSuggestRequest): string {
  const context = [
    `Nama aplikasi: ${body.appName}`,
    `Deskripsi ide: ${body.appIdea}`,
    body.problem ? `Masalah yang diselesaikan: ${body.problem}` : null,
    body.targetUser ? `Target pengguna: ${body.targetUser}` : null,
    body.appType ? `Tipe aplikasi: ${body.appType}` : null,
    body.firstAction ? `First action: ${body.firstAction}` : null,
    body.features?.length ? `Fitur MVP: ${body.features.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  switch (body.action) {
    case "detect-type":
      return `${context}

Tentukan tipe aplikasi yang paling cocok dari daftar berikut:
${APP_TYPES.map((t) => `- ${t}`).join("\n")}

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"appType": "<salah satu dari daftar>", "reason": "<alasan singkat 1 kalimat dalam bahasa Indonesia>"}`;

    case "suggest-problem":
      return `${context}

Rumuskan masalah utama yang diselesaikan aplikasi ini dan siapa target penggunanya. Tulis dalam bahasa Indonesia: masalah 1-2 kalimat konkret, target user 1 frasa singkat.

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"problem": "...", "targetUser": "..."}`;

    case "suggest-first-action":
      return `${context}

Tentukan "first action" (aha moment) untuk aplikasi ini: SATU aksi konkret yang bisa langsung dilakukan user saat pertama kali membuka aplikasi, sebelum menutupnya. Bukan daftar fitur — satu aksi spesifik, 1 kalimat bahasa Indonesia.

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"firstAction": "..."}`;

    case "suggest-stack":
      return `${context}

Rekomendasikan tech stack untuk aplikasi ini. Pilih satu opsi per layer dari daftar berikut (boleh menyarankan di luar daftar hanya jika benar-benar lebih cocok):
Frontend: ${STACK_OPTIONS.frontend.join(", ")}
Backend: ${STACK_OPTIONS.backend.join(", ")}
Database: ${STACK_OPTIONS.database.join(", ")}
Deployment: ${STACK_OPTIONS.deployment.join(", ")}

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"techStack": {"frontend": "...", "backend": "...", "database": "...", "deployment": "..."}, "reason": "<alasan singkat 1 kalimat dalam bahasa Indonesia>"}`;

    case "suggest-features":
      return `${context}

Rekomendasikan tepat 5 fitur MVP yang spesifik untuk aplikasi ini (bukan fitur generik — sebutkan dalam konteks aplikasi ini, dalam bahasa Indonesia, masing-masing maksimal 8 kata).

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"features": ["...", "...", "...", "...", "..."]}`;

    case "suggest-advantages":
      return `${context}

Rekomendasikan tepat 5 keunggulan aplikasi ini dibanding kompetitor yang realistis dan spesifik untuk konteks aplikasi ini (bahasa Indonesia, masing-masing maksimal 8 kata).

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"advantages": ["...", "...", "...", "...", "..."]}`;

    case "suggest-retention":
      return `${context}

Rekomendasikan tepat 5 alasan retensi — kenapa user akan KEMBALI memakai aplikasi ini secara rutin. Spesifik untuk konteks aplikasi ini (bahasa Indonesia, masing-masing maksimal 8 kata).

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"retention": ["...", "...", "...", "...", "..."]}`;

    case "suggest-style":
      return `${context}
${body.styleReference ? `Deskripsi referensi (aplikasi kompetitor): ${body.styleReference}` : ""}
${body.imageDataUrl ? "Terlampir screenshot aplikasi kompetitor sebagai referensi visual — analisis warna, tipografi, dan gaya desainnya." : ""}

Rekomendasikan style/desain visual untuk aplikasi ini${body.imageDataUrl ? " dengan mempertimbangkan referensi visual terlampir (jangan menjiplak persis, tapi ambil arah desainnya)" : ""}. Gaya umum pilih 1-3 dari daftar (boleh tambah custom): ${STYLE_VIBE_OPTIONS.join(", ")}.

Balas HANYA dengan JSON valid tanpa teks lain, format:
{"vibe": ["..."], "colors": "<deskripsi palet warna + contoh kode hex, 1 kalimat>", "typography": "<gaya tipografi + contoh font, 1 kalimat>", "reason": "<alasan singkat 1 kalimat bahasa Indonesia>"}`;

    case "generate-schema":
      return `${context}

Rancang skema database untuk MVP aplikasi ini berdasarkan fitur-fiturnya. Maksimal 6 tabel, gunakan snake_case, sertakan primary key dan foreign key yang relevan.

Balas HANYA dengan JSON valid tanpa teks lain, format:
{
  "tables": [{"name": "nama_tabel", "description": "<deskripsi singkat bahasa Indonesia>"}],
  "mermaid": "erDiagram\\n    users {\\n        uuid id PK\\n        string email\\n    }\\n    orders {\\n        uuid id PK\\n        uuid user_id FK\\n    }\\n    users ||--o{ orders : memiliki"
}

Field "mermaid" harus berisi diagram erDiagram Mermaid yang valid (tipe kolom: uuid, string, text, int, decimal, boolean, jsonb, timestamp) dengan relasi antar tabel.`;
  }
}

function extractJson(text: string): unknown {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Tidak menemukan JSON dalam respons AI");
  return JSON.parse(match[0]);
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY belum di-set di environment server." },
      { status: 500 }
    );
  }

  let body: AiSuggestRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body request tidak valid." }, { status: 400 });
  }

  if (!body.action || !body.appName?.trim()) {
    return NextResponse.json(
      { error: "Field 'action' dan 'appName' wajib diisi." },
      { status: 400 }
    );
  }

  // baseURL diambil dari OPENAI_BASE_URL untuk endpoint OpenAI-compatible custom.
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL,
  });

  const prompt = buildPrompt(body);
  // Jika ada gambar referensi (suggest-style), kirim sebagai konten multimodal.
  const content:
    | string
    | OpenAI.Chat.Completions.ChatCompletionContentPart[] =
    body.action === "suggest-style" && body.imageDataUrl
      ? [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: body.imageDataUrl } },
        ]
      : prompt;

  try {
    const completion = await client.chat.completions.create({
      model: MODEL,
      max_tokens: body.action === "generate-schema" ? 2048 : 1024,
      messages: [{ role: "user", content }],
    });

    const text = completion.choices[0]?.message?.content ?? "";

    return NextResponse.json(extractJson(text));
  } catch (error) {
    console.error("AI suggest error:", error);
    return NextResponse.json(
      { error: "Gagal mendapatkan rekomendasi AI. Coba lagi." },
      { status: 502 }
    );
  }
}
