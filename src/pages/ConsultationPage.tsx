import { CheckCircle2, ChevronLeft, ChevronRight, Maximize2, Minimize2, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DentalFdiChart } from "../components/analysis/DentalFdiChart";
import { Button, Card, EmptyState, SectionHeader, UnderlineTabs, cn } from "../components/ui/DesignPrimitives";
import { EmptyClinicalViewer } from "../components/ui/EmptyClinicalViewer";
import { findingLabel } from "../i18n/catalog";
import { usePreview } from "../preview/context";
import {
  FINDING_COLOR_CSS,
  readSyntheticChart,
  readSyntheticMultimodalRows,
} from "../preview/fixtures";

const PATIENT_FRIENDLY_COPY: Record<
  string,
  {
    trTitle: string;
    enTitle: string;
    trExplain: string;
    enExplain: string;
    trNext: string;
    enNext: string;
  }
> = {
  caries: {
    trTitle: "Diş Minesinde / Dentinde Çürük Alanı",
    enTitle: "Tooth Enamel / Dentin Decay Area",
    trExplain:
      "Hekiminiz tarafından onaylanan bu bölgede diş dokusunda çürük tespit edilmiştir. Erken dönemde değerlendirilmesi dişin doğal yapısının korunmasına yardımcı olur.",
    enExplain:
      "Your dentist confirmed a cavity area on this tooth. Addressing it early helps preserve the natural tooth structure and prevents deeper discomfort.",
    trNext: "Hekiminizle dolgu seçenekleri ve bakım önerileri hakkında görüşebilirsiniz.",
    enNext: "Discuss conservative filling options and daily care steps with your dentist.",
  },
  filling: {
    trTitle: "Mevcut Diş Dolgusu",
    enTitle: "Existing Dental Restoration",
    trExplain:
      "Bu dişte daha önce yapılmış bir dolgu bulunmaktadır. Hekiminiz dolgunun kenar uyumunu ve çevresindeki diş dokusunu inceleyip onayladı.",
    enExplain:
      "This tooth has an existing dental filling that your dentist reviewed to verify its margins and surrounding enamel stability.",
    trNext: "Rutin kontrollerde dolgunun dayanıklılığı takip edilmeye devam edilir.",
    enNext: "Continue routine checkups to keep the restoration sealed and comfortable.",
  },
  impacted: {
    trTitle: "Gömülü / Sürme Takibi Gereken Diş",
    enTitle: "Impacted Tooth Position Review",
    trExplain:
      "Bu dişin çene kemiği içindeki konumu ve komşu dişlerle ilişkisi hekiminiz tarafından yakından değerlendirilmektedir.",
    enExplain:
      "The position of this tooth within the jaw and its relation to neighboring teeth is being monitored by your dentist.",
    trNext: "Hekiminiz periyodik takip veya ileri değerlendirme hakkında bilgi paylaşacaktır.",
    enNext: "Your dentist will share whether periodic monitoring or further evaluation is recommended.",
  },
  gingivitis: {
    trTitle: "Diş Eti Hassasiyeti / Kızarıklık",
    enTitle: "Gum Margin Irritation",
    trExplain:
      "Bu diş çevresindeki diş eti hattında hekiminiz tarafından değerlendirilen hassasiyet gözlenmiştir.",
    enExplain:
      "Your dentist noted mild irritation along the gum line around this tooth during examination.",
    trNext: "Düzenli fırçalama tekniği ve profesyonel temizlik seçeneklerini konuşabilirsiniz.",
    enNext: "Review gentle brushing technique and professional hygiene options with your dentist.",
  },
};

export function ConsultationPage() {
  const { lang, fill, t, copy, go, activeChartId, findingReviews } = usePreview();
  const [presentationMode, setPresentationMode] = useState(false);
  const [imageSlotTab, setImageSlotTab] = useState<"intraoral" | "radiograph">("intraoral");

  const chart = activeChartId ? readSyntheticChart(activeChartId) : null;

  // Strictly ONLY physician-approved ("accepted") findings are ever surfaced in Patient Consultation View.
  // Technical AI confidence scores are intentionally excluded.
  const approvedFindings = useMemo(() => {
    if (fill === "empty") return [];
    const rows = readSyntheticMultimodalRows(fill);
    return rows.filter((r) => (findingReviews[r.reviewId] ?? r.defaultReview) === "accepted");
  }, [fill, findingReviews]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedFdi, setSelectedFdi] = useState<string | null>(null);

  useEffect(() => {
    if (approvedFindings.length > 0) {
      setActiveIndex(0);
      setSelectedFdi(approvedFindings[0].fdi);
    } else {
      setSelectedFdi(null);
    }
  }, [approvedFindings]);

  useEffect(() => {
    if (!presentationMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPresentationMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presentationMode]);

  const activeFinding = approvedFindings[activeIndex] ?? null;

  const handleSelectFdi = (fdi: string | null) => {
    setSelectedFdi(fdi);
    if (!fdi) return;
    const idx = approvedFindings.findIndex((f) => f.fdi === fdi);
    if (idx >= 0) setActiveIndex(idx);
  };

  const stepFinding = (dir: -1 | 1) => {
    if (approvedFindings.length === 0) return;
    const next = (activeIndex + dir + approvedFindings.length) % approvedFindings.length;
    setActiveIndex(next);
    setSelectedFdi(approvedFindings[next].fdi);
  };

  const friendly = activeFinding
    ? PATIENT_FRIENDLY_COPY[activeFinding.findingKey] ?? {
        trTitle: findingLabel("tr", activeFinding.findingKey),
        enTitle: findingLabel("en", activeFinding.findingKey),
        trExplain: "Hekiminiz tarafından onaylanmış klinik bulgu.",
        enExplain: "Clinical finding confirmed by your dentist.",
        trNext: "Hekiminizle kişisel bakım ve tedavi seçeneklerini değerlendirin.",
        enNext: "Review personalized care and next steps with your dentist.",
      }
    : null;

  return (
    <div
      className={cn(
        "space-y-3.5",
        presentationMode && "fixed inset-0 z-50 bg-[var(--dv-surface)] p-5 lg:p-8 overflow-y-auto",
      )}
    >
      <SectionHeader
        title={copy.conTitle}
        description={copy.conSubtitle}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[var(--dv-low-soft)] text-[12px] font-semibold text-[var(--dv-low)]">
              <ShieldCheck size={13.5} />
              <span>{copy.conApprovedOnlyBadge}</span>
            </span>
            {fill === "populated" ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {copy.demoDataBadge}
              </span>
            ) : null}
            <Button
              variant={presentationMode ? "primary" : "secondary"}
              size="sm"
              onClick={() => setPresentationMode((v) => !v)}
            >
              {presentationMode ? <Minimize2 size={13.5} /> : <Maximize2 size={13.5} />}
              <span>{presentationMode ? copy.conExitPresent : copy.conPresentMode}</span>
            </Button>
          </div>
        }
      />

      {approvedFindings.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 size={24} />}
          title={copy.conEmptyApproved}
          description={copy.conNoConfidenceNote}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="primary" size="sm" onClick={() => go("/intraoral")}>
                {t("mod.intraoralTitle")}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => go("/audit")}>
                {t("nav.audit")}
              </Button>
            </div>
          }
        />
      ) : (
        <div className={cn("grid grid-cols-1 xl:grid-cols-12 gap-4 items-start", presentationMode && "max-w-[1360px] mx-auto")}>
          {/* Left: Patient-Friendly Odontogram + Empty Clinical Photo / Radiograph Slots */}
          <div className="xl:col-span-7 space-y-3.5">
            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                  {chart ? chart.displayLabel : t("xray.ws.chart")}
                </h2>
                <span className="text-[12px] text-[var(--dv-text-secondary)]">
                  {approvedFindings.length} {lang === "tr" ? "hekim onaylı bulgu" : "physician-approved findings"}
                </span>
              </div>

              <DentalFdiChart
                lang={lang}
                findings={approvedFindings.map((f) => ({ fdi: f.fdi, findingKey: f.findingKey }))}
                selectedFdi={selectedFdi}
                onSelectFdi={handleSelectFdi}
                neutralNote={copy.conNoConfidenceNote}
              />
            </Card>

            {/* Dual Empty Clinical Image Slots (Intraoral / Radiograph) */}
            <Card className="overflow-hidden">
              <div className="px-4 pt-2.5 border-b border-[var(--dv-border)] flex items-center justify-between gap-2">
                <UnderlineTabs
                  ariaLabel={copy.conTitle}
                  value={imageSlotTab}
                  onChange={setImageSlotTab}
                  className="border-b-0"
                  items={[
                    { id: "intraoral", label: copy.conSlotIntraoral },
                    { id: "radiograph", label: copy.conSlotRadiograph },
                  ]}
                />
                <span className="text-[12px] text-[var(--dv-text-secondary)] pb-2">
                  {selectedFdi ? `FDI ${selectedFdi}` : "—"}
                </span>
              </div>
              <div className="p-3">
                <EmptyClinicalViewer
                  key={imageSlotTab}
                  compact
                  minHeightClass="min-h-[240px]"
                  badgeLabel={copy.demoDataBadge}
                  title={imageSlotTab === "intraoral" ? copy.conSlotIntraoral : copy.conSlotRadiograph}
                  hint={
                    lang === "tr"
                      ? "Hastaya açıklama yaparken gerçek ağız içi fotoğrafı veya radyografiyi bu boş alana yükleyebilirsiniz."
                      : "Upload the patient's clinical photograph or radiograph into this empty slot for chairside explanation."
                  }
                />
              </div>
            </Card>
          </div>

          {/* Right: Simplified Patient-Friendly Finding Card + Navigation Stepper */}
          <div className="xl:col-span-5 space-y-3.5">
            {activeFinding && friendly ? (
              <Card className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[12px] font-bold px-2.5 py-1 rounded-[6px] border border-[var(--dv-primary)]/30 bg-[var(--dv-primary-soft)] text-[var(--dv-primary)]">
                    {activeFinding.fdi ? `FDI ${activeFinding.fdi}` : t("cdss.field.unassigned")}
                  </span>
                  <span className="font-mono-num text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                    {activeIndex + 1} / {approvedFindings.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          FINDING_COLOR_CSS[activeFinding.findingKey] ?? "var(--color-finding-unknown)",
                      }}
                    />
                    <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
                      {lang === "tr" ? friendly.trTitle : friendly.enTitle}
                    </h2>
                  </div>

                  <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3.5 space-y-1">
                    <div className="text-[12px] font-semibold text-[var(--dv-text)]">{copy.conWhatItMeans}</div>
                    <p className="text-[13px] text-[var(--dv-text-secondary)] leading-relaxed">
                      {lang === "tr" ? friendly.trExplain : friendly.enExplain}
                    </p>
                  </div>

                  <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] p-3.5 space-y-1">
                    <div className="text-[12px] font-semibold text-[var(--dv-primary)]">{copy.conNextSteps}</div>
                    <p className="text-[13px] text-[var(--dv-text)] leading-relaxed">
                      {lang === "tr" ? friendly.trNext : friendly.enNext}
                    </p>
                  </div>
                </div>

                {/* Clear Finding Navigation */}
                <div className="pt-3 border-t border-[var(--dv-border-subtle)] flex items-center justify-between gap-2">
                  <Button variant="secondary" size="sm" onClick={() => stepFinding(-1)}>
                    <ChevronLeft size={14} />
                    <span>{copy.conPrevFinding}</span>
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => stepFinding(1)}>
                    <span>{copy.conNextFinding}</span>
                    <ChevronRight size={14} />
                  </Button>
                </div>
              </Card>
            ) : null}

            {/* Clean Approved Findings List */}
            <Card className="overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--dv-border)] flex items-center justify-between">
                <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{copy.conApprovedOnlyBadge}</h2>
                <span className="font-mono-num text-[12px] text-[var(--dv-text-secondary)]">
                  {approvedFindings.length}
                </span>
              </div>
              <ul className="divide-y divide-[var(--dv-border-subtle)]">
                {approvedFindings.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setSelectedFdi(item.fdi);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-3 flex items-center justify-between gap-2 transition-colors cursor-pointer",
                          selected ? "bg-[var(--dv-primary-soft)]" : "hover:bg-[var(--dv-surface-soft)]",
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                FINDING_COLOR_CSS[item.findingKey] ?? "var(--color-finding-unknown)",
                            }}
                          />
                          <span className="text-[14px] font-semibold text-[var(--dv-text)] truncate">
                            {findingLabel(lang, item.findingKey)}
                          </span>
                        </div>
                        <span className="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-primary)]">
                          {item.fdi ? `FDI ${item.fdi}` : "—"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>

            <p className="text-[12px] text-[var(--dv-text-secondary)]">{copy.conNoConfidenceNote}</p>
          </div>
        </div>
      )}
    </div>
  );
}
