import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import Navbar from "@/components/Navbar";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const result = await query(
    `SELECT id, full_name, title, status, created_at, updated_at
     FROM cvs WHERE user_id = $1 ORDER BY updated_at DESC`,
    [user.userId]
  );
  const cvs = result.rows;

  return (
    <div className="min-h-screen bg-brand-50">
      <Navbar userName={user.name} />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-brand-900">Your CVs</h1>
            <p className="mt-1 text-sm text-brand-500">Manage and download professional resumes</p>
          </div>
          <Link href="/create-cv" className="btn-primary">+ Create new CV</Link>
        </div>

        {cvs.length === 0 ? (
          <div className="mt-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl">📄</div>
            <h2 className="mt-4 text-lg font-semibold text-brand-800">No CVs yet</h2>
            <p className="mt-2 text-sm text-brand-500 max-w-md mx-auto">
              Create your first CV by filling a form or uploading a document. AI will polish it.
            </p>
            <Link href="/create-cv" className="btn-primary mt-6 inline-flex">Create your first CV</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cvs.map((cv) => (
              <div key={cv.id} className="card hover:shadow-md transition">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-brand-900">{cv.full_name || "Untitled"}</h3>
                    <p className="text-sm text-brand-500">{cv.title}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    cv.status === "final" ? "bg-green-100 text-green-800" :
                    cv.status === "processed" ? "bg-blue-100 text-blue-800" : "bg-brand-100 text-brand-700"
                  }`}>{cv.status}</span>
                </div>
                <p className="mt-4 text-xs text-brand-400">Updated {formatDate(cv.updated_at)}</p>
                <div className="mt-4 flex gap-2">
                  <Link href={`/create-cv?id=${cv.id}`} className="btn-secondary flex-1 text-center text-xs py-2">Edit</Link>
                  <a href={`/api/cv/generate?id=${cv.id}&format=pdf`} download className="btn-primary flex-1 text-center text-xs py-2">PDF</a>
                  <a href={`/api/cv/generate?id=${cv.id}&format=docx`} download className="btn-secondary flex-1 text-center text-xs py-2">Word</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
