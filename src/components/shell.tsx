"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Database, Code2, FolderKanban, Archive,
  ChartNoAxesCombined, Settings, LogOut, Menu, X, Cloud,
} from "lucide-react";
import { useState } from "react";

const nav = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Databases", "/databases", Database],
  ["SQL Editor", "/sql-editor", Code2],
  ["Projects", "/projects", FolderKanban],
  ["Backups", "/backups", Archive],
  ["Usage", "/usage", ChartNoAxesCombined],
  ["Settings", "/settings", Settings],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    location.href = "/login";
  }

  return (
    <div className="min-h-screen md:flex">
      <aside
        className={`${open ? "fixed inset-0 z-50 flex flex-col" : "hidden"} md:sticky md:top-0 md:flex md:h-screen md:w-[248px] md:shrink-0 md:flex-col border-r border-[#30382A] bg-[#0c100a] p-5`}
      >
        <div className="mb-10 flex items-center justify-between">
          <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1b2414] font-bold text-[#B5E66A]">J</span>
            <span><b className="tracking-wide">J-CLOUD</b><small className="muted block text-[10px] tracking-widest">PRIVATE CLOUD</small></span>
          </Link>
          <button type="button" aria-label="Close navigation" className="md:hidden" onClick={() => setOpen(false)}><X /></button>
        </div>
        <div className="muted mb-3 px-3 text-[10px] uppercase tracking-[.2em]">Workspace</div>
        <nav aria-label="Workspace" className="space-y-1">
          {nav.map(([label, href, Icon]) => {
            const active = path === href || path.startsWith(href + "/");
            return (
              <Link onClick={() => setOpen(false)} key={href} href={href} aria-current={active ? "page" : undefined} className={`nav-link ${active ? "active" : ""}`}>
                <Icon size={17} />{label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto pt-6">
          <div className="mb-4 rounded-xl border border-[#30382A] bg-[#141810] p-3">
            <div className="flex items-center gap-2 text-xs"><span className="h-2 w-2 rounded-full bg-[#B5E66A]" />Private workspace</div>
            <p className="muted mt-2 text-[11px]">Owner-only access</p>
          </div>
          <button type="button" onClick={logout} className="nav-link w-full"><LogOut size={17} />Log out</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#30382A] bg-[#080A07]/90 px-5 backdrop-blur md:px-9">
          <button type="button" aria-label="Open navigation" aria-expanded={open} className="muted md:hidden" onClick={() => setOpen(true)}><Menu /></button>
          <div className="muted hidden text-xs md:block">CONTROL CENTRE <span className="mx-2">/</span> <span className="text-[#B5E66A]">{path.split("/")[1]?.replace("-", " ").toUpperCase()}</span></div>
          <div className="muted flex items-center gap-2 text-xs"><Cloud size={15} className="text-[#B5E66A]" /> Neon infrastructure</div>
        </header>
        <div className="mx-auto max-w-7xl p-5 md:p-9">{children}</div>
      </main>
    </div>
  );
}
