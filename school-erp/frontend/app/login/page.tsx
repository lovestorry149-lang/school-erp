"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { apiFetch, ApiError } from "@/lib/api";
import { saveSession } from "@/lib/auth";
import clsx from "clsx";

type Mode = "staff" | "student" | "superAdmin";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("staff");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [staff, setStaff] = useState({ schoolSlug: "", email: "", password: "" });
  const [student, setStudent] = useState({ schoolSlug: "", registrationNo: "", password: "" });
  const [superAdmin, setSuperAdmin] = useState({ email: "", password: "" });

  async function handleStaffLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ accessToken: string; refreshToken: string; user: { role: "PRINCIPAL" | "TEACHER"; name: string } }>(
        "/auth/login",
        { method: "POST", body: staff }
      );
      saveSession({ accessToken: res.accessToken, refreshToken: res.refreshToken, role: res.user.role, schoolSlug: staff.schoolSlug, name: res.user.name });
      router.push(res.user.role === "PRINCIPAL" ? "/principal/dashboard" : "/teacher/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not log in");
    } finally {
      setLoading(false);
    }
  }

  async function handleStudentLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ accessToken: string; refreshToken: string; student: { name: string } }>(
        "/auth/student-login",
        { method: "POST", body: student }
      );
      saveSession({ accessToken: res.accessToken, refreshToken: res.refreshToken, role: "STUDENT", schoolSlug: student.schoolSlug, name: res.student.name });
      router.push("/student/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not log in");
    } finally {
      setLoading(false);
    }
  }

  async function handleSuperAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ accessToken: string; refreshToken: string; user: { name: string } }>(
        "/auth/super-admin-login",
        { method: "POST", body: superAdmin }
      );
      saveSession({ accessToken: res.accessToken, refreshToken: res.refreshToken, role: "SUPER_ADMIN", name: res.user.name });
      router.push("/super-admin/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not log in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <Card className="w-full max-w-md">
        <h1 className="font-display text-2xl font-semibold">Log in</h1>
        <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">Use the workspace address your school gave you.</p>

        <div className="mt-5 flex rounded-lg bg-ink-900/[0.04] p-1 dark:bg-white/5">
          {(["staff", "student", "superAdmin"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={clsx(
                "flex-1 rounded-md py-2 text-xs font-semibold transition sm:text-sm",
                mode === m ? "bg-white shadow-sm dark:bg-nightsurface" : "text-ink-400"
              )}
            >
              {m === "staff" ? "Principal / Teacher" : m === "student" ? "Student" : "Super Admin"}
            </button>
          ))}
        </div>

        {mode === "staff" ? (
          <form onSubmit={handleStaffLogin} className="mt-5 space-y-4">
            <Input label="School workspace" required value={staff.schoolSlug} onChange={(e) => setStaff({ ...staff, schoolSlug: e.target.value })} placeholder="abc-model-school" />
            <Input label="Email" type="email" required value={staff.email} onChange={(e) => setStaff({ ...staff, email: e.target.value })} placeholder="you@school.example" />
            <Input label="Password" type="password" required value={staff.password} onChange={(e) => setStaff({ ...staff, password: e.target.value })} />
            {error && <p className="text-sm text-danger-500">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Logging in…" : "Log in"}</Button>
          </form>
        ) : mode === "student" ? (
          <form onSubmit={handleStudentLogin} className="mt-5 space-y-4">
            <Input label="School workspace" required value={student.schoolSlug} onChange={(e) => setStudent({ ...student, schoolSlug: e.target.value })} placeholder="abc-model-school" />
            <Input label="Registration number" required maxLength={6} value={student.registrationNo} onChange={(e) => setStudent({ ...student, registrationNo: e.target.value })} placeholder="6-digit number" className="font-mono" />
            <Input label="Password" type="password" required value={student.password} onChange={(e) => setStudent({ ...student, password: e.target.value })} />
            {error && <p className="text-sm text-danger-500">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Logging in…" : "Log in"}</Button>
          </form>
        ) : (
          <form onSubmit={handleSuperAdminLogin} className="mt-5 space-y-4">
            <p className="text-xs text-ink-400">Platform-owner account — not tied to any single school.</p>
            <Input label="Email" type="email" required value={superAdmin.email} onChange={(e) => setSuperAdmin({ ...superAdmin, email: e.target.value })} placeholder="owner@platform.com" />
            <Input label="Password" type="password" required value={superAdmin.password} onChange={(e) => setSuperAdmin({ ...superAdmin, password: e.target.value })} />
            {error && <p className="text-sm text-danger-500">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Logging in…" : "Log in"}</Button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-ink-400">
          New school? <a href="/register-school" className="font-semibold text-scholar-600">Set one up</a>
        </p>
      </Card>
    </main>
  );
}
