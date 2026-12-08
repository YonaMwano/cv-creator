import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await query(
      `SELECT id, full_name, title, status, created_at, updated_at
       FROM cvs WHERE user_id = $1 ORDER BY updated_at DESC`,
      [user.userId]
    );

    return NextResponse.json({ success: true, cvs: result.rows });
  } catch (error) {
    console.error("List error:", error);
    return NextResponse.json({ error: "Failed to list CVs" }, { status: 500 });
  }
}
