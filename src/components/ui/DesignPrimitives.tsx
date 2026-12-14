import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md";

export function Button({
  variant = "secondary",
  size = "md",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 font-semibold whitespace-nowrap shrink-0 rounded-[8px] transition-colors duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
        size === "sm" ? "h-8 px-3 text-[12px]" : "h-9 px-3.5 text-[12.5px]",
        variant === "primary" &&
          "bg-[var(--dv-primary)] text-white hover:bg-[var(--dv-primary-hover)] shadow-[0_1px_2px_rgba(8,102,255,0.24)]",
        variant === "secondary" &&
          "bg-[var(--dv-card)] text-[var(--dv-text)] border border-[var(--dv-border)] hover:bg-[var(--dv-surface-soft)]",
        variant === "ghost" &&
          "bg-transparent text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)]",
        variant === "danger" &&
          "bg-[var(--dv-high-soft)] text-[var(--dv-high)] border border-transparent hover:opacity-90",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  className,
  elevated = true,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { elevated?: boolean }) {
  return (
    <div
      className={cn(
        "bg-[var(--dv-card)] border border-[var(--dv-border)] rounded-[12px]",
        elevated && "shadow-[var(--dv-shadow-sm)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <div className="min-w-0">
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[var(--dv-text)] leading-tight">
          {title}
        </h1>
        {description ? (
          <p className="mt-0.5 text-[12px] text-[var(--dv-text-secondary)] max-w-2xl leading-snug">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div> : null}
    </div>
  );
}

export function StatusText({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "ready" | "developing" | "high" | "medium" | "low" | "neutral";
  children: ReactNode;
  className?: string;
}) {
  const toneClass =
    tone === "ready" || tone === "low"
      ? "text-[var(--dv-low)]"
      : tone === "developing" || tone === "medium"
        ? "text-[var(--dv-medium)]"
        : tone === "high"
          ? "text-[var(--dv-high)]"
          : "text-[var(--dv-text-secondary)]";

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[11.5px] font-semibold whitespace-nowrap", toneClass, className)}>
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center text-center py-8 px-6 rounded-[10px] border border-dashed border-[var(--dv-border)] bg-[var(--dv-surface-soft)]"
    >
      {icon ? <div className="mb-2.5 text-[var(--dv-primary)]">{icon}</div> : null}
      <p className="text-[13.5px] font-semibold text-[var(--dv-text)]">{title}</p>
      {description ? (
        <p className="mt-1 text-[12px] text-[var(--dv-text-secondary)] max-w-md">{description}</p>
      ) : null}
      {action ? <div className="mt-3.5">{action}</div> : null}
    </div>
  );
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  items: ReadonlyArray<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-1 p-1 rounded-[9px] bg-[var(--dv-surface)] border border-[var(--dv-border)] overflow-x-auto max-w-full",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[12px] font-semibold rounded-[7px] whitespace-nowrap shrink-0 transition-colors cursor-pointer",
              active
                ? "bg-[var(--dv-primary)] text-white shadow-[0_1px_2px_rgba(8,102,255,0.2)]"
                : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" ? (
              <span className="font-mono-num text-[11px] opacity-85">{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function UnderlineTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  items: ReadonlyArray<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex items-center gap-5 border-b border-[var(--dv-border)] overflow-x-auto max-w-full",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex items-center gap-1.5 pb-2.5 pt-1 text-[13px] font-semibold whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors cursor-pointer",
              active
                ? "border-[var(--dv-primary)] text-[var(--dv-primary)]"
                : "border-transparent text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" ? (
              <span
                className={cn(
                  "font-mono-num text-[11px] px-1.5 py-0.5 rounded-[5px]",
                  active
                    ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)]"
                    : "bg-[var(--dv-surface)] text-[var(--dv-text-secondary)]",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
