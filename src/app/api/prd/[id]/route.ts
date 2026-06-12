import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { prdDocuments } from "@/db/schema";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const db = getDb();
    const [doc] = await db
      .select()
      .from(prdDocuments)
      .where(eq(prdDocuments.id, id))
      .limit(1);

    if (!doc) {
      return NextResponse.json({ error: "PRD tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json(doc);
  } catch (error) {
    console.error("Get PRD error:", error);
    return NextResponse.json({ error: "Gagal mengambil PRD." }, { status: 500 });
  }
}
