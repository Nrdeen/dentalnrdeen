import { AlertTriangle, Check, Download, FileText, FolderOpen, Layers, Printer, ShieldAlert, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DentalFdiChart } from "../components/analysis/DentalFdiChart";
import { Button, Card, EmptyState, SectionHeader, UnderlineTabs, cn } from "../components/ui/DesignPrimitives";
import { findingLabel } from "../i18n/catalog";
import { usePreview } from "../preview/context";
import {
  FINDING_COLOR_CSS,
  readSyntheticChart,
  readSyntheticMultimodalRows,
  type ReviewStatus,
  type SyntheticMultimodalRow,
} from "../preview/fixtures";

type ReportTab = "summary" | "side_by_side" | "uncertainty" | "print";

export function ReportPage() {
  const {
    lang,
    fill,
    t,
    copy,
    go,
    activeChartId,
    findingReviews,
    reportIncludeFdi,
    reportIncludeUnassigned,
    reportOrientation,
  } = usePreview();
  const [tab, setTab] = useState<ReportTab>("summary");
  const [selectedFdi, setSelectedFdi] = useState<string | null>(fill === "populated" ? "16" : null);

  useEffect(() => {
    setSelectedFdi(fill === "populated" ? "16" : null);
  }, [fill]);

  const chart = activeChartId ? readSyntheticChart(activeChartId) : null;
  const rows = useMemo(() => readSyntheticMultimodalRows(fill), [fill]);

  const resolvedRows = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        review: (findingReviews[r.reviewId] ?? r.defaultReview) as ReviewStatus,
      })),
    [rows, findingReviews],
  );

  const toothRows = useMemo(() => {
    if (!selectedFdi) return resolvedRows;
    return resolvedRows.filter((r) => r.fdi === selectedFdi);
  }, [resolvedRows, selectedFdi]);

  const uncertainRows = useMemo(
    () => resolvedRows.filter((r) => r.alignmentStatus !== "aligned" || Boolean(r.uncertaintyTr)),
    [resolvedRows],
  );

  const conflictRows = useMemo(
    () => resolvedRows.filter((r) => r.alignmentStatus === "conflict" || r.alignmentStatus === "uncertain"),
    [resolvedRows],
  );

  const singleModalityRows = useMemo(
    () => resolvedRows.filter((r) => r.alignmentStatus === "single_modality"),
    [resolvedRows],
  );

  const printableRows = useMemo(
    () => (reportIncludeUnassigned ? resolvedRows : resolvedRows.filter((r) => r.fdi !== null)),
    [resolvedRows, reportIncludeUnassigned],
  );

  const alignedCount = resolvedRows.filter((r) => r.alignmentStatus === "aligned").length;
  const intraCount = resolvedRows.filter((r) => r.intraoralStatus !== "absent").length;
  const panoCount = resolvedRows.filter((r) => r.panoramicStatus === "present").length;

  const reviewBadge = (status: ReviewStatus) => {
    if (status === "accepted") {
      return (
        <span className="inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[12px] font-semibold bg-[var(--dv-low-soft)] text-[var(--dv-low)] whitespace-nowrap">
          <Check size={11} />
          <span>{copy.audAccepted}</span>
        </span>
      );
    }
    if (status === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[12px] font-semibold bg-[var(--dv-high-soft)] text-[var(--dv-high)] whitespace-nowrap">
          <X size={11} />
          <span>{copy.audRejected}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-[5px] px-2 py-0.5 text-[12px] font-semibold border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)] whitespace-nowrap">
        {copy.audPending}
      </span>
    );
  };

  const alignmentLabel = (status: SyntheticMultimodalRow["alignmentStatus"]) => {
    if (status === "aligned") return copy.repAlignedBadge;
    if (status === "conflict") return copy.repConflictBadge;
    if (status === "uncertain") return copy.repUnassignedBadge;
    return copy.repSingleModalityBadge;
  };

  const alignmentToneClass = (status: SyntheticMultimodalRow["alignmentStatus"]) => {
    if (status === "aligned") return "text-[var(--dv-low)] bg-[var(--dv-low-soft)]";
    if (status === "conflict") return "text-[var(--dv-high)] bg-[var(--dv-high-soft)]";
    if (status === "uncertain") return "text-[var(--dv-medium)] bg-[var(--dv-medium-soft)]";
    return "text-[var(--dv-text-secondary)] bg-[var(--dv-surface-soft)] border border-[var(--dv-border)]";
  };

  return (
    <div className="space-y-3.5">
      <SectionHeader
        title={t("report.title")}
        description={t("report.subtitle")}
        actions={
          <div className="flex items-center gap-2">
            {fill === "populated" ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </span>
            ) : null}
            <Button variant="secondary" size="sm" onClick={() => setTab("print")}>
              <Printer size={13.5} />
              <span>{copy.repTabPrint}</span>
            </Button>
            <Button variant="primary" size="sm" disabled title={copy.pdfBlocked}>
              <Download size={13.5} />
              <span>{t("common.downloadPdf")}</span>
            </Button>
          </div>
        }
      />

      {/* Compact 4-Metric Multimodal Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: t("report.xrayCard"), value: panoCount, tone: "text-[var(--dv-text)]" },
          { label: t("report.intraCard"), value: intraCount, tone: "text-[var(--dv-text)]" },
          { label: t("report.sharedCard"), value: alignedCount, tone: "text-[var(--dv-primary)]" },
          { label: copy.repTabUncertainty, value: uncertainRows.length, tone: "text-[var(--dv-medium)]" },
        ].map((metric) => (
          <Card key={metric.label} className="px-4 py-3">
            <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">{metric.label}</div>
            <div className={cn("mt-0.5 font-mono-num text-[16px] font-bold", metric.tone)}>
              {fill === "empty" ? 0 : metric.value}
            </div>
          </Card>
        ))}
      </div>

      {/* Main Report Card with Underline Tabs */}
      <Card className="overflow-hidden">
        <div className="px-4 pt-3 border-b border-[var(--dv-border)] flex flex-wrap items-center justify-between gap-3">
          <UnderlineTabs
            ariaLabel={t("report.title")}
            value={tab}
            onChange={setTab}
            className="border-b-0"
            items={[
              { id: "summary", label: copy.repTabSummary },
              { id: "side_by_side", label: copy.repTabSideBySide, count: resolvedRows.length },
              { id: "uncertainty", label: copy.repTabUncertainty, count: uncertainRows.length },
              { id: "print", label: copy.repTabPrint },
            ]}
          />
          <div className="flex items-center gap-2 text-[12px] text-[var(--dv-text-secondary)] pb-2">
            <span className="font-mono-num font-semibold text-[var(--dv-primary)]">
              {chart ? chart.chartCode : copy.noActiveChart}
            </span>
            {chart ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{chart.displayLabel}</span>
              </>
            ) : null}
          </div>
        </div>

        <div className="p-4">
          {fill === "empty" ? (
            <EmptyState
              icon={<FolderOpen size={22} />}
              title={t("report.noResultsAvailable")}
              description={copy.repNoAutoMerge}
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button variant="primary" size="sm" onClick={() => go("/intraoral")}>
                    {t("mod.intraoralTitle")}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => go("/xray")}>
                    {t("mod.panoramicTitle")}
                  </Button>
                </div>
              }
            />
          ) : tab === "summary" ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              {/* Left: Interactive FDI Odontogram */}
              <div className="xl:col-span-7 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("xray.ws.chart")}</h2>
                    <p className="text-[12px] text-[var(--dv-text-secondary)]">{copy.repToothCompareHint}</p>
                  </div>
                  {selectedFdi ? (
                    <button
                      type="button"
                      onClick={() => setSelectedFdi(null)}
                      className="text-[12px] font-semibold text-[var(--dv-primary)] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {t("intra.scopeClear")} (FDI {selectedFdi})
                    </button>
                  ) : null}
                </div>

                <DentalFdiChart
                  lang={lang}
                  findings={resolvedRows.map((r) => ({ fdi: r.fdi, findingKey: r.findingKey }))}
                  selectedFdi={selectedFdi}
                  onSelectFdi={setSelectedFdi}
                  neutralNote={copy.neutralNotHealthy}
                />

                {/* Governance Notice */}
                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[var(--dv-text-secondary)]">
                  <ShieldAlert size={15} className="text-[var(--dv-primary)] shrink-0 mt-0.5" />
                  <span>{copy.repNoAutoMerge}</span>
                </div>
              </div>

              {/* Right: Tooth-Specific Side-by-Side Modality Findings */}
              <div className="xl:col-span-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                    {selectedFdi ? `FDI ${selectedFdi}` : t("report.table")}
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                      {toothRows.length}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => go("/audit")}>
                      {t("nav.audit")}
                    </Button>
                  </div>
                </div>

                {toothRows.length === 0 ? (
                  <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-5 text-center space-y-1.5">
                    <p className="text-[13px] font-semibold text-[var(--dv-text)]">
                      {selectedFdi
                        ? lang === "tr"
                          ? `FDI ${selectedFdi} için kayıtlı multimodal bulgu yok`
                          : `No recorded multimodal findings for FDI ${selectedFdi}`
                        : t("report.noResultsAvailable")}
                    </p>
                    <p className="text-[12px] text-[var(--dv-text-secondary)]">{copy.neutralNotHealthy}</p>
                  </div>
                ) : (
                  <ul className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border)] bg-[var(--dv-card)] overflow-hidden">
                    {toothRows.map((row) => (
                      <li key={row.id} className="p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: FINDING_COLOR_CSS[row.findingKey] ?? "var(--color-finding-unknown)" }}
                              aria-hidden="true"
                            />
                            <span className="text-[14px] font-semibold text-[var(--dv-text)] truncate">
                              {findingLabel(lang, row.findingKey)}
                            </span>
                            <span className="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-primary)]">
                              {row.fdi ? `FDI ${row.fdi}` : t("cdss.field.unassigned")}
                            </span>
                          </div>
                          {reviewBadge(row.review)}
                        </div>

                        {/* Side-by-Side Modality Source Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-2.5 space-y-0.5">
                            <div className="text-[12px] font-semibold text-[var(--dv-text)]">
                              {t("report.colIntra")}
                            </div>
                            <p className="text-[12px] text-[var(--dv-text-secondary)] leading-snug">
                              {lang === "tr" ? row.intraoralNoteTr : row.intraoralNoteEn}
                            </p>
                          </div>
                          <div className="rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-2.5 space-y-0.5">
                            <div className="text-[12px] font-semibold text-[var(--dv-text)]">
                              {t("report.colXray")}
                            </div>
                            <p className="text-[12px] text-[var(--dv-text-secondary)] leading-snug">
                              {lang === "tr" ? row.panoramicNoteTr : row.panoramicNoteEn}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--dv-text-secondary)]">
                          <span>
                            {copy.repSourceModality}:{" "}
                            <strong className="font-semibold text-[var(--dv-text)]">
                              {lang === "tr" ? row.sourceDetailTr : row.sourceDetailEn}
                            </strong>
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded-[5px] text-[12px] font-semibold",
                              alignmentToneClass(row.alignmentStatus),
                            )}
                          >
                            {alignmentLabel(row.alignmentStatus)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : tab === "side_by_side" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.repTabSideBySide}</h2>
                <span className="text-[12px] text-[var(--dv-text-secondary)]">{t("report.tableHint")}</span>
              </div>

              <div className="overflow-x-auto rounded-[10px] border border-[var(--dv-border)]">
                <table className="w-full min-w-[740px] text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-[var(--dv-surface-soft)] border-b border-[var(--dv-border)] text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                      <th className="py-2.5 px-4">{t("report.colTooth")}</th>
                      <th className="py-2.5 px-4">{t("report.colProblem")}</th>
                      <th className="py-2.5 px-4">{t("report.colIntra")}</th>
                      <th className="py-2.5 px-4">{t("report.colXray")}</th>
                      <th className="py-2.5 px-4">{copy.repSourceModality}</th>
                      <th className="py-2.5 px-4 text-right">{t("cdss.field.review")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--dv-border-subtle)]">
                    {resolvedRows.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => {
                          if (row.fdi) {
                            setSelectedFdi(row.fdi);
                            setTab("summary");
                          }
                        }}
                        className={cn(
                          "hover:bg-[var(--dv-surface-soft)] transition-colors",
                          row.fdi && "cursor-pointer",
                        )}
                      >
                        <td className="py-3 px-4 font-mono-num font-bold text-[var(--dv-primary)]">
                          {row.fdi ? `FDI ${row.fdi}` : t("cdss.field.unassigned")}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--dv-text)]">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: FINDING_COLOR_CSS[row.findingKey] ?? "var(--color-finding-unknown)" }}
                            />
                            <span>{findingLabel(lang, row.findingKey)}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[12px]">
                          {row.intraoralStatus === "present"
                            ? t("report.present")
                            : row.intraoralStatus === "conflict"
                              ? copy.repConflictBadge
                              : row.intraoralStatus === "unassigned"
                                ? t("cdss.field.unassigned")
                                : "—"}
                        </td>
                        <td className="py-3 px-4 text-[12px]">
                          {row.panoramicStatus === "present" ? t("report.present") : "—"}
                        </td>
                        <td className="py-3 px-4 text-[12px] text-[var(--dv-text-secondary)]">
                          {lang === "tr" ? row.sourceDetailTr : row.sourceDetailEn}
                        </td>
                        <td className="py-3 px-4 text-right">{reviewBadge(row.review)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === "uncertainty" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={16} className="text-[var(--dv-medium)]" />
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.repTabUncertainty}</h2>
                </div>
                <span className="text-[12px] text-[var(--dv-text-secondary)]">{copy.repNoAutoMerge}</span>
              </div>

              {/* Group 1: Conflicts & Unassigned FDI */}
              <div className="space-y-2">
                <h3 className="text-[13px] font-semibold text-[var(--dv-text)]">
                  {lang === "tr" ? "Çelişkili / Doğrulanmamış Eşleşmeler" : "Conflicting & Unconfirmed Associations"} ({conflictRows.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {conflictRows.map((row) => (
                    <div
                      key={row.id}
                      className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-[var(--dv-text)]">
                          {row.fdi ? `FDI ${row.fdi}` : t("cdss.field.unassigned")} · {findingLabel(lang, row.findingKey)}
                        </span>
                        <span
                          className={cn(
                            "text-[12px] font-semibold px-2 py-0.5 rounded-[5px]",
                            alignmentToneClass(row.alignmentStatus),
                          )}
                        >
                          {alignmentLabel(row.alignmentStatus)}
                        </span>
                      </div>
                      <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">
                        {lang === "tr"
                          ? (row.uncertaintyTr ?? row.sourceDetailTr)
                          : (row.uncertaintyEn ?? row.sourceDetailEn)}
                      </p>
                      <div className="flex items-center justify-between pt-1 border-t border-[var(--dv-border-subtle)] text-[12px]">
                        <span className="text-[var(--dv-text-secondary)]">
                          {lang === "tr" ? row.sourceDetailTr : row.sourceDetailEn}
                        </span>
                        {reviewBadge(row.review)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Group 2: Single-Modality Findings */}
              <div className="space-y-2">
                <h3 className="text-[13px] font-semibold text-[var(--dv-text)]">
                  {copy.repSingleModalityBadge} ({singleModalityRows.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {singleModalityRows.map((row) => (
                    <div
                      key={row.id}
                      className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-[var(--dv-text)]">
                          {row.fdi ? `FDI ${row.fdi}` : t("cdss.field.unassigned")} · {findingLabel(lang, row.findingKey)}
                        </span>
                        {reviewBadge(row.review)}
                      </div>
                      <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">
                        {lang === "tr"
                          ? (row.uncertaintyTr ?? row.sourceDetailTr)
                          : (row.uncertaintyEn ?? row.sourceDetailEn)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Organized Print & PDF Preview Sheet */
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.repTabPrint}</h2>
                  <p className="text-[12px] text-[var(--dv-text-secondary)]">
                    {reportOrientation === "landscape" ? copy.setLandscape : copy.setPortrait} · {copy.demoDataBadge}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => window.print()}>
                    <Printer size={13.5} />
                    <span>{copy.repPrintSheet}</span>
                  </Button>
                  <Button variant="primary" size="sm" disabled title={copy.pdfBlocked}>
                    <Download size={13.5} />
                    <span>{t("common.downloadPdf")}</span>
                  </Button>
                </div>
              </div>

              <div
                className={cn(
                  "mx-auto rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-5 sm:p-6 space-y-5 shadow-[var(--dv-shadow-sm)]",
                  reportOrientation === "portrait" ? "max-w-3xl" : "max-w-5xl",
                )}
              >
                {/* Printable Clinic Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--dv-border)]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-[8px] bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] flex items-center justify-center shrink-0">
                      <Layers size={18} />
                    </div>
                    <div>
                      <div className="text-[16px] font-bold text-[var(--dv-text)]">
                        DentalVision AI — {t("report.title")}
                      </div>
                      <div className="text-[12px] text-[var(--dv-text-secondary)]">
                        {chart ? `${chart.chartCode} · ${chart.displayLabel}` : "SYN-014"} · {copy.demoDataBadge}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono-num text-[12px] text-[var(--dv-text-secondary)] space-y-0.5">
                    <div>{chart?.lastExamOn ?? "2026-03-02"}</div>
                    <div>{reportOrientation === "landscape" ? "A4 Landscape" : "A4 Portrait"}</div>
                  </div>
                </div>

                {/* Optional Compact FDI Chart in Print Preview */}
                {reportIncludeFdi ? (
                  <div className="space-y-1.5">
                    <div className="text-[13px] font-semibold text-[var(--dv-text)]">{t("xray.ws.chart")}</div>
                    <DentalFdiChart
                      lang={lang}
                      findings={printableRows.map((r) => ({ fdi: r.fdi, findingKey: r.findingKey }))}
                      selectedFdi={selectedFdi}
                      onSelectFdi={setSelectedFdi}
                      neutralNote={copy.neutralNotHealthy}
                    />
                  </div>
                ) : null}

                {/* Printable Structured Findings List */}
                <div className="space-y-2">
                  <div className="text-[13px] font-semibold text-[var(--dv-text)]">
                    {t("report.table")} ({printableRows.length})
                  </div>
                  <div className="rounded-[8px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border-subtle)] overflow-hidden">
                    {printableRows.map((row) => (
                      <div
                        key={row.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[var(--dv-surface-soft)] text-[13px]"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <FileText size={14} className="text-[var(--dv-primary)] shrink-0" />
                          <span className="font-mono-num font-bold text-[var(--dv-primary)]">
                            {row.fdi ? `FDI ${row.fdi}` : t("cdss.field.unassigned")}
                          </span>
                          <span className="font-semibold text-[var(--dv-text)]">
                            {findingLabel(lang, row.findingKey)}
                          </span>
                          <span className="text-[12px] text-[var(--dv-text-secondary)]">
                            · {lang === "tr" ? row.sourceDetailTr : row.sourceDetailEn}
                          </span>
                        </div>
                        {reviewBadge(row.review)}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Physician Sign-Off & Disclosure */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--dv-border)] text-[12px]">
                  <div className="space-y-1">
                    <div className="font-semibold text-[var(--dv-text)]">{copy.repPhysicianSignoff}</div>
                    <div className="text-[var(--dv-text-secondary)]">Dr. Ahmet Kaya (Sentetik Önizleme)</div>
                  </div>
                  <div className="text-[var(--dv-text-secondary)] leading-relaxed">
                    {copy.pdfBlocked} · {t("report.pdfScope")}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
