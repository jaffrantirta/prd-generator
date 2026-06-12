import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { prdDocuments } from "@/db/schema";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body request tidak valid." }, { status: 400 });
  }

  if (typeof body.appName !== "string" || !body.appName.trim()) {
    return NextResponse.json({ error: "Field 'appName' wajib diisi." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [saved] = await db
      .insert(prdDocuments)
      .values({
        appName: body.appName,
        appIdea: (body.appIdea as string) ?? null,
        problem: (body.problem as string) ?? null,
        targetUser: (body.targetUser as string) ?? null,
        firstAction: (body.firstAction as string) ?? null,
        techStack: body.techStack ?? null,
        features: body.features ?? null,
        advantages: body.advantages ?? null,
        retention: body.retention ?? null,
        style: body.style ?? null,
        markdownOutput: (body.markdownOutput as string) ?? null,
      })
      .returning({ id: prdDocuments.id });

    return NextResponse.json({ id: saved.id }, { status: 201 });
  } catch (error) {
    console.error("Save PRD error:", error);
    return NextResponse.json({ error: "Gagal menyimpan PRD." }, { status: 500 });
  }
}
