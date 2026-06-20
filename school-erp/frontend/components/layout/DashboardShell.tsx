"use client";

import { ReactNode, useState } from "react";
import { LayoutDashboard, Users2, GraduationCap, Wallet, Megaphone, Moon, Sun, LogOut } from "lucide-react";
import clsx from "clsx";
import { clearSession } from "@/lib/auth";
import { useRouter } from "next/navigation";

interface NavItem {
  label: string;
  icon: ReactNode;
  href: string;
}

export function DashboardShell({
  schoolName,
  userLabel,
  navItems,
  activeHref,
  children,
}: {
  schoolName: string;
  userLabel: string;
  navItems: NavItem[];
  activeHref: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [dark, setDark] = useState(false);

  function toggleDark() {
    setDark((d) => {
      document.documentElement.classList.toggle("dark", !d);
      return !d;
    });
  }

  function handleLogout() {
    clearSession();
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 border-r border-ink-900/10 p-5 dark:border-white/10 lg:block">
        <p className="font-display text-lg font-semibold">{schoolName}</p>
        <nav className="mt-8 space-y-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                activeHref === item.href ? "bg-scholar-600 text-white" : "text-ink-700 hover:bg-ink-900/5 dark:text-paper-100/80 dark:hover:bg-white/5"
              )}
            >
              {item.icon}
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-ink-900/10 px-6 py-4 dark:border-white/10">
          <p className="text-sm text-ink-400">Welcome back, <span className="font-semibold text-ink-900 dark:text-paper-50">{userLabel}</span></p>
          <div className="flex items-center gap-2">
            <button onClick={toggleDark} className="rounded-lg p-2 hover:bg-ink-900/5 dark:hover:bg-white/5" aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={handleLogout} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium hover:bg-ink-900/5 dark:hover:bg-white/5">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

export const principalNav: NavItem[] = [
  { label: "Overview", icon: <LayoutDashboard size={18} />, href: "/principal/dashboard" },
  { label: "Students", icon: <GraduationCap size={18} />, href: "/principal/students" },
  { label: "Teachers", icon: <Users2 size={18} />, href: "/principal/teachers" },
  { label: "Fees", icon: <Wallet size={18} />, href: "/principal/fees" },
  { label: "Notices", icon: <Megaphone size={18} />, href: "/principal/notices" },
];

export const studentNav: NavItem[] = [
  { label: "My profile", icon: <LayoutDashboard size={18} />, href: "/student/dashboard" },
];

export const teacherNav: NavItem[] = [
  { label: "My students", icon: <Users2 size={18} />, href: "/teacher/dashboard" },
];

export const superAdminNav: NavItem[] = [
  { label: "Schools", icon: <LayoutDashboard size={18} />, href: "/super-admin/dashboard" },
];
