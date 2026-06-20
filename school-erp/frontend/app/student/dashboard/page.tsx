"use client";

import { useEffect, useState } from "react";
import { DashboardShell, studentNav } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Share2 } from "lucide-react";

interface Profile {
  name: string;
  studentCode: string;
  registrationNo: string;
  roll: number | null;
  dateOfBirth: string | null;
  guardianName: string | null;
  class: { name: string };
  section: { name: string };
  photoUrl: string | null;
  publicSlug: string;
}
interface AttendanceData {
  monthly: { month: number; present: number; absent: number; late: number; excused: number }[];
  presentPercentage: number;
  absentPercentage: number;
}
interface ResultRow {
  id: string;
  examName: string;
  subject: string;
  marksObtained: number;
  totalMarks: number;
  grade: string | null;
  examDate: string;
}
interface FeeRow {
  id: string;
  title: string;
  type: string;
  amount: number;
  status: "PAID" | "UNPAID" | "PENDING";
  dueDate: string;
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function StudentDashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [attendance, setAttendance] = useState<AttendanceData | null>(null);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [fees, setFees] = useState<{ fees: FeeRow[]; summary: { totalDue: number; totalPaid: number } } | null>(null);

  useEffect(() => {
    const session = getSession();
    if (!session) return;
    const { accessToken: token } = session;
    apiFetch<{ student: Profile }>("/student/me/profile", { token }).then((r) => setProfile(r.student));
    apiFetch<AttendanceData>("/student/me/attendance", { token }).then(setAttendance);
    apiFetch<{ results: ResultRow[] }>("/student/me/results", { token }).then((r) => setResults(r.results));
    apiFetch<{ fees: FeeRow[]; summary: { totalDue: number; totalPaid: number } }>("/student/me/fees", { token }).then(setFees);
  }, []);

  const chartData = attendance?.monthly.map((m) => ({ name: MONTH_LABELS[m.month - 1], Present: m.present, Absent: m.absent })) ?? [];

  return (
    <DashboardShell schoolName="Your School" userLabel={profile?.name ?? "Student"} navItems={studentNav} activeHref="/student/dashboard">
      {/* Signature admit-card profile hero */}
      <Card className="relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-seal-400/15" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 shrink-0 rounded-xl bg-gradient-to-br from-scholar-200 to-scholar-500/40 ring-1 ring-ink-900/10 dark:ring-white/10" />
            <div>
              <p className="font-display text-2xl font-semibold">{profile?.name ?? "—"}</p>
              <p className="text-sm text-ink-400">{profile ? `${profile.class.name} · Section ${profile.section.name}${profile.roll ? ` · Roll ${profile.roll}` : ""}` : "—"}</p>
              <div className="mt-2 flex gap-2">
                <Badge tone="neutral">ID {profile?.studentCode ?? "—"}</Badge>
                <Badge tone="neutral">Reg {profile?.registrationNo ?? "—"}</Badge>
              </div>
            </div>
          </div>
          <button className="btn-secondary text-xs" onClick={() => navigator.share?.({ url: `${window.location.origin}/student/${profile?.publicSlug}` })}>
            <Share2 size={14} /> Share profile
          </button>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Attendance this year</h2>
          <div className="mt-4 flex gap-6 text-sm">
            <span className="text-success-500 font-semibold">{attendance?.presentPercentage ?? 0}% present</span>
            <span className="text-danger-500 font-semibold">{attendance?.absentPercentage ?? 0}% absent</span>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(107,110,143,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="Present" fill="#1F9D6B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Absent" fill="#D9536B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold">Fees</h2>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-ink-400">Total due</span>
              <span className="font-mono font-semibold text-danger-500">${fees?.summary.totalDue.toFixed(2) ?? "0.00"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink-400">Total paid</span>
              <span className="font-mono font-semibold text-success-500">${fees?.summary.totalPaid.toFixed(2) ?? "0.00"}</span>
            </div>
          </div>
          <div className="mt-4 space-y-2 border-t border-ink-900/10 pt-4 dark:border-white/10">
            {fees?.fees.slice(0, 4).map((f) => (
              <div key={f.id} className="flex items-center justify-between text-sm">
                <span>{f.title}</span>
                <Badge tone={f.status === "PAID" ? "success" : f.status === "PENDING" ? "warning" : "danger"}>{f.status}</Badge>
              </div>
            ))}
            {!fees?.fees.length && <p className="text-sm text-ink-400">No fee records yet.</p>}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-semibold">Results</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-900/10 text-xs uppercase tracking-wide text-ink-400 dark:border-white/10">
                <th className="py-2 pr-4">Exam</th>
                <th className="py-2 pr-4">Subject</th>
                <th className="py-2 pr-4">Marks</th>
                <th className="py-2 pr-4">Grade</th>
                <th className="py-2 pr-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id} className="border-b border-ink-900/5 dark:border-white/5">
                  <td className="py-3 pr-4">{r.examName}</td>
                  <td className="py-3 pr-4">{r.subject}</td>
                  <td className="py-3 pr-4 font-mono">{r.marksObtained}/{r.totalMarks}</td>
                  <td className="py-3 pr-4">{r.grade ?? "—"}</td>
                  <td className="py-3 pr-4 text-ink-400">{new Date(r.examDate).toLocaleDateString()}</td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr><td colSpan={5} className="py-8 text-center text-ink-400">No results published yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardShell>
  );
}
