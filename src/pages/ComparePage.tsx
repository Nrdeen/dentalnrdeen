import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Link2,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, EmptyState, SectionHeader, UnderlineTabs } from "../components/ui/DesignPrimitives";
import { EmptyClinicalViewer } from "../components/ui/EmptyClinicalViewer";
import { findingLabel } from "../i18n/catalog";
import { usePreview } from "../preview/context";
import {
  FINDING_COLOR_CSS,
  readSyntheticCharts,
  readSyntheticComparisonVisits,
  type ReviewStatus,
} from "../preview/fixtures";

type SavedObservation = {
  id: string;
  timestamp: string;
  modality: "panoramic" | "intraoral";
  visitA: string;
  visitB: string;
  text: string;
};

export function ComparePage({ patientId }: { patientId?: string }) {
  const { lang, fill, search, t, copy, go, activeChartId, setActiveChartId } = usePreview();
  const params = new URLSearchParams(search);
  const initialModality = params.get("modality") === "intraoral" ? "intraoral" : "panoramic";

  const charts = useMemo(() => readSyntheticCharts(fill), [fill]);
  const [selectedChartId, setSelectedChartId] = useState(patientId || activeChartId || "syn-chart-014");
  const [modality, setModality] = useState<"panoramic" | "intraoral">(initialModality);

  const visits = useMemo(() => readSyntheticComparisonVisits(modality), [modality]);
  const [visitAId, setVisitAId] = useState(visits[0]?.id ?? "");
  const [visitBId, setVisitBId] = useState(visits[visits.length - 1]?.id ?? "");

  const [syncView, setSyncView] = useState(true);
  const [sharedZoom, setSharedZoom] = useState(1);
  const [sharedPan, setSharedPan] = useState({ x: 0, y: 0 });
  const [noteInput, setNoteInput] = useState("");
  const [savedNotes, setSavedNotes] = useState<SavedObservation[]>([]);

  useEffect(() => {
    setVisitAId(visits[0]?.id ?? "");
    setVisitBId(visits[visits.length - 1]?.id ?? "");
  }, [visits]);

  useEffect(() => {
    if (patientId) setSelectedChartId(patientId);
  }, [patientId]);

  const visitA = visits.find((v) => v.id === visitAId) ?? visits[0];
  const visitB = visits.find((v) => v.id === visitBId) ?? visits[visits.length - 1];

  const resetSync = () => {
    setSharedZoom(1);
    setSharedPan({ x: 0, y: 0 });
  };

  const swapSides = () => {
    const prevA = visitAId;
    setVisitAId(visitBId);
    setVisitBId(prevA);
  };

  const handleSaveObservation = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = noteInput.trim();
    if (!clean) return;
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setSavedNotes((prev) => [
      {
        id: `obs-${Date.now()}`,
        timestamp: stamp,
        modality,
        visitA: visitA?.label ?? visitAId,
        visitB: visitB?.label ?? visitBId,
        text: clean,
      },
      ...prev,
    ]);
    setNoteInput("");
  };

  const reviewBadge = (status: ReviewStatus) => {
    if (status === "accepted") {
      return (
        <span className="inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[12px] font-semibold bg-[var(--dv-low-soft)] text-[var(--dv-low)]">
          <Check size={11} />
          <span>{copy.audAccepted}</span>
        </span>
      );
    }
    if (status === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[12px] font-semibold bg-[var(--dv-high-soft)] text-[var(--dv-high)]">
          <X size={11} />
          <span>{copy.audRejected}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-[5px] px-2 py-0.5 text-[12px] font-semibold border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)]">
        {copy.audPending}
      </span>
    );
  };

  return (
    <div className="space-y-3.5">
      <SectionHeader
        title={t("patient.compareWorkstationTitle")}
        description={t("patient.compareDisclaimer")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {fill === "populated" && charts.length > 0 ? (
              <select
                value={selectedChartId}
                onChange={(e) => {
                  setSelectedChartId(e.target.value);
                  setActiveChartId(e.target.value);
                }}
                aria-label={t("patients.title")}
                className="h-8 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-card)] font-mono-num text-[12px] font-semibold text-[var(--dv-text)]"
              >
                {charts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.chartCode} · {c.displayLabel}
                  </option>
                ))}
              </select>
            ) : null}
            {fill === "populated" ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </span>
            ) : null}
            <Button variant="secondary" size="sm" onClick={() => go(`/patients/${selectedChartId}`)}>
              <ArrowLeft size={13.5} />
              <span>{t("patient.backToProfile")}</span>
            </Button>
          </div>
        }
      />

      {fill === "empty" ? (
        <EmptyState
          icon={<ArrowLeftRight size={22} />}
          title={t("patient.compareInsufficient")}
          description={copy.cmpNoAutoDiff}
          action={
            <Button variant="secondary" size="sm" onClick={() => go("/patients")}>
              {t("patients.title")}
            </Button>
          }
        />
      ) : (
        <>
          {/* Unified Comparison Toolbar */}
          <Card className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <UnderlineTabs
              ariaLabel={t("xray.ws.modality")}
              value={modality}
              onChange={setModality}
              className="border-b-0"
              items={[
                { id: "panoramic", label: t("mod.panoramicTitle") },
                { id: "intraoral", label: t("mod.intraoralTitle") },
              ]}
            />

            <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
              <label className="inline-flex items-center gap-1.5 font-semibold text-[var(--dv-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncView}
                  onChange={(e) => setSyncView(e.target.checked)}
                  className="accent-[var(--dv-primary)]"
                />
                <Link2 size={13.5} className="text-[var(--dv-primary)]" />
                <span>{t("patient.compareSyncPan")}</span>
              </label>

              {syncView ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSharedZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] cursor-pointer"
                    aria-label="Zoom out"
                  >
                    <ZoomOut size={13} />
                  </button>
                  <input
                    type="range"
                    min={0.6}
                    max={2.4}
                    step={0.05}
                    value={sharedZoom}
                    onChange={(e) => setSharedZoom(Number(e.target.value))}
                    className="w-20 accent-[var(--dv-primary)]"
                    aria-label={t("patient.compareZoom")}
                  />
                  <button
                    type="button"
                    onClick={() => setSharedZoom((z) => Math.min(2.4, Number((z + 0.15).toFixed(2))))}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] cursor-pointer"
                    aria-label="Zoom in"
                  >
                    <ZoomIn size={13} />
                  </button>
                  <span className="font-mono-num font-semibold text-[var(--dv-text)] w-10 text-center">
                    {Math.round(sharedZoom * 100)}%
                  </span>
                  <Button variant="ghost" size="sm" onClick={resetSync}>
                    <RotateCcw size={13} />
                    <span>{t("patient.compareResetView")}</span>
                  </Button>
                </div>
              ) : null}

              <Button variant="secondary" size="sm" onClick={swapSides}>
                <ArrowLeftRight size={13} />
                <span>{copy.cmpSwapSlots}</span>
              </Button>
            </div>
          </Card>

          {/* Dual Independent Empty Clinical Viewers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {[
              {
                key: "A",
                label: t("patient.compareRunA"),
                visitId: visitAId,
                setVisitId: setVisitAId,
                visit: visitA,
              },
              {
                key: "B",
                label: t("patient.compareRunB"),
                visitId: visitBId,
                setVisitId: setVisitBId,
                visit: visitB,
              },
            ].map((side) => (
              <div key={side.key} className="space-y-3">
                <EmptyClinicalViewer
                  compact
                  minHeightClass="min-h-[300px]"
                  badgeLabel={copy.demoDataBadge}
                  title={`${side.label} — ${lang === "tr" ? side.visit?.viewLabelTr : side.visit?.viewLabelEn}`}
                  hint={copy.demoViewerSlotHint}
                  externalZoom={syncView ? sharedZoom : undefined}
                  externalPan={syncView ? sharedPan : undefined}
                  onExternalZoomChange={syncView ? setSharedZoom : undefined}
                  onExternalPanChange={syncView ? setSharedPan : undefined}
                  headerLeft={
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-bold text-[var(--dv-text)]">{side.label}</span>
                      <select
                        value={side.visitId}
                        onChange={(e) => side.setVisitId(e.target.value)}
                        aria-label={`${side.label} ${copy.cmpExamSelector}`}
                        className="h-7 px-2 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] font-mono-num text-[12px] text-[var(--dv-text)]"
                      >
                        {visits.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  }
                  headerRight={
                    syncView ? (
                      <span className="text-[12px] font-medium text-[var(--dv-primary)]">{copy.cmpSyncedBadge}</span>
                    ) : null
                  }
                />

                {/* Side-by-Side Findings Panel */}
                <Card className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                        {side.label} — {t("xray.ws.findings")}
                      </h2>
                      <p className="font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                        {side.visit?.date} · {modality.toUpperCase()}
                      </p>
                    </div>
                    <span className="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded-[5px] bg-[var(--dv-surface-soft)] border border-[var(--dv-border)] text-[var(--dv-text-secondary)]">
                      {side.visit?.findings.length ?? 0}
                    </span>
                  </div>

                  <ul className="divide-y divide-[var(--dv-border-subtle)] rounded-[8px] border border-[var(--dv-border)] overflow-hidden">
                    {(side.visit?.findings ?? []).map((f, idx) => (
                      <li key={idx} className="p-3 flex flex-wrap items-center justify-between gap-2 bg-[var(--dv-card)]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: FINDING_COLOR_CSS[f.findingKey] ?? "var(--color-finding-unknown)" }}
                          />
                          <span className="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-primary)]">
                            {f.fdi ? `FDI ${f.fdi}` : t("cdss.field.unassigned")}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[14px] font-semibold text-[var(--dv-text)] truncate">
                              {findingLabel(lang, f.findingKey)}
                            </div>
                            <div className="text-[12px] text-[var(--dv-text-secondary)]">
                              {lang === "tr" ? f.noteTr : f.noteEn}
                            </div>
                          </div>
                        </div>
                        {reviewBadge(f.review)}
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            ))}
          </div>

          {/* Physician Comparison Notes + Boundary Notice */}
          <Card className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert size={15} className="text-[var(--dv-primary)] shrink-0" />
                <span className="text-[14px] font-bold text-[var(--dv-text)]">{t("patient.compareClinicianNote")}</span>
              </div>
              <span className="text-[12px] text-[var(--dv-text-secondary)]">{copy.cmpNoAutoDiff}</span>
            </div>

            <form onSubmit={handleSaveObservation} className="space-y-2.5">
              <textarea
                rows={2}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={
                  lang === "tr"
                    ? "İki muayene arasındaki hekim gözlemini yazın (otomatik değişim tespiti uygulanmaz)..."
                    : "Enter manual physician comparison observation (no automated change detection is computed)..."
                }
                className="w-full rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-2.5 text-[13px] text-[var(--dv-text)]"
              />
              <div className="flex items-center justify-end">
                <Button type="submit" variant="primary" size="sm" disabled={!noteInput.trim()}>
                  <Plus size={13.5} />
                  <span>{copy.cmpSaveNote}</span>
                </Button>
              </div>
            </form>

            {savedNotes.length > 0 ? (
              <div className="pt-2 border-t border-[var(--dv-border-subtle)] space-y-2">
                <div className="text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                  {copy.cmpSavedNotesTitle}
                </div>
                <ul className="space-y-2">
                  {savedNotes.map((obs) => (
                    <li
                      key={obs.id}
                      className="rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-[12px] font-mono-num text-[var(--dv-text-secondary)]">
                          {obs.timestamp} · {obs.modality.toUpperCase()} · {obs.visitA} vs {obs.visitB}
                        </div>
                        <p className="text-[13px] text-[var(--dv-text)]">{obs.text}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSavedNotes((prev) => prev.filter((item) => item.id !== obs.id))}
                        aria-label={copy.trtRemoveItem}
                        className="text-[var(--dv-text-secondary)] hover:text-[var(--dv-high)] p-1 cursor-pointer"
                      >
                        <Trash2 size={13.5} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-[12px] text-[var(--dv-text-secondary)]">{copy.cmpNoNotesYet}</p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
