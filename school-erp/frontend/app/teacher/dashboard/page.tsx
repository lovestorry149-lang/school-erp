"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell, teacherNav } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch, ApiError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { ClipboardCheck, PenLine } from "lucide-react";
import clsx from "clsx";

interface StudentRow {
  id: string;
  name: string;
  studentCode: string;
  roll: number | null;
}
interface SectionGroup {
  sectionId: string;
  section: string;
  classId: string;
  class: string;
  students: StudentRow[];
}

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
type View = "attendance" | "results";

export default function TeacherDashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [sections, setSections] = useState<SectionGroup[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [view, setView] = useState<View>("attendance");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    if (session) setToken(session.accessToken);
  }, []);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ sections: SectionGroup[] }>("/teacher/me/students", { token })
      .then((r) => {
        setSections(r.sections);
        if (r.sections.length) setSelectedSectionId(r.sections[0].sectionId);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load your assigned classes"));
  }, [token]);

  const selectedSection = sections.find((s) => s.sectionId === selectedSectionId) ?? null;

  return (
    <DashboardShell schoolName="Your School" userLabel="Teacher" navItems={teacherNav} activeHref="/teacher/dashboard">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-semibold">My classes</h1>
            <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">You can only mark attendance and enter results for sections assigned to you.</p>
          </div>
          <select
            className="input-field max-w-[220px]"
            value={selectedSectionId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
          >
            {sections.map((s) => (
              <option key={s.sectionId} value={s.sectionId}>{s.class} · Section {s.section}</option>
            ))}
            {sections.length === 0 && <option value="">No sections assigned yet</option>}
          </select>
        </div>

        {error && <p className="mt-3 text-sm text-danger-500">{error}</p>}

        <div className="mt-5 flex rounded-lg bg-ink-900/[0.04] p-1 dark:bg-white/5 max-w-xs">
          {(["attendance", "results"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={clsx(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-semibold transition",
                view === v ? "bg-white shadow-sm dark:bg-nightsurface" : "text-ink-400"
              )}
            >
              {v === "attendance" ? <ClipboardCheck size={15} /> : <PenLine size={15} />}
              {v === "attendance" ? "Attendance" : "Results"}
            </button>
          ))}
        </div>
      </Card>

      {token && selectedSection && view === "attendance" && (
        <AttendancePanel key={selectedSection.sectionId} token={token} section={selectedSection} />
      )}
      {token && selectedSection && view === "results" && (
        <ResultsPanel key={selectedSection.sectionId} token={token} section={selectedSection} />
      )}
    </DashboardShell>
  );
}

const STATUS_OPTIONS: { value: AttendanceStatus; label: string; tone: "success" | "danger" | "warning" | "neutral" }[] = [
  { value: "PRESENT", label: "Present", tone: "success" },
  { value: "ABSENT", label: "Absent", tone: "danger" },
  { value: "LATE", label: "Late", tone: "warning" },
  { value: "EXCUSED", label: "Excused", tone: "neutral" },
];

function AttendancePanel({ token, section }: { token: string; section: SectionGroup }) {
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [date, setDate] = useState(today);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>(
    Object.fromEntries(section.students.map((s) => [s.id, "PRESENT" as AttendanceStatus]))
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch("/teacher/attendance", {
        method: "POST",
        token,
        body: {
          sectionId: section.sectionId,
          date,
          records: Object.entries(statuses).map(([studentId, status]) => ({ studentId, status })),
        },
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save attendance");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Mark attendance — {section.class} · {section.section}</h2>
        <Input type="date" value={date} onChange={(e) => { setDate(e.target.value); setSaved(false); }} className="max-w-[180px]" />
      </div>

      <div className="mt-4 divide-y divide-ink-900/5 dark:divide-white/5">
        {section.students.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="text-sm font-medium">{s.name}</p>
              <p className="font-mono text-xs text-ink-400">{s.studentCode}{s.roll ? ` · Roll ${s.roll}` : ""}</p>
            </div>
            <div className="flex gap-1.5">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { setStatuses((prev) => ({ ...prev, [s.id]: opt.value })); setSaved(false); }}
                  className={clsx(
                    "rounded-full px-3 py-1 text-xs font-semibold transition",
                    statuses[s.id] === opt.value
                      ? opt.tone === "success" ? "bg-success-500 text-white"
                        : opt.tone === "danger" ? "bg-danger-500 text-white"
                        : opt.tone === "warning" ? "bg-warning-500 text-white"
                        : "bg-ink-700 text-white"
                      : "bg-ink-900/5 text-ink-700 dark:bg-white/10 dark:text-paper-100/70"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ))}
        {section.students.length === 0 && <p className="py-6 text-center text-sm text-ink-400">No students in this section.</p>}
      </div>

      {error && <p className="mt-3 text-sm text-danger-500">{error}</p>}
      {saved && <p className="mt-3 text-sm text-success-500">Attendance saved for {date}.</p>}
      <Button className="mt-4" onClick={handleSave} disabled={saving || section.students.length === 0}>
        {saving ? "Saving…" : "Save attendance"}
      </Button>
    </Card>
  );
}

function ResultsPanel({ token, section }: { token: string; section: SectionGroup }) {
  const [form, setForm] = useState({ studentId: "", examName: "", subject: "", marksObtained: "", totalMarks: "", grade: "", examDate: new Date().toISOString().slice(0, 10) });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch("/teacher/results", {
        method: "POST",
        token,
        body: {
          studentId: form.studentId,
          examName: form.examName,
          subject: form.subject,
          marksObtained: Number(form.marksObtained),
          totalMarks: Number(form.totalMarks),
          grade: form.grade || undefined,
          examDate: form.examDate,
        },
      });
      setSaved(true);
      setForm((f) => ({ ...f, marksObtained: "", grade: "" }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save result");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mt-6">
      <h2 className="font-display text-lg font-semibold">Enter result — {section.class} · {section.section}</h2>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-text">Student</label>
          <select className="input-field" required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
            <option value="">Select student</option>
            {section.students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.studentCode}</option>)}
          </select>
        </div>
        <Input label="Exam name" required value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} placeholder="Mid-Term 2026" />
        <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Mathematics" />
        <Input label="Exam date" type="date" required value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} />
        <Input label="Marks obtained" type="number" required value={form.marksObtained} onChange={(e) => setForm({ ...form, marksObtained: e.target.value })} />
        <Input label="Total marks" type="number" required value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: e.target.value })} />
        <Input label="Grade (optional)" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder="A" />
        <div className="sm:col-span-2">
          {error && <p className="mb-2 text-sm text-danger-500">{error}</p>}
          {saved && <p className="mb-2 text-sm text-success-500">Result saved.</p>}
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save result"}</Button>
        </div>
      </form>
    </Card>
  );
}
