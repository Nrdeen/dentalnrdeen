import { ArrowRight, Calendar, ChevronRight, Clock, FileText, FolderOpen, Layers } from "lucide-react";
import { usePreview } from "../preview/context";
import { CATEGORIES, MODULES, readSyntheticCharts, readSyntheticFinding } from "../preview/fixtures";
import { ModuleIconById } from "../components/icons/DentalIcons";
import { Button, EmptyState, cn } from "../components/ui/DesignPrimitives";

export function HomePage() {
  const { lang, fill, t, copy, go, activeChartId, setActiveChartId } = usePreview();
  const charts = readSyntheticCharts(fill);
  const synFinding = readSyntheticFinding(fill);

  const pipelineNodes = [
    { code: "01", label: lang === "tr" ? "Yükleme" : "Upload", to: "/intraoral" },
    { code: "02", label: lang === "tr" ? "Kalite" : "Quality", to: "/xray" },
    { code: "03", label: lang === "tr" ? "Segment" : "Segment", to: "/intraoral" },
    { code: "04", label: lang === "tr" ? "Tespit" : "Detect", to: "/intraoral" },
    { code: "05", label: "FDI", to: "/xray" },
    { code: "06", label: "CDSS", to: "/intraoral" },
    { code: "07", label: lang === "tr" ? "Rapor" : "Report", to: "/report" },
  ];

  const verticalModules = [
    { id: "intraoral", short: "INTRA", to: "/intraoral", ready: true, heightPct: 86 },
    { id: "panoramic", short: "OPG", to: "/xray", ready: true, heightPct: 92 },
    { id: "periapical", short: "PERI", to: "/periapical", ready: false, heightPct: 48 },
    { id: "bitewing", short: "BITE", to: "/bitewing", ready: false, heightPct: 42 },
    { id: "cephalometric", short: "CEPH", to: "/cephalometric", ready: false, heightPct: 54 },
    { id: "cbct", short: "CBCT", to: "/cbct", ready: false, heightPct: 38 },
    { id: "multimodal", short: "FUSE", to: "/multimodal", ready: true, heightPct: 78 },
  ];

  const analyzesStrip = [
    {
      date: lang === "tr" ? "Aktif Modül" : "Ready Module",
      title: t("mod.intraoralTitle"),
      sub: lang === "tr" ? "Çürük & MIO sınıflandırması" : "Caries & MIO classification",
      to: "/intraoral",
      iconId: "intraoral",
    },
    {
      date: lang === "tr" ? "Aktif Modül" : "Ready Module",
      title: t("mod.panoramicTitle"),
      sub: lang === "tr" ? "OPG ve yetişkin FDI haritası" : "OPG & adult FDI chart",
      to: "/xray",
      iconId: "panoramic",
    },
    {
      date: lang === "tr" ? "Aktif Modül" : "Ready Module",
      title: t("mod.multimodalTitle"),
      sub: lang === "tr" ? "Çapraz modalite eşleştirme" : "Cross-modality fusion",
      to: "/report",
      iconId: "multimodal",
    },
    {
      date: lang === "tr" ? "Sentetik" : "Synthetic",
      title: t("nav.history"),
      sub: lang === "tr" ? "Yerel vaka ve inceleme dizini" : "Local examination index",
      to: "/history",
      iconId: "history",
    },
  ];

  const selectedChart = charts.find((c) => c.id === activeChartId) ?? charts[0] ?? null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      {/* LEFT MAIN WORKSPACE COLUMN (8 cols — matches reference 4-card geometry) */}
      <div className="xl:col-span-8 flex flex-col gap-5">
        {/* Card 1: Top Wide Card (Modeled after "Progress statistic" dual-curve card) */}
        <section className="rounded-[12px] border border-[var(--dv-border)] bg-[var(--dv-card)] shadow-[var(--dv-shadow-sm)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[16px] font-bold text-[var(--dv-text)]">
                {t("home.heroLine1")} · {t("home.heroBefore")} {t("home.heroAccent")}
              </h1>
              <p className="text-[12px] text-[var(--dv-text-secondary)] mt-0.5">{t("home.heroLead")}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[12px]">
              <button
                type="button"
                onClick={() => go("/intraoral")}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--dv-text-secondary)] hover:text-[var(--dv-primary)] cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#4F7DF3]" aria-hidden="true" />
                <span>{t("mod.intraoralTitle")}</span>
              </button>
              <button
                type="button"
                onClick={() => go("/xray")}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--dv-text-secondary)] hover:text-[var(--dv-primary)] cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C5D8]" aria-hidden="true" />
                <span>{t("mod.panoramicTitle")}</span>
              </button>
              <Button variant="primary" size="sm" onClick={() => go("/intraoral")}>
                <span>{copy.openWorkstation}</span>
                <ArrowRight size={13} />
              </Button>
            </div>
          </div>

          {/* Smooth Dual-Spline Clinical Pipeline Curve (Pure workflow visualization, no fake metrics) */}
          <div className="mt-4">
            <svg viewBox="0 0 760 120" className="w-full h-28 overflow-visible" aria-hidden="true">
              <line x1="20" y1="30" x2="740" y2="30" stroke="var(--dv-border-subtle)" strokeWidth="1" />
              <line x1="20" y1="62" x2="740" y2="62" stroke="var(--dv-border-subtle)" strokeWidth="1" />
              <line x1="20" y1="94" x2="740" y2="94" stroke="var(--dv-border-subtle)" strokeWidth="1" />

              {/* Curve A: Intraoral -> CDSS -> Report */}
              <path
                d="M 28 84 C 110 80, 165 34, 255 34 C 345 34, 395 72, 485 68 C 575 64, 635 28, 732 48"
                fill="none"
                stroke="#4F7DF3"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.88"
              />
              {/* Curve B: Panoramic -> FDI -> Fusion */}
              <path
                d="M 28 92 C 120 42, 195 52, 270 72 C 350 92, 430 46, 515 32 C 600 18, 665 56, 732 82"
                fill="none"
                stroke="#22C5D8"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.92"
              />
            </svg>

            <div className="grid grid-cols-7 gap-1 pt-1 text-center">
              {pipelineNodes.map((node) => (
                <button
                  key={node.code}
                  type="button"
                  onClick={() => go(node.to)}
                  className="group flex flex-col items-center gap-0.5 py-1 rounded-[8px] hover:bg-[var(--dv-surface)] transition-colors cursor-pointer"
                >
                  <span className="w-1 h-1 rounded-full bg-[var(--dv-text)] opacity-50 group-hover:bg-[var(--dv-primary)]" />
                  <span className="text-[11.5px] font-semibold text-[var(--dv-text)] group-hover:text-[var(--dv-primary)]">
                    {node.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Card Row 2: Two Equal Middle Cards (Modeled after "Blood pressure" + "Respiratory rate") */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left Middle Card: Intraoral Categories (Segmented Horizontal Bars) */}
          <section className="rounded-[12px] border border-[var(--dv-border)] bg-[var(--dv-card)] shadow-[var(--dv-shadow-sm)] p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("mod.intraoralTitle")}</h2>
              <button
                type="button"
                onClick={() => go("/intraoral")}
                className="text-[12px] font-medium text-[var(--dv-text-secondary)] hover:text-[var(--dv-primary)] cursor-pointer"
              >
                {t("mod.open")} ⌄
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11.5px] text-[var(--dv-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#38C677]" aria-hidden="true" />
                <span>{t("intra.ws.ready")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FBBF24]" aria-hidden="true" />
                <span>{t("cdss.flag.experimental")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
                <span>{t("intra.ws.planned")}</span>
              </span>
            </div>

            <div className="space-y-3.5">
              {/* Row 1: Caries */}
              <div className="flex items-start gap-3">
                <span className="w-16 text-[11.5px] font-semibold text-[var(--dv-text-secondary)] pt-0.5 shrink-0">
                  {t("intra.ws.cat.caries")}:
                </span>
                <div className="flex-1 space-y-1">
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1.5 rounded-full",
                          i < 5 ? "bg-[#38C677]" : "bg-[#EAF2FF]",
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--dv-text-secondary)]">
                    <span>YOLO Detector</span>
                    <span>{t("intra.ws.ready")}</span>
                  </div>
                </div>
              </div>

              {/* Row 2: Gingiva / MIO */}
              <div className="flex items-start gap-3">
                <span className="w-16 text-[11.5px] font-semibold text-[var(--dv-text-secondary)] pt-0.5 shrink-0">
                  {t("intra.ws.cat.gingiva")}:
                </span>
                <div className="flex-1 space-y-1">
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1.5 rounded-full",
                          i < 4 ? "bg-[#38C677]" : i === 4 ? "bg-[#FBBF24]" : "bg-[#EAF2FF]",
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--dv-text-secondary)]">
                    <span>MIO (3 classes)</span>
                    <span>{t("intra.ws.ready")}</span>
                  </div>
                </div>
              </div>

              {/* Row 3: Planned Categories */}
              <div className="flex items-start gap-3">
                <span className="w-16 text-[11.5px] font-semibold text-[var(--dv-text-secondary)] pt-0.5 shrink-0">
                  {t("intra.ws.planned")}:
                </span>
                <div className="flex-1 space-y-1">
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1.5 rounded-full",
                          i < 2 ? "bg-[#CBD5E1]" : "bg-[var(--dv-surface)]",
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--dv-text-secondary)]">
                    <span>
                      {CATEGORIES.filter((c) => !c.enabled)
                        .slice(0, 3)
                        .map((c) => t(`intra.ws.cat.${c.id}`))
                        .join(" · ")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right Middle Card: Module Availability Columns (Modeled after "Respiratory rate" vertical pill bars) */}
          <section className="rounded-[12px] border border-[var(--dv-border)] bg-[var(--dv-card)] shadow-[var(--dv-shadow-sm)] p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("nav.section.analysis")}</h2>
              <button
                type="button"
                onClick={() => go("/xray")}
                className="text-[12px] font-medium text-[var(--dv-text-secondary)] hover:text-[var(--dv-primary)] cursor-pointer"
              >
                {MODULES.length} {lang === "tr" ? "Modül" : "Modules"} ⌄
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11.5px] text-[var(--dv-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#38C677]" aria-hidden="true" />
                <span>{t("mod.ready")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FBBF24]" aria-hidden="true" />
                <span>{t("mod.developing")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0866FF]" aria-hidden="true" />
                <span>{t("mod.multimodalTitle")}</span>
              </span>
            </div>

            {/* Vertical Rounded Pill Bars */}
            <div className="grid grid-cols-7 gap-2 pt-1 items-end">
              {verticalModules.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.to)}
                  title={`${t(`mod.${item.id}Title`)} — ${item.ready ? t("mod.ready") : t("mod.developing")}`}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="w-2.5 h-24 rounded-full bg-[var(--dv-surface)] flex items-end overflow-hidden p-0">
                    <div
                      className={cn(
                        "w-full rounded-full transition-opacity group-hover:opacity-85",
                        item.id === "multimodal"
                          ? "bg-[#0866FF]"
                          : item.ready
                            ? "bg-[#38C677]"
                            : "bg-[#FBBF24]",
                      )}
                      style={{ height: `${item.heightPct}%` }}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="w-1 h-1 rounded-full bg-[var(--dv-text)] opacity-45" />
                    <span className="font-mono-num text-[10.5px] font-semibold text-[var(--dv-text)] group-hover:text-[var(--dv-primary)]">
                      {item.short}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Card 3: Bottom Wide Card (Modeled directly after "Analyzes" 4-column card) */}
        <section className="rounded-[12px] border border-[var(--dv-border)] bg-[var(--dv-card)] shadow-[var(--dv-shadow-sm)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
              {lang === "tr" ? "Klinik Analiz Modülleri" : "Clinical Analyzes"}
            </h2>
            <button
              type="button"
              onClick={() => go("/history")}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--dv-text-secondary)] hover:text-[var(--dv-primary)] cursor-pointer"
            >
              <span>{lang === "tr" ? "Tümü" : "More"}</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {analyzesStrip.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => go(item.to)}
                className="group text-left rounded-[12px] p-2.5 -m-1 hover:bg-[var(--dv-surface)] transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center gap-2 text-[11px] text-[var(--dv-text-secondary)]">
                  <span className="w-5 h-5 rounded-[6px] bg-[var(--dv-surface-soft)] text-[var(--dv-primary)] flex items-center justify-center shrink-0">
                    <ModuleIconById id={item.iconId} size={12} />
                  </span>
                  <span className="truncate">{item.date}</span>
                </div>
                <div className="text-[13.5px] font-bold text-[var(--dv-text)] group-hover:text-[var(--dv-primary)] truncate">
                  {item.title}
                </div>
                <div className="text-[11.5px] text-[var(--dv-text-secondary)] truncate">{item.sub}</div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* RIGHT TALL WHITE PANEL (4 cols — modeled directly after the "Reminder" vertical panel) */}
      <aside className="xl:col-span-4 rounded-[12px] border border-[var(--dv-border)] bg-[var(--dv-card)] shadow-[var(--dv-shadow-sm)] p-5 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.recentWorkflowsTitle}</h2>
            <button
              type="button"
              onClick={() => go("/patients")}
              className="text-[12px] font-semibold text-[var(--dv-primary)] hover:underline cursor-pointer"
            >
              {t("patients.title")}
            </button>
          </div>

          {charts.length === 0 ? (
            <EmptyState
              icon={<FolderOpen size={22} />}
              title={t("home.empty")}
              description={t("patients.empty")}
              action={
                <Button variant="primary" size="sm" onClick={() => go("/intraoral")}>
                  {t("intra.ws.addImage")}
                </Button>
              }
            />
          ) : (
            <>
              {/* Group 1: Active Workflow Items (Today style) */}
              <div className="space-y-2.5">
                <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                  {lang === "tr" ? "Aktif İncelemeler" : "Active Workflows"}
                </div>

                {/* Soft Ice-Blue Item 1: Intraoral */}
                <button
                  type="button"
                  onClick={() => go("/intraoral")}
                  className="w-full text-left rounded-[12px] bg-[var(--dv-surface-soft)] hover:bg-[var(--dv-primary-soft)] p-3.5 flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-[10px] bg-[var(--dv-card)] text-[var(--dv-primary)] flex items-center justify-center shadow-[var(--dv-shadow-sm)] shrink-0">
                    <ModuleIconById id="intraoral" size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[var(--dv-text)] truncate">
                      {t("mod.intraoralTitle")}
                    </div>
                    <div className="text-[11.5px] text-[var(--dv-text-secondary)] truncate">
                      {selectedChart?.chartCode ?? "SYN-014"} · {t("intra.ws.view.front")}
                    </div>
                  </div>
                </button>

                {/* Soft Ice-Blue Item 2: Panoramic */}
                <button
                  type="button"
                  onClick={() => go("/xray")}
                  className="w-full text-left rounded-[12px] bg-[var(--dv-surface-soft)] hover:bg-[var(--dv-primary-soft)] p-3.5 flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-[10px] bg-[var(--dv-card)] text-[var(--dv-primary)] flex items-center justify-center shadow-[var(--dv-shadow-sm)] shrink-0">
                    <ModuleIconById id="panoramic" size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[var(--dv-text)] truncate">
                      {t("mod.panoramicTitle")}
                    </div>
                    <div className="text-[11.5px] text-[var(--dv-text-secondary)] truncate">
                      {selectedChart?.chartCode ?? "SYN-014"} · {t("xray.qualityGood")}
                    </div>
                  </div>
                </button>

                {/* Signature Highlighted Blue Card (Modeled after "Dr. Elva Hughes" card) */}
                {selectedChart ? (
                  <div
                    onClick={() => {
                      setActiveChartId(selectedChart.id);
                      go(`/patients/${selectedChart.id}`);
                    }}
                    className="rounded-[14px] bg-[var(--dv-primary)] text-white p-4 shadow-[0_10px_24px_rgba(26,117,255,0.28)] cursor-pointer space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-[10px] bg-white/20 flex items-center justify-center font-mono-num text-[12px] font-bold shrink-0">
                          {selectedChart.chartCode.replace("SYN-", "#")}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-bold truncate">{selectedChart.displayLabel}</div>
                          <div className="text-[11.5px] text-white/85 truncate">
                            {synFinding ? `FDI ${synFinding.fdi} · ${t("findings.caries")}` : t("patients.statusActive")}
                          </div>
                        </div>
                      </div>
                      <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                        <ArrowRight size={12} />
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-white/90 font-mono-num">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={11} />
                        <span>{selectedChart.lastExamOn}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} />
                        <span>{selectedChart.birthYear}</span>
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Group 2: Remaining Synthetic Records (Yesterday style) */}
              <div className="space-y-2.5 pt-1">
                <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                  {lang === "tr" ? "Diğer Kayıtlar ve Rapor" : "Other Charts & Report"}
                </div>

                {charts
                  .filter((c) => c.id !== selectedChart?.id)
                  .map((chart) => (
                    <div
                      key={chart.id}
                      onClick={() => setActiveChartId(chart.id)}
                      className="rounded-[12px] bg-[var(--dv-surface-soft)] hover:bg-[var(--dv-primary-soft)] p-3.5 cursor-pointer space-y-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-[8px] bg-[var(--dv-card)] text-[var(--dv-primary)] flex items-center justify-center font-mono-num text-[10.5px] font-bold shadow-[var(--dv-shadow-sm)] shrink-0">
                            {chart.chartCode.replace("SYN-", "#")}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold text-[var(--dv-text)] truncate">
                              {chart.displayLabel}
                            </div>
                            <div className="text-[11px] text-[var(--dv-text-secondary)]">
                              {chart.archived ? t("patients.archivedBadge") : t("patients.statusActive")}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveChartId(chart.id);
                            go(`/patients/${chart.id}`);
                          }}
                          className="text-[11px] font-semibold text-[var(--dv-primary)] hover:underline shrink-0 cursor-pointer"
                        >
                          {t("mod.open")}
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-[var(--dv-text-secondary)] font-mono-num pl-10">
                        <Calendar size={11} />
                        <span>{chart.lastExamOn}</span>
                      </div>
                    </div>
                  ))}

                <button
                  type="button"
                  onClick={() => go("/report")}
                  className="w-full text-left rounded-[12px] bg-[var(--dv-surface-soft)] hover:bg-[var(--dv-primary-soft)] p-3.5 flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-[9px] bg-[var(--dv-card)] text-[var(--dv-primary)] flex items-center justify-center shadow-[var(--dv-shadow-sm)] shrink-0">
                    <FileText size={16} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-[var(--dv-text)] truncate">{t("nav.combined")}</div>
                    <div className="text-[11px] text-[var(--dv-text-secondary)] truncate">
                      {synFinding ? `FDI ${synFinding.fdi} · ${t("report.aligned")}` : t("report.noResultsAvailable")}
                    </div>
                  </div>
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-[11px] text-[var(--dv-text-secondary)] leading-relaxed pt-3 border-t border-[var(--dv-border-subtle)]">
          {t("home.disclaimer")}
        </p>
      </aside>
    </div>
  );
}

export function ModuleStatusPage({ moduleId }: { moduleId: string }) {
  const { t, go } = usePreview();
  const mod = MODULES.find((m) => m.id === moduleId) ?? MODULES[0];
  const isReady = mod.status === "ready";

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[var(--dv-text)]">{t(mod.titleKey)}</h1>
          <p className="mt-1 text-[12px] text-[var(--dv-text-secondary)]">{t(mod.descKey)}</p>
        </div>
        <span
          className={cn(
            "text-[12px] font-semibold whitespace-nowrap",
            isReady ? "text-[var(--dv-low)]" : "text-[var(--dv-medium)]",
          )}
        >
          {isReady ? t("mod.ready") : t("mod.developing")}
        </span>
      </div>

      <div className="rounded-[12px] border border-[var(--dv-border)] bg-[var(--dv-card)] shadow-[var(--dv-shadow-sm)] p-5 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-[12px] bg-[var(--dv-surface-soft)] text-[var(--dv-primary)] flex items-center justify-center shrink-0">
            <ModuleIconById id={mod.id} size={22} />
          </div>
          <div className="space-y-1">
            <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
              {isReady ? t("mod.ready") : t("mod.developing")}
            </h2>
            <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">
              {isReady ? t("report.subtitle") : t("home.devNotice")}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--dv-border-subtle)] flex flex-wrap items-center gap-2.5">
          {mod.id === "multimodal" ? (
            <>
              <Button variant="primary" onClick={() => go("/report")}>
                <Layers size={14} />
                <span>{t("nav.combined")}</span>
              </Button>
              <Button variant="secondary" onClick={() => go("/intraoral")}>
                {t("mod.intraoralTitle")}
              </Button>
              <Button variant="secondary" onClick={() => go("/xray")}>
                {t("mod.panoramicTitle")}
              </Button>
            </>
          ) : (
            <>
              <Button variant="primary" onClick={() => go("/xray")}>
                {t("mod.panoramicTitle")}
              </Button>
              <Button variant="secondary" onClick={() => go("/intraoral")}>
                {t("mod.intraoralTitle")}
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={() => go("/")}>
            {t("nav.home")}
          </Button>
        </div>
      </div>
    </div>
  );
}
