import type { CVData } from "@/types/cv";

/** Safely parse JSONB / string / array fields from Postgres rows */
function asArray<T>(val: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(val)) return val as T[];
  if (val == null) return fallback;
  if (typeof val === "string") {
    const t = val.trim();
    if (!t) return fallback;
    try {
      const parsed = JSON.parse(t);
      return Array.isArray(parsed) ? (parsed as T[]) : fallback;
    } catch {
      // plain comma-separated skills
      return t.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean) as T[];
    }
  }
  return fallback;
}

/**
 * Map a raw database row (or API payload) into a clean CVData object.
 * Works for newly created and already-existing CVs (JSONB may arrive as
 * objects or strings depending on driver / cache).
 */
export function mapRowToCV(row: Record<string, unknown>): CVData {
  return {
    id: (row.id as string) || undefined,
    full_name: String(row.full_name || ""),
    title: String(row.title || "SOFTWARE ENGINEER"),
    profile_text: String(row.profile_text || ""),
    phone: String(row.phone || ""),
    email: String(row.email || ""),
    address: String(row.address || ""),
    photo_url: (row.photo_url as string) || null,
    skills: asArray<string>(row.skills),
    languages: asArray(row.languages),
    work_experience: asArray(row.work_experience),
    education: asArray(row.education),
    references_list: asArray(row.references_list),
    declaration: String(row.declaration || ""),
    status: (row.status as string) || "draft",
    created_at: row.created_at as string | undefined,
    updated_at: row.updated_at as string | undefined,
  };
}
