import { Building2, FileImage, FileText, FolderOpen, Lock, Search, ShieldAlert, UserCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { BrandMark } from "../components/icons/DentalIcons";
import {
  Button,
  Card,
  EmptyState,
  SectionHeader,
  StatusText,
  UnderlineTabs,
  cn,
} from "../components/ui/DesignPrimitives";
import { usePreview } from "../preview/context";
import { CATEGORIES, readSyntheticHistoryRecords, VIEW_TYPES } from "../preview/fixtures";

export function HistoryPage() {
  const { lang, fill, t, copy, go, setActiveChartId } = usePreview();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "xray" | "intraoral">("all");
  const [reviewFilter, setReviewFilter] = useState<"all" | "reviewed" | "pending">("all");

  const allRows = useMemo(() => readSyntheticHistoryRecords(fill), [fill]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter((row) => {
      if (typeFilter !== "all" && row.modality !== typeFilter) return false;
      if (reviewFilter === "reviewed" && row.pending > 0) return false;
      if (reviewFilter === "pending" && row.pending === 0) return false;
      if (!q) return true;
      return (
        row.chartCode.toLowerCase().includes(q) ||
        row.subLabelTr.toLowerCase().includes(q) ||
        row.subLabelEn.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q)
      );
    });
  }, [allRows, query, typeFilter, reviewFilter]);

  return (
    <div className="space-y-3.5">
      <SectionHeader
        title={t("history.title")}
        description={
          lang === "tr"
            ? "Tamamlanan görüntü analizleri, inceleme durumları ve rapor erişimi."
            : "Examination analysis records, review statuses, and direct report access."
        }
        actions={
          <div className="flex items-center gap-2">
            {fill === "populated" ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </span>
            ) : null}
            <Button variant="secondary" size="sm" onClick={() => go("/intraoral")}>
              {t("history.newIntraoral")}
            </Button>
            <Button variant="primary" size="sm" onClick={() => go("/xray")}>
              {t("history.newPano")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: t("history.statTotal"), value: allRows.length },
          { label: t("history.statFindings"), value: allRows.reduce((s, r) => s + r.count, 0) },
          { label: t("history.statPending"), value: allRows.reduce((s, r) => s + r.pending, 0) },
          { label: t("history.statMissing"), value: 0 },
        ].map((s) => (
          <Card key={s.label} className="px-4 py-3">
            <div className="text-[12px] text-[var(--dv-text-secondary)]">{s.label}</div>
            <div className="mt-0.5 font-mono-num text-[16px] font-bold text-[var(--dv-text)]">{s.value}</div>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="px-4 pt-2.5 border-b border-[var(--dv-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <UnderlineTabs
            ariaLabel={t("history.colType")}
            value={typeFilter}
            onChange={setTypeFilter}
            className="border-b-0"
            items={[
              { id: "all", label: t("history.filterAll"), count: allRows.length },
              { id: "xray", label: t("history.filterXray"), count: allRows.filter((r) => r.modality === "xray").length },
              { id: "intraoral", label: t("history.filterIntra"), count: allRows.filter((r) => r.modality === "intraoral").length },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2 pb-2">
            <select
              value={reviewFilter}
              onChange={(e) => setReviewFilter(e.target.value as "all" | "reviewed" | "pending")}
              aria-label={t("history.colReview")}
              className="h-8 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] font-medium text-[var(--dv-text)]"
            >
              <option value="all">{copy.histFilterReviewAll}</option>
              <option value="reviewed">{copy.histFilterReviewed}</option>
              <option value="pending">{copy.histFilterPending}</option>
            </select>

            <label className="relative w-full sm:w-64">
              <Search size={13.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dv-text-secondary)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("history.search")}
                className="w-full h-8 pl-8.5 pr-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] text-[var(--dv-text)]"
              />
            </label>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<FolderOpen size={22} />}
              title={t("history.empty")}
              description={t("history.privacyNote")}
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button variant="primary" size="sm" onClick={() => go("/xray")}>
                    {t("history.newPano")}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => go("/intraoral")}>
                    {t("history.newIntraoral")}
                  </Button>
                </div>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[var(--dv-surface-soft)] border-b border-[var(--dv-border)] text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                  <th className="py-2.5 px-4">{t("history.colType")}</th>
                  <th className="py-2.5 px-4">{t("patients.tableChart")}</th>
                  <th className="py-2.5 px-4">{t("history.colDate")}</th>
                  <th className="py-2.5 px-4">{t("history.colCount")}</th>
                  <th className="py-2.5 px-4">{t("history.colReview")}</th>
                  <th className="py-2.5 px-4">{t("history.colImage")}</th>
                  <th className="py-2.5 px-4 text-right">{t("history.colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dv-border-subtle)]">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-[var(--dv-surface-soft)] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-[7px] bg-[var(--dv-surface-soft)] border border-[var(--dv-border)] flex items-center justify-center text-[var(--dv-primary)] shrink-0">
                          <FileImage size={14} />
                        </span>
                        <div>
                          <div className="text-[14px] font-semibold text-[var(--dv-text)]">
                            {row.modality === "xray" ? t("history.panoramic") : t("history.intraoral")}
                          </div>
                          <div className="text-[12px] text-[var(--dv-text-secondary)]">
                            {lang === "tr" ? row.subLabelTr : row.subLabelEn}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveChartId(row.chartId);
                          go(`/patients/${row.chartId}`);
                        }}
                        className="font-mono-num text-[12px] font-semibold text-[var(--dv-primary)] hover:underline cursor-pointer"
                      >
                        {row.chartCode}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono-num text-[12px] text-[var(--dv-text-secondary)]">{row.date}</td>
                    <td className="py-3 px-4 font-mono-num text-[14px] font-bold text-[var(--dv-text)]">{row.count}</td>
                    <td className="py-3 px-4">
                      <div className="space-y-0.5">
                        <StatusText tone={row.pending === 0 ? "ready" : "medium"}>
                          {row.pending === 0 ? copy.histFilterReviewed : copy.histFilterPending}
                        </StatusText>
                        <div className="text-[12px] text-[var(--dv-text-secondary)]">
                          {t("history.reviewSummary", { a: row.accepted, r: row.rejected, p: row.pending })}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusText tone="ready">{t("history.imageReady")}</StatusText>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {row.hasReport ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setActiveChartId(row.chartId);
                              go("/report");
                            }}
                          >
                            <FileText size={13} />
                            <span>{t("nav.combined")}</span>
                          </Button>
                        ) : null}
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setActiveChartId(row.chartId);
                            go(row.modality === "xray" ? "/xray" : "/intraoral");
                          }}
                        >
                          {t("history.open")}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <p className="text-[12px] text-[var(--dv-text-secondary)]">{t("history.privacyNote")}</p>
    </div>
  );
}

type SettingsTab = "account" | "appearance" | "reports" | "privacy";

export function SettingsPage() {
  const {
    lang,
    theme,
    t,
    copy,
    patch,
    sidebarCollapsed,
    setSidebarCollapsed,
    threshold,
    setThreshold,
    overlayDefault,
    setOverlayDefault,
    intraoralViewDefault,
    setIntraoralViewDefault,
    intraoralCloseUpDefault,
    setIntraoralCloseUpDefault,
    enabledIntraoralCats,
    toggleIntraoralCat,
    reportIncludeFdi,
    setReportIncludeFdi,
    reportIncludeUnassigned,
    setReportIncludeUnassigned,
    reportOrientation,
    setReportOrientation,
  } = usePreview();

  const [tab, setTab] = useState<SettingsTab>("appearance");

  return (
    <div className="max-w-4xl space-y-3.5">
      <SectionHeader title={t("settings.title")} description={t("settings.lead")} />

      <Card className="overflow-hidden">
        <div className="px-4 pt-3 border-b border-[var(--dv-border)]">
          <UnderlineTabs
            ariaLabel={t("settings.title")}
            value={tab}
            onChange={setTab}
            className="border-b-0"
            items={[
              { id: "appearance", label: copy.setTabAppearance },
              { id: "reports", label: copy.setTabReports },
              { id: "account", label: copy.setTabAccount },
              { id: "privacy", label: copy.setTabPrivacy },
            ]}
          />
        </div>

        <div className="p-5 space-y-4">
          {tab === "appearance" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-2.5">
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("settings.language")}</h2>
                  <p className="text-[12px] text-[var(--dv-text-secondary)]">
                    {lang === "tr" ? "Platform arayüz dili tercihi." : "Primary workstation interface language."}
                  </p>
                  <div className="flex gap-2">
                    {(["tr", "en"] as const).map((code) => (
                      <Button
                        key={code}
                        variant={lang === code ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => patch({ lang: code })}
                      >
                        {code === "en" ? t("common.english") : t("common.turkish")}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-2.5">
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                    {lang === "tr" ? "Görünüm Teması" : "Appearance Theme"}
                  </h2>
                  <p className="text-[12px] text-[var(--dv-text-secondary)]">
                    {lang === "tr" ? "Açık klinik veya koyu radyoloji modu." : "Light clinical or dark radiology workstation theme."}
                  </p>
                  <div className="flex gap-2">
                    <Button variant={theme === "light" ? "primary" : "secondary"} size="sm" onClick={() => patch({ theme: "light" })}>
                      {copy.themeLight}
                    </Button>
                    <Button variant={theme === "dark" ? "primary" : "secondary"} size="sm" onClick={() => patch({ theme: "dark" })}>
                      {copy.themeDark}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-4">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <div className="text-[14px] font-semibold text-[var(--dv-text)]">{copy.setSidebarDefault}</div>
                    <div className="text-[12px] text-[var(--dv-text-secondary)]">
                      {lang === "tr"
                        ? "Geniş görüntüleme alanı için kenar çubuğunu simge moduna geçirir."
                        : "Switches sidebar to icon-only mode for wider imaging viewports."}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={sidebarCollapsed}
                    onChange={(e) => setSidebarCollapsed(e.target.checked)}
                    className="w-4 h-4 accent-[var(--dv-primary)]"
                  />
                </label>
              </div>
            </div>
          ) : tab === "reports" ? (
            <div className="space-y-4">
              {/* Report Preview Layout Preferences */}
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-3">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.setReportPrefsTitle}</h2>
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-[13px] font-medium text-[var(--dv-text)]">{copy.setReportIncludeFdi}</span>
                  <input
                    type="checkbox"
                    checked={reportIncludeFdi}
                    onChange={(e) => setReportIncludeFdi(e.target.checked)}
                    className="w-4 h-4 accent-[var(--dv-primary)]"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-[13px] font-medium text-[var(--dv-text)]">{copy.setReportIncludeUnassigned}</span>
                  <input
                    type="checkbox"
                    checked={reportIncludeUnassigned}
                    onChange={(e) => setReportIncludeUnassigned(e.target.checked)}
                    className="w-4 h-4 accent-[var(--dv-primary)]"
                  />
                </label>
                <div className="pt-2 border-t border-[var(--dv-border)] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[var(--dv-text)]">{copy.setReportOrientation}</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={reportOrientation === "portrait" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setReportOrientation("portrait")}
                    >
                      {copy.setPortrait}
                    </Button>
                    <Button
                      variant={reportOrientation === "landscape" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setReportOrientation("landscape")}
                    >
                      {copy.setLandscape}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Supported Panoramic / Detection Display Preferences */}
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("settings.threshold")}</h2>
                  <span className="font-mono-num text-[16px] font-bold text-[var(--dv-primary)]">
                    {Math.round(threshold * 100)}%
                  </span>
                </div>
                <p className="text-[12px] text-[var(--dv-text-secondary)]">{t("settings.thresholdHint")}</p>
                <input
                  type="range"
                  min={0.25}
                  max={0.9}
                  step={0.01}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full accent-[var(--dv-primary)]"
                />
                <label className="pt-3 border-t border-[var(--dv-border)] flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-[13px] font-medium text-[var(--dv-text)]">{t("settings.overlay")}</span>
                  <input
                    type="checkbox"
                    checked={overlayDefault}
                    onChange={(e) => setOverlayDefault(e.target.checked)}
                    className="w-4 h-4 accent-[var(--dv-primary)]"
                  />
                </label>
              </div>

              {/* Supported Intraoral Preferences */}
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-4 space-y-3.5">
                <div>
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("settings.intraAnalysis")}</h2>
                  <p className="mt-0.5 text-[12px] text-[var(--dv-text-secondary)]">{t("settings.intraAnalysisLead")}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-[13px] font-semibold text-[var(--dv-text)]">{t("settings.intraViewDefault")}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {VIEW_TYPES.map((id) => (
                      <Button
                        key={id}
                        variant={intraoralViewDefault === id ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => setIntraoralViewDefault(id)}
                      >
                        {t(`intra.ws.view.${id}`)}
                      </Button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-[13px] font-medium text-[var(--dv-text)]">{t("settings.intraCloseUpDefault")}</span>
                  <input
                    type="checkbox"
                    checked={intraoralCloseUpDefault}
                    onChange={(e) => setIntraoralCloseUpDefault(e.target.checked)}
                    className="w-4 h-4 accent-[var(--dv-primary)]"
                  />
                </label>

                <div className="space-y-2 pt-2 border-t border-[var(--dv-border-subtle)]">
                  <p className="text-[13px] font-semibold text-[var(--dv-text)]">{t("settings.intraCategories")}</p>
                  <ul className="space-y-1.5">
                    {CATEGORIES.map((cat) => (
                      <li
                        key={cat.id}
                        className="flex items-center justify-between px-3 py-2 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[13px]"
                      >
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!cat.enabled}
                            checked={cat.enabled && enabledIntraoralCats.includes(cat.id)}
                            onChange={() => toggleIntraoralCat(cat.id)}
                            className="accent-[var(--dv-primary)]"
                          />
                          <span className={cn(!cat.enabled && "text-[var(--dv-text-secondary)]")}>
                            {t(`intra.ws.cat.${cat.id}`)}
                          </span>
                        </label>
                        <StatusText tone={cat.enabled ? "ready" : "developing"}>
                          {cat.enabled ? t("intra.ws.ready") : t("intra.ws.planned")}
                        </StatusText>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : tab === "account" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <UserCircle size={17} className="text-[var(--dv-primary)]" />
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.setAccountSection}</h2>
                </div>
                <dl className="divide-y divide-[var(--dv-border-subtle)] text-[13px]">
                  <div className="py-2 flex items-center justify-between gap-2">
                    <dt className="text-[12px] text-[var(--dv-text-secondary)]">{lang === "tr" ? "Hekim" : "Clinician"}</dt>
                    <dd className="font-semibold text-[var(--dv-text)]">Dr. Ahmet Kaya (Önizleme)</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <dt className="text-[12px] text-[var(--dv-text-secondary)]">{lang === "tr" ? "Rol" : "Role"}</dt>
                    <dd className="text-[var(--dv-text)]">{lang === "tr" ? "Diş Hekimi (Sentetik)" : "Dentist (Synthetic)"}</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <dt className="text-[12px] text-[var(--dv-text-secondary)]">{lang === "tr" ? "Oturum" : "Session"}</dt>
                    <dd className="font-mono-num text-[12px] text-[var(--dv-primary)]">{copy.signInBlocked}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Building2 size={17} className="text-[var(--dv-primary)]" />
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.setClinicSection}</h2>
                </div>
                <dl className="divide-y divide-[var(--dv-border-subtle)] text-[13px]">
                  <div className="py-2 flex items-center justify-between gap-2">
                    <dt className="text-[12px] text-[var(--dv-text-secondary)]">{lang === "tr" ? "Klinik Adı" : "Clinic Name"}</dt>
                    <dd className="font-semibold text-[var(--dv-text)]">DentalVision Klinik Önizleme</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <dt className="text-[12px] text-[var(--dv-text-secondary)]">{lang === "tr" ? "FDI Standardı" : "Charting Standard"}</dt>
                    <dd className="font-mono-num text-[12px] text-[var(--dv-text)]">ISO 3950 (FDI)</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <dt className="text-[12px] text-[var(--dv-text-secondary)]">{lang === "tr" ? "Çalışma Modu" : "Runtime Mode"}</dt>
                    <dd className="text-[12px] text-[var(--dv-text-secondary)]">{copy.banner}</dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-2">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("settings.about")}</h2>
                <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">{t("settings.aboutBody")}</p>
              </div>

              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert size={16} className="text-[var(--dv-primary)]" />
                  <h3 className="text-[14px] font-bold text-[var(--dv-text)]">{copy.setNotOperationalTitle}</h3>
                </div>
                <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">{copy.setNotOperationalBody}</p>
              </div>

              <p className="text-[12px] text-[var(--dv-text-secondary)]">{t("history.privacyNote")}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export function LoginPage() {
  const { lang, theme, t, copy, go, patch } = usePreview();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[var(--dv-surface)] flex items-center justify-center p-4">
      <Card elevated className="w-full max-w-md p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark size={30} />
            <div>
              <div className="text-[14px] font-bold text-[var(--dv-text)]">DentalVision AI</div>
              <div className="text-[12px] text-[var(--dv-text-secondary)]">{copy.brandSubtitle}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="sm" onClick={() => patch({ lang: lang === "tr" ? "en" : "tr" })}>
              {lang === "tr" ? "EN" : "TR"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => patch({ theme: theme === "light" ? "dark" : "light" })}>
              {theme === "light" ? copy.themeDark : copy.themeLight}
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-[22px] font-bold text-[var(--dv-text)] flex items-center gap-2">
            <Lock size={18} className="text-[var(--dv-primary)]" />
            <span>{t("login.title")}</span>
          </h1>
          <p className="text-[12px] text-[var(--dv-text-secondary)]">{t("login.lead")}</p>
        </div>

        <form
          className="space-y-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(copy.signInBlocked);
          }}
        >
          <label className="block space-y-1">
            <span className="text-[12px] font-medium text-[var(--dv-text)]">{t("login.username")}</span>
            <input
              name="username"
              autoComplete="off"
              defaultValue="synthetic"
              className="w-full h-9 px-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface)] text-[13px]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] font-medium text-[var(--dv-text)]">{t("login.password")}</span>
            <input
              name="password"
              type="password"
              autoComplete="off"
              className="w-full h-9 px-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface)] text-[13px]"
            />
          </label>
          <Button type="submit" variant="primary" className="w-full">
            {t("login.submit")}
          </Button>
          {message ? (
            <p role="status" className="text-[12px] text-[var(--dv-text-secondary)] bg-[var(--dv-surface)] border border-[var(--dv-border)] rounded-[8px] p-2.5">
              {message}
            </p>
          ) : null}
        </form>

        <div className="pt-3 border-t border-[var(--dv-border-subtle)] flex items-center justify-between text-[12px]">
          <span className="text-[var(--dv-text-secondary)]">{copy.banner}</span>
          <button type="button" onClick={() => go("/")} className="font-semibold text-[var(--dv-primary)] hover:underline cursor-pointer shrink-0">
            {t("nav.home")}
          </button>
        </div>
      </Card>
    </div>
  );
}
