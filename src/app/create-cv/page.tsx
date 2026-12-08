"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import type {
  CVData,
  WorkExperienceItem,
  EducationItem,
  LanguageItem,
  ReferenceItem,
} from "@/types/cv";
import { emptyCV } from "@/types/cv";

function CreateCVInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const [mode, setMode] = useState<"manual" | "upload">("manual");
  const [form, setForm] = useState<CVData>(emptyCV());
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [userName, setUserName] = useState("");

  // Load existing CV for edit
  useEffect(() => {
    if (!editId) return;
    (async () => {
      try {
        const res = await fetch(`/api/cv/${editId}`);
        const data = await res.json();
        if (res.ok && data.cv) {
          setForm(data.cv);
          if (data.cv.photo_url) setPhotoPreview(data.cv.photo_url);
        }
      } catch {
        /* ignore */
      }
    })();
  }, [editId]);

  function updateField<K extends keyof CVData>(key: K, value: CVData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // --- Skills helpers ---
  function addSkill() {
    updateField("skills", [...form.skills, ""]);
  }
  function updateSkill(i: number, v: string) {
    const next = [...form.skills];
    next[i] = v;
    updateField("skills", next);
  }
  function removeSkill(i: number) {
    updateField(
      "skills",
      form.skills.filter((_, idx) => idx !== i)
    );
  }

  // --- Languages ---
  function addLanguage() {
    updateField("languages", [...form.languages, { name: "", level: "Fluent" }]);
  }
  function updateLanguage(i: number, field: keyof LanguageItem, v: string) {
    const next = [...form.languages];
    next[i] = { ...next[i], [field]: v };
    updateField("languages", next);
  }
  function removeLanguage(i: number) {
    updateField(
      "languages",
      form.languages.filter((_, idx) => idx !== i)
    );
  }

  // --- Work experience ---
  function addWork() {
    updateField("work_experience", [
      ...form.work_experience,
      { company: "", role: "", year: "", bullets: [""] },
    ]);
  }
  function updateWork(i: number, field: keyof WorkExperienceItem, v: string | string[]) {
    const next = [...form.work_experience];
    next[i] = { ...next[i], [field]: v };
    updateField("work_experience", next);
  }
  function addBullet(wi: number) {
    const next = [...form.work_experience];
    next[wi].bullets = [...next[wi].bullets, ""];
    updateField("work_experience", next);
  }
  function updateBullet(wi: number, bi: number, v: string) {
    const next = [...form.work_experience];
    next[wi].bullets[bi] = v;
    updateField("work_experience", next);
  }
  function removeWork(i: number) {
    updateField(
      "work_experience",
      form.work_experience.filter((_, idx) => idx !== i)
    );
  }

  // --- Education ---
  function addEducation() {
    updateField("education", [
      ...form.education,
      { degree: "", institution: "", years: "" },
    ]);
  }
  function updateEducation(i: number, field: keyof EducationItem, v: string) {
    const next = [...form.education];
    next[i] = { ...next[i], [field]: v };
    updateField("education", next);
  }
  function removeEducation(i: number) {
    updateField(
      "education",
      form.education.filter((_, idx) => idx !== i)
    );
  }

  // --- References ---
  function addReference() {
    updateField("references_list", [
      ...form.references_list,
      { name: "", title: "", phone: "", email: "" },
    ]);
  }
  function updateReference(i: number, field: keyof ReferenceItem, v: string) {
    const next = [...form.references_list];
    next[i] = { ...next[i], [field]: v };
    updateField("references_list", next);
  }
  function removeReference(i: number) {
    updateField(
      "references_list",
      form.references_list.filter((_, idx) => idx !== i)
    );
  }

  // Photo upload → base64
  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Photo must be under 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPhotoPreview(result);
      updateField("photo_url", result);
    };
    reader.readAsDataURL(file);
  }

  // Document upload + AI extract
  async function handleDocumentUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtracting(true);
    setError("");
    setSuccess("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("polish", "true");
      const res = await fetch("/api/cv/extract", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Extraction failed");
        return;
      }
      setForm({ ...data.cv, photo_url: form.photo_url || data.cv.photo_url });
      setMode("manual");
      setSuccess("Document extracted and polished by AI. Review and edit below, then save.");
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setExtracting(false);
    }
  }

  // Submit (AI polish + save)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/cv/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editId || undefined, polish: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Save failed");
        return;
      }
      setSuccess("CV saved and polished successfully!");
      setForm(data.cv);
      // Redirect to dashboard after short delay
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-50">
      <Navbar userName={userName} />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <Link href="/dashboard" className="text-sm text-brand-600 hover:underline">
            ← Back to dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-brand-900">
            {editId ? "Edit CV" : "Create Professional CV"}
          </h1>
          <p className="mt-1 text-sm text-brand-500">
            Fill the form or upload an existing document. AI will polish everything to professional standard.
          </p>
        </div>

        {/* Mode switcher */}
        <div className="mb-6 flex gap-2 rounded-xl bg-white p-1.5 shadow-sm border border-brand-100 w-fit">
          <button
            type="button"
            onClick={() => setMode("manual")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === "manual" ? "bg-brand-800 text-white" : "text-brand-600 hover:bg-brand-50"
            }`}
          >
            Manual entry
          </button>
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === "upload" ? "bg-brand-800 text-white" : "text-brand-600 hover:bg-brand-50"
            }`}
          >
            Upload document
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        {success && (
          <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>
        )}

        {/* UPLOAD MODE */}
        {mode === "upload" && (
          <div className="card">
            <h2 className="text-lg font-semibold text-brand-900">Upload existing CV / resume</h2>
            <p className="mt-1 text-sm text-brand-500">
              Supports PDF, Word (.docx), and images (JPG/PNG). AI (Qwen vision + text model) extracts and structures the data.
            </p>
            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/50 px-6 py-12 transition hover:border-brand-400">
              <span className="text-3xl mb-2">📎</span>
              <span className="text-sm font-medium text-brand-700">
                {extracting ? "Extracting with AI…" : "Click to choose file"}
              </span>
              <span className="mt-1 text-xs text-brand-400">PDF · DOCX · JPG · PNG · WEBP (max 10MB)</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.docx,image/*"
                onChange={handleDocumentUpload}
                disabled={extracting}
              />
            </label>
            {extracting && (
              <p className="mt-4 text-center text-sm text-brand-600 animate-pulse">
                Reading document and polishing with AI — this may take 10–30 seconds…
              </p>
            )}
          </div>
        )}

        {/* MANUAL FORM */}
        {mode === "manual" && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal */}
            <div className="card space-y-4">
              <h2 className="text-lg font-semibold text-brand-900">Personal information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full name *</label>
                  <input className="input-field" value={form.full_name} onChange={(e) => updateField("full_name", e.target.value)} required placeholder="SAUMU HAJI NGOMA" />
                </div>
                <div>
                  <label className="label">Job title</label>
                  <input className="input-field" value={form.title} onChange={(e) => updateField("title", e.target.value)} placeholder="SOFTWARE ENGINEER" />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input-field" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="+255..." />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input-field" type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="you@gmail.com" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Address</label>
                  <input className="input-field" value={form.address} onChange={(e) => updateField("address", e.target.value)} placeholder="P.O Box 3041, Moshi" />
                </div>
              </div>

              <div>
                <label className="label">Profile photo (optional)</label>
                <div className="flex items-center gap-4">
                  {photoPreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photoPreview} alt="Preview" className="h-20 w-20 rounded-full object-cover border-2 border-brand-200" />
                  )}
                  <input type="file" accept="image/*" onChange={handlePhoto} className="text-sm" />
                </div>
              </div>

              <div>
                <label className="label">Professional profile / summary</label>
                <textarea
                  className="input-field min-h-[100px]"
                  value={form.profile_text}
                  onChange={(e) => updateField("profile_text", e.target.value)}
                  placeholder="Motivated software engineer with experience in..."
                />
              </div>
            </div>

            {/* Skills */}
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-brand-900">Skills</h2>
                <button type="button" onClick={addSkill} className="btn-secondary text-xs py-1.5">+ Add</button>
              </div>
              {form.skills.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input-field" value={s} onChange={(e) => updateSkill(i, e.target.value)} placeholder="e.g. Python programming" />
                  <button type="button" onClick={() => removeSkill(i)} className="text-red-500 text-sm px-2">✕</button>
                </div>
              ))}
            </div>

            {/* Languages */}
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-brand-900">Languages</h2>
                <button type="button" onClick={addLanguage} className="btn-secondary text-xs py-1.5">+ Add</button>
              </div>
              {form.languages.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input-field" value={l.name} onChange={(e) => updateLanguage(i, "name", e.target.value)} placeholder="English" />
                  <select className="input-field w-36" value={l.level} onChange={(e) => updateLanguage(i, "level", e.target.value)}>
                    <option>Fluent</option>
                    <option>Intermediate</option>
                    <option>Basic</option>
                    <option>Native</option>
                  </select>
                  <button type="button" onClick={() => removeLanguage(i)} className="text-red-500 text-sm px-2">✕</button>
                </div>
              ))}
            </div>

            {/* Work experience */}
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-brand-900">Work experience</h2>
                <button type="button" onClick={addWork} className="btn-secondary text-xs py-1.5">+ Add</button>
              </div>
              {form.work_experience.map((w, wi) => (
                <div key={wi} className="rounded-xl border border-brand-100 bg-brand-50/40 p-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input className="input-field" value={w.company} onChange={(e) => updateWork(wi, "company", e.target.value)} placeholder="Company" />
                    <input className="input-field" value={w.role} onChange={(e) => updateWork(wi, "role", e.target.value)} placeholder="Role / title" />
                    <input className="input-field" value={w.year} onChange={(e) => updateWork(wi, "year", e.target.value)} placeholder="2024 or 2023-Present" />
                  </div>
                  {w.bullets.map((b, bi) => (
                    <input key={bi} className="input-field" value={b} onChange={(e) => updateBullet(wi, bi, e.target.value)} placeholder="Achievement / responsibility" />
                  ))}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => addBullet(wi)} className="text-xs text-brand-600 hover:underline">+ Bullet</button>
                    <button type="button" onClick={() => removeWork(wi)} className="text-xs text-red-500 hover:underline">Remove job</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Education */}
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-brand-900">Education</h2>
                <button type="button" onClick={addEducation} className="btn-secondary text-xs py-1.5">+ Add</button>
              </div>
              {form.education.map((e, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-3">
                  <input className="input-field" value={e.degree} onChange={(ev) => updateEducation(i, "degree", ev.target.value)} placeholder="Degree" />
                  <input className="input-field" value={e.institution} onChange={(ev) => updateEducation(i, "institution", ev.target.value)} placeholder="Institution" />
                  <div className="flex gap-2">
                    <input className="input-field" value={e.years} onChange={(ev) => updateEducation(i, "years", ev.target.value)} placeholder="2023-Present" />
                    <button type="button" onClick={() => removeEducation(i)} className="text-red-500 text-sm px-2">✕</button>
                  </div>
                </div>
              ))}
            </div>

            {/* References */}
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-brand-900">References</h2>
                <button type="button" onClick={addReference} className="btn-secondary text-xs py-1.5">+ Add</button>
              </div>
              {form.references_list.map((r, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-2">
                  <input className="input-field" value={r.name} onChange={(e) => updateReference(i, "name", e.target.value)} placeholder="Name" />
                  <input className="input-field" value={r.title} onChange={(e) => updateReference(i, "title", e.target.value)} placeholder="Title / position" />
                  <input className="input-field" value={r.phone} onChange={(e) => updateReference(i, "phone", e.target.value)} placeholder="Phone" />
                  <div className="flex gap-2">
                    <input className="input-field" value={r.email} onChange={(e) => updateReference(i, "email", e.target.value)} placeholder="Email" />
                    <button type="button" onClick={() => removeReference(i)} className="text-red-500 text-sm px-2">✕</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Declaration */}
            <div className="card">
              <label className="label">Declaration</label>
              <textarea
                className="input-field min-h-[80px]"
                value={form.declaration}
                onChange={(e) => updateField("declaration", e.target.value)}
                placeholder="I certify that the information given is true..."
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "AI polishing & saving…" : "Polish with AI & Save"}
              </button>
              <Link href="/dashboard" className="btn-secondary">Cancel</Link>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default function CreateCVPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading…</div>}>
      <CreateCVInner />
    </Suspense>
  );
}
