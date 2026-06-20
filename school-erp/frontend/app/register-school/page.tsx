"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { apiFetch, ApiError } from "@/lib/api";
import { saveSession } from "@/lib/auth";
import { CheckCircle2 } from "lucide-react";

type Step = "account" | "profile" | "done";

export default function RegisterSchoolPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("account");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [schoolSlug, setSchoolSlug] = useState<string | null>(null);

  const [account, setAccount] = useState({ schoolName: "", principalName: "", principalEmail: "", password: "" });
  const [profile, setProfile] = useState({ address: "", phone: "", email: "" });

  async function handleAccountSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ accessToken: string; refreshToken: string; school: { slug: string; name: string } }>(
        "/auth/register-school",
        { method: "POST", body: account }
      );
      setAccessToken(res.accessToken);
      setSchoolSlug(res.school.slug);
      saveSession({ accessToken: res.accessToken, refreshToken: res.refreshToken, role: "PRINCIPAL", schoolSlug: res.school.slug, name: account.principalName });
      setStep("profile");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create your school account");
    } finally {
      setLoading(false);
    }
  }

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch("/school/setup", { method: "PUT", token: accessToken, body: profile });
      setStep("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save school profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <Card className="w-full max-w-lg">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-400">
          <StepDot active={step === "account"} done={step !== "account"} /> Account
          <span className="h-px w-6 bg-ink-900/15 dark:bg-white/15" />
          <StepDot active={step === "profile"} done={step === "done"} /> School profile
        </div>

        {step === "account" && (
          <form onSubmit={handleAccountSubmit} className="space-y-4">
            <div>
              <h1 className="font-display text-2xl font-semibold">Set up your school</h1>
              <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">This creates your Principal login and a private workspace for your school.</p>
            </div>
            <Input label="School / college name" required value={account.schoolName} onChange={(e) => setAccount({ ...account, schoolName: e.target.value })} placeholder="ABC Model School" />
            <Input label="Principal name" required value={account.principalName} onChange={(e) => setAccount({ ...account, principalName: e.target.value })} placeholder="Asha Rahman" />
            <Input label="Principal email" type="email" required value={account.principalEmail} onChange={(e) => setAccount({ ...account, principalEmail: e.target.value })} placeholder="principal@abcschool.example" />
            <Input label="Password" type="password" required minLength={8} value={account.password} onChange={(e) => setAccount({ ...account, password: e.target.value })} placeholder="At least 8 characters" />
            {error && <p className="text-sm text-danger-500">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Creating…" : "Continue"}</Button>
          </form>
        )}

        {step === "profile" && (
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <h1 className="font-display text-2xl font-semibold">Tell us about {account.schoolName}</h1>
              <p className="mt-1 text-sm text-ink-700 dark:text-paper-100/70">This appears on report cards, ID cards, and the parent-facing pages.</p>
            </div>
            <Input label="Address" required value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} placeholder="School street address" />
            <Input label="Phone number" required value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+1 555-0100" />
            <Input label="School email" type="email" required value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="info@abcschool.example" />
            <p className="text-xs text-ink-400">Logo upload connects to your cloud storage provider — wire up the upload endpoint, then pass the resulting URL here.</p>
            {error && <p className="text-sm text-danger-500">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Saving…" : "Finish setup"}</Button>
          </form>
        )}

        {step === "done" && (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto mb-4 text-success-500" size={40} />
            <h1 className="font-display text-2xl font-semibold">You're all set</h1>
            <p className="mt-2 text-sm text-ink-700 dark:text-paper-100/70">
              {account.schoolName}'s dashboard is ready at <span className="font-mono text-scholar-600">/{schoolSlug}</span>.
            </p>
            <Button className="mt-6 w-full" onClick={() => router.push("/principal/dashboard")}>
              Go to dashboard
            </Button>
          </div>
        )}
      </Card>
    </main>
  );
}

function StepDot({ active, done }: { active: boolean; done: boolean }) {
  return (
    <span
      className={
        "flex h-5 w-5 items-center justify-center rounded-full border text-[10px] " +
        (done ? "border-success-500 bg-success-500 text-white" : active ? "border-scholar-600 text-scholar-600" : "border-ink-900/20 text-ink-400 dark:border-white/20")
      }
    >
      {done ? "✓" : ""}
    </span>
  );
}
