import type { CVData } from "@/types/cv";

/**
 * Exact professional CV HTML template matching the uploaded Saumu Haji Ngoma style.
 * Left sidebar (dark) + right main content. Server-side only — used for PDF generation.
 */
export function renderCVHTML(data: CVData): string {
  const skillsHtml = (data.skills || [])
    .map((s) => `<li style="margin-bottom:8px;font-size:13px;color:#323b4c;">${escapeHtml(s)}</li>`)
    .join("");

  const languagesHtml = (data.languages || [])
    .map(
      (l) =>
        `<li style="margin-bottom:6px;font-size:13px;color:#323b4c;">${escapeHtml(l.name)} (${escapeHtml(l.level)})</li>`
    )
    .join("");

  const workHtml = (data.work_experience || [])
    .map((w) => {
      const bullets = (w.bullets || [])
        .map((b) => `<li style="margin-bottom:4px;font-size:13px;color:#323b4c;">${escapeHtml(b)}</li>`)
        .join("");
      return `
        <div style="margin-bottom:18px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <h4 style="margin:0;font-size:15px;font-weight:700;color:#323b4c;">${escapeHtml(w.company)}</h4>
            <span style="font-size:13px;color:#323b4c;">${escapeHtml(w.year)}</span>
          </div>
          <p style="margin:4px 0 8px;font-size:14px;color:#323b4c;">${escapeHtml(w.role)}</p>
          <ul style="margin:0;padding-left:18px;">${bullets}</ul>
        </div>`;
    })
    .join("");

  const educationHtml = (data.education || [])
    .map(
      (e) => `
        <div style="margin-bottom:14px;">
          <h4 style="margin:0;font-size:14px;font-weight:700;color:#323b4c;">${escapeHtml(e.degree)}</h4>
          <p style="margin:4px 0 0;font-size:13px;color:#323b4c;">${escapeHtml(e.institution)}</p>
          <p style="margin:2px 0 0;font-size:12px;color:#627d98;">${escapeHtml(e.years)}</p>
        </div>`
    )
    .join("");

  const refs = data.references_list || [];
  const refHtml =
    refs.length > 0
      ? refs
          .map(
            (r) => `
            <div style="margin-bottom:12px;">
              <h4 style="margin:0;font-size:14px;font-weight:700;color:#323b4c;">${escapeHtml(r.name)}</h4>
              <p style="margin:2px 0;font-size:13px;color:#323b4c;">${escapeHtml(r.title)}</p>
              <p style="margin:2px 0;font-size:12px;color:#323b4c;">Phone: ${escapeHtml(r.phone)}</p>
              <p style="margin:2px 0;font-size:12px;color:#323b4c;">Email: ${escapeHtml(r.email)}</p>
            </div>`
          )
          .join("")
      : `<p style="font-size:13px;color:#323b4c;">Available upon request</p>`;

  const photoBlock = data.photo_url
    ? `<img src="${data.photo_url}" alt="Photo" style="width:110px;height:110px;border-radius:50%;object-fit:cover;border:3px solid #fff;margin-bottom:16px;" />`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(data.full_name)} – CV</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    color: #323b4c;
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    width: 210mm;
    min-height: 297mm;
    display: flex;
    background: #fff;
  }
  .sidebar {
    width: 72mm;
    background: #323b4c;
    color: #fdfdfd;
    padding: 28px 18px;
    flex-shrink: 0;
  }
  .main {
    flex: 1;
    padding: 28px 24px 28px 22px;
  }
  .sidebar h2 {
    font-size: 13px;
    letter-spacing: 1.2px;
    margin: 22px 0 10px;
    font-weight: 700;
    color: #fdfdfd;
    border-bottom: 1px solid rgba(255,255,255,0.25);
    padding-bottom: 4px;
  }
  .sidebar p, .sidebar li {
    font-size: 12.5px;
    line-height: 1.45;
    color: #e8ecf0;
    margin: 0 0 6px;
  }
  .sidebar ul { list-style: none; padding: 0; margin: 0; }
  .name {
    font-size: 26px;
    font-weight: 700;
    color: #323b4c;
    margin: 0 0 4px;
    letter-spacing: 0.5px;
  }
  .job-title {
    font-size: 15px;
    font-weight: 600;
    color: #486581;
    margin: 0 0 18px;
    letter-spacing: 1px;
  }
  .section-title {
    font-size: 14px;
    font-weight: 700;
    color: #323b4c;
    margin: 20px 0 10px;
    letter-spacing: 0.8px;
    border-bottom: 2px solid #323b4c;
    padding-bottom: 3px;
  }
  .profile {
    font-size: 13px;
    line-height: 1.55;
    color: #323b4c;
    margin: 0 0 8px;
  }
  .declaration {
    font-size: 12px;
    line-height: 1.5;
    color: #323b4c;
    margin-top: 16px;
    font-style: italic;
  }
</style>
</head>
<body>
  <div class="page">
    <!-- LEFT SIDEBAR -->
    <div class="sidebar">
      ${photoBlock}
      <h2>CONTACT</h2>
      <p>${escapeHtml(data.phone || "")}</p>
      <p style="word-break:break-all;">${escapeHtml(data.email || "")}</p>
      <p>${escapeHtml(data.address || "")}</p>

      <h2>SKILLS</h2>
      <ul>${skillsHtml || "<li>—</li>"}</ul>

      <h2>LANGUAGES</h2>
      <ul>${languagesHtml || "<li>—</li>"}</ul>

      <h2>REFERENCE</h2>
      ${refHtml}
    </div>

    <!-- RIGHT MAIN -->
    <div class="main">
      <h1 class="name">${escapeHtml(data.full_name || "YOUR NAME")}</h1>
      <p class="job-title">${escapeHtml(data.title || "SOFTWARE ENGINEER")}</p>

      <h2 class="section-title">PROFILE</h2>
      <p class="profile">${escapeHtml(data.profile_text || "")}</p>

      <h2 class="section-title">WORK EXPERIENCE</h2>
      ${workHtml || "<p style='font-size:13px;'>No experience listed</p>"}

      <h2 class="section-title">EDUCATION</h2>
      ${educationHtml || "<p style='font-size:13px;'>No education listed</p>"}

      <h2 class="section-title">DECLARATION</h2>
      <p class="declaration">${escapeHtml(data.declaration || "")}</p>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
