import { Calendar, FolderOpen, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { DentalFdiChart } from "../components/analysis/DentalFdiChart";
import {
  Button,
  Card,
  EmptyState,
  SectionHeader,
  UnderlineTabs,
  cn,
} from "../components/ui/DesignPrimitives";
import { usePreview } from "../preview/context";
import { FDI_LOWER, FDI_UPPER, type TreatmentStage } from "../preview/fixtures";

export function TreatmentPlanPage() {
  const {
    lang,
    fill,
    t,
    copy,
    activeChartId,
    treatmentItems,
    addTreatmentItem,
    updateTreatmentStage,
    updateTreatmentNote,
    removeTreatmentItem,
  } = usePreview();

  const [selectedFdi, setSelectedFdi] = useState<string | null>(null);
  const [stageFilter, setStageFilter] = useState<"all" | TreatmentStage>("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newFdi, setNewFdi] = useState("16");
  const [newProc, setNewProc] = useState("");
  const [newStage, setNewStage] = useState<TreatmentStage>("planned");
  const [newDate, setNewDate] = useState("2026-04-02");
  const [newFollowup, setNewFollowup] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState("");

  const handleSelectFdi = (fdi: string | null) => {
    setSelectedFdi(fdi);
    if (fdi) setNewFdi(fdi);
  };

  const items = useMemo(() => {
    if (fill === "empty") return [];
    return treatmentItems.filter((item) => {
      if (selectedFdi && item.fdi !== selectedFdi) return false;
      if (stageFilter !== "all" && item.stage !== stageFilter) return false;
      return true;
    });
  }, [fill, treatmentItems, selectedFdi, stageFilter]);

  const counts = useMemo(() => {
    const base = fill === "empty" ? [] : treatmentItems;
    return {
      all: base.length,
      planned: base.filter((i) => i.stage === "planned").length,
      in_progress: base.filter((i) => i.stage === "in_progress").length,
      completed: base.filter((i) => i.stage === "completed").length,
      followup: base.filter((i) => i.stage === "followup").length,
    };
  }, [fill, treatmentItems]);

  const upcomingAppointments = useMemo(() => {
    if (fill === "empty") return [];
    return [...treatmentItems]
      .filter((i) => i.stage !== "completed")
      .sort((a, b) => a.appointmentDate.localeCompare(b.appointmentDate));
  }, [fill, treatmentItems]);

  const completionPct = counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const stageLabel = (stage: TreatmentStage) => {
    if (stage === "planned") return copy.trtStagePlanned;
    if (stage === "in_progress") return copy.trtStageActive;
    if (stage === "completed") return copy.trtStageCompleted;
    return copy.trtStageFollowup;
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProc.trim()) return;
    addTreatmentItem({
      synthetic: true,
      id: `trt-${Date.now()}`,
      chartId: activeChartId ?? "syn-chart-014",
      fdi: newFdi,
      procedureTr: newProc.trim(),
      procedureEn: newProc.trim(),
      stage: newStage,
      appointmentDate: newDate,
      followupStatusTr: newFollowup.trim() || "Hekim tarafından planlandı",
      followupStatusEn: newFollowup.trim() || "Scheduled by physician",
      notesTr: newNotes.trim() || "Hekim klinik notu.",
      notesEn: newNotes.trim() || "Physician clinical note.",
      enteredBy: "Dr. A. Kaya (Önizleme)",
    });
    setNewProc("");
    setNewFollowup("");
    setNewNotes("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-3.5">
      <SectionHeader
        title={copy.trtTitle}
        description={copy.trtSubtitle}
        actions={
          <div className="flex items-center gap-2">
            {fill === "populated" ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </span>
            ) : null}
            <Button
              variant="primary"
              size="sm"
              disabled={fill === "empty"}
              onClick={() => setShowAddForm((v) => !v)}
            >
              <Plus size={13.5} />
              <span>{copy.trtAddProcedure}</span>
            </Button>
          </div>
        }
      />

      {/* Physician Control Boundary Banner */}
      <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] px-4 py-2.5 flex items-center gap-2.5 text-[12px] text-[var(--dv-text-secondary)]">
        <ShieldAlert size={15} className="text-[var(--dv-primary)] shrink-0" />
        <span>{copy.trtPhysicianControlNotice}</span>
      </div>

      {/* Progress Overview Strip + Progress Bar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[14px] font-bold text-[var(--dv-text)]">{copy.trtProgressTitle}</h2>
          <span className="font-mono-num text-[12px] font-semibold text-[var(--dv-primary)]">
            {counts.completed} / {counts.all} ({completionPct}%)
          </span>
        </div>

        <div className="h-2 rounded-full bg-[var(--dv-surface)] overflow-hidden flex">
          {counts.all > 0 ? (
            <>
              <div
                className="bg-[var(--dv-low)] h-full transition-all"
                style={{ width: `${(counts.completed / counts.all) * 100}%` }}
              />
              <div
                className="bg-[var(--dv-primary)] h-full transition-all"
                style={{ width: `${(counts.in_progress / counts.all) * 100}%` }}
              />
              <div
                className="bg-[var(--dv-medium)] h-full transition-all"
                style={{ width: `${(counts.followup / counts.all) * 100}%` }}
              />
            </>
          ) : null}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {[
            { label: copy.trtStagePlanned, value: counts.planned, tone: "text-[var(--dv-text)]" },
            { label: copy.trtStageActive, value: counts.in_progress, tone: "text-[var(--dv-primary)]" },
            { label: copy.trtStageFollowup, value: counts.followup, tone: "text-[var(--dv-medium)]" },
            { label: copy.trtStageCompleted, value: counts.completed, tone: "text-[var(--dv-low)]" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] px-3.5 py-2.5"
            >
              <div className="text-[12px] text-[var(--dv-text-secondary)]">{stat.label}</div>
              <div className={cn("mt-0.5 font-mono-num text-[16px] font-bold", stat.tone)}>{stat.value}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Add Physician Procedure Form */}
      {showAddForm ? (
        <Card className="p-4">
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
            <label className="block space-y-1">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">FDI</span>
              <select
                value={newFdi}
                onChange={(e) => setNewFdi(e.target.value)}
                className="w-full h-8.5 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] font-mono-num text-[12px]"
              >
                <option value="Genel">{lang === "tr" ? "Genel" : "General"}</option>
                {[...FDI_UPPER, ...FDI_LOWER].map((f) => (
                  <option key={f} value={f}>
                    FDI {f}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">
                {lang === "tr" ? "Hekim İşlemi" : "Physician Procedure"}
              </span>
              <input
                value={newProc}
                onChange={(e) => setNewProc(e.target.value)}
                placeholder={lang === "tr" ? "Örn: Endodontik kontrol" : "e.g. Endodontic evaluation"}
                className="w-full h-8.5 px-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[13px]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">
                {lang === "tr" ? "Aşama" : "Stage"}
              </span>
              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as TreatmentStage)}
                className="w-full h-8.5 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px]"
              >
                <option value="planned">{copy.trtStagePlanned}</option>
                <option value="in_progress">{copy.trtStageActive}</option>
                <option value="followup">{copy.trtStageFollowup}</option>
                <option value="completed">{copy.trtStageCompleted}</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">
                {lang === "tr" ? "Randevu" : "Appointment"}
              </span>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full h-8.5 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] font-mono-num text-[12px]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">
                {lang === "tr" ? "Takip Durumu" : "Follow-up Status"}
              </span>
              <input
                value={newFollowup}
                onChange={(e) => setNewFollowup(e.target.value)}
                placeholder={lang === "tr" ? "Örn: 2 hafta kontrol" : "e.g. 2-week recall"}
                className="w-full h-8.5 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px]"
              />
            </label>

            <label className="block space-y-1 sm:col-span-4">
              <span className="text-[12px] font-semibold text-[var(--dv-text)]">
                {lang === "tr" ? "Klinik Notlar" : "Clinical Notes"}
              </span>
              <input
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder={lang === "tr" ? "Hekim işlem ve takip notu..." : "Physician procedure and follow-up note..."}
                className="w-full h-8.5 px-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[13px]"
              />
            </label>

            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" variant="primary" size="sm" className="flex-1" disabled={!newProc.trim()}>
                {lang === "tr" ? "İşlemi Ekle" : "Add Procedure"}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>
                {copy.close}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {fill === "empty" ? (
        <EmptyState
          icon={<FolderOpen size={22} />}
          title={t("patients.empty")}
          description={copy.trtPhysicianControlNotice}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
          {/* Left: Interactive Odontogram + Appointment Schedule */}
          <div className="xl:col-span-5 space-y-3.5">
            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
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
                findings={treatmentItems
                  .filter((it) => it.fdi !== "Genel")
                  .map((it) => ({ fdi: it.fdi, findingKey: it.stage === "completed" ? "filling" : "caries" }))}
                selectedFdi={selectedFdi}
                onSelectFdi={handleSelectFdi}
                neutralNote={copy.neutralNotHealthy}
              />
            </Card>

            {/* Appointment Planning Schedule Card */}
            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.trtUpcomingAppts}</h2>
                <span className="font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                  {upcomingAppointments.length}
                </span>
              </div>
              {upcomingAppointments.length === 0 ? (
                <p className="text-[12px] text-[var(--dv-text-secondary)]">
                  {lang === "tr" ? "Planlı yaklaşan randevu yok." : "No upcoming appointments scheduled."}
                </p>
              ) : (
                <ul className="divide-y divide-[var(--dv-border-subtle)]">
                  {upcomingAppointments.map((appt) => (
                    <li key={appt.id} className="py-2 flex items-center justify-between gap-2 text-[12px]">
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--dv-text)] truncate">
                          {appt.fdi === "Genel" ? appt.fdi : `FDI ${appt.fdi}`} ·{" "}
                          {lang === "tr" ? appt.procedureTr : appt.procedureEn}
                        </div>
                        <div className="text-[var(--dv-text-secondary)]">
                          {lang === "tr" ? appt.followupStatusTr : appt.followupStatusEn}
                        </div>
                      </div>
                      <span className="font-mono-num font-semibold text-[var(--dv-primary)] shrink-0">
                        {appt.appointmentDate}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Right: Treatment Items List with Underline Stage Tabs */}
          <Card className="xl:col-span-7 overflow-hidden">
            <div className="px-4 pt-3 border-b border-[var(--dv-border)]">
              <UnderlineTabs
                ariaLabel={copy.trtTitle}
                value={stageFilter}
                onChange={setStageFilter}
                className="border-b-0"
                items={[
                  { id: "all", label: lang === "tr" ? "Tümü" : "All", count: counts.all },
                  { id: "planned", label: copy.trtStagePlanned, count: counts.planned },
                  { id: "in_progress", label: copy.trtStageActive, count: counts.in_progress },
                  { id: "followup", label: copy.trtStageFollowup, count: counts.followup },
                  { id: "completed", label: copy.trtStageCompleted, count: counts.completed },
                ]}
              />
            </div>

            <div className="p-4">
              {items.length === 0 ? (
                <div className="py-8 text-center text-[12px] text-[var(--dv-text-secondary)]">
                  {t("intra.ws.emptyFindings")}
                </div>
              ) : (
                <ul className="divide-y divide-[var(--dv-border)] rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)]">
                  {items.map((item) => {
                    const isEditing = editingNoteId === item.id;
                    return (
                      <li key={item.id} className="p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono-num text-[12px] font-bold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-primary)]">
                              {item.fdi === "Genel" ? item.fdi : `FDI ${item.fdi}`}
                            </span>
                            <span className="text-[14px] font-semibold text-[var(--dv-text)]">
                              {lang === "tr" ? item.procedureTr : item.procedureEn}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <select
                              value={item.stage}
                              onChange={(e) => updateTreatmentStage(item.id, e.target.value as TreatmentStage)}
                              aria-label={stageLabel(item.stage)}
                              className={cn(
                                "h-7.5 px-2.5 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] font-semibold cursor-pointer",
                                item.stage === "completed" ? "text-[var(--dv-low)]" : "text-[var(--dv-primary)]",
                              )}
                            >
                              <option value="planned">{copy.trtStagePlanned}</option>
                              <option value="in_progress">{copy.trtStageActive}</option>
                              <option value="followup">{copy.trtStageFollowup}</option>
                              <option value="completed">{copy.trtStageCompleted}</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removeTreatmentItem(item.id)}
                              aria-label={copy.trtRemoveItem}
                              title={copy.trtRemoveItem}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] text-[var(--dv-text-secondary)] hover:text-[var(--dv-high)] hover:bg-[var(--dv-surface-soft)] cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <input
                              value={editingNoteDraft}
                              onChange={(e) => setEditingNoteDraft(e.target.value)}
                              className="flex-1 h-8 px-2.5 rounded-[7px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] text-[var(--dv-text)]"
                            />
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                updateTreatmentNote(item.id, editingNoteDraft.trim() || item.notesTr);
                                setEditingNoteId(null);
                              }}
                            >
                              {lang === "tr" ? "Kaydet" : "Save"}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setEditingNoteId(null)}>
                              {copy.close}
                            </Button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--dv-text-secondary)]">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNoteId(item.id);
                                setEditingNoteDraft(lang === "tr" ? item.notesTr : item.notesEn);
                              }}
                              className="text-left hover:text-[var(--dv-text)] cursor-pointer"
                              title={lang === "tr" ? "Notu düzenle" : "Edit clinical note"}
                            >
                              {lang === "tr" ? item.notesTr : item.notesEn}
                            </button>
                            <div className="inline-flex items-center gap-2.5 font-mono-num shrink-0">
                              <span>{item.enteredBy}</span>
                              <span className="inline-flex items-center gap-1 text-[var(--dv-text)]">
                                <Calendar size={12} className="text-[var(--dv-primary)]" />
                                <span>{item.appointmentDate}</span>
                              </span>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
