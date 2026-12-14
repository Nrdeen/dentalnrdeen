import { Check, ChevronDown, ClipboardList, Download, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { findingLabel } from "../../i18n/catalog";
import { usePreview } from "../../preview/context";
import { FINDING_COLOR_CSS, type ReviewStatus, type SyntheticCdssFinding } from "../../preview/fixtures";
import { CustomScrollArea } from "../ui/CustomScrollArea";
import { Button, cn } from "../ui/DesignPrimitives";

export type CdssTab = "bulgular" | "degerlendirme" | "oneriler";

export function IntraoralCdssPanel({
  hasImage,
  analyzed,
  isSyntheticDemo,
  findings,
  selectedToothId,
  selectedFdi,
  onSelectTooth,
}: {
  hasImage: boolean;
  analyzed: boolean;
  isSyntheticDemo: boolean;
  findings: SyntheticCdssFinding[];
  selectedToothId: string | null;
  selectedFdi: string | null;
  onSelectTooth: (toothId: string | null, fdi: string | null) => void;
}) {
  const { lang, fill, t, copy, findingReviews, setFindingReview, enabledIntraoralCats } = usePreview();
  const [tab, setTab] = useState<CdssTab>("bulgular");
  const [query, setQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [mioClass] = useState<"healthy" | "gingivitis" | "periodontitis">("gingivitis");

  // Strict empty vs populated state consistency:
  // When viewer has no image & is in empty preview state (or not analyzed), never show completed results or active review controls.
  const showResults = analyzed && (fill === "populated" || hasImage);
  const hasActiveFindings = showResults && findings.length > 0;

  const filteredFindings = useMemo(() => {
    if (!hasActiveFindings) return [];
    const q = query.trim().toLowerCase();
    return findings.filter((f) => {
      if (!q) return true;
      return (
        f.detectionId.toLowerCase().includes(q) ||
        String(f.fdi ?? "").toLowerCase().includes(q) ||
        findingLabel(lang, f.findingKey).toLowerCase().includes(q)
      );
    });
  }, [hasActiveFindings, findings, query, lang]);

  const fdiGroups = useMemo(() => {
    const fdiRows = filteredFindings.filter((f) => f.fdi !== null);
    const unassignedRows = filteredFindings.filter((f) => f.fdi === null);
    return { fdiRows, unassignedRows };
  }, [filteredFindings]);

  const reviewedCount = useMemo(
    () =>
      hasActiveFindings
        ? findings.filter((f) => (findingReviews[f.detectionId] ?? f.defaultReview) !== "pending").length
        : 0,
    [hasActiveFindings, findings, findingReviews],
  );

  const tabs: ReadonlyArray<{ id: CdssTab; label: string }> = [
    { id: "bulgular", label: t("cdss.tab.bulgular") },
    { id: "degerlendirme", label: t("cdss.tab.degerlendirme") },
    { id: "oneriler", label: t("cdss.tab.oneriler") },
  ];

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const reviewLabel = (status: ReviewStatus) => {
    if (status === "accepted") return t("cdss.review.accept");
    if (status === "rejected") return t("cdss.review.reject");
    return lang === "tr" ? "Beklemede" : "Pending";
  };

  const statusText = !hasImage && fill === "empty"
    ? copy.awaitingImage
    : showResults
      ? t("cdss.state.success")
      : copy.awaitingImage;

  return (
    <div className="flex flex-col h-full" data-testid="intra-cdss-panel">
      {/* Header + Demo Indicator + Underline Tabs */}
      <div className="px-4 pt-3.5 border-b border-[var(--dv-border)] space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-[var(--dv-text)] leading-snug">
              {t("cdss.panel.title")}
            </h2>
            {showResults && isSyntheticDemo ? (
              <p className="mt-0.5 text-[12px] font-medium text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </p>
            ) : null}
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[6px] px-2 py-0.5 text-[12px] font-semibold border shrink-0",
              showResults
                ? "border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[var(--dv-primary)]"
                : "border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)]",
            )}
          >
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                showResults ? "bg-[var(--dv-primary)]" : "bg-[var(--dv-text-secondary)]",
              )}
              aria-hidden="true"
            />
            <span>{statusText}</span>
          </span>
        </div>

        {/* Underline-style Tabs */}
        <div role="tablist" aria-label={t("cdss.tabs")} className="flex items-center gap-5">
          {tabs.map((item) => {
            const active = item.id === tab;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "pb-2.5 pt-0.5 text-[13px] font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer",
                  active
                    ? "border-[var(--dv-primary)] text-[var(--dv-primary)]"
                    : "border-transparent text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Tab Body with Custom Fixed-Length JS Scrollbar */}
      <CustomScrollArea
        thumbLength={72}
        thumbWidth={5}
        scrollKey={tab}
        className="flex-1 min-h-0"
        viewportClassName="p-4 space-y-3.5"
      >
        {/* TAB 1: BULGULAR / FINDINGS */}
        {tab === "bulgular" ? (
          <>
            {/* Compact Clinical Summary Metrics — ONLY Supported Disease Categories (Caries & Gingiva) */}
            <div
              className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] overflow-hidden"
              aria-label={t("intra.ws.statusTitle")}
            >
              <div className="grid grid-cols-2 divide-x divide-[var(--dv-border)]">
                <div className="px-3.5 py-2">
                  <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                    {t("intra.ws.cat.caries")}
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-mono-num text-[16px] font-bold text-[var(--dv-text)]">
                      {hasActiveFindings && enabledIntraoralCats.includes("caries") ? findings.length : 0}
                    </span>
                    <span className="text-[12px] text-[var(--dv-text-secondary)]">
                      {hasActiveFindings ? t("intra.ws.ready") : "—"}
                    </span>
                  </div>
                </div>

                <div className="px-3.5 py-2">
                  <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                    {t("cdss.field.review")}
                  </div>
                  <div className="mt-0.5 font-mono-num text-[16px] font-bold text-[var(--dv-text)]">
                    {hasActiveFindings ? `${reviewedCount}/${findings.length}` : "—"}
                  </div>
                </div>
              </div>

              <div className="px-3.5 py-2 border-t border-[var(--dv-border)] flex items-center justify-between gap-3 bg-[var(--dv-card)]/60">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[12px] font-medium text-[var(--dv-text-secondary)] shrink-0">
                    {t("intra.ws.cat.gingiva")}:
                  </span>
                  {hasActiveFindings && enabledIntraoralCats.includes("gingiva") ? (
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[var(--color-finding-gingivitis)] whitespace-nowrap">
                      <span
                        className="w-2 h-2 rounded-full bg-[var(--color-finding-gingivitis)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t(`intra.ws.mio.class.${mioClass}`)}</span>
                    </span>
                  ) : (
                    <span className="font-mono-num text-[14px] font-semibold text-[var(--dv-text-secondary)]">—</span>
                  )}
                </div>

                <span className="font-mono-num text-[16px] font-bold text-[var(--dv-text)] shrink-0">
                  {hasActiveFindings && enabledIntraoralCats.includes("gingiva") ? "79%" : "—"}
                </span>
              </div>
            </div>

            {!hasActiveFindings ? (
              <div className="space-y-3">
                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] px-4 py-8 text-center space-y-2">
                  <div className="w-9 h-9 mx-auto rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)] flex items-center justify-center">
                    <ClipboardList size={17} />
                  </div>
                  <p className="text-[14px] font-semibold text-[var(--dv-text)]">
                    {t("intra.ws.emptyFindings")}
                  </p>
                  <p className="text-[12px] text-[var(--dv-text-secondary)] max-w-xs mx-auto leading-relaxed">
                    {!showResults ? t("cdss.rec.analyzeFirst") : t("cdss.state.no_findings")}
                  </p>
                </div>

                {/* Neutral Empty Details Summary */}
                <div className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border)] bg-[var(--dv-card)] text-[12px]">
                  <div className="px-3.5 py-2 flex items-center justify-between gap-2">
                    <span className="text-[var(--dv-text-secondary)]">{t("intra.ws.mio.level")}</span>
                    <span className="font-mono-num font-semibold text-[var(--dv-text)]">—</span>
                  </div>
                  <div className="px-3.5 py-2 flex items-center justify-between gap-2">
                    <span className="text-[var(--dv-text-secondary)]">{t("cdss.field.localization")}</span>
                    <span className="font-mono-num font-semibold text-[var(--dv-text)]">—</span>
                  </div>
                  <div className="px-3.5 py-2 flex items-center justify-between gap-2">
                    <span className="text-[var(--dv-text-secondary)]">{t("cdss.field.detectionId")}</span>
                    <span className="font-mono-num font-semibold text-[var(--dv-text)]">—</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Compact Search */}
                <label className="relative block">
                  <Search
                    size={13.5}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dv-text-secondary)]"
                  />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("xray.ws.search")}
                    className="w-full h-8.5 pl-8.5 pr-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[12px] text-[var(--dv-text)] placeholder:text-[var(--dv-text-secondary)]"
                  />
                </label>

                {/* Group: FDI Localized Findings */}
                {fdiGroups.fdiRows.length > 0 ? (
                  <section className="space-y-1.5">
                    <div className="flex items-center justify-between px-0.5">
                      <h3 className="text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                        {t("cdss.group.fdi", { fdi: fdiGroups.fdiRows[0].fdi ?? "—" })}
                      </h3>
                      <span className="font-mono-num text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                        {fdiGroups.fdiRows.length}
                      </span>
                    </div>
                    <ul className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border)] bg-[var(--dv-card)] overflow-hidden">
                      {fdiGroups.fdiRows.map((row) => (
                        <StructuredFindingRow
                          key={row.detectionId}
                          row={row}
                          selected={selectedToothId === row.toothId || (row.fdi !== null && selectedFdi === row.fdi)}
                          expanded={Boolean(expandedIds[row.detectionId])}
                          review={findingReviews[row.detectionId] ?? row.defaultReview}
                          reviewLabel={reviewLabel(findingReviews[row.detectionId] ?? row.defaultReview)}
                          onToggleExpand={() => toggleExpand(row.detectionId)}
                          onSelect={() => onSelectTooth(row.toothId, row.fdi)}
                          onReview={(status) => setFindingReview(row.detectionId, status)}
                        />
                      ))}
                    </ul>
                  </section>
                ) : null}

                {/* Group: Unassigned / Ambiguous */}
                {fdiGroups.unassignedRows.length > 0 ? (
                  <section className="space-y-1.5">
                    <div className="flex items-center justify-between px-0.5">
                      <h3 className="text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                        {t("cdss.group.unassigned")}
                      </h3>
                      <span className="font-mono-num text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                        {fdiGroups.unassignedRows.length}
                      </span>
                    </div>
                    <ul className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border)] bg-[var(--dv-card)] overflow-hidden">
                      {fdiGroups.unassignedRows.map((row) => (
                        <StructuredFindingRow
                          key={row.detectionId}
                          row={row}
                          selected={selectedToothId === row.toothId}
                          expanded={Boolean(expandedIds[row.detectionId])}
                          review={findingReviews[row.detectionId] ?? row.defaultReview}
                          reviewLabel={reviewLabel(findingReviews[row.detectionId] ?? row.defaultReview)}
                          onToggleExpand={() => toggleExpand(row.detectionId)}
                          onSelect={() => onSelectTooth(row.toothId, row.fdi)}
                          onReview={(status) => setFindingReview(row.detectionId, status)}
                        />
                      ))}
                    </ul>
                  </section>
                ) : null}

                {filteredFindings.length === 0 ? (
                  <p role="status" className="text-[12px] text-[var(--dv-text-secondary)] py-5 text-center">
                    {t("intra.ws.emptyFindings")}
                  </p>
                ) : null}

                {/* Image-Level MIO Note */}
                <p className="text-[12px] text-[var(--dv-text-secondary)] leading-snug px-0.5">
                  {t("intra.ws.mioNote")}
                </p>
              </div>
            )}
          </>
        ) : null}

        {/* TAB 2: DEĞERLENDİRME / ASSESSMENT */}
        {tab === "degerlendirme" ? (
          <div className="space-y-3" data-testid="cdss-assessment">
            {!showResults ? (
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] px-4 py-8 text-center">
                <p className="text-[12px] text-[var(--dv-text-secondary)]">{t("cdss.rec.analyzeFirst")}</p>
              </div>
            ) : (
              <>
                <AssessmentSection
                  title={t("cdss.assess.run")}
                  rows={[
                    {
                      label: t("cdss.assess.state"),
                      value: hasActiveFindings ? t("cdss.state.success") : t("cdss.state.no_findings"),
                      eng: isSyntheticDemo ? "run-mode: synthetic-preview-demo" : "run-mode: local-image-preview",
                    },
                  ]}
                  engSummary={t("cdss.eng.details")}
                />
                <AssessmentSection
                  title={t("cdss.assess.detectors")}
                  rows={[
                    { label: t("intra.ws.cat.caries"), value: t("intra.ws.ready"), eng: "annotated-intraoral-caries (YOLO)" },
                    {
                      label: t("intra.ws.cat.gingiva"),
                      value: t("intra.ws.ready"),
                      eng: "mio-classification (healthy/gingivitis/periodontitis)",
                    },
                    { label: `${t("intra.ws.cat.calculus")} · ${t("intra.ws.cat.plaque")}`, value: t("intra.ws.planned") },
                  ]}
                  engSummary={t("cdss.eng.details")}
                />
                <AssessmentSection
                  title={t("cdss.assess.channels")}
                  rows={[
                    {
                      label: t("cdss.channel.label.caries"),
                      value: hasActiveFindings
                        ? t("cdss.channel.success_with_findings")
                        : t("cdss.channel.success_without_findings"),
                    },
                    {
                      label: t("cdss.channel.label.mio"),
                      value: hasActiveFindings ? t("cdss.channel.success_with_findings") : t("cdss.channel.not_run"),
                    },
                    { label: t("cdss.channel.label.fdi"), value: t("cdss.flag.experimental"), eng: "experimental-fdi-association" },
                  ]}
                  engSummary={t("cdss.eng.details")}
                />
                <AssessmentSection
                  title={t("cdss.assess.imageQuality")}
                  rows={[{ label: t("cdss.assess.imageQuality"), value: t("cdss.assess.noIntraoralQa") }]}
                  engSummary={t("cdss.eng.details")}
                />

                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3 space-y-1.5">
                  <h3 className="text-[12px] font-bold text-[var(--dv-text)]">{t("cdss.assess.limitations")}</h3>
                  <ul className="space-y-1 text-[12px] text-[var(--dv-text-secondary)] leading-relaxed list-disc pl-4">
                    <li>{t("cdss.limit.notDiagnosis")}</li>
                    <li>{t("cdss.limit.mioImageLevel")}</li>
                    <li>{t("cdss.limit.fdiExperimental")}</li>
                    <li>{t("cdss.limit.plannedCapabilities")}</li>
                  </ul>
                </div>
              </>
            )}
          </div>
        ) : null}

        {/* TAB 3: ÖNERİLER / RECOMMENDATIONS (Preserved inactive research-only contract) */}
        {tab === "oneriler" ? (
          <div className="space-y-3" data-testid="cdss-recommendations">
            {!showResults ? (
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] px-4 py-8 text-center">
                <p className="text-[12px] text-[var(--dv-text-secondary)]">{t("cdss.rec.analyzeFirst")}</p>
              </div>
            ) : (
              <>
                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3.5 space-y-1.5">
                  <p className="text-[14px] font-semibold text-[var(--dv-text)]">
                    {t("cdss.rec.researchOnlyInactive")}
                  </p>
                  <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">
                    {t("cdss.rec.none")}
                  </p>
                </div>
                <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed px-0.5">
                  {t("cdss.disclaimer.notDiagnosis")}
                </p>
              </>
            )}
          </div>
        ) : null}
      </CustomScrollArea>

      {/* Footer: Clinical Disclaimer + Report Export Action */}
      <div className="px-4 py-3 border-t border-[var(--dv-border)] bg-[var(--dv-card)] space-y-2">
        <p className="text-[12px] text-[var(--dv-text-secondary)] leading-snug">{copy.noScore}</p>
        <Button variant="secondary" size="sm" className="w-full" disabled title={copy.pdfBlocked}>
          <Download size={13.5} />
          <span>{t("intra.ws.pdf")}</span>
        </Button>
      </div>
    </div>
  );
}

function StructuredFindingRow({
  row,
  selected,
  expanded,
  review,
  reviewLabel,
  onToggleExpand,
  onSelect,
  onReview,
}: {
  row: SyntheticCdssFinding;
  selected: boolean;
  expanded: boolean;
  review: ReviewStatus;
  reviewLabel: string;
  onToggleExpand: () => void;
  onSelect: () => void;
  onReview: (status: ReviewStatus) => void;
}) {
  const { lang, t } = usePreview();
  const color = FINDING_COLOR_CSS[row.findingKey] ?? "var(--color-finding-unknown)";

  return (
    <li
      onClick={onSelect}
      className={cn(
        "px-3.5 py-3 transition-colors cursor-pointer",
        selected ? "bg-[var(--dv-primary-soft)]" : "hover:bg-[var(--dv-surface-soft)]",
      )}
    >
      {/* Main Line: Semantic Indicator + 14px Finding Title + FDI Chip | Separated 16px Confidence + Expand */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-offset-1 ring-transparent"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          <span className="text-[14px] font-semibold text-[var(--dv-text)] truncate">
            #{row.displayIndex} {findingLabel(lang, row.findingKey)}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-[5px] px-2 py-0.5 font-mono-num text-[11.5px] font-semibold border",
              selected
                ? "border-[var(--dv-primary)] bg-[var(--dv-card)] text-[var(--dv-primary)]"
                : "border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text)]",
            )}
          >
            {row.fdi ? `FDI ${row.fdi}` : t("cdss.field.unassigned")}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-2">
          <span className="font-mono-num text-[16px] font-bold text-[var(--dv-text)] leading-none">
            {row.diseaseConfidence == null ? "—" : `${(row.diseaseConfidence * 100).toFixed(0)}%`}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
            aria-expanded={expanded}
            aria-label={t("cdss.field.detectionId")}
            className="inline-flex items-center justify-center w-6 h-6 rounded-[6px] text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface)] cursor-pointer"
          >
            <ChevronDown size={14} className={cn("transition-transform", expanded && "rotate-180")} />
          </button>
        </div>
      </div>

      {/* Sub-line: 12px Secondary Localization/Status + Compact Physician Review Controls */}
      <div
        className="mt-2 flex flex-wrap items-center justify-between gap-2 pl-4.5"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-[12px] text-[var(--dv-text-secondary)]">
          {t(`cdss.localization.${row.localization}`)} ·{" "}
          <strong className="font-semibold text-[var(--dv-text)]">{reviewLabel}</strong>
        </span>

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            aria-pressed={review === "accepted"}
            onClick={() => onReview("accepted")}
            className={cn(
              "inline-flex items-center gap-1 h-6.5 px-2.5 rounded-[6px] text-[12px] font-semibold border cursor-pointer transition-colors",
              review === "accepted"
                ? "bg-[var(--dv-low-soft)] text-[var(--dv-low)] border-transparent"
                : "bg-[var(--dv-card)] text-[var(--dv-text-secondary)] border-[var(--dv-border)] hover:text-[var(--dv-text)]",
            )}
          >
            <Check size={11.5} />
            <span>{t("cdss.review.accept")}</span>
          </button>
          <button
            type="button"
            aria-pressed={review === "rejected"}
            onClick={() => onReview("rejected")}
            className={cn(
              "inline-flex items-center gap-1 h-6.5 px-2.5 rounded-[6px] text-[12px] font-semibold border cursor-pointer transition-colors",
              review === "rejected"
                ? "bg-[var(--dv-high-soft)] text-[var(--dv-high)] border-transparent"
                : "bg-[var(--dv-card)] text-[var(--dv-text-secondary)] border-[var(--dv-border)] hover:text-[var(--dv-text)]",
            )}
          >
            <X size={11.5} />
            <span>{t("cdss.review.reject")}</span>
          </button>
        </div>
      </div>

      {/* Expandable Finding Details */}
      {expanded ? (
        <div
          className="mt-2.5 ml-4.5 pt-2 border-t border-[var(--dv-border-subtle)] grid grid-cols-2 gap-x-3 gap-y-1 text-[12px]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-[var(--dv-text-secondary)]">{t("cdss.field.numberingScore")}</div>
          <div className="font-mono-num font-semibold text-[var(--dv-text)] text-right">
            {row.fdiNumberingScore == null ? "—" : row.fdiNumberingScore.toFixed(3)}
          </div>
          <div className="text-[var(--dv-text-secondary)]">{t("cdss.field.detectionId")}</div>
          <div className="font-mono-num text-[var(--dv-text)] text-right">{row.detectionId}</div>
          {row.fdiExperimental ? (
            <>
              <div className="text-[var(--dv-text-secondary)]">{t("cdss.field.localization")}</div>
              <div className="text-[var(--dv-text)] text-right">{t("cdss.flag.experimental")}</div>
            </>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

function AssessmentSection({
  title,
  rows,
  engSummary,
}: {
  title: string;
  rows: Array<{ label: string; value: string; eng?: string }>;
  engSummary: string;
}) {
  return (
    <section className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] overflow-hidden">
      <div className="px-3.5 py-2 border-b border-[var(--dv-border)] bg-[var(--dv-surface-soft)]">
        <h3 className="text-[12px] font-bold text-[var(--dv-text)]">{title}</h3>
      </div>
      <ul className="divide-y divide-[var(--dv-border-subtle)] text-[12px]">
        {rows.map((item, idx) => (
          <li key={idx} className="px-3.5 py-2 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--dv-text-secondary)]">{item.label}</span>
              <strong className="font-semibold text-[var(--dv-text)] text-right">{item.value}</strong>
            </div>
            {item.eng ? (
              <details className="text-[11px] text-[var(--dv-text-secondary)]">
                <summary className="cursor-pointer hover:text-[var(--dv-text)]">{engSummary}</summary>
                <code className="block mt-1 font-mono-num text-[11px] text-[var(--dv-text)]">{item.eng}</code>
              </details>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
