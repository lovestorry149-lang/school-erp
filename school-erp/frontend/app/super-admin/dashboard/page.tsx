"use client";

import { useEffect, useState } from "react";
import { DashboardShell, superAdminNav } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { apiFetch, ApiError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { Building2, Users2, GraduationCap } from "lucide-react";

interface SchoolRow {
  id: string;
  name: string;
  slug: string;
  status: "PENDING_SETUP" | "ACTIVE" | "BLOCKED";
  createdAt: string;
  subscription: { plan: string; status: string } | null;
  _count: { students: number; teachers: number };
}

const STATUS_TONE = { ACTIVE: "success", BLOCKED: "danger", PENDING_SETUP: "warning" } as const;

export default function SuperAdminDashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    if (session) setToken(session.accessToken);
  }, []);

  function loadSchools(t: string) {
    apiFetch<{ schools: SchoolRow[] }>("/school", { token: t })
      .then((r) => setSchools(r.schools))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load schools"));
  }

  useEffect(() => {
    if (token) loadSchools(token);
  }, [token]);

  async function toggleBlock(school: SchoolRow) {
    if (!token) return;
    setBusyId(school.id);
    setError(null);
    try {
      const action = school.status === "BLOCKED" ? "unblock" : "block";
      await apiFetch(`/school/${school.id}/${action}`, { method: "POST", token });
      loadSchools(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update school status");
    } finally {
      setBusyId(null);
    }
  }

  const totals = schools.reduce(
    (acc, s) => ({ students: acc.students + s._count.students, teachers: acc.teachers + s._count.teachers }),
    { students: 0, teachers: 0 }
  );

  return (
    <DashboardShell schoolName="Platform" userLabel="Super Admin" navItems={superAdminNav} activeHref="/super-admin/dashboard">
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard icon={<Building2 size={20} />} label="Schools" value={String(schools.length)} />
        <StatCard icon={<GraduationCap size={20} />} label="Students (all schools)" value={String(totals.students)} />
        <StatCard icon={<Users2 size={20} />} label="Teachers (all schools)" value={String(totals.teachers)} />
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-xl font-semibold">Registered schools</h2>
        <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">
          Blocking a school immediately prevents every account at that school — Principal, Teacher, and Student — from logging in.
        </p>
        {error && <p className="mt-3 text-sm text-danger-500">{error}</p>}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-900/10 text-xs uppercase tracking-wide text-ink-400 dark:border-white/10">
                <th className="py-2 pr-4">School</th>
                <th className="py-2 pr-4">Workspace</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Plan</th>
                <th className="py-2 pr-4">Students</th>
                <th className="py-2 pr-4">Teachers</th>
                <th className="py-2 pr-4" />
              </tr>
            </thead>
            <tbody>
              {schools.map((s) => (
                <tr key={s.id} className="border-b border-ink-900/5 dark:border-white/5">
                  <td className="py-3 pr-4 font-medium">{s.name}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-ink-400">{s.slug}</td>
                  <td className="py-3 pr-4"><Badge tone={STATUS_TONE[s.status]}>{s.status.replace("_", " ")}</Badge></td>
                  <td className="py-3 pr-4">{s.subscription?.plan ?? "—"}</td>
                  <td className="py-3 pr-4">{s._count.students}</td>
                  <td className="py-3 pr-4">{s._count.teachers}</td>
                  <td className="py-3 pr-4 text-right">
                    <Button
                      variant="secondary"
                      className="!px-3 !py-1.5 text-xs"
                      disabled={busyId === s.id}
                      onClick={() => toggleBlock(s)}
                    >
                      {busyId === s.id ? "Working…" : s.status === "BLOCKED" ? "Unblock" : "Block"}
                    </Button>
                  </td>
                </tr>
              ))}
              {schools.length === 0 && (
                <tr><td colSpan={7} className="py-8 text-center text-ink-400">No schools have registered yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardShell>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card>
      <div className="flex items-center gap-3 text-scholar-600">{icon}<span className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</span></div>
      <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
    </Card>
  );
}
