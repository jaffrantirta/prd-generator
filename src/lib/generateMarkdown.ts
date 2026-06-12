import type { DbSchemaSuggestion, WizardData } from "./types";

function listOrDash(items: string[]): string {
  if (items.length === 0) return "- —";
  return items.map((item) => `- ${item}`).join("\n");
}

export function generateMarkdown(
  data: WizardData,
  schema: DbSchemaSuggestion | null = null
): string {
  const {
    appName,
    appIdea,
    problem,
    targetUser,
    appType,
    firstAction,
    techStack,
    features,
    advantages,
    retention,
    style,
  } = data;

  const featureSection = features.length
    ? features.map((f, i) => `${i + 1}. **${f}**`).join("\n")
    : "1. —";

  const sections: { title: string; body: string }[] = [
    {
      title: "Overview",
      body: `${appIdea || "—"}

**Tipe Aplikasi:** ${appType || "—"}

**Masalah yang diselesaikan:**

${problem || "—"}

**Target Pengguna:** ${targetUser || "—"}

**First Action (Aha Moment):**

Saat pertama kali membuka aplikasi, user dapat langsung: ${firstAction || "—"}`,
    },
    {
      title: "Requirements",
      body: `- **Tipe Aplikasi:** ${appType || "—"}
- **Target Pengguna:** ${targetUser || "—"}
- **First Action:** ${firstAction || "—"}`,
    },
    {
      title: "Core Features (MVP)",
      body: featureSection,
    },
    {
      title: "Keunggulan Dibanding Kompetitor",
      body: listOrDash(advantages),
    },
    {
      title: "Alasan Retensi",
      body: listOrDash(retention),
    },
    {
      title: "Tech Stack",
      body: `| Layer      | Pilihan                       |
|------------|-------------------------------|
| Frontend   | ${techStack.frontend || "—"} |
| Backend    | ${techStack.backend || "—"} |
| Database   | ${techStack.database || "—"} |
| Deployment | ${techStack.deployment || "—"} |`,
    },
  ];

  const hasStyle =
    style.vibe.length > 0 || style.colors || style.typography || style.reference;
  if (hasStyle) {
    sections.push({
      title: "Desain & Style",
      body: `- **Gaya umum:** ${style.vibe.join(", ") || "—"}
- **Warna:** ${style.colors || "—"}
- **Tipografi:** ${style.typography || "—"}${
        style.reference ? `\n- **Referensi (kompetitor):** ${style.reference}` : ""
      }`,
    });
  }

  if (schema) {
    const tableRows = schema.tables
      .map((t) => `| **${t.name}** | ${t.description} |`)
      .join("\n");
    sections.push({
      title: "Database Schema",
      body: `\`\`\`mermaid
${schema.mermaid}
\`\`\`

| Tabel | Deskripsi |
|-------|-----------|
${tableRows}`,
    });
  }

  sections.push({
    title: "User Flow",
    body: `1. **Landing:** User membuka aplikasi.
2. **First Action:** ${firstAction || "—"}
3. **Core Loop:** User menggunakan fitur utama: ${features.slice(0, 3).join(", ") || "—"}.
4. **Retensi:** User kembali karena: ${retention.join(", ") || "—"}.`,
  });

  const body = sections
    .map((s, i) => `## ${i + 1}. ${s.title}\n\n${s.body}`)
    .join("\n\n-----\n\n");

  return `# PRD — ${appName || "Untitled App"}

${body}

-----

*Dokumen ini dihasilkan oleh PRD Generator.*
`;
}
