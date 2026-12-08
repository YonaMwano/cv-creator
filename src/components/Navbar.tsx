"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar({ userName }: { userName?: string }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-800 text-sm font-bold text-white">
            CV
          </div>
          <span className="font-bold text-brand-900">AI CV Creator</span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/dashboard" className="text-sm font-medium text-brand-600 hover:text-brand-900">
            Dashboard
          </Link>
          <Link href="/create-cv" className="text-sm font-medium text-brand-600 hover:text-brand-900">
            Create CV
          </Link>
          {userName && (
            <span className="hidden text-sm text-brand-500 sm:inline">{userName}</span>
          )}
          <button onClick={handleLogout} className="text-sm font-medium text-brand-600 hover:text-red-600">
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}
