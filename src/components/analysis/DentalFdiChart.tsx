import { useMemo } from "react";
import { findingLabel, type Lang } from "../../i18n/catalog";
import { FDI_LOWER, FDI_UPPER, FINDING_COLOR_CSS } from "../../preview/fixtures";
import { cn } from "../ui/DesignPrimitives";

export type ChartFindingItem = {
  fdi: string | null;
  findingKey: string;
};

export function DentalFdiChart({
  lang,
  findings,
  selectedFdi,
  onSelectFdi,
  neutralNote,
}: {
  lang: Lang;
  findings: ChartFindingItem[];
  selectedFdi: string | null;
  onSelectFdi: (fdi: string | null) => void;
  neutralNote: string;
}) {
  const byFdi = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const item of findings) {
      if (!item.fdi) continue;
      const list = map.get(item.fdi) ?? [];
      if (!list.includes(item.findingKey)) list.push(item.findingKey);
      map.set(item.fdi, list);
    }
    return map;
  }, [findings]);

  const renderArch = (teeth: readonly string[]) => (
    <div className="grid grid-cols-16 gap-1 min-w-[540px]">
      {teeth.map((fdi, idx) => {
        const keys = byFdi.get(fdi) ?? [];
        const primaryKey = keys[0] ?? null;
        const findingColor = primaryKey ? (FINDING_COLOR_CSS[primaryKey] ?? "var(--color-finding-unknown)") : null;
        const isSelected = selectedFdi === fdi;
        const midDivider = idx === 8;

        return (
          <button
            key={fdi}
            type="button"
            onClick={() => onSelectFdi(isSelected ? null : fdi)}
            title={
              primaryKey
                ? `FDI ${fdi} — ${keys.map((k) => findingLabel(lang, k)).join(", ")}`
                : `FDI ${fdi}`
            }
            className={cn(
              "flex flex-col items-center justify-center py-2 px-0.5 rounded-[7px] border transition-colors cursor-pointer",
              midDivider && "ml-1",
              isSelected
                ? "bg-[var(--dv-primary-soft)] border-[var(--dv-primary)]"
                : primaryKey
                  ? "bg-[var(--dv-card)] border-[var(--dv-border)] hover:border-[var(--dv-primary)]/50"
                  : "bg-[var(--dv-surface-soft)] border-transparent hover:border-[var(--dv-border)]",
            )}
          >
            <span
              className={cn(
                "font-mono-num text-[11px] leading-none",
                isSelected
                  ? "font-bold text-[var(--dv-primary)]"
                  : primaryKey
                    ? "font-bold text-[var(--dv-text)]"
                    : "font-medium text-[var(--dv-text-secondary)]",
              )}
            >
              {fdi}
            </span>
            <span
              className="mt-1.5 w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: findingColor ?? "transparent",
              }}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-2.5">
      <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-3 space-y-2">
        <div className="flex items-center justify-between text-[10.5px] font-semibold text-[var(--dv-text-secondary)] font-mono-num">
          <span>Q1 (UR) · 18–11</span>
          <span>Q2 (UL) · 21–28</span>
        </div>

        <div className="overflow-x-auto pb-0.5 space-y-1.5">
          {renderArch(FDI_UPPER)}
          <div className="h-px bg-[var(--dv-border)] min-w-[540px]" />
          {renderArch(FDI_LOWER)}
        </div>

        <div className="flex items-center justify-between text-[10.5px] font-semibold text-[var(--dv-text-secondary)] font-mono-num">
          <span>Q4 (LR) · 48–41</span>
          <span>Q3 (LL) · 31–38</span>
        </div>
      </div>

      <p className="text-[11px] text-[var(--dv-text-secondary)] leading-snug">{neutralNote}</p>
    </div>
  );
}
