import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import { clsx } from "clsx";
import { ButtonHTMLAttributes, ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="text-lg font-semibold tracking-[0.08em] text-ink">
          Harmonia AI
        </Link>
        <nav className="flex items-center gap-2 text-sm text-neutral-600">
          <Link className="inline-flex items-center gap-2 rounded-full px-4 py-2 hover:bg-white" href="/saved">
            <Bookmark size={15} />
            保存済み
          </Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}

export function PageSection({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={clsx("mx-auto w-full max-w-7xl px-5 py-8 sm:px-8", className)}>{children}</section>;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <Link
      href={href}
      className={clsx(
        "focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition",
        variant === "primary"
          ? "bg-ink text-white hover:bg-neutral-700"
          : "border border-line bg-white text-ink hover:border-neutral-300",
      )}
    >
      {children}
      {variant === "primary" ? <ArrowRight size={17} /> : null}
    </Link>
  );
}

export function ActionButton({
  children,
  className,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
  ...buttonProps
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  type?: "button" | "submit";
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      {...buttonProps}
      className={clsx(
        "focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45",
        variant === "primary" && "bg-ink text-white hover:bg-neutral-700",
        variant === "secondary" && "border border-line bg-white text-ink hover:border-neutral-300",
        variant === "ghost" && "text-neutral-600 hover:bg-white",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function StepHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-clay">{eyebrow}</p>
      <h1 className="text-4xl font-semibold leading-tight text-ink sm:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-7 text-neutral-600 sm:text-lg">{description}</p>
    </div>
  );
}

export function StatusPill({ children, tone = "soft" }: { children: ReactNode; tone?: "soft" | "dark" | "green" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        tone === "soft" && "bg-warm text-neutral-700",
        tone === "dark" && "bg-ink text-white",
        tone === "green" && "bg-[#e8efe5] text-moss",
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="glass mx-auto max-w-2xl rounded-[32px] p-10 text-center shadow-soft">
      <h2 className="text-2xl font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-neutral-600">{body}</p>
      <div className="mt-6">{action}</div>
    </div>
  );
}
