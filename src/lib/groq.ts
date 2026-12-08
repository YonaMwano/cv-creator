import Groq from "groq-sdk";
import type { CVData } from "@/types/cv";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const TEXT_MODEL = "openai/gpt-oss-120b";
const VISION_MODEL = "qwen/qwen3.8-27b";

/**
 * Polish raw CV data into professional, error-free content.
 * Returns clean JSON matching CVData shape (no markdown).
 */
export async function polishCVWithAI(raw: Partial<CVData>): Promise<CVData> {
  const system = `You are an expert professional CV / resume writer and editor.
Your job is to take raw user input and rewrite it into polished, professional English suitable for a high-quality CV.

RULES (strict):
- Output ONLY valid JSON. No markdown, no code fences, no explanation, no extra text.
- Keep the exact same JSON structure and field names provided.
- Fix spelling, grammar, capitalization, and punctuation.
- Make profile_text a strong 3–5 sentence professional summary.
- Make each work experience bullet concise, action-oriented, and professional (start with strong verbs).
- Skills should be clear, properly capitalized technical or soft skills.
- Languages: keep name + level (Fluent / Intermediate / Basic etc.).
- Education degrees and institutions should use proper titles.
- Declaration should be a short formal statement if missing or weak.
- Do NOT invent fake companies, degrees, or years. Only improve what is given.
- If a section is empty, leave it as empty array or empty string.
- Title should be uppercase professional job title when appropriate.`;

  const userPrompt = `Rewrite and polish this CV data into professional form. Return the full JSON object:

${JSON.stringify(raw, null, 2)}`;

  const completion = await groq.chat.completions.create({
    model: TEXT_MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 4096,
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content || "{}";
  let parsed: CVData;
  try {
    parsed = JSON.parse(content) as CVData;
  } catch {
    // fallback: return original with minimal cleanup
    parsed = raw as CVData;
  }

  // Ensure required arrays exist
  return {
    full_name: parsed.full_name || raw.full_name || "",
    title: (parsed.title || raw.title || "SOFTWARE ENGINEER").toUpperCase(),
    profile_text: parsed.profile_text || raw.profile_text || "",
    phone: parsed.phone || raw.phone || "",
    email: parsed.email || raw.email || "",
    address: parsed.address || raw.address || "",
    photo_url: raw.photo_url || null,
    skills: Array.isArray(parsed.skills) ? parsed.skills : raw.skills || [],
    languages: Array.isArray(parsed.languages) ? parsed.languages : raw.languages || [],
    work_experience: Array.isArray(parsed.work_experience)
      ? parsed.work_experience
      : raw.work_experience || [],
    education: Array.isArray(parsed.education) ? parsed.education : raw.education || [],
    references_list: Array.isArray(parsed.references_list)
      ? parsed.references_list
      : raw.references_list || [],
    declaration:
      parsed.declaration ||
      raw.declaration ||
      `I, ${parsed.full_name || "the undersigned"}, certify that the information given is true, complete and correct to the best of my knowledge.`,
    status: "processed",
  };
}

/**
 * Extract structured CV data from text (from PDF/Word) or image description.
 */
export async function extractCVFromText(text: string): Promise<Partial<CVData>> {
  const system = `You are an expert at extracting structured CV/resume information.
Extract all relevant information from the provided text into a clean JSON object.

Required JSON shape:
{
  "full_name": "",
  "title": "",
  "profile_text": "",
  "phone": "",
  "email": "",
  "address": "",
  "skills": ["skill1", "skill2"],
  "languages": [{"name": "English", "level": "Fluent"}],
  "work_experience": [{"company": "", "role": "", "year": "", "bullets": [""]}],
  "education": [{"degree": "", "institution": "", "years": ""}],
  "references_list": [{"name": "", "title": "", "phone": "", "email": ""}],
  "declaration": ""
}

RULES:
- Output ONLY valid JSON. No markdown, no fences, no extra text.
- If a field is not found, use empty string or empty array.
- Do not invent information.`;

  const completion = await groq.chat.completions.create({
    model: TEXT_MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: `Extract CV data from this text:\n\n${text.slice(0, 12000)}` },
    ],
    temperature: 0.2,
    max_tokens: 4096,
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content || "{}";
  try {
    return JSON.parse(content) as Partial<CVData>;
  } catch {
    return {};
  }
}

/**
 * Vision extraction from image (base64 or URL) using Qwen vision model.
 */
export async function extractCVFromImage(
  imageBase64OrUrl: string,
  isBase64 = true
): Promise<Partial<CVData>> {
  const imageContent = isBase64
    ? {
        type: "image_url" as const,
        image_url: {
          url: imageBase64OrUrl.startsWith("data:")
            ? imageBase64OrUrl
            : `data:image/jpeg;base64,${imageBase64OrUrl}`,
        },
      }
    : {
        type: "image_url" as const,
        image_url: { url: imageBase64OrUrl },
      };

  const completion = await groq.chat.completions.create({
    model: VISION_MODEL,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `This is an image of a CV or resume. Extract all information into a JSON object with these fields only:
full_name, title, profile_text, phone, email, address,
skills (array of strings),
languages (array of {name, level}),
work_experience (array of {company, role, year, bullets: string[]}),
education (array of {degree, institution, years}),
references_list (array of {name, title, phone, email}),
declaration.

Output ONLY valid JSON. No markdown, no explanation.`,
          },
          imageContent,
        ],
      },
    ],
    temperature: 0.2,
    max_tokens: 4096,
  });

  const content = completion.choices[0]?.message?.content || "{}";
  // Strip possible markdown fences
  const cleaned = content.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  try {
    return JSON.parse(cleaned) as Partial<CVData>;
  } catch {
    return {};
  }
}

export { groq, TEXT_MODEL, VISION_MODEL };
