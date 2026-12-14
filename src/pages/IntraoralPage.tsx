import {
  Check,
  Contrast,
  Hand,
  ImagePlus,
  Maximize2,
  MousePointer,
  Play,
  RotateCcw,
  RotateCw,
  Ruler,
  SunMedium,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { findingLabel } from "../i18n/catalog";
import { usePreview } from "../preview/context";
import {
  CATEGORIES,
  FINDING_COLOR_CSS,
  readSyntheticCdssFindings,
  SYNTHETIC_INTRAORAL_TEETH,
  VIEW_TYPES,
  type ViewType,
} from "../preview/fixtures";
import { IntraoralCdssPanel } from "../components/intraoral/IntraoralCdssPanel";
import { Button, Card, SectionHeader, cn } from "../components/ui/DesignPrimitives";

type ToolMode = "select" | "pan" | "measure";
type ViewerTab = "image" | "annotations";

export function IntraoralPage() {
  const {
    lang,
    fill,
    t,
    copy,
    enabledIntraoralCats,
    toggleIntraoralCat,
    intraoralViewDefault,
    intraoralCloseUpDefault,
  } = usePreview();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [analyzed, setAnalyzed] = useState(fill === "populated");
  const [viewType, setViewType] = useState<ViewType>(intraoralViewDefault);
  const [closeUp, setCloseUp] = useState(intraoralCloseUpDefault);
  const [viewerTab, setViewerTab] = useState<ViewerTab>("image");

  // Viewer tools & layer switches
  const [tool, setTool] = useState<ToolMode>("select");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [invert, setInvert] = useState(false);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);

  const [showContours, setShowContours] = useState(true);
  const [showFdi, setShowFdi] = useState(true);
  const [showDiseaseOverlay, setShowDiseaseOverlay] = useState(true);

  const [selectedToothId, setSelectedToothId] = useState<string | null>(
    fill === "populated" ? "syn-tooth-16" : null,
  );
  const [selectedFdi, setSelectedFdi] = useState<string | null>(fill === "populated" ? "16" : null);

  const hasUploadedImage = Boolean(customImageUrl);

  // Keep Empty vs Populated preview states synchronized when toggling fill mode
  useEffect(() => {
    if (fill === "empty" && !hasUploadedImage) {
      setAnalyzed(false);
      setSelectedToothId(null);
      setSelectedFdi(null);
    } else if (fill === "populated") {
      setAnalyzed(true);
      setSelectedToothId("syn-tooth-16");
      setSelectedFdi("16");
    }
  }, [fill, hasUploadedImage]);

  const supportedCategories = useMemo(() => CATEGORIES.filter((cat) => cat.enabled), []);

  const showPopulatedDemo = analyzed && fill === "populated";

  const cdssFindings = useMemo(
    () => (showPopulatedDemo ? readSyntheticCdssFindings(fill) : []),
    [showPopulatedDemo, fill],
  );

  const selectedTooth = useMemo(() => {
    if (!showPopulatedDemo) return null;
    return SYNTHETIC_INTRAORAL_TEETH.find((item) => item.id === selectedToothId) ?? null;
  }, [showPopulatedDemo, selectedToothId]);

  const loadFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    setCustomImageUrl(URL.createObjectURL(file));
    setAnalyzed(true);
  };

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    loadFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    loadFile(e.dataTransfer.files?.[0]);
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
    setInvert(false);
    setRotation(0);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool !== "pan" || !hasUploadedImage) return;
    const start = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    const move = (ev: PointerEvent) => setPan({ x: ev.clientX - start.x, y: ev.clientY - start.y });
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleUpload}
      />

      {/* Page Header (22px h1 + 12px description) */}
      <SectionHeader
        title={t("intra.ws.title")}
        description={t("intra.ws.subtitle")}
        actions={
          hasUploadedImage ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                <Upload size={13.5} />
                <span>{t("intra.ws.changeImage")}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setCustomImageUrl(null);
                  if (fill === "empty") {
                    setAnalyzed(false);
                    setSelectedToothId(null);
                    setSelectedFdi(null);
                  }
                  handleResetView();
                }}
              >
                <Trash2 size={13.5} />
                <span>{t("intra.ws.remove")}</span>
              </Button>
            </>
          ) : null
        }
      />

      {/* Compact Unified Toolbar: View Selector + Supported Disease Filters ONLY + Primary CTA */}
      <Card className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-semibold text-[var(--dv-text-secondary)]">
            {t("intra.ws.viewType")}
          </span>
          <div className="inline-flex flex-wrap items-center gap-0.5 p-0.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)]">
            {VIEW_TYPES.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setViewType(slot)}
                className={cn(
                  "px-2.5 py-1 text-[12px] font-semibold rounded-[6px] whitespace-nowrap cursor-pointer transition-colors",
                  viewType === slot
                    ? "bg-[var(--dv-primary)] text-white"
                    : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                )}
              >
                {t(`intra.ws.view.${slot}`)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCloseUp((v) => !v)}
              aria-pressed={closeUp}
              className={cn(
                "px-2.5 py-1 text-[12px] font-semibold rounded-[6px] whitespace-nowrap cursor-pointer transition-colors",
                closeUp
                  ? "bg-[var(--dv-primary)] text-white"
                  : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
              )}
            >
              {t("intra.ws.closeUp")}
            </button>
          </div>
        </div>

        <div className="hidden xl:block h-5 w-px bg-[var(--dv-border)]" aria-hidden="true" />

        {/* Only supported disease categories in main analysis toolbar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] font-semibold text-[var(--dv-text-secondary)] mr-0.5">
            {t("intra.ws.filters")}
          </span>
          {supportedCategories.map((cat) => {
            const active = enabledIntraoralCats.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleIntraoralCat(cat.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[7px] text-[12px] font-medium border transition-colors cursor-pointer",
                  active
                    ? "border-[var(--dv-primary)]/40 bg-[var(--dv-primary-soft)] text-[var(--dv-text)]"
                    : "border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-text-secondary)]",
                )}
              >
                <span
                  className={cn(
                    "w-3.5 h-3.5 rounded-[4px] flex items-center justify-center border text-white",
                    active
                      ? "bg-[var(--dv-primary)] border-[var(--dv-primary)]"
                      : "bg-transparent border-[var(--dv-border)]",
                  )}
                  aria-hidden="true"
                >
                  {active ? <Check size={9.5} strokeWidth={3} /> : null}
                </span>
                <span>{t(`intra.ws.cat.${cat.id}`)}</span>
              </button>
            );
          })}
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setAnalyzed(true)}
          disabled={fill === "empty" && !hasUploadedImage}
        >
          <Play size={13} />
          <span>{analyzed ? t("intra.ws.reanalyze") : t("intra.ws.start")}</span>
        </Button>
      </Card>

      {/* Main Split: Empty Minimal Upload Viewer (8 cols) + Clinical Results Panel (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        <div className="xl:col-span-8 space-y-3">
          <Card className="overflow-hidden">
            {/* Viewer Mode Tabs & Layer Toggle Switches */}
            <div className="px-4 py-2 border-b border-[var(--dv-border)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewerTab("image")}
                  className={cn(
                    "px-2.5 py-1 rounded-[7px] text-[12px] font-semibold cursor-pointer transition-colors",
                    viewerTab === "image"
                      ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)]"
                      : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                  )}
                >
                  {t("intra.ws.imageArea")}
                </button>
                <button
                  type="button"
                  onClick={() => setViewerTab("annotations")}
                  className={cn(
                    "px-2.5 py-1 rounded-[7px] text-[12px] font-semibold cursor-pointer transition-colors",
                    viewerTab === "annotations"
                      ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)]"
                      : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                  )}
                >
                  {t("intra.ws.view." + viewType)}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <LayerSwitch label={copy.contour} checked={showContours} onChange={() => setShowContours((v) => !v)} />
                <LayerSwitch label={copy.fdiBadges} checked={showFdi} onChange={() => setShowFdi((v) => !v)} />
                <LayerSwitch
                  label={copy.diseaseOverlay}
                  checked={showDiseaseOverlay}
                  onChange={() => setShowDiseaseOverlay((v) => !v)}
                />
              </div>
            </div>

            {/* Clean, Completely Empty Clinical Image Stage (No Artificial Teeth or Masks) */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onPointerDown={handleStagePointerDown}
              className={cn(
                "relative min-h-[400px] sm:min-h-[440px] flex items-center justify-center overflow-hidden select-none",
                hasUploadedImage ? "bg-[var(--dv-film)]" : "p-4 bg-[var(--dv-card)]",
                hasUploadedImage && tool === "pan" && "cursor-grab active:cursor-grabbing",
              )}
            >
              {hasUploadedImage && customImageUrl ? (
                <div
                  className="w-full h-full flex items-center justify-center transition-transform duration-75"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                    filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? "invert(1)" : ""}`,
                  }}
                >
                  <img
                    src={customImageUrl}
                    alt={t("intra.ws.imageArea")}
                    className="max-h-[420px] w-auto object-contain"
                    draggable={false}
                  />
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "w-full min-h-[370px] sm:min-h-[410px] rounded-[10px] border-2 border-dashed flex flex-col items-center justify-center text-center p-6 cursor-pointer transition-colors",
                    dragOver
                      ? "border-[var(--dv-primary)] bg-[var(--dv-primary-soft)]"
                      : "border-[#CBD5E1] dark:border-[var(--dv-border)] bg-[var(--dv-surface-soft)] hover:border-[var(--dv-primary)]/60",
                  )}
                >
                  {fill === "populated" ? (
                    <span className="mb-2.5 inline-flex items-center px-2.5 py-0.5 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                      {copy.demoDataBadge}
                    </span>
                  ) : null}

                  <div className="w-11 h-11 rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-primary)] flex items-center justify-center mb-3">
                    <ImagePlus size={20} />
                  </div>

                  <h3 className="text-[16px] font-bold text-[var(--dv-text)]">
                    {fill === "populated" ? copy.demoViewerSlotTitle : t("intra.ws.emptyTitle")}
                  </h3>
                  <p className="mt-1 text-[12px] text-[var(--dv-text-secondary)] max-w-sm leading-relaxed">
                    {fill === "populated" ? copy.demoViewerSlotHint : t("intra.ws.emptyHint")}
                  </p>

                  <div className="mt-4">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      <Upload size={13.5} />
                      <span>{t("intra.ws.upload")}</span>
                    </Button>
                  </div>
                  <span className="mt-2.5 text-[12px] font-mono-num text-[var(--dv-text-secondary)]">
                    JPG · PNG · JPEG
                  </span>
                </div>
              )}
            </div>

            {/* Compact Clinical Viewer Toolbar */}
            <div className="px-3.5 py-2 border-t border-[var(--dv-border)] bg-[var(--dv-card)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <ToolBtn
                  active={tool === "select"}
                  disabled={!hasUploadedImage}
                  label={t("intra.ws.tool.select")}
                  onClick={() => setTool("select")}
                >
                  <MousePointer size={13.5} />
                </ToolBtn>
                <ToolBtn
                  active={tool === "pan"}
                  disabled={!hasUploadedImage}
                  label={t("intra.ws.tool.pan")}
                  onClick={() => setTool("pan")}
                >
                  <Hand size={13.5} />
                </ToolBtn>
                <ToolBtn
                  active={tool === "measure"}
                  disabled={!hasUploadedImage}
                  label={t("intra.ws.tool.measure")}
                  onClick={() => setTool("measure")}
                >
                  <Ruler size={13.5} />
                </ToolBtn>

                <span className="w-px h-4 bg-[var(--dv-border)] mx-1" aria-hidden="true" />

                <ToolBtn
                  disabled={!hasUploadedImage}
                  label={t("intra.ws.zoomOut")}
                  onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))))}
                >
                  <ZoomOut size={13.5} />
                </ToolBtn>
                <span className="font-mono-num text-[12px] font-semibold px-1.5 text-[var(--dv-text)]">
                  {Math.round(zoom * 100)}%
                </span>
                <ToolBtn
                  disabled={!hasUploadedImage}
                  label={t("intra.ws.zoomIn")}
                  onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(2))))}
                >
                  <ZoomIn size={13.5} />
                </ToolBtn>
                <ToolBtn disabled={!hasUploadedImage} label={t("pan.toolFull")} onClick={handleResetView}>
                  <Maximize2 size={13.5} />
                </ToolBtn>
                <ToolBtn
                  disabled={!hasUploadedImage}
                  label={t("intra.ws.rotate")}
                  onClick={() => setRotation((r) => ((r + 90) % 360) as 0 | 90 | 180 | 270)}
                >
                  <RotateCw size={13.5} />
                </ToolBtn>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-1.5 text-[12px] text-[var(--dv-text-secondary)]">
                  <SunMedium size={13} />
                  <input
                    type="range"
                    min={60}
                    max={150}
                    value={brightness}
                    disabled={!hasUploadedImage}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-16 accent-[var(--dv-primary)]"
                    aria-label="Brightness"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-[12px] text-[var(--dv-text-secondary)]">
                  <Contrast size={13} />
                  <input
                    type="range"
                    min={60}
                    max={150}
                    value={contrast}
                    disabled={!hasUploadedImage}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-16 accent-[var(--dv-primary)]"
                    aria-label="Contrast"
                  />
                </label>
                <ToolBtn
                  active={invert}
                  disabled={!hasUploadedImage}
                  label={lang === "tr" ? "Ters Çevir" : "Invert"}
                  onClick={() => setInvert((v) => !v)}
                >
                  <span className="text-[11px]">Inv</span>
                </ToolBtn>
                <ToolBtn
                  disabled={!hasUploadedImage}
                  label={lang === "tr" ? "Sıfırla" : "Reset"}
                  onClick={handleResetView}
                >
                  <RotateCcw size={13.5} />
                </ToolBtn>
              </div>
            </div>
          </Card>

          {/* Compact Structured Horizontal Selected-Tooth Clinical Information Card */}
          <Card className="overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--dv-border)]">
              <div className="px-4 py-2.5">
                <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                  {copy.selectedTooth}
                </div>
                <div className="mt-1">
                  {selectedTooth ? (
                    <span className="inline-flex items-center rounded-[5px] px-2 py-0.5 font-mono-num text-[12px] font-bold border border-[var(--dv-primary)]/35 bg-[var(--dv-primary-soft)] text-[var(--dv-primary)]">
                      FDI {selectedTooth.fdi ?? t("cdss.field.unassigned")}
                    </span>
                  ) : (
                    <span className="font-mono-num text-[14px] font-semibold text-[var(--dv-text-secondary)]">—</span>
                  )}
                </div>
              </div>

              <div className="px-4 py-2.5">
                <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                  {lang === "tr" ? "Bulgu" : "Finding"}
                </div>
                <div className="mt-1 flex items-center gap-1.5 min-w-0">
                  {selectedTooth ? (
                    <>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: selectedTooth.findingKey
                            ? FINDING_COLOR_CSS[selectedTooth.findingKey] ?? "var(--color-finding-unknown)"
                            : "var(--dv-text-secondary)",
                        }}
                        aria-hidden="true"
                      />
                      <span className="text-[14px] font-semibold text-[var(--dv-text)] truncate">
                        {selectedTooth.findingKey
                          ? findingLabel(lang, selectedTooth.findingKey)
                          : t("intra.tooth.noLinkedDisease")}
                      </span>
                    </>
                  ) : (
                    <span className="font-mono-num text-[14px] font-semibold text-[var(--dv-text-secondary)]">—</span>
                  )}
                </div>
              </div>

              <div className="px-4 py-2.5">
                <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                  {t("cdss.field.diseaseConfidence")}
                </div>
                <div className="mt-1 font-mono-num text-[16px] font-bold text-[var(--dv-text)] leading-tight">
                  {selectedTooth && selectedTooth.diseaseScore != null
                    ? `${(selectedTooth.diseaseScore * 100).toFixed(0)}%`
                    : "—"}
                </div>
              </div>

              <div className="px-4 py-2.5">
                <div className="text-[12px] font-medium text-[var(--dv-text-secondary)]">
                  {t("cdss.field.numberingScore")}
                </div>
                <div className="mt-1 font-mono-num text-[16px] font-bold text-[var(--dv-text)] leading-tight">
                  {selectedTooth && selectedTooth.numberingScore != null
                    ? selectedTooth.numberingScore.toFixed(3)
                    : "—"}
                </div>
              </div>
            </div>

            <div className="px-4 py-2 border-t border-[var(--dv-border-subtle)] bg-[var(--dv-surface-soft)] flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="text-[var(--dv-text-secondary)]">
                {selectedTooth ? copy.neutralNotHealthy : t("intra.tooth.selectHint")}
              </span>
              {selectedTooth ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedToothId(null);
                    setSelectedFdi(null);
                  }}
                  className="text-[12px] font-semibold text-[var(--dv-primary)] hover:underline cursor-pointer"
                >
                  {copy.clearContext}
                </button>
              ) : null}
            </div>
          </Card>
        </div>

        {/* Right Clinical Results Panel (4 cols) */}
        <Card className="xl:col-span-4 overflow-hidden flex flex-col">
          <IntraoralCdssPanel
            hasImage={hasUploadedImage || fill === "populated"}
            analyzed={analyzed}
            isSyntheticDemo={fill === "populated"}
            findings={cdssFindings}
            selectedToothId={selectedToothId}
            selectedFdi={selectedFdi}
            onSelectTooth={(toothId, fdi) => {
              setSelectedToothId(toothId);
              setSelectedFdi(fdi);
            }}
          />
        </Card>
      </div>
    </div>
  );
}

function LayerSwitch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="inline-flex items-center gap-2 h-7.5 px-2.5 rounded-[7px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[12px] font-medium text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)] cursor-pointer transition-colors"
    >
      <span>{label}</span>
      <span
        className={cn(
          "relative inline-flex w-7 h-4 rounded-full transition-colors p-0.5",
          checked ? "bg-[var(--dv-primary)]" : "bg-[#CBD5E1] dark:bg-[var(--dv-border)]",
        )}
        aria-hidden="true"
      >
        <span
          className={cn(
            "w-3 h-3 rounded-full bg-white transition-transform shadow-xs",
            checked ? "translate-x-3" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}

function ToolBtn({
  active,
  disabled,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1 min-w-7.5 h-7.5 px-2 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
        active
          ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] border border-[var(--dv-primary)]/30"
          : "bg-transparent text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)]",
      )}
    >
      {children}
    </button>
  );
}
