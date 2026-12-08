import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type { CVData } from "@/types/cv";
import { mapRowToCV } from "@/lib/cv-mapper";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;

    const result = await query(
      "SELECT * FROM cvs WHERE id = $1 AND user_id = $2",
      [id, user.userId]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, cv: mapRowToCV(result.rows[0] as Record<string, unknown>) });
  } catch (error) {
    console.error("Get CV error:", error);
    return NextResponse.json({ error: "Failed to load CV" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;

    await query("DELETE FROM cvs WHERE id = $1 AND user_id = $2", [id, user.userId]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete CV error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

