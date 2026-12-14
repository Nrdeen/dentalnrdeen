import {
  Box,
  Compass,
  FlaskConical,
  Grid2x2,
  Info,
  Layers,
  Play,
  Ruler,
  ScanLine,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import { ModuleIconById } from "../components/icons/DentalIcons";
import { Button, Card, SectionHeader, StatusText, UnderlineTabs, cn } from "../components/ui/DesignPrimitives";
import { EmptyClinicalViewer } from "../components/ui/EmptyClinicalViewer";
import { usePreview } from "../preview/context";
import { FDI_LOWER, FDI_UPPER, MODULES } from "../preview/fixtures";

type RndModuleId = "periapical" | "bitewing" | "cephalometric" | "cbct" | "orthodontic";

export function ResearchWorkspacePage({ moduleId }: { moduleId: RndModuleId }) {
  const { lang, t, copy } = usePreview();
  const mod = MODULES.find((m) => m.id === moduleId) ?? MODULES[2];

  const [periapicalRegion, setPeriapicalRegion] = useState<"molar" | "premolar" | "anterior">("molar");
  const [periapicalTargetFdi, setPeriapicalTargetFdi] = useState<string>("16");
  const [bitewingMode, setBitewingMode] = useState<"bilateral" | "right" | "left">("bilateral");
  const [cephProjection, setCephProjection] = useState<"lateral" | "pa">("lateral");
  const [cbctLayout, setCbctLayout] = useState<"mpr" | "single">("mpr");
  const [cbctPlane, setCbctPlane] = useState<"axial" | "coronal" | "sagittal">("axial");
  const [orthoView, setOrthoView] = useState<"frontal" | "upper_arch" | "lower_arch" | "profile" | "smile">("frontal");

  const panelSpecs: Record<
    RndModuleId,
    {
      badge: string;
      rows: Array<{ labelTr: string; labelEn: string }>;
      disabledTools: Array<{ icon: "ruler" | "compass" | "box" | "scan" | "sliders"; labelTr: string; labelEn: string }>;
      noticeTr: string;
      noticeEn: string;
    }
  > = {
    periapical: {
      badge: "PA · Ar-Ge",
      rows: [
        { labelTr: "Periapikal Lezyon Tespiti", labelEn: "Periapical Lesion Detection" },
        { labelTr: "Kök Kanalı ve Dolgu Değerlendirmesi", labelEn: "Root Canal & Obturation Check" },
        { labelTr: "Alveoler Kemik Desteği", labelEn: "Alveolar Bone Support" },
        { labelTr: "Apeks-Kök Uzunluk Ölçümü", labelEn: "Apex-Root Length Measurement" },
      ],
      disabledTools: [
        { icon: "ruler", labelTr: "Kök Ölçümü", labelEn: "Root Ruler" },
        { icon: "scan", labelTr: "Apeks Odağı", labelEn: "Apex Focus" },
      ],
      noticeTr: "Periapikal yapay zekâ çıkarımı ve apeks ölçümü henüz etkinleştirilmemiştir.",
      noticeEn: "Periapical AI inference and apex measurement are not yet enabled.",
    },
    bitewing: {
      badge: "BW · Ar-Ge",
      rows: [
        { labelTr: "Arayüz Çürük Tespiti", labelEn: "Interproximal Caries Detection" },
        { labelTr: "Restorasyon Kenar Uyumu", labelEn: "Restoration Margin Integrity" },
        { labelTr: "Krestal Kemik Seviyesi", labelEn: "Crestal Bone Level" },
      ],
      disabledTools: [
        { icon: "ruler", labelTr: "Krestal Ölçüm", labelEn: "Crestal Measure" },
        { icon: "scan", labelTr: "Arayüz Katmanı", labelEn: "Interproximal Layer" },
      ],
      noticeTr: "Bitewing arayüz değerlendirme modeli araştırma aşamasındadır; otomatik sonuç üretilmez.",
      noticeEn: "Bitewing interproximal model is in research; no automated results are produced.",
    },
    cephalometric: {
      badge: "CEPH · Ar-Ge",
      rows: [
        { labelTr: "SNA / SNB / ANB Referansları", labelEn: "SNA / SNB / ANB Landmarks" },
        { labelTr: "FMA ve İnsizal Açı Ölçümleri", labelEn: "FMA & Incisor Angle Metrics" },
        { labelTr: "Otomatik Sefalometrik İşaretleme", labelEn: "Automated Cephalometric Landmarking" },
        { labelTr: "Wits & Jarabak Oranları", labelEn: "Wits & Jarabak Ratios" },
      ],
      disabledTools: [
        { icon: "compass", labelTr: "Açı Ölçer", labelEn: "Angle Protractor" },
        { icon: "ruler", labelTr: "Referans Noktaları", labelEn: "Landmarks" },
      ],
      noticeTr: "Otomatik sefalometrik nokta işaretleme ve açı hesaplamaları henüz uygulanmamıştır.",
      noticeEn: "Automated cephalometric landmarking and angular measurements are not implemented.",
    },
    cbct: {
      badge: "CBCT 3B · Ar-Ge",
      rows: [
        { labelTr: "DICOM Hacim Yükleme (Planlı)", labelEn: "DICOM Volume Ingestion (Planned)" },
        { labelTr: "MPR Aksiyel / Koronal / Sagittal Dilim", labelEn: "MPR Axial / Coronal / Sagittal Slices" },
        { labelTr: "3B Kemik & Sinir Kanalı İncelemesi", labelEn: "3D Bone & Nerve Canal Review" },
        { labelTr: "Kesitsel İmplant Ölçümü", labelEn: "Cross-Sectional Implant Measurement" },
      ],
      disabledTools: [
        { icon: "box", labelTr: "3B Hacim", labelEn: "3D Volume" },
        { icon: "sliders", labelTr: "Dilim Kaydırıcı", labelEn: "Slice Scroll" },
        { icon: "ruler", labelTr: "Kemik Ölçümü", labelEn: "Bone Measure" },
      ],
      noticeTr: "DICOM işleme, 3B hacimsel görselleştirme ve CBCT ölçümleri bu sürümde etkin değildir.",
      noticeEn: "DICOM processing, 3D volumetric rendering, and CBCT measurements are not implemented.",
    },
    orthodontic: {
      badge: "ORTHO · Ar-Ge",
      rows: [
        { labelTr: "Ark Formu ve Çapraşıklık İndeksi", labelEn: "Arch Form & Crowding Index" },
        { labelTr: "Overjet / Overbite Ön Değerlendirme", labelEn: "Overjet / Overbite Pre-Assessment" },
        { labelTr: "Oklüzal İlişki Sınıflandırması", labelEn: "Occlusal Relation Classification" },
        { labelTr: "Orta Hat Simetri Kontrolü", labelEn: "Midline Symmetry Check" },
      ],
      disabledTools: [
        { icon: "ruler", labelTr: "Ark Ölçümü", labelEn: "Arch Measure" },
        { icon: "compass", labelTr: "Orta Hat Kılavuzu", labelEn: "Midline Guide" },
      ],
      noticeTr: "Ortodontik analiz algoritmaları geliştirme aşamasındadır; yalnızca önizleme düzeni sunulur.",
      noticeEn: "Orthodontic analysis algorithms are in development; layout preview only.",
    },
  };

  const spec = panelSpecs[moduleId];

  const renderDisabledIcon = (kind: "ruler" | "compass" | "box" | "scan" | "sliders") => {
    if (kind === "ruler") return <Ruler size={12.5} />;
    if (kind === "compass") return <Compass size={12.5} />;
    if (kind === "box") return <Box size={12.5} />;
    if (kind === "scan") return <ScanLine size={12.5} />;
    return <SlidersHorizontal size={12.5} />;
  };

  const disabledToolbarControls = (
    <div className="inline-flex items-center gap-1 pl-1 ml-1 border-l border-[var(--dv-border)]">
      {spec.disabledTools.map((tool, i) => (
        <button
          key={i}
          type="button"
          disabled
          title={copy.rndDisabledNotice}
          className="inline-flex items-center gap-1 h-7 px-2 rounded-[6px] text-[12px] font-medium text-[var(--dv-text-secondary)] opacity-45 cursor-not-allowed"
        >
          {renderDisabledIcon(tool.icon)}
          <span className="hidden md:inline">{lang === "tr" ? tool.labelTr : tool.labelEn}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-3.5">
      <SectionHeader
        title={t(mod.titleKey)}
        description={t(mod.descKey)}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-medium-soft)] text-[12px] font-semibold text-[var(--dv-medium)]">
              <FlaskConical size={13.5} />
              <span>{copy.rndStatusBadge}</span>
            </span>
            <Button variant="primary" size="sm" disabled title={copy.rndDisabledNotice}>
              <Play size={13} />
              <span>{t("intra.ws.start")}</span>
            </Button>
          </div>
        }
      />

      {/* Modality-Specific Compact Toolbar */}
      <Card className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {moduleId === "periapical" ? (
            <>
              <UnderlineTabs
                ariaLabel={t(mod.titleKey)}
                value={periapicalRegion}
                onChange={setPeriapicalRegion}
                className="border-b-0"
                items={[
                  { id: "molar", label: lang === "tr" ? "Molar Bölge" : "Molar Region" },
                  { id: "premolar", label: lang === "tr" ? "Premolar Bölge" : "Premolar Region" },
                  { id: "anterior", label: lang === "tr" ? "Anterior Bölge" : "Anterior Region" },
                ]}
              />
              <label className="inline-flex items-center gap-1.5 text-[12px] text-[var(--dv-text-secondary)]">
                <span>FDI:</span>
                <select
                  value={periapicalTargetFdi}
                  onChange={(e) => setPeriapicalTargetFdi(e.target.value)}
                  className="h-7 px-2 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] font-mono-num text-[12px] font-semibold text-[var(--dv-text)]"
                >
                  {[...FDI_UPPER, ...FDI_LOWER].map((f) => (
                    <option key={f} value={f}>
                      FDI {f}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : moduleId === "bitewing" ? (
            <UnderlineTabs
              ariaLabel={t(mod.titleKey)}
              value={bitewingMode}
              onChange={setBitewingMode}
              className="border-b-0"
              items={[
                { id: "bilateral", label: lang === "tr" ? "Bilateral (Sağ + Sol)" : "Bilateral (Right + Left)" },
                { id: "right", label: lang === "tr" ? "Sağ Bitewing" : "Right Bitewing" },
                { id: "left", label: lang === "tr" ? "Sol Bitewing" : "Left Bitewing" },
              ]}
            />
          ) : moduleId === "cephalometric" ? (
            <UnderlineTabs
              ariaLabel={t(mod.titleKey)}
              value={cephProjection}
              onChange={setCephProjection}
              className="border-b-0"
              items={[
                { id: "lateral", label: lang === "tr" ? "Lateral Sefalometrik" : "Lateral Cephalometric" },
                { id: "pa", label: lang === "tr" ? "PA (Posteroanterior)" : "PA (Posteroanterior)" },
              ]}
            />
          ) : moduleId === "cbct" ? (
            <div className="flex flex-wrap items-center gap-3">
              <UnderlineTabs
                ariaLabel={t(mod.titleKey)}
                value={cbctLayout}
                onChange={setCbctLayout}
                className="border-b-0"
                items={[
                  { id: "mpr", label: lang === "tr" ? "MPR 3-Düzlem" : "MPR 3-Plane" },
                  { id: "single", label: lang === "tr" ? "Tek Dilim" : "Single Plane" },
                ]}
              />
              {cbctLayout === "single" ? (
                <div className="inline-flex items-center gap-1 p-0.5 rounded-[7px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)]">
                  {(["axial", "coronal", "sagittal"] as const).map((plane) => (
                    <button
                      key={plane}
                      type="button"
                      onClick={() => setCbctPlane(plane)}
                      className={cn(
                        "px-2.5 py-1 text-[12px] font-semibold rounded-[5px] cursor-pointer transition-colors",
                        cbctPlane === plane
                          ? "bg-[var(--dv-primary)] text-white"
                          : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                      )}
                    >
                      {plane === "axial"
                        ? lang === "tr"
                          ? "Aksiyel"
                          : "Axial"
                        : plane === "coronal"
                          ? lang === "tr"
                            ? "Koronal"
                            : "Coronal"
                          : lang === "tr"
                            ? "Sagittal"
                            : "Sagittal"}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <UnderlineTabs
              ariaLabel={t(mod.titleKey)}
              value={orthoView}
              onChange={setOrthoView}
              className="border-b-0"
              items={[
                { id: "frontal", label: lang === "tr" ? "Frontal Oklüzyon" : "Frontal Occlusion" },
                { id: "upper_arch", label: lang === "tr" ? "Üst Ark" : "Upper Arch" },
                { id: "lower_arch", label: lang === "tr" ? "Alt Ark" : "Lower Arch" },
                { id: "profile", label: lang === "tr" ? "Lateral Profil" : "Lateral Profile" },
                { id: "smile", label: lang === "tr" ? "Gülüş Hattı" : "Smile Line" },
              ]}
            />
          )}
        </div>

        <StatusText tone="developing">{t("mod.developing")}</StatusText>
      </Card>

      {/* Main Split: Modality-Appropriate Empty Viewer Stage (8 cols) + R&D Scope & Status Panel (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        <div className="xl:col-span-8 space-y-3">
          {moduleId === "bitewing" && bitewingMode === "bilateral" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <EmptyClinicalViewer
                compact
                minHeightClass="min-h-[340px]"
                badgeLabel={copy.rndStatusBadge}
                title={lang === "tr" ? "Sağ Bitewing Görüntü Alanı" : "Right Bitewing Image Slot"}
                hint={copy.rndUploadHint}
                modalityTag="BW-R · Ar-Ge"
                extraToolbar={disabledToolbarControls}
                headerLeft={
                  <span className="font-semibold text-[var(--dv-text)]">
                    {lang === "tr" ? "Sağ Bitewing" : "Right Bitewing"}
                  </span>
                }
              />
              <EmptyClinicalViewer
                compact
                minHeightClass="min-h-[340px]"
                badgeLabel={copy.rndStatusBadge}
                title={lang === "tr" ? "Sol Bitewing Görüntü Alanı" : "Left Bitewing Image Slot"}
                hint={copy.rndUploadHint}
                modalityTag="BW-L · Ar-Ge"
                extraToolbar={disabledToolbarControls}
                headerLeft={
                  <span className="font-semibold text-[var(--dv-text)]">
                    {lang === "tr" ? "Sol Bitewing" : "Left Bitewing"}
                  </span>
                }
              />
            </div>
          ) : moduleId === "cbct" && cbctLayout === "mpr" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  { id: "axial", titleTr: "Aksiyel Dilim (2B Önizleme)", titleEn: "Axial Slice (2D Preview)", tag: "MPR · AX" },
                  { id: "coronal", titleTr: "Koronal Dilim (2B Önizleme)", titleEn: "Coronal Slice (2D Preview)", tag: "MPR · COR" },
                  { id: "sagittal", titleTr: "Sagittal Dilim (2B Önizleme)", titleEn: "Sagittal Slice (2D Preview)", tag: "MPR · SAG" },
                ] as const
              ).map((plane) => (
                <EmptyClinicalViewer
                  key={plane.id}
                  compact
                  minHeightClass="min-h-[240px]"
                  badgeLabel={copy.rndStatusBadge}
                  title={lang === "tr" ? plane.titleTr : plane.titleEn}
                  hint={copy.rndUploadHint}
                  modalityTag={plane.tag}
                  headerLeft={
                    <span className="font-semibold text-[var(--dv-text)]">
                      {lang === "tr" ? plane.titleTr : plane.titleEn}
                    </span>
                  }
                />
              ))}

              {/* Explicitly Unimplemented 3D Volume / DICOM Panel (Never claims 3D rendering exists) */}
              <Card className="p-5 flex flex-col items-center justify-center text-center min-h-[330px] bg-[var(--dv-surface-soft)]">
                <div className="w-11 h-11 rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-text-secondary)] flex items-center justify-center mb-3">
                  <Grid2x2 size={20} />
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[var(--dv-medium-soft)] text-[12px] font-semibold text-[var(--dv-medium)] mb-2">
                  {copy.rndStatusBadge}
                </span>
                <h3 className="text-[14px] font-bold text-[var(--dv-text)]">
                  {lang === "tr" ? "3B Hacimsel Görünüm & DICOM (Etkin Değil)" : "3D Volumetric View & DICOM (Not Implemented)"}
                </h3>
                <p className="mt-1.5 text-[12px] text-[var(--dv-text-secondary)] max-w-xs leading-relaxed">
                  {lang === "tr" ? spec.noticeTr : spec.noticeEn}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <Button variant="secondary" size="sm" disabled title={copy.rndDisabledNotice}>
                    <Box size={13} />
                    <span>{lang === "tr" ? "DICOM Yükle (Planlı)" : "Load DICOM (Planned)"}</span>
                  </Button>
                </div>
              </Card>
            </div>
          ) : (
            <EmptyClinicalViewer
              minHeightClass={moduleId === "cephalometric" ? "min-h-[430px] sm:min-h-[470px]" : "min-h-[390px] sm:min-h-[430px]"}
              badgeLabel={copy.rndStatusBadge}
              title={
                moduleId === "periapical"
                  ? `${t(mod.titleKey)} — FDI ${periapicalTargetFdi}`
                  : moduleId === "cephalometric"
                    ? `${t(mod.titleKey)} (${cephProjection.toUpperCase()})`
                    : moduleId === "cbct"
                      ? `${t(mod.titleKey)} — ${cbctPlane.toUpperCase()}`
                      : t(mod.titleKey)
              }
              hint={copy.rndUploadHint}
              modalityTag={spec.badge}
              extraToolbar={disabledToolbarControls}
              headerLeft={
                <div className="flex items-center gap-2">
                  <ModuleIconById id={moduleId} size={15} className="text-[var(--dv-primary)]" />
                  <span className="font-semibold text-[var(--dv-text)]">{t(mod.titleKey)}</span>
                </div>
              }
            />
          )}
        </div>

        {/* Right: Research Status & Planned Capability Checklist (Zero Fabricated Values) */}
        <Card className="xl:col-span-4 overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--dv-border)] flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold text-[var(--dv-text)]">
              {lang === "tr" ? "Modül Durumu ve Kapsam" : "Module Status & Scope"}
            </h2>
            <span className="text-[12px] font-semibold px-2 py-0.5 rounded-[5px] bg-[var(--dv-medium-soft)] text-[var(--dv-medium)]">
              {t("intra.ws.planned")}
            </span>
          </div>

          <div className="p-4 space-y-3.5">
            <div className="rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] p-3.5 flex items-start gap-2.5">
              <Info size={16} className="text-[var(--dv-primary)] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">
                {lang === "tr" ? spec.noticeTr : spec.noticeEn}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                {lang === "tr" ? "Planlanan Değerlendirme Başlıkları" : "Planned Assessment Capabilities"}
              </h3>
              <ul className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border-subtle)] bg-[var(--dv-card)]">
                {spec.rows.map((r, i) => (
                  <li key={i} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[var(--dv-text)]">
                      {lang === "tr" ? r.labelTr : r.labelEn}
                    </span>
                    <span className="font-mono-num text-[12px] font-semibold text-[var(--dv-text-secondary)]">—</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--dv-border-subtle)]">
              <div className="text-[12px] font-semibold text-[var(--dv-text-secondary)]">
                {copy.rndDisabledToolsLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {spec.disabledTools.map((tool, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] text-[var(--dv-text-secondary)] opacity-75"
                  >
                    {renderDisabledIcon(tool.icon)}
                    <span>{lang === "tr" ? tool.labelTr : tool.labelEn}</span>
                  </span>
                ))}
              </div>
            </div>

            <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">{copy.rndDisabledNotice}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function MultimodalHubPage() {
  const { lang, t, copy, go } = usePreview();

  return (
    <div className="max-w-4xl space-y-3.5">
      <SectionHeader
        title={t("mod.multimodalTitle")}
        description={t("mod.multimodal")}
        actions={
          <Button variant="primary" size="sm" onClick={() => go("/report")}>
            <Layers size={13.5} />
            <span>{t("nav.combined")}</span>
          </Button>
        }
      />

      <Card className="p-5 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-[10px] bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] flex items-center justify-center shrink-0">
            <ModuleIconById id="multimodal" size={22} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("mod.multimodalTitle")}</h2>
              <StatusText tone="ready">{t("mod.ready")}</StatusText>
            </div>
            <p className="text-[12px] text-[var(--dv-text-secondary)] leading-relaxed">{copy.repNoAutoMerge}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--dv-border-subtle)]">
          <button
            type="button"
            onClick={() => go("/intraoral")}
            className="text-left rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] hover:border-[var(--dv-primary)]/40 p-3.5 transition-colors cursor-pointer space-y-1"
          >
            <div className="text-[14px] font-bold text-[var(--dv-text)]">{t("mod.intraoralTitle")}</div>
            <div className="text-[12px] text-[var(--dv-text-secondary)]">
              {lang === "tr" ? "Çürük & MIO sınıflandırması" : "Caries & MIO evaluation"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => go("/xray")}
            className="text-left rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] hover:border-[var(--dv-primary)]/40 p-3.5 transition-colors cursor-pointer space-y-1"
          >
            <div className="text-[14px] font-bold text-[var(--dv-text)]">{t("mod.panoramicTitle")}</div>
            <div className="text-[12px] text-[var(--dv-text-secondary)]">
              {lang === "tr" ? "OPG & Yetişkin FDI haritası" : "OPG & Adult FDI chart"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => go("/report")}
            className="text-left rounded-[10px] border border-[var(--dv-primary)]/35 bg-[var(--dv-primary-soft)] hover:opacity-95 p-3.5 transition-opacity cursor-pointer space-y-1"
          >
            <div className="text-[14px] font-bold text-[var(--dv-primary)]">{t("nav.combined")}</div>
            <div className="text-[12px] text-[var(--dv-text-secondary)]">
              {lang === "tr" ? "Birleşik FDI raporunu aç" : "Open combined FDI report"}
            </div>
          </button>
        </div>
      </Card>
    </div>
  );
}
