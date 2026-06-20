import Link from "next/link";
import { Check } from "lucide-react";

const plans = [
  { name: "Basic", price: "$29", seats: "Up to 200 students", features: ["Attendance & results", "Fee tracking", "Email support"] },
  { name: "Standard", price: "$79", seats: "Up to 1,000 students", features: ["Everything in Basic", "ID card generator", "Notice board & homework", "Priority support"], highlighted: true },
  { name: "Premium", price: "$199", seats: "Unlimited students", features: ["Everything in Standard", "Custom branding", "API access", "Dedicated support"] },
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <div className="text-center">
        <h1 className="font-display text-4xl font-semibold">Simple, per-school pricing</h1>
        <p className="mt-3 text-ink-700 dark:text-paper-100/70">One subscription per school. Cancel anytime.</p>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {plans.map((p) => (
          <div key={p.name} className={`glass rounded-xl2 p-6 ${p.highlighted ? "ring-2 ring-scholar-600" : ""}`}>
            <p className="font-display text-lg font-semibold">{p.name}</p>
            <p className="mt-2 font-display text-3xl font-semibold">{p.price}<span className="text-sm font-sans text-ink-400">/mo</span></p>
            <p className="mt-1 text-sm text-ink-400">{p.seats}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2"><Check size={14} className="text-success-500" /> {f}</li>
              ))}
            </ul>
            <Link href="/register-school" className="btn-primary mt-6 w-full">Choose {p.name}</Link>
          </div>
        ))}
      </div>
    </main>
  );
}
