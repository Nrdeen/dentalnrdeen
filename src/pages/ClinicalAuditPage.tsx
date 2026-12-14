import { Check, ChevronDown, FolderOpen, RotateCcw, Search, ShieldCheck, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  SectionHeader,
  UnderlineTabs,
  cn,
} from "../components/ui/DesignPrimitives";
import { findingLabel } from "../i18n/catalog";
import { usePreview } from "../preview/context";
import {
  FINDING_COLOR_CSS,
  readSyntheticAuditRecords,
  type ReviewStatus,
} from "../preview/fixtures";

type AuditFilter = "all" | ReviewStatus;

export function ClinicalAuditPage() {
  const {
    lang,
    fill,
    t,
    copy,
    findingReviews,
    reviewTimestamps,
    reviewNotes,
    setFindingReview,
    setFindingReviewNote,
  } = usePreview();
  const [filter, setFilter] = useState<AuditFilter>("all");
  const [modalityFilter, setModalityFilter] = useState<"all" | "intraoral" | "panoramic">("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>("aud-01");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const records = useMemo(() => {
    const base = readSyntheticAuditRecords(fill);
    return base.map((rec) => {
      const liveStatus = (findingReviews[rec.detectionId] ?? rec.defaultStatus) as ReviewStatus;
      const liveTimestamp = reviewTimestamps[rec.detectionId] ?? rec.timestamp;
      const liveNote = reviewNotes[rec.detectionId] ?? (lang === "tr" ? rec.notesTr : rec.notesEn);
      return {
        ...rec,
        status: liveStatus,
        timestamp: liveTimestamp,
        resolvedNote: liveNote,
        physician:
          liveStatus !== rec.defaultStatus && rec.physician === "—"
            ? "Dr. Ahmet Kaya (Önizleme)"
            : liveStatus === "pending" && rec.defaultStatus !== "pending"
              ? "—"
              : rec.physician,
      };
    });
  }, [fill, findingReviews, reviewTimestamps, reviewNotes, lang]);

  const counts = useMemo(
    () => ({
      all: records.length,
      accepted: records.filter((r) => r.status === "accepted").length,
      rejected: records.filter((r) => r.status === "rejected").length,
      pending: records.filter((r) => r.status === "pending").length,
    }),
    [records],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      if (filter !== "all" && r.status !== filter) return false;
      if (modalityFilter !== "all" && r.modality !== modalityFilter) return false;
      if (!q) return true;
      return (
        r.examLabel.toLowerCase().includes(q) ||
        findingLabel(lang, r.findingKey).toLowerCase().includes(q) ||
        String(r.fdi ?? "").includes(q) ||
        r.physician.toLowerCase().includes(q) ||
        r.resolvedNote.toLowerCase().includes(q)
      );
    });
  }, [records, filter, modalityFilter, query, lang]);

  return (
    <div className="space-y-3.5">
      <SectionHeader
        title={copy.audTitle}
        description={copy.audSubtitle}
        actions={
          fill === "populated" ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
              {copy.demoDataBadge}
            </span>
          ) : null
        }
      />

      {/* Non-production Audit Disclaimer */}
      <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] px-4 py-2.5 flex items-center gap-2.5 text-[12px] text-[var(--dv-text-secondary)]">
        <ShieldCheck size={15} className="text-[var(--dv-primary)] shrink-0" />
        <span>{copy.audNotProductionAudit}</span>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: copy.audAccepted, value: counts.accepted, tone: "text-[var(--dv-low)]" },
          { label: copy.audRejected, value: counts.rejected, tone: "text-[var(--dv-high)]" },
          { label: copy.audPending, value: counts.pending, tone: "text-[var(--dv-medium)]" },
          { label: lang === "tr" ? "Toplam Kayıt" : "Total Records", value: counts.all, tone: "text-[var(--dv-text)]" },
        ].map((stat) => (
          <Card key={stat.label} className="px-4 py-3">
            <div className="text-[12px] text-[var(--dv-text-secondary)]">{stat.label}</div>
            <div className={cn("mt-0.5 font-mono-num text-[16px] font-bold", stat.tone)}>{stat.value}</div>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="px-4 pt-2.5 border-b border-[var(--dv-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <UnderlineTabs
            ariaLabel={copy.audTitle}
            value={filter}
            onChange={setFilter}
            className="border-b-0"
            items={[
              { id: "all", label: lang === "tr" ? "Tümü" : "All", count: counts.all },
              { id: "accepted", label: copy.audAccepted, count: counts.accepted },
              { id: "rejected", label: copy.audRejected, count: counts.rejected },
              { id: "pending", label: copy.audPending, count: counts.pending },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2 pb-2">
            <select
              value={modalityFilter}
              onChange={(e) => setModalityFilter(e.target.value as "all" | "intraoral" | "panoramic")}
              aria-label={t("history.colType")}
              className="h-8 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] font-medium text-[var(--dv-text)]"
            >
              <option value="all">{t("history.filterAll")}</option>
              <option value="intraoral">{t("history.intraoral")}</option>
              <option value="panoramic">{t("history.panoramic")}</option>
            </select>

            <label className="relative w-full sm:w-64">
              <Search size={13.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dv-text-secondary)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("xray.ws.search")}
                className="w-full h-8 pl-8.5 pr-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px]"
              />
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<FolderOpen size={22} />}
              title={t("history.empty")}
              description={copy.audNotProductionAudit}
            />
          </div>
        ) : (
          <ul className="divide-y divide-[var(--dv-border)]">
            {filtered.map((rec) => {
              const expanded = expandedId === rec.id;
              const draftValue = noteDrafts[rec.detectionId] ?? rec.resolvedNote;
              return (
                <li key={rec.id} className="p-4 hover:bg-[var(--dv-surface-soft)] transition-colors space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: FINDING_COLOR_CSS[rec.findingKey] ?? "var(--color-finding-unknown)" }}
                      />
                      <span className="text-[14px] font-semibold text-[var(--dv-text)]">
                        {findingLabel(lang, rec.findingKey)}
                      </span>
                      <span className="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-primary)]">
                        {rec.fdi ? `FDI ${rec.fdi}` : t("cdss.field.unassigned")}
                      </span>
                      <span className="text-[12px] text-[var(--dv-text-secondary)]">{rec.examLabel}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setFindingReview(rec.detectionId, "accepted")}
                          className={cn(
                            "inline-flex items-center gap-1 h-7 px-2.5 rounded-[6px] text-[12px] font-semibold border cursor-pointer transition-colors",
                            rec.status === "accepted"
                              ? "bg-[var(--dv-low-soft)] text-[var(--dv-low)] border-transparent"
                              : "bg-[var(--dv-card)] text-[var(--dv-text-secondary)] border-[var(--dv-border)] hover:text-[var(--dv-text)]",
                          )}
                        >
                          <Check size={11.5} />
                          <span>{copy.audAccepted}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFindingReview(rec.detectionId, "rejected")}
                          className={cn(
                            "inline-flex items-center gap-1 h-7 px-2.5 rounded-[6px] text-[12px] font-semibold border cursor-pointer transition-colors",
                            rec.status === "rejected"
                              ? "bg-[var(--dv-high-soft)] text-[var(--dv-high)] border-transparent"
                              : "bg-[var(--dv-card)] text-[var(--dv-text-secondary)] border-[var(--dv-border)] hover:text-[var(--dv-text)]",
                          )}
                        >
                          <X size={11.5} />
                          <span>{copy.audRejected}</span>
                        </button>
                        {rec.status !== "pending" ? (
                          <button
                            type="button"
                            onClick={() => setFindingReview(rec.detectionId, "pending")}
                            title={copy.audResetPending}
                            aria-label={copy.audResetPending}
                            className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] cursor-pointer"
                          >
                            <RotateCcw size={12} />
                          </button>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : rec.id)}
                        aria-expanded={expanded}
                        aria-label={copy.audNotes}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] text-[var(--dv-text-secondary)] hover:bg-[var(--dv-surface)] cursor-pointer"
                      >
                        <ChevronDown size={14} className={cn("transition-transform", expanded && "rotate-180")} />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--dv-text-secondary)] pl-5">
                    <span>
                      {copy.audPhysician}: <strong className="font-semibold text-[var(--dv-text)]">{rec.physician}</strong>
                    </span>
                    <span className="font-mono-num">
                      {copy.audTimestamp}: {rec.timestamp}
                    </span>
                  </div>

                  {expanded ? (
                    <div className="ml-5 pt-2.5 border-t border-[var(--dv-border-subtle)] text-[12px] space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <span className="text-[var(--dv-text-secondary)] shrink-0">{copy.audNotes}:</span>
                        <input
                          value={draftValue}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [rec.detectionId]: e.target.value }))
                          }
                          className="flex-1 h-8 px-2.5 rounded-[7px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[12px] text-[var(--dv-text)]"
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setFindingReviewNote(rec.detectionId, draftValue.trim() || rec.resolvedNote)}
                        >
                          {copy.audSaveNote}
                        </Button>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                        <span>ID: {rec.detectionId}</span>
                        <span>{rec.modality === "panoramic" ? t("history.panoramic") : t("history.intraoral")}</span>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
