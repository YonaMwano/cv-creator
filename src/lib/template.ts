import type { CVData } from "@/types/cv";

/**
 * High-fidelity HTML CV matching the reference design
 * (dark header, circular photo, left sidebar, right timeline).
 * Used for on-screen preview. PDF is generated with @react-pdf/renderer.
 */
export function renderCVHTML(data: CVData): string {
  const skillsHtml = (data.skills || [])
    .map(
      (s) =>
        `<li style="margin:0 0 6px 0;font-size:12px;line-height:1.4;color:#2d3748;">${escapeHtml(s)}</li>`
    )
    .join("");

  const languagesHtml = (data.languages || [])
    .map(
      (l) =>
        `<li style="margin:0 0 5px 0;font-size:12px;line-height:1.4;color:#2d3748;">${escapeHtml(l.name)} (${escapeHtml(l.level)})</li>`
    )
    .join("");

  const workHtml = (data.work_experience || [])
    .map((w) => {
      const bullets = (w.bullets || [])
        .filter((b) => b && b.trim())
        .map(
          (b) =>
            `<li style="margin:0 0 3px 0;font-size:12.5px;line-height:1.4;color:#2d3748;">${escapeHtml(b)}</li>`
        )
        .join("");
      return `
        <div style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;">
            <div style="font-size:14px;font-weight:700;color:#1b2838;">${escapeHtml(w.company)}</div>
            <div style="font-size:12px;color:#4a5568;font-weight:600;white-space:nowrap;">${escapeHtml(w.year)}</div>
          </div>
          <div style="font-size:12.5px;color:#2d3748;margin:2px 0 5px;">${escapeHtml(w.role)}</div>
          <ul style="margin:0;padding-left:16px;">${bullets}</ul>
        </div>`;
    })
    .join("");

  const educationHtml = (data.education || [])
    .map(
      (e) => `
        <div style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;">
            <div style="font-size:13.5px;font-weight:700;color:#1b2838;">${escapeHtml(e.degree)}</div>
            <div style="font-size:12px;color:#4a5568;font-weight:600;white-space:nowrap;">${escapeHtml(e.years)}</div>
          </div>
          <div style="font-size:12.5px;color:#2d3748;margin-top:2px;">${escapeHtml(e.institution)}</div>
        </div>`
    )
    .join("");

  const refs = data.references_list || [];
  const refHtml =
    refs.length > 0
      ? refs
          .map(
            (r) => `
            <div style="margin-bottom:10px;">
              <div style="font-size:13px;font-weight:700;color:#1b2838;">${escapeHtml(r.name)}</div>
              <div style="font-size:11.5px;color:#2d3748;margin-top:2px;">${escapeHtml(r.title)}</div>
              ${r.phone ? `<div style="font-size:11px;color:#4a5568;margin-top:2px;">Phone: ${escapeHtml(r.phone)}</div>` : ""}
              ${r.email ? `<div style="font-size:11px;color:#4a5568;">Email: ${escapeHtml(r.email)}</div>` : ""}
            </div>`
          )
          .join("")
      : `<div style="font-size:12px;color:#4a5568;">Available upon request</div>`;

  const photoBlock = data.photo_url
    ? `<img src="${data.photo_url}" alt="Photo" style="width:110px;height:110px;border-radius:50%;object-fit:cover;border:4px solid #fff;display:block;background:#e2e8f0;" />`
    : `<div style="width:110px;height:110px;border-radius:50%;background:#cbd5e0;border:4px solid #fff;"></div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(data.full_name || "CV")}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 210mm; min-height: 297mm; margin: 0; padding: 0;
    font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    color: #2d3748; background: #fff;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .page { width: 210mm; min-height: 297mm; position: relative; background: #fff; overflow: hidden; }
  .header { background: #1b2838; height: 88px; width: 100%; position: relative; }
  .header-text { position: absolute; left: 150px; top: 22px; right: 24px; }
  .header-name { font-size: 24px; font-weight: 700; color: #fff; letter-spacing: 1.5px; text-transform: uppercase; line-height: 1.15; }
  .header-title { font-size: 12px; font-weight: 500; color: #a0aec0; letter-spacing: 2px; margin-top: 6px; text-transform: uppercase; }
  .photo-wrap { position: absolute; left: 22px; top: 28px; z-index: 5; width: 110px; height: 110px; }
  .body { display: flex; width: 100%; min-height: calc(297mm - 88px); }
  .left { width: 68mm; padding: 58px 16px 24px 22px; background: #fff; border-right: 1px solid #edf2f7; }
  .right { flex: 1; padding: 20px 24px 24px 8px; background: #fff; }
  .left-section { margin-bottom: 18px; }
  .left-heading { font-size: 12px; font-weight: 700; color: #1b2838; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 8px; padding-bottom: 5px; border-bottom: 2px solid #1b2838; }
  .contact-item { font-size: 11.5px; color: #2d3748; margin-bottom: 6px; line-height: 1.4; word-break: break-word; }
  ul.plain { list-style: disc; padding-left: 14px; margin: 0; }
  .section-row { display: flex; margin-bottom: 14px; }
  .timeline { width: 28px; display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
  .t-icon { width: 22px; height: 22px; border-radius: 50%; background: #1b2838; color: #fff; font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .t-line { width: 2px; flex: 1; background: #cbd5e0; margin: 3px 0; min-height: 16px; }
  .section-body { flex: 1; padding-left: 10px; }
  .right-heading { font-size: 12px; font-weight: 700; color: #1b2838; letter-spacing: 1.5px; text-transform: uppercase; margin: 0 0 8px 0; padding-bottom: 5px; border-bottom: 2px solid #1b2838; }
  .profile-text { font-size: 12.5px; line-height: 1.55; color: #2d3748; text-align: justify; }
  .declaration-text { font-size: 11.5px; line-height: 1.5; color: #2d3748; font-style: italic; }
</style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="header-text">
        <div class="header-name">${escapeHtml(data.full_name || "YOUR NAME")}</div>
        <div class="header-title">${escapeHtml(data.title || "SOFTWARE ENGINEER")}</div>
      </div>
    </div>
    <div class="photo-wrap">${photoBlock}</div>
    <div class="body">
      <div class="left">
        <div class="left-section">
          <div class="left-heading">Contact</div>
          ${data.phone ? `<div class="contact-item">☎ ${escapeHtml(data.phone)}</div>` : ""}
          ${data.email ? `<div class="contact-item">✉ ${escapeHtml(data.email)}</div>` : ""}
          ${data.address ? `<div class="contact-item">📍 ${escapeHtml(data.address)}</div>` : ""}
        </div>
        <div class="left-section">
          <div class="left-heading">Skills</div>
          <ul class="plain">${skillsHtml || "<li>—</li>"}</ul>
        </div>
        <div class="left-section">
          <div class="left-heading">Languages</div>
          <ul class="plain">${languagesHtml || "<li>—</li>"}</ul>
        </div>
        <div class="left-section">
          <div class="left-heading">Reference</div>
          ${refHtml}
        </div>
      </div>
      <div class="right">
        <div class="section-row">
          <div class="timeline"><div class="t-icon">P</div><div class="t-line"></div></div>
          <div class="section-body">
            <div class="right-heading">Profile</div>
            <p class="profile-text">${escapeHtml(data.profile_text || "")}</p>
          </div>
        </div>
        <div class="section-row">
          <div class="timeline"><div class="t-icon">W</div><div class="t-line"></div></div>
          <div class="section-body">
            <div class="right-heading">Work Experience</div>
            ${workHtml || '<p style="font-size:12px;color:#718096;">No experience listed</p>'}
          </div>
        </div>
        <div class="section-row">
          <div class="timeline"><div class="t-icon">E</div><div class="t-line"></div></div>
          <div class="section-body">
            <div class="right-heading">Education</div>
            ${educationHtml || '<p style="font-size:12px;color:#718096;">No education listed</p>'}
          </div>
        </div>
        <div class="section-row">
          <div class="timeline"><div class="t-icon">D</div></div>
          <div class="section-body">
            <div class="right-heading">Declaration</div>
            <p class="declaration-text">${escapeHtml(data.declaration || "")}</p>
          </div>
        </div>
      </div>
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
