import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type { CVData } from "@/types/cv";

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
    return NextResponse.json({ success: true, cv: mapRow(result.rows[0]) });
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

function mapRow(row: Record<string, unknown>): CVData {
  return {
    id: row.id as string,
    full_name: row.full_name as string,
    title: row.title as string,
    profile_text: row.profile_text as string,
    phone: row.phone as string,
    email: row.email as string,
    address: row.address as string,
    photo_url: row.photo_url as string | null,
    skills: (row.skills as string[]) || [],
    languages: (row.languages as CVData["languages"]) || [],
    work_experience: (row.work_experience as CVData["work_experience"]) || [],
    education: (row.education as CVData["education"]) || [],
    references_list: (row.references_list as CVData["references_list"]) || [],
    declaration: row.declaration as string,
    status: row.status as string,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}
