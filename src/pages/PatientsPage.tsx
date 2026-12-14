import {
  Archive,
  ArrowLeft,
  ArrowLeftRight,
  Calendar,
  Check,
  Clock,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Search,
  Stethoscope,
  UserCheck,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DentalFdiChart } from "../components/analysis/DentalFdiChart";
import {
  Button,
  Card,
  EmptyState,
  SectionHeader,
  StatusText,
  UnderlineTabs,
  cn,
} from "../components/ui/DesignPrimitives";
import { findingLabel } from "../i18n/catalog";
import { usePreview } from "../preview/context";
import {
  FINDING_COLOR_CSS,
  readSyntheticAuditRecords,
  readSyntheticChart,
  readSyntheticCharts,
  readSyntheticHistoryRecords,
  readSyntheticMultimodalRows,
  readSyntheticPatientVisits,
  type ReviewStatus,
  type SyntheticChart,
} from "../preview/fixtures";

type SortKey = "recent" | "name" | "birth" | "exams";
type ProfileTab = "overview" | "medical" | "timeline" | "images" | "reviewed" | "treatment";

export function PatientsPage() {
  const {
    lang,
    fill,
    t,
    copy,
    go,
    activeChartId,
    setActiveChartId,
    customCharts,
    archivedOverrides,
    addSyntheticChart,
    toggleArchiveChart,
  } = usePreview();

  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"active" | "archived" | "all">("active");
  const [sortBy, setSortBy] = useState<SortKey>("recent");
  const [showRegister, setShowRegister] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newBirthYear, setNewBirthYear] = useState("1989");
  const [newSex, setNewSex] = useState<"F" | "M">("F");
  const [newNotes, setNewNotes] = useState("");

  const charts = useMemo(() => {
    const base = readSyntheticCharts(fill);
    const merged = fill === "empty" ? customCharts : [...customCharts, ...base];
    return merged.map((c) => ({
      ...c,
      archived: archivedOverrides[c.id] ?? c.archived,
    }));
  }, [fill, customCharts, archivedOverrides]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = charts.filter((row) => {
      if (filterMode === "active" && row.archived) return false;
      if (filterMode === "archived" && !row.archived) return false;
      if (!q) return true;
      return (
        row.displayLabel.toLowerCase().includes(q) ||
        row.chartCode.toLowerCase().includes(q) ||
        String(row.birthYear).includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.displayLabel.localeCompare(b.displayLabel);
      if (sortBy === "birth") return b.birthYear - a.birthYear;
      if (sortBy === "exams") return b.examCount - a.examCount;
      return b.lastExamOn.localeCompare(a.lastExamOn);
    });
  }, [charts, query, filterMode, sortBy]);

  const counts = useMemo(
    () => ({
      all: charts.length,
      active: charts.filter((c) => !c.archived).length,
      archived: charts.filter((c) => c.archived).length,
    }),
    [charts],
  );

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newLabel.trim();
    if (!cleanName) return;
    const codeNum = 17 + customCharts.length;
    const today = new Date().toISOString().slice(0, 10);
    addSyntheticChart({
      synthetic: true,
      id: `syn-chart-0${codeNum}`,
      chartCode: `SYN-0${codeNum}`,
      displayLabel: cleanName,
      birthYear: Number(newBirthYear) || 1990,
      sex: newSex,
      registeredOn: today,
      lastExamOn: today,
      archived: false,
      notes:
        newNotes.trim() ||
        (lang === "tr" ? "Önizleme oturumunda eklenen sentetik kayıt." : "Synthetic preview registration."),
      examCount: 0,
      imageCount: 0,
      runCount: 0,
      reportCount: 0,
    });
    setNewLabel("");
    setNewNotes("");
    setShowRegister(false);
  };

  return (
    <div className="space-y-3.5">
      <SectionHeader
        title={t("patients.title")}
        description={t("patients.lead")}
        actions={
          <div className="flex items-center gap-2">
            {fill === "populated" ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </span>
            ) : null}
            <Button variant="secondary" size="sm" onClick={() => setShowRegister((v) => !v)}>
              <Plus size={13.5} />
              <span>{copy.patNewBtn}</span>
            </Button>
            <Button variant="primary" size="sm" onClick={() => go("/intraoral")}>
              <span>{t("mod.intraoralTitle")}</span>
            </Button>
          </div>
        }
      />

      {/* Local Preview Patient Registration Panel */}
      {showRegister ? (
        <Card className="p-4">
          <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">{t("patients.tableName")}</span>
              <input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder={lang === "tr" ? "Örn: Sentetik Vaka SYN-017" : "e.g. Synthetic Chart SYN-017"}
                className="w-full h-8.5 px-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[13px] text-[var(--dv-text)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">{t("patients.tableBirthYear")}</span>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={1920}
                  max={2024}
                  value={newBirthYear}
                  onChange={(e) => setNewBirthYear(e.target.value)}
                  className="w-full h-8.5 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] font-mono-num text-[13px] text-[var(--dv-text)]"
                />
                <select
                  value={newSex}
                  onChange={(e) => setNewSex(e.target.value as "F" | "M")}
                  aria-label="Sex"
                  className="h-8.5 px-2 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] text-[var(--dv-text)]"
                >
                  <option value="F">F</option>
                  <option value="M">M</option>
                </select>
              </div>
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">
                {lang === "tr" ? "Klinik Not (İsteğe Bağlı)" : "Clinical Note (Optional)"}
              </span>
              <input
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder={lang === "tr" ? "İlk muayene özeti..." : "Initial intake summary..."}
                className="w-full h-8.5 px-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[13px] text-[var(--dv-text)]"
              />
            </label>
            <div className="flex items-center gap-2">
              <Button type="submit" variant="primary" size="sm" className="flex-1" disabled={!newLabel.trim()}>
                {lang === "tr" ? "Kaydet" : "Save"}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowRegister(false)}>
                {copy.close}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {/* Underline Filter Tabs + Search & Sort */}
      <Card className="overflow-hidden">
        <div className="px-4 pt-2.5 border-b border-[var(--dv-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <UnderlineTabs
            ariaLabel={t("patients.title")}
            value={filterMode}
            onChange={setFilterMode}
            className="border-b-0"
            items={[
              { id: "active", label: t("patients.statusActive"), count: counts.active },
              { id: "archived", label: t("patients.archivedBadge"), count: counts.archived },
              { id: "all", label: lang === "tr" ? "Tümü" : "All", count: counts.all },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2 pb-2">
            <label className="relative w-full sm:w-64">
              <Search size={13.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dv-text-secondary)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("patients.search")}
                aria-label={t("patients.search")}
                className="w-full h-8 pl-8.5 pr-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] text-[var(--dv-text)] placeholder:text-[var(--dv-text-secondary)]"
              />
            </label>

            <div className="inline-flex items-center gap-1.5 text-[12px]">
              <span className="text-[var(--dv-text-secondary)]">{copy.patSortLabel}:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label={copy.patSortLabel}
                className="h-8 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] font-medium text-[var(--dv-text)]"
              >
                <option value="recent">{copy.patSortRecent}</option>
                <option value="name">{copy.patSortName}</option>
                <option value="birth">{copy.patSortBirth}</option>
                <option value="exams">{copy.patSortExams}</option>
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<FolderOpen size={22} />}
              title={t("patients.empty")}
              description={t("patients.lead")}
              action={
                <Button variant="primary" size="sm" onClick={() => setShowRegister(true)}>
                  <Plus size={13.5} />
                  <span>{copy.patNewBtn}</span>
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                  <th className="py-2.5 px-4">{t("patients.tableName")}</th>
                  <th className="py-2.5 px-4">{t("patients.tableChart")}</th>
                  <th className="py-2.5 px-4">{t("patients.tableBirthYear")}</th>
                  <th className="py-2.5 px-4">{copy.patSortExams}</th>
                  <th className="py-2.5 px-4">{copy.patSortRecent}</th>
                  <th className="py-2.5 px-4">{t("patients.tableStatus")}</th>
                  <th className="py-2.5 px-4 text-right">{t("patients.tableActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dv-border-subtle)] text-[13px]">
                {filtered.map((row) => {
                  const isActiveContext = activeChartId === row.id;
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        "hover:bg-[var(--dv-surface-soft)] transition-colors",
                        isActiveContext && "bg-[var(--dv-primary-soft)]/45",
                      )}
                    >
                      <td className="py-3 px-4 font-semibold text-[var(--dv-text)]">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChartId(row.id);
                            go(`/patients/${row.id}`);
                          }}
                          className="hover:text-[var(--dv-primary)] hover:underline cursor-pointer text-left text-[14px] font-semibold"
                        >
                          {row.displayLabel}
                        </button>
                      </td>
                      <td className="py-3 px-4 font-mono-num text-[12px] text-[var(--dv-primary)] font-semibold">
                        {row.chartCode}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                        {row.birthYear} · {row.sex}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-[12px] text-[var(--dv-text)]">
                        {row.examCount} / {row.reportCount} {lang === "tr" ? "rapor" : "rep"}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                        {row.lastExamOn}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText tone={row.archived ? "neutral" : "ready"}>
                          {row.archived ? t("patients.archivedBadge") : t("patients.statusActive")}
                        </StatusText>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setActiveChartId(row.id);
                              go(`/patients/${row.id}`);
                            }}
                          >
                            {t("patients.openProfile")}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setActiveChartId(row.id);
                              go("/consultation");
                            }}
                          >
                            {t("nav.consultation")}
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setActiveChartId(row.id);
                              go(`/patients/${row.id}/compare`);
                            }}
                          >
                            <ArrowLeftRight size={13} />
                            <span>{t("patient.compareStart")}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={row.archived ? copy.patRestoreAction : copy.patArchiveAction}
                            onClick={() => toggleArchiveChart(row.id, row.archived)}
                          >
                            {row.archived ? <RotateCcw size={13} /> : <Archive size={13} />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export function PatientPage({ patientId }: { patientId: string }) {
  const {
    lang,
    fill,
    t,
    copy,
    go,
    setActiveChartId,
    customCharts,
    archivedOverrides,
    findingReviews,
    treatmentItems,
  } = usePreview();

  const [tab, setTab] = useState<ProfileTab>("overview");
  const [selectedFdi, setSelectedFdi] = useState<string | null>(fill === "populated" ? "16" : null);

  const patient: SyntheticChart | null = useMemo(() => {
    if (fill === "empty") return null;
    const found =
      customCharts.find((c) => c.id === patientId) ??
      readSyntheticChart(patientId) ??
      readSyntheticCharts("populated")[0] ??
      null;
    if (!found) return null;
    return { ...found, archived: archivedOverrides[found.id] ?? found.archived };
  }, [fill, customCharts, archivedOverrides, patientId]);

  const visits = useMemo(() => readSyntheticPatientVisits(fill), [fill]);
  const examRecords = useMemo(() => readSyntheticHistoryRecords(fill), [fill]);
  const multimodalRows = useMemo(() => readSyntheticMultimodalRows(fill), [fill]);
  const auditRows = useMemo(() => readSyntheticAuditRecords(fill), [fill]);

  const selectedToothFindings = useMemo(
    () => (selectedFdi ? multimodalRows.filter((r) => r.fdi === selectedFdi) : multimodalRows),
    [multimodalRows, selectedFdi],
  );

  const selectedToothTreatments = useMemo(
    () => (selectedFdi ? treatmentItems.filter((it) => it.fdi === selectedFdi) : treatmentItems.slice(0, 2)),
    [treatmentItems, selectedFdi],
  );

  if (!patient) {
    return (
      <div className="space-y-3.5">
        <SectionHeader
          title={t("patient.profilePageTitle")}
          actions={
            <Button variant="secondary" size="sm" onClick={() => go("/patients")}>
              <ArrowLeft size={14} />
              <span>{t("patients.title")}</span>
            </Button>
          }
        />
        <EmptyState
          icon={<FolderOpen size={22} />}
          title={t("patients.empty")}
          action={
            <Button variant="secondary" size="sm" onClick={() => go("/patients")}>
              {t("patients.title")}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Patient Information Header */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--dv-text-secondary)]">
              <button
                type="button"
                onClick={() => go("/patients")}
                className="inline-flex items-center gap-1 hover:text-[var(--dv-text)] cursor-pointer"
              >
                <ArrowLeft size={13} />
                <span>{t("patients.title")}</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-mono-num text-[var(--dv-primary)] font-semibold">{patient.chartCode}</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </span>
            </div>

            <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[var(--dv-text)]">
              {patient.displayLabel}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-[12px] text-[var(--dv-text-secondary)] font-mono-num">
              <span>{t("patients.tableBirthYear")}: {patient.birthYear} ({patient.sex})</span>
              <span aria-hidden="true">·</span>
              <span>{t("patients.tableRegistered")}: {patient.registeredOn}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.patSortRecent}: {patient.lastExamOn}</span>
              <span aria-hidden="true">·</span>
              <StatusText tone={patient.archived ? "neutral" : "ready"}>
                {patient.archived ? t("patients.archivedBadge") : t("patients.statusActive")}
              </StatusText>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setActiveChartId(patient.id);
                go("/consultation");
              }}
            >
              <Stethoscope size={13.5} />
              <span>{t("nav.consultation")}</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setActiveChartId(patient.id);
                go(`/patients/${patient.id}/compare`);
              }}
            >
              <ArrowLeftRight size={13.5} />
              <span>{t("patient.compareStart")}</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setActiveChartId(patient.id);
                go("/intraoral");
              }}
            >
              <UserCheck size={13.5} />
              <span>{t("mod.intraoralTitle")}</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Main Profile Workspace with Underline Tabs */}
      <Card className="overflow-hidden">
        <div className="px-4 pt-3 border-b border-[var(--dv-border)]">
          <UnderlineTabs
            ariaLabel={t("patient.profilePageTitle")}
            value={tab}
            onChange={setTab}
            className="border-b-0"
            items={[
              { id: "overview", label: t("patient.tab.overview") },
              { id: "medical", label: copy.patMedicalHistory },
              { id: "timeline", label: copy.patTimeline, count: visits.length },
              { id: "images", label: copy.patImagesReports, count: patient.imageCount },
              { id: "reviewed", label: copy.patReviewedFindings, count: auditRows.length },
              { id: "treatment", label: copy.patTreatmentFollowup, count: treatmentItems.length },
            ]}
          />
        </div>

        <div className="p-4">
          {tab === "overview" ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              <div className="xl:col-span-8 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: t("patient.tab.exams"), val: patient.examCount },
                    { label: t("patient.tab.images"), val: patient.imageCount },
                    { label: t("patient.tab.analysis"), val: patient.runCount },
                    { label: t("patient.tab.reports"), val: patient.reportCount },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] px-3.5 py-2.5"
                    >
                      <div className="text-[12px] text-[var(--dv-text-secondary)]">{stat.label}</div>
                      <div className="mt-0.5 font-mono-num text-[16px] font-bold text-[var(--dv-text)]">{stat.val}</div>
                    </div>
                  ))}
                </div>

                {/* Interactive Odontogram inside Patient Profile */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("xray.ws.chart")}</h2>
                    {selectedFdi ? (
                      <button
                        type="button"
                        onClick={() => setSelectedFdi(null)}
                        className="text-[12px] font-semibold text-[var(--dv-primary)] hover:underline cursor-pointer"
                      >
                        {t("intra.scopeClear")} (FDI {selectedFdi})
                      </button>
                    ) : null}
                  </div>
                  <DentalFdiChart
                    lang={lang}
                    findings={multimodalRows.map((r) => ({ fdi: r.fdi, findingKey: r.findingKey }))}
                    selectedFdi={selectedFdi}
                    onSelectFdi={setSelectedFdi}
                    neutralNote={copy.neutralNotHealthy}
                  />
                </div>
              </div>

              <div className="xl:col-span-4 space-y-3">
                {/* Selected Tooth Clinical Context */}
                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[14px] font-bold text-[var(--dv-text)]">
                      {selectedFdi ? `${copy.patSelectedToothDetail} — FDI ${selectedFdi}` : copy.patSelectedToothDetail}
                    </h2>
                    <span className="font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                      {selectedToothFindings.length}
                    </span>
                  </div>
                  {selectedToothFindings.length === 0 ? (
                    <p className="text-[12px] text-[var(--dv-text-secondary)]">
                      {lang === "tr"
                        ? "Seçili diş için kayıtlı bulgu yok. Nötr durum klinik sağlık anlamına gelmez."
                        : "No recorded findings for the selected tooth. Neutral status does not imply clinical health."}
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {selectedToothFindings.map((r) => (
                        <li
                          key={r.id}
                          className="rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] px-3 py-2 flex items-center justify-between gap-2 text-[12px]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: FINDING_COLOR_CSS[r.findingKey] ?? "var(--color-finding-unknown)" }}
                            />
                            <span className="font-semibold text-[var(--dv-text)] truncate">
                              {findingLabel(lang, r.findingKey)}
                            </span>
                          </div>
                          <span className="font-mono-num text-[var(--dv-primary)] shrink-0">
                            {r.fdi ? `FDI ${r.fdi}` : "—"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {selectedToothTreatments.length > 0 ? (
                    <div className="pt-2 border-t border-[var(--dv-border-subtle)] space-y-1">
                      <div className="text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                        {copy.patTreatmentFollowup}
                      </div>
                      {selectedToothTreatments.map((tr) => (
                        <div key={tr.id} className="text-[12px] text-[var(--dv-text)] flex items-center justify-between gap-2">
                          <span className="truncate">{lang === "tr" ? tr.procedureTr : tr.procedureEn}</span>
                          <span className="font-mono-num text-[var(--dv-text-secondary)] shrink-0">{tr.appointmentDate}</span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3.5 space-y-1.5">
                  <h3 className="text-[14px] font-bold text-[var(--dv-text)]">{t("patient.tab.overview")}</h3>
                  <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">{patient.notes}</p>
                </div>

                <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-3.5 space-y-2">
                  <h3 className="text-[14px] font-bold text-[var(--dv-text)]">{t("patient.tab.followup")}</h3>
                  <div className="flex items-center gap-2 text-[12px] font-semibold text-[var(--dv-text)]">
                    <Calendar size={13.5} className="text-[var(--dv-primary)]" />
                    <span className="font-mono-num">2026-04-15</span>
                  </div>
                  <p className="text-[12px] text-[var(--dv-text-secondary)]">
                    {lang === "tr" ? "Sentetik kontrol muayenesi" : "Synthetic follow-up examination"}
                  </p>
                  <Button variant="secondary" size="sm" className="w-full" onClick={() => go("/treatment-plan")}>
                    {t("nav.treatment")}
                  </Button>
                </div>
              </div>
            </div>
          ) : tab === "medical" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-2.5">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                  {lang === "tr" ? "Sistemik Anamnez (Sentetik)" : "Medical Anamnesis (Synthetic)"}
                </h2>
                <dl className="divide-y divide-[var(--dv-border-subtle)] text-[13px]">
                  {[
                    {
                      k: lang === "tr" ? "Bilinen İlaç Alerjisi" : "Known Drug Allergies",
                      v: lang === "tr" ? "Bildirilmedi" : "None reported",
                    },
                    {
                      k: lang === "tr" ? "Kronik Sistemik Durum" : "Chronic Systemic Conditions",
                      v: lang === "tr" ? "Yok (Önizleme)" : "None (Preview)",
                    },
                    {
                      k: lang === "tr" ? "Düzenli İlaç Kullanımı" : "Regular Medication",
                      v: lang === "tr" ? "Bildirilmedi" : "None reported",
                    },
                    {
                      k: lang === "tr" ? "Kanama / Pıhtılaşma Öyküsü" : "Bleeding / Coagulation History",
                      v: lang === "tr" ? "Normal beyan" : "Normal reported",
                    },
                  ].map((item) => (
                    <div key={item.k} className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[12px] text-[var(--dv-text-secondary)]">{item.k}</dt>
                      <dd className="text-[13px] font-semibold text-[var(--dv-text)]">{item.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-4 space-y-2.5">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                  {lang === "tr" ? "Dental Geçmiş Özeti (Sentetik)" : "Dental History Summary (Synthetic)"}
                </h2>
                <dl className="divide-y divide-[var(--dv-border-subtle)] text-[13px]">
                  {[
                    {
                      k: lang === "tr" ? "Önceki Restoratif İşlem" : "Prior Restorations",
                      v: lang === "tr" ? "FDI 36 mevcut dolgu" : "FDI 36 existing filling",
                    },
                    {
                      k: lang === "tr" ? "Güncel Klinik Odak" : "Current Clinical Focus",
                      v: lang === "tr" ? "Sağ üst arka bölge hassasiyeti" : "Upper right posterior sensitivity",
                    },
                    {
                      k: lang === "tr" ? "Periodontal Bakım Sıklığı" : "Periodontal Recall Interval",
                      v: lang === "tr" ? "6 aylık rutin kontrol" : "6-month routine recall",
                    },
                    {
                      k: lang === "tr" ? "Son Radyografi Tarihi" : "Last Radiograph Date",
                      v: "2026-03-01 (OPG)",
                    },
                  ].map((item) => (
                    <div key={item.k} className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[12px] text-[var(--dv-text-secondary)]">{item.k}</dt>
                      <dd className="text-[13px] font-semibold text-[var(--dv-text)]">{item.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          ) : tab === "timeline" ? (
            <div className="space-y-5">
              {/* Visit Timeline */}
              <div className="space-y-2.5">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                  {lang === "tr" ? "Klinik Ziyaret Zaman Çizelgesi" : "Clinical Visit Timeline"}
                </h2>
                <ul className="divide-y divide-[var(--dv-border)] rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)]">
                  {visits.map((v) => (
                    <li key={v.id} className="p-3.5 flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Clock size={13.5} className="text-[var(--dv-primary)]" />
                          <span className="font-mono-num text-[12px] font-semibold text-[var(--dv-primary)]">{v.date}</span>
                          <span className="text-[14px] font-semibold text-[var(--dv-text)]">
                            {lang === "tr" ? v.typeTr : v.typeEn}
                          </span>
                          <span className="text-[12px] text-[var(--dv-text-secondary)]">· {v.physician}</span>
                        </div>
                        <p className="text-[12px] text-[var(--dv-text-secondary)] pl-5">
                          {lang === "tr" ? v.summaryTr : v.summaryEn}
                        </p>
                      </div>
                      {v.modality !== "consultation" ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => go(v.modality === "panoramic" ? "/xray" : "/intraoral")}
                        >
                          {t("mod.open")}
                        </Button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Examination History Table */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.patExamHistoryTitle}</h2>
                  <Button variant="ghost" size="sm" onClick={() => go("/history")}>
                    {t("nav.history")}
                  </Button>
                </div>
                <div className="overflow-x-auto rounded-[10px] border border-[var(--dv-border)]">
                  <table className="w-full min-w-[600px] text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[var(--dv-surface-soft)] border-b border-[var(--dv-border)] text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                        <th className="py-2.5 px-4">{t("history.colType")}</th>
                        <th className="py-2.5 px-4">{t("history.colDate")}</th>
                        <th className="py-2.5 px-4">{t("history.colCount")}</th>
                        <th className="py-2.5 px-4">{t("history.colReview")}</th>
                        <th className="py-2.5 px-4 text-right">{t("history.colActions")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--dv-border-subtle)]">
                      {examRecords
                        .filter((rec) => rec.chartId === patient.id || rec.chartId === "syn-chart-014")
                        .slice(0, 3)
                        .map((rec) => (
                          <tr key={rec.id} className="hover:bg-[var(--dv-surface-soft)]">
                            <td className="py-2.5 px-4 font-semibold text-[var(--dv-text)]">
                              {lang === "tr" ? rec.subLabelTr : rec.subLabelEn}
                            </td>
                            <td className="py-2.5 px-4 font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                              {rec.date}
                            </td>
                            <td className="py-2.5 px-4 font-mono-num font-bold text-[var(--dv-text)]">{rec.count}</td>
                            <td className="py-2.5 px-4 text-[12px] text-[var(--dv-text-secondary)]">
                              {t("history.reviewSummary", { a: rec.accepted, r: rec.rejected, p: rec.pending })}
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => go(rec.modality === "xray" ? "/xray" : "/intraoral")}
                              >
                                {t("history.open")}
                              </Button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : tab === "images" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("patient.imageArchiveSection")}</h2>
                <Button variant="secondary" size="sm" onClick={() => go("/report")}>
                  <FileText size={13} />
                  <span>{t("nav.combined")}</span>
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: "syn-img-intra", label: t("mod.intraoralTitle"), date: "2026-03-02", to: "/intraoral" },
                  { id: "syn-img-pano", label: t("mod.panoramicTitle"), date: "2026-03-01", to: "/xray" },
                ].map((img) => (
                  <div
                    key={img.id}
                    className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3.5 space-y-3"
                  >
                    <div className="h-28 rounded-[8px] border border-dashed border-[var(--dv-border)] bg-[var(--dv-card)] flex flex-col items-center justify-center text-center px-3">
                      <ImageIcon size={18} className="text-[var(--dv-primary)] mb-1" />
                      <span className="text-[12px] font-semibold text-[var(--dv-text)]">{copy.awaitingImage}</span>
                      <span className="text-[12px] text-[var(--dv-text-secondary)]">{copy.filmMark}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[var(--dv-text)] truncate">{img.label}</div>
                        <div className="font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                          {img.id} · {img.date}
                        </div>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => go(img.to)}>
                        {t("mod.open")}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === "reviewed" ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.patReviewedFindings}</h2>
                <Button variant="secondary" size="sm" onClick={() => go("/audit")}>
                  {t("nav.audit")}
                </Button>
              </div>
              <ul className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border)] bg-[var(--dv-card)]">
                {auditRows.map((row) => {
                  const status = (findingReviews[row.detectionId] ?? row.defaultStatus) as ReviewStatus;
                  return (
                    <li key={row.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: FINDING_COLOR_CSS[row.findingKey] ?? "var(--color-finding-unknown)" }}
                        />
                        <span className="text-[14px] font-semibold text-[var(--dv-text)]">
                          {findingLabel(lang, row.findingKey)}
                        </span>
                        <span className="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text)]">
                          {row.fdi ? `FDI ${row.fdi}` : t("cdss.field.unassigned")}
                        </span>
                        <span className="text-[12px] text-[var(--dv-text-secondary)]">{row.examLabel}</span>
                      </div>

                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[12px] font-semibold",
                          status === "accepted"
                            ? "bg-[var(--dv-low-soft)] text-[var(--dv-low)]"
                            : status === "rejected"
                              ? "bg-[var(--dv-high-soft)] text-[var(--dv-high)]"
                              : "border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)]",
                        )}
                      >
                        {status === "accepted" ? <Check size={11} /> : status === "rejected" ? <X size={11} /> : null}
                        <span>
                          {status === "accepted" ? copy.audAccepted : status === "rejected" ? copy.audRejected : copy.audPending}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.patTreatmentFollowup}</h2>
                <Button variant="primary" size="sm" onClick={() => go("/treatment-plan")}>
                  {t("nav.treatment")}
                </Button>
              </div>
              <ul className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border)] bg-[var(--dv-card)]">
                {treatmentItems.map((item) => (
                  <li key={item.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-primary)]">
                          {item.fdi === "Genel" ? item.fdi : `FDI ${item.fdi}`}
                        </span>
                        <span className="text-[14px] font-semibold text-[var(--dv-text)]">
                          {lang === "tr" ? item.procedureTr : item.procedureEn}
                        </span>
                      </div>
                      <div className="text-[12px] text-[var(--dv-text-secondary)]">
                        {item.appointmentDate} · {lang === "tr" ? item.followupStatusTr : item.followupStatusEn}
                      </div>
                    </div>
                    <span className="text-[12px] font-semibold text-[var(--dv-primary)]">
                      {item.stage === "planned"
                        ? copy.trtStagePlanned
                        : item.stage === "in_progress"
                          ? copy.trtStageActive
                          : item.stage === "completed"
                            ? copy.trtStageCompleted
                            : copy.trtStageFollowup}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
