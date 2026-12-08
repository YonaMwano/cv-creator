import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-100">
      <header className="border-b border-brand-100 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-800 text-white font-bold">CV</div>
            <span className="text-lg font-bold text-brand-900">AI CV Creator</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary">Log in</Link>
            <Link href="/register" className="btn-primary">Get started</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-brand-900 sm:text-5xl">
              Build professional CVs with AI in minutes
            </h1>
            <p className="mt-6 text-lg text-brand-600 leading-relaxed">
              Type your details or upload an existing resume. AI polishes every section,
              matches a proven professional template, and lets you download perfect PDF or Word documents.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/register" className="btn-primary text-base px-7 py-3">Create your first CV</Link>
              <Link href="/login" className="btn-secondary text-base px-7 py-3">I already have an account</Link>
            </div>
            <ul className="mt-12 space-y-3 text-sm text-brand-700">
              <li className="flex items-start gap-2"><span className="text-brand-600">✓</span> Manual form or document upload (PDF / Word / Image)</li>
              <li className="flex items-start gap-2"><span className="text-brand-600">✓</span> AI-powered professional rewriting with Groq</li>
              <li className="flex items-start gap-2"><span className="text-brand-600">✓</span> Exact template styling + server-side PDF & DOCX export</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-brand-200 bg-white p-8 shadow-xl shadow-brand-900/5">
            <div className="space-y-4">
              <div className="h-3 w-2/3 rounded bg-brand-200" />
              <div className="h-3 w-1/2 rounded bg-brand-100" />
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="h-20 rounded-lg bg-brand-50" />
                <div className="col-span-2 space-y-2">
                  <div className="h-3 rounded bg-brand-100" />
                  <div className="h-3 w-4/5 rounded bg-brand-50" />
                </div>
              </div>
            </div>
            <p className="mt-6 text-center text-xs font-medium text-brand-500">
              Professional template · AI polished · Ready to download
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
