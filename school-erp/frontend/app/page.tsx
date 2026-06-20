import Link from "next/link";
import { ArrowRight, ShieldCheck, BarChart3, Users2, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-xl font-semibold tracking-tight">Ledger</span>
        <div className="hidden items-center gap-8 text-sm font-medium text-ink-700 dark:text-paper-100 sm:flex">
          <Link href="/pricing" className="hover:text-scholar-600">Pricing</Link>
          <Link href="/login" className="hover:text-scholar-600">Log in</Link>
        </div>
        <Link href="/register-school" className="btn-primary">
          Start free trial <ArrowRight size={16} />
        </Link>
      </nav>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-24 pt-12 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-seal-500/30 bg-seal-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-seal-600">
            <Sparkles size={14} /> Built for school operations
          </span>
          <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Every school's records,
            <br />
            kept like a <span className="text-scholar-600">ledger</span>.
          </h1>
          <p className="mt-6 max-w-md text-lg text-ink-700 dark:text-paper-100/80">
            Admissions, attendance, results, and fees for thousands of schools — each one
            completely walled off from every other. One platform, run from a single dashboard.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/register-school" className="btn-primary">
              Set up your school <ArrowRight size={16} />
            </Link>
            <Link href="/login" className="btn-secondary">
              I already have an account
            </Link>
          </div>
          <div className="mt-10 flex items-center gap-6 text-sm text-ink-400">
            <span className="flex items-center gap-1.5"><ShieldCheck size={16} /> Isolated per school</span>
            <span className="flex items-center gap-1.5"><Users2 size={16} /> Role-based access</span>
          </div>
        </div>

        {/* Signature element: the student admit-card, the platform's recurring visual motif */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -right-6 -top-6 h-full w-full rounded-2xl bg-seal-400/20 dark:bg-seal-400/10" />
          <div className="glass relative rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-dashed border-ink-900/15 pb-4 dark:border-white/15">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-400">Demo Public School</p>
                <p className="font-display text-lg font-semibold">Student Admit Card</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-scholar-600/10 ring-1 ring-scholar-600/20" />
            </div>
            <div className="mt-4 flex gap-4">
              <div className="h-20 w-16 shrink-0 rounded-lg bg-gradient-to-br from-scholar-200 to-scholar-500/40" />
              <div className="flex-1 space-y-1.5 text-sm">
                <p className="font-display text-base font-semibold">Nabila Karim</p>
                <p className="text-ink-400">Class 8 · Section A</p>
                <p className="font-mono text-xs tracking-wide text-scholar-600">ID ST202601</p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-lg bg-ink-900/[0.03] px-3 py-2 dark:bg-white/5">
              <span className="text-xs text-ink-400">Reg. No.</span>
              <span className="font-mono text-sm font-semibold tracking-[0.15em]">845921</span>
            </div>
            <div className="mt-4 flex gap-1">
              {Array.from({ length: 28 }).map((_, i) => (
                <span key={i} className="h-6 w-[3px] shrink-0 bg-ink-900/70 dark:bg-white/60" style={{ opacity: i % 5 === 0 ? 1 : 0.4 }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip — structure encodes the four user roles, a real sequence of who-uses-this */}
      <section className="border-y border-ink-900/10 bg-white/40 py-16 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto max-w-6xl px-6">
          <p className="label-text mb-8">Four roles, one isolated workspace each</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { role: "Super Admin", desc: "Oversees every school, subscriptions, and platform health." },
              { role: "Principal", desc: "Runs the school — staff, students, classes, fees, settings." },
              { role: "Teacher", desc: "Marks attendance and enters results for assigned classes." },
              { role: "Student", desc: "Views their own profile, attendance, results, and fees." },
            ].map((r) => (
              <div key={r.role} className="glass rounded-xl2 p-5">
                <p className="font-display text-lg font-semibold">{r.role}</p>
                <p className="mt-2 text-sm text-ink-700 dark:text-paper-100/70">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <BarChart3 className="mt-0.5 text-scholar-600" size={22} />
            <div>
              <p className="font-semibold">Attendance & results, charted</p>
              <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">Monthly and yearly attendance, full exam history, at a glance.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 text-scholar-600" size={22} />
            <div>
              <p className="font-semibold">Data isolation by design</p>
              <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">Every query is scoped to a school. One school can never see another's data.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users2 className="mt-0.5 text-scholar-600" size={22} />
            <div>
              <p className="font-semibold">Built for every role</p>
              <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">Principals, teachers, and students each get exactly the access they need.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
