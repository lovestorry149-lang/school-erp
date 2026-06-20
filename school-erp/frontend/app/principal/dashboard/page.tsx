"use client";

import { useEffect, useState } from "react";
import { DashboardShell, principalNav } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch, ApiError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { Plus, Search, Users2, GraduationCap, Wallet, X } from "lucide-react";

interface ClassRow {
  id: string;
  name: string;
  sections: { id: string; name: string }[];
}
interface StudentRow {
  id: string;
  name: string;
  studentCode: string;
  registrationNo: string;
  class: { name: string };
  section: { name: string };
}

export default function PrincipalDashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [credentials, setCredentials] = useState<{ registrationNo: string; tempPassword: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const session = getSession();
    if (session) setToken(session.accessToken);
  }, []);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ classes: ClassRow[] }>("/principal/classes", { token }).then((r) => setClasses(r.classes)).catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!token) return;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (classFilter) params.set("classId", classFilter);
    apiFetch<{ students: StudentRow[]; total: number }>(`/principal/students?${params}`, { token })
      .then((r) => {
        setStudents(r.students);
        setTotal(r.total);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load students"));
  }, [token, search, classFilter, refreshKey]);

  return (
    <DashboardShell schoolName="Your School" userLabel="Principal" navItems={principalNav} activeHref="/principal/dashboard">
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard icon={<GraduationCap size={20} />} label="Students" value={String(total)} />
        <StatCard icon={<Users2 size={20} />} label="Classes" value={String(classes.length)} />
        <StatCard icon={<Wallet size={20} />} label="Fees collected (MTD)" value="—" hint="Connect the fees module to populate this" />
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Students</h2>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus size={16} /> Add student
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
            <input
              className="input-field pl-9"
              placeholder="Search by name or student ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input-field max-w-[180px]" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {error && <p className="mt-3 text-sm text-danger-500">{error}</p>}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-900/10 text-xs uppercase tracking-wide text-ink-400 dark:border-white/10">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Student ID</th>
                <th className="py-2 pr-4">Reg. No.</th>
                <th className="py-2 pr-4">Class</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-ink-900/5 dark:border-white/5">
                  <td className="py-3 pr-4 font-medium">{s.name}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{s.studentCode}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{s.registrationNo}</td>
                  <td className="py-3 pr-4">{s.class.name} · {s.section.name}</td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-ink-400">
                    No students yet — add your first one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showAddModal && token && (
        <AddStudentModal
          token={token}
          classes={classes}
          onClose={() => setShowAddModal(false)}
          onCreated={(creds) => {
            setCredentials(creds);
            setShowAddModal(false);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {credentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4">
          <Card className="w-full max-w-sm text-center">
            <h3 className="font-display text-lg font-semibold">Student created</h3>
            <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">Share these details once — they won't be shown again.</p>
            <div className="mt-4 space-y-2 rounded-lg bg-ink-900/[0.04] p-4 text-left font-mono text-sm dark:bg-white/5">
              <p>Reg. No: <span className="font-semibold">{credentials.registrationNo}</span></p>
              <p>Password: <span className="font-semibold">{credentials.tempPassword}</span></p>
            </div>
            <Button className="mt-5 w-full" onClick={() => setCredentials(null)}>Done</Button>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}

function StatCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint?: string }) {
  return (
    <Card>
      <div className="flex items-center gap-3 text-scholar-600">{icon}<span className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</span></div>
      <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </Card>
  );
}

function AddStudentModal({
  token,
  classes,
  onClose,
  onCreated,
}: {
  token: string;
  classes: ClassRow[];
  onClose: () => void;
  onCreated: (c: { registrationNo: string; tempPassword: string }) => void;
}) {
  const [form, setForm] = useState({ name: "", classId: "", sectionId: "", guardianName: "", guardianPhone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sections = classes.find((c) => c.id === form.classId)?.sections ?? [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ credentials: { registrationNo: string; tempPassword: string } }>(
        "/principal/students",
        { method: "POST", token, body: form }
      );
      onCreated(res.credentials);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create student");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4">
      <Card className="w-full max-w-md">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">Add student</h3>
          <button onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <Input label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Class</label>
              <select className="input-field" required value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value, sectionId: "" })}>
                <option value="">Select</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Section</label>
              <select className="input-field" required value={form.sectionId} onChange={(e) => setForm({ ...form, sectionId: e.target.value })} disabled={!form.classId}>
                <option value="">Select</option>
                {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <Input label="Guardian name" value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} />
          <Input label="Guardian phone" value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
          {error && <p className="text-sm text-danger-500">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Creating…" : "Create student"}</Button>
        </form>
      </Card>
    </div>
  );
}
