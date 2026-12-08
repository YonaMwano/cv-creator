import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { extractCVFromText, extractCVFromImage, polishCVWithAI } from "@/lib/groq";
import type { CVData } from "@/types/cv";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const polish = formData.get("polish") !== "false";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const mime = file.type || "";
    const name = file.name.toLowerCase();

    let extracted: Partial<CVData> = {};

    // --- PDF ---
    if (mime === "application/pdf" || name.endsWith(".pdf")) {
      const pdfParseModule = await import("pdf-parse");
      // Support both CJS default export and ESM interop
      const pdfParse =
        (pdfParseModule as { default?: (buf: Buffer) => Promise<{ text: string }> }).default ||
        (pdfParseModule as unknown as (buf: Buffer) => Promise<{ text: string }>);
      const pdfData = await pdfParse(buffer);
      const text = pdfData.text || "";
      if (!text.trim()) {
        return NextResponse.json(
          { error: "Could not extract text from PDF. Try an image or Word file." },
          { status: 400 }
        );
      }
      extracted = await extractCVFromText(text);
    }
    // --- Word DOCX ---
    else if (
      mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      name.endsWith(".docx")
    ) {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value || "";
      if (!text.trim()) {
        return NextResponse.json(
          { error: "Could not extract text from Word document." },
          { status: 400 }
        );
      }
      extracted = await extractCVFromText(text);
    }
    // --- Image (vision) ---
    else if (
      mime.startsWith("image/") ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg") ||
      name.endsWith(".png") ||
      name.endsWith(".webp")
    ) {
      const base64 = buffer.toString("base64");
      const dataUrl = `data:${mime || "image/jpeg"};base64,${base64}`;
      extracted = await extractCVFromImage(dataUrl, true);
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Upload PDF, DOCX, JPG, PNG or WEBP." },
        { status: 400 }
      );
    }

    // Optional polish
    let finalData: CVData;
    if (polish) {
      finalData = await polishCVWithAI(extracted as CVData);
    } else {
      finalData = {
        full_name: extracted.full_name || "",
        title: extracted.title || "SOFTWARE ENGINEER",
        profile_text: extracted.profile_text || "",
        phone: extracted.phone || "",
        email: extracted.email || "",
        address: extracted.address || "",
        photo_url: null,
        skills: extracted.skills || [],
        languages: extracted.languages || [],
        work_experience: extracted.work_experience || [],
        education: extracted.education || [],
        references_list: extracted.references_list || [],
        declaration: extracted.declaration || "",
        status: "draft",
      };
    }

    return NextResponse.json({ success: true, cv: finalData });
  } catch (error) {
    console.error("Extract error:", error);
    return NextResponse.json(
      {
        error:
          "Extraction failed: " +
          (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 }
    );
  }
}
