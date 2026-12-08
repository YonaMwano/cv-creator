import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { renderCVHTML } from "@/lib/template";
import type { CVData } from "@/types/cv";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
} from "docx";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

function mapRow(row: Record<string, unknown>): CVData {
  return {
    id: row.id as string,
    full_name: (row.full_name as string) || "",
    title: (row.title as string) || "SOFTWARE ENGINEER",
    profile_text: (row.profile_text as string) || "",
    phone: (row.phone as string) || "",
    email: (row.email as string) || "",
    address: (row.address as string) || "",
    photo_url: (row.photo_url as string) || null,
    skills: (row.skills as string[]) || [],
    languages: (row.languages as CVData["languages"]) || [],
    work_experience: (row.work_experience as CVData["work_experience"]) || [],
    education: (row.education as CVData["education"]) || [],
    references_list: (row.references_list as CVData["references_list"]) || [],
    declaration: (row.declaration as string) || "",
    status: row.status as string,
  };
}

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const format = (searchParams.get("format") || "pdf").toLowerCase();

    if (!id) {
      return NextResponse.json({ error: "Missing CV id" }, { status: 400 });
    }

    const result = await query(
      "SELECT * FROM cvs WHERE id = $1 AND user_id = $2",
      [id, user.userId]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ error: "CV not found" }, { status: 404 });
    }

    const cv = mapRow(result.rows[0]);
    const safeName =
      (cv.full_name || "CV").replace(/[^a-zA-Z0-9_\- ]/g, "").trim() || "CV";

    if (format === "docx" || format === "word") {
      const buffer = await generateDOCX(cv);
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${safeName}_CV.docx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // PDF
    const pdfBuffer = await generatePDF(cv);
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeName}_CV.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      {
        error:
          "Generation failed: " +
          (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 }
    );
  }
}

/**
 * Server-side PDF via @sparticuz/chromium + puppeteer-core.
 * Configured for Vercel serverless (avoids libnss3 / missing shared lib issues).
 */
async function generatePDF(cv: CVData): Promise<Buffer> {
  const html = renderCVHTML(cv);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chromiumMod: any = await import("@sparticuz/chromium");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chromium: any = chromiumMod.default || chromiumMod;
  const puppeteer = await import("puppeteer-core");

  // Disable GPU / graphics to avoid missing shared library errors on Vercel
  try {
    if (typeof chromium.setGraphicsMode === "function") {
      chromium.setGraphicsMode(false);
    }
  } catch {
    // optional API — ignore if unavailable
  }

  const executablePath = await chromium.executablePath();

  const browser = await puppeteer.default.launch({
    args: chromium.args,
    defaultViewport: chromium.defaultViewport || {
      width: 794,
      height: 1123,
      deviceScaleFactor: 1,
    },
    executablePath,
    // Use chromium.headless (often "shell") — required on Vercel to avoid libnss3 / shared-lib failures
    headless: chromium.headless ?? true,
    ignoreHTTPSErrors: true,
  });



  try {
    const page = await browser.newPage();
    // Prefer load over networkidle0 so we don't hang on data: images / fonts
    await page.setContent(html, {
      waitUntil: "load",
      timeout: 25000,
    });
    // Small settle time for layout / base64 images
    await new Promise((r) => setTimeout(r, 400));

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      preferCSSPageSize: true,
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close().catch(() => undefined);
  }
}

/** Professional Word document */
async function generateDOCX(cv: CVData): Promise<Buffer> {
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: (cv.full_name || "YOUR NAME").toUpperCase(),
          bold: true,
          size: 36,
          font: "Calibri",
          color: "1A2744",
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: (cv.title || "SOFTWARE ENGINEER").toUpperCase(),
          bold: true,
          size: 22,
          font: "Calibri",
          color: "4A5568",
        }),
      ],
    })
  );

  const contactParts = [cv.phone, cv.email, cv.address].filter(Boolean);
  if (contactParts.length) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: contactParts.join("  ·  "),
            size: 18,
            font: "Calibri",
            color: "4A5568",
          }),
        ],
      })
    );
  }

  const sectionHeading = (text: string) =>
    new Paragraph({
      spacing: { before: 240, after: 120 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 12, color: "1A2744" },
      },
      children: [
        new TextRun({
          text: text.toUpperCase(),
          bold: true,
          size: 22,
          font: "Calibri",
          color: "1A2744",
        }),
      ],
    });

  if (cv.profile_text) {
    children.push(sectionHeading("Profile"));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: cv.profile_text,
            size: 20,
            font: "Calibri",
            color: "2D3748",
          }),
        ],
      })
    );
  }

  if (cv.skills?.length) {
    children.push(sectionHeading("Skills"));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: cv.skills.join("  •  "),
            size: 20,
            font: "Calibri",
            color: "2D3748",
          }),
        ],
      })
    );
  }

  if (cv.languages?.length) {
    children.push(sectionHeading("Languages"));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: cv.languages.map((l) => `${l.name} (${l.level})`).join("  •  "),
            size: 20,
            font: "Calibri",
            color: "2D3748",
          }),
        ],
      })
    );
  }

  if (cv.work_experience?.length) {
    children.push(sectionHeading("Work Experience"));
    for (const w of cv.work_experience) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 40 },
          children: [
            new TextRun({
              text: w.company,
              bold: true,
              size: 22,
              font: "Calibri",
              color: "1A2744",
            }),
            new TextRun({
              text: w.year ? `    ${w.year}` : "",
              size: 18,
              font: "Calibri",
              color: "4A5568",
            }),
          ],
        })
      );
      if (w.role) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: w.role,
                italics: true,
                size: 20,
                font: "Calibri",
                color: "2D3748",
              }),
            ],
          })
        );
      }
      for (const b of w.bullets || []) {
        if (!b.trim()) continue;
        children.push(
          new Paragraph({
            spacing: { after: 30 },
            indent: { left: 200 },
            children: [
              new TextRun({
                text: `•  ${b}`,
                size: 19,
                font: "Calibri",
                color: "2D3748",
              }),
            ],
          })
        );
      }
    }
  }

  if (cv.education?.length) {
    children.push(sectionHeading("Education"));
    for (const e of cv.education) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 20 },
          children: [
            new TextRun({
              text: e.degree,
              bold: true,
              size: 20,
              font: "Calibri",
              color: "1A2744",
            }),
          ],
        })
      );
      children.push(
        new Paragraph({
          spacing: { after: 20 },
          children: [
            new TextRun({
              text: e.institution,
              size: 19,
              font: "Calibri",
              color: "2D3748",
            }),
          ],
        })
      );
      if (e.years) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: e.years,
                size: 17,
                font: "Calibri",
                color: "4A5568",
              }),
            ],
          })
        );
      }
    }
  }

  if (cv.references_list?.length) {
    children.push(sectionHeading("References"));
    for (const r of cv.references_list) {
      children.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: [
            new TextRun({
              text: r.name,
              bold: true,
              size: 20,
              font: "Calibri",
              color: "1A2744",
            }),
          ],
        })
      );
      const refLine = [r.title, r.phone, r.email].filter(Boolean).join("  ·  ");
      if (refLine) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: refLine,
                size: 18,
                font: "Calibri",
                color: "2D3748",
              }),
            ],
          })
        );
      }
    }
  }

  if (cv.declaration) {
    children.push(sectionHeading("Declaration"));
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: cv.declaration,
            italics: true,
            size: 18,
            font: "Calibri",
            color: "2D3748",
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return Buffer.from(buffer);
}
