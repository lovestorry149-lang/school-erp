import clsx from "clsx";

const tones = {
  success: "bg-success-50 text-success-500 dark:bg-success-500/10",
  danger: "bg-danger-50 text-danger-500 dark:bg-danger-500/10",
  warning: "bg-warning-50 text-warning-500 dark:bg-warning-500/10",
  neutral: "bg-ink-900/5 text-ink-700 dark:bg-white/10 dark:text-paper-100",
};

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return <span className={clsx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone])}>{children}</span>;
}
