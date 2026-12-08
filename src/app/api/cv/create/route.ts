import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { polishCVWithAI } from "@/lib/groq";
import type { CVData } from "@/types/cv";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      id,
      polish = true,
      full_name,
      title,
      profile_text,
      phone,
      email,
      address,
      photo_url,
      skills,
      languages,
      work_experience,
      education,
      references_list,
      declaration,
    } = body;

    let data: CVData = {
      full_name: full_name || "",
      title: title || "SOFTWARE ENGINEER",
      profile_text: profile_text || "",
      phone: phone || "",
      email: email || "",
      address: address || "",
      photo_url: photo_url || null,
      skills: skills || [],
      languages: languages || [],
      work_experience: work_experience || [],
      education: education || [],
      references_list: references_list || [],
      declaration: declaration || "",
      status: "draft",
    };

    // AI polish if requested
    if (polish) {
      data = await polishCVWithAI(data);
    }

    if (id) {
      // Update existing
      const result = await query(
        `UPDATE cvs SET
          full_name=$1, title=$2, profile_text=$3, phone=$4, email=$5, address=$6,
          photo_url=$7, skills=$8, languages=$9, work_experience=$10,
          education=$11, references_list=$12, declaration=$13, status=$14
         WHERE id=$15 AND user_id=$16
         RETURNING *`,
        [
          data.full_name,
          data.title,
          data.profile_text,
          data.phone,
          data.email,
          data.address,
          data.photo_url,
          JSON.stringify(data.skills),
          JSON.stringify(data.languages),
          JSON.stringify(data.work_experience),
          JSON.stringify(data.education),
          JSON.stringify(data.references_list),
          data.declaration,
          data.status || "processed",
          id,
          user.userId,
        ]
      );
      if (result.rows.length === 0) {
        return NextResponse.json({ error: "CV not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, cv: mapRow(result.rows[0]) });
    }

    // Insert new
    const result = await query(
      `INSERT INTO cvs (
        user_id, full_name, title, profile_text, phone, email, address,
        photo_url, skills, languages, work_experience, education,
        references_list, declaration, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      RETURNING *`,
      [
        user.userId,
        data.full_name,
        data.title,
        data.profile_text,
        data.phone,
        data.email,
        data.address,
        data.photo_url,
        JSON.stringify(data.skills),
        JSON.stringify(data.languages),
        JSON.stringify(data.work_experience),
        JSON.stringify(data.education),
        JSON.stringify(data.references_list),
        data.declaration,
        data.status || "processed",
      ]
    );

    return NextResponse.json({ success: true, cv: mapRow(result.rows[0]) });
  } catch (error) {
    console.error("CV create error:", error);
    return NextResponse.json(
      { error: "Failed to save CV. " + (error instanceof Error ? error.message : "") },
      { status: 500 }
    );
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
