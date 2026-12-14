import {
  ChevronDown,
  Contrast,
  Hand,
  ImagePlus,
  Maximize2,
  MousePointer,
  Play,
  RotateCcw,
  Search,
  SunMedium,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { findingLabel } from "../i18n/catalog";
import { usePreview } from "../preview/context";
import { FINDING_COLOR_CSS, readSyntheticPanoramicFindings } from "../preview/fixtures";
import { DentalFdiChart } from "../components/analysis/DentalFdiChart";
import { Button, Card, SectionHeader, StatusText, cn } from "../components/ui/DesignPrimitives";

export function PanoramicPage() {
  const { lang, fill, t, copy, threshold } = usePreview();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [analyzed, setAnalyzed] = useState(fill === "populated");

  const [tool, setTool] = useState<"select" | "pan">("select");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [invert, setInvert] = useState(false);

  const [showMasks, setShowMasks] = useState(true);
  const [showFdiLabels, setShowFdiLabels] = useState(true);
  const [selectedFdi, setSelectedFdi] = useState<string | null>(fill === "populated" ? "16" : null);
  const [query, setQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const hasUploadedImage = Boolean(customImageUrl);

  // Sync Empty vs Populated preview states when fill mode changes
  useEffect(() => {
    if (fill === "empty" && !hasUploadedImage) {
      setAnalyzed(false);
      setSelectedFdi(null);
    } else if (fill === "populated") {
      setAnalyzed(true);
      setSelectedFdi("16");
    }
  }, [fill, hasUploadedImage]);

  const showResults = analyzed && (fill === "populated" || hasUploadedImage);

  const allFindings = useMemo(
    () => (analyzed && fill === "populated" ? readSyntheticPanoramicFindings(fill) : []),
    [analyzed, fill],
  );

  const visibleFindings = useMemo(() => {
    if (!showResults) return [];
    const q = query.trim().toLowerCase();
    return allFindings
      .filter((f) => f.confidence >= threshold)
      .filter((f) => {
        if (!q) return true;
        return (
          findingLabel(lang, f.findingKey).toLowerCase().includes(q) ||
          String(f.fdi ?? "").includes(q) ||
          f.id.toLowerCase().includes(q)
        );
      });
  }, [showResults, allFindings, threshold, query, lang]);

  const withheldCount = showResults
    ? allFindings.length - allFindings.filter((f) => f.confidence >= threshold).length
    : 0;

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

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
    setInvert(false);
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

      <SectionHeader
        title={t("pan.title")}
        description={t("pan.subtitle")}
        actions={
          <>
            {hasUploadedImage ? (
              <>
                <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={13.5} />
                  <span>{t("pan.changeImage")}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCustomImageUrl(null);
                    if (fill === "empty") {
                      setAnalyzed(false);
                      setSelectedFdi(null);
                    }
                    resetView();
                  }}
                >
                  <Trash2 size={13.5} />
                  <span>{t("intra.ws.remove")}</span>
                </Button>
              </>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                <Upload size={13.5} />
                <span>{t("pan.addImage")}</span>
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              disabled={fill === "empty" && !hasUploadedImage}
              onClick={() => setAnalyzed(true)}
            >
              <Play size={13} />
              <span>{analyzed ? t("intra.ws.reanalyze") : t("intra.ws.start")}</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Left/Center: Empty Minimal Radiograph Stage + Compact FDI Chart (8 cols) */}
        <div className="xl:col-span-8 space-y-3">
          <Card className="overflow-hidden">
            {/* Quality & Layer Switches */}
            <div className="px-4 py-2 border-b border-[var(--dv-border)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-[12px]">
                <StatusText tone={showResults ? "ready" : "neutral"}>
                  {showResults ? t("xray.qualityGood") : copy.awaitingImage}
                </StatusText>
                <span className="text-[var(--dv-border)]" aria-hidden="true">·</span>
                <span className="text-[var(--dv-text-secondary)]">OPG</span>
              </div>

              <div className="flex items-center gap-2">
                <LayerSwitch label={copy.contour} checked={showMasks} onChange={() => setShowMasks((v) => !v)} />
                <LayerSwitch label={copy.fdiBadges} checked={showFdiLabels} onChange={() => setShowFdiLabels((v) => !v)} />
              </div>
            </div>

            {/* Completely Empty Minimal Radiograph Upload Viewport (Zero Artificial OPG SVG) */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onPointerDown={(e) => {
                if (tool !== "pan" || !hasUploadedImage) return;
                const start = { x: e.clientX - pan.x, y: e.clientY - pan.y };
                const move = (ev: PointerEvent) => setPan({ x: ev.clientX - start.x, y: ev.clientY - start.y });
                const up = () => {
                  window.removeEventListener("pointermove", move);
                  window.removeEventListener("pointerup", up);
                };
                window.addEventListener("pointermove", move);
                window.addEventListener("pointerup", up);
              }}
              className={cn(
                "relative min-h-[340px] sm:min-h-[380px] flex items-center justify-center overflow-hidden select-none",
                hasUploadedImage ? "bg-[var(--dv-film)]" : "p-4 bg-[var(--dv-card)]",
                hasUploadedImage && tool === "pan" && "cursor-grab active:cursor-grabbing",
              )}
            >
              {hasUploadedImage && customImageUrl ? (
                <div
                  className="w-full flex items-center justify-center transition-transform duration-75"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? "invert(1)" : ""}`,
                  }}
                >
                  <img
                    src={customImageUrl}
                    alt={t("pan.title")}
                    className="max-h-[360px] w-auto object-contain"
                    draggable={false}
                  />
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "w-full min-h-[320px] sm:min-h-[350px] rounded-[10px] border-2 border-dashed flex flex-col items-center justify-center text-center p-6 cursor-pointer transition-colors",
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
                    {fill === "populated" ? copy.demoViewerSlotTitle : t("pan.emptyTitle")}
                  </h3>
                  <p className="mt-1 text-[12px] text-[var(--dv-text-secondary)] max-w-sm leading-relaxed">
                    {fill === "populated" ? copy.demoViewerSlotHint : t("pan.emptyHint")}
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
                      <span>{t("pan.emptyCta")}</span>
                    </Button>
                  </div>
                  <span className="mt-2.5 text-[12px] font-mono-num text-[var(--dv-text-secondary)]">
                    JPG · PNG · JPEG
                  </span>
                </div>
              )}
            </div>

            {/* Compact Radiology Toolbar */}
            <div className="px-3.5 py-2 border-t border-[var(--dv-border)] bg-[var(--dv-card)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <ToolBtn
                  active={tool === "select"}
                  disabled={!hasUploadedImage}
                  label={t("pan.toolSelect")}
                  onClick={() => setTool("select")}
                >
                  <MousePointer size={13.5} />
                </ToolBtn>
                <ToolBtn
                  active={tool === "pan"}
                  disabled={!hasUploadedImage}
                  label={t("pan.toolPan")}
                  onClick={() => setTool("pan")}
                >
                  <Hand size={13.5} />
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
                  onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))))}
                >
                  <ZoomIn size={13.5} />
                </ToolBtn>
                <ToolBtn disabled={!hasUploadedImage} label={t("pan.toolFull")} onClick={resetView}>
                  <Maximize2 size={13.5} />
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
                  onClick={resetView}
                >
                  <RotateCcw size={13.5} />
                </ToolBtn>
              </div>
            </div>
          </Card>

          {/* Compact Interactive Adult FDI Chart Card */}
          <Card className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[var(--dv-text)]">{t("xray.ws.chart")}</h2>
              {showResults && selectedFdi ? (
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
              findings={visibleFindings.map((f) => ({ fdi: f.fdi, findingKey: f.findingKey }))}
              selectedFdi={showResults ? selectedFdi : null}
              onSelectFdi={showResults ? setSelectedFdi : () => {}}
              neutralNote={copy.neutralNotHealthy}
            />
          </Card>
        </div>

        {/* Right: Structured Panoramic Clinical Findings Panel (4 cols) */}
        <Card className="xl:col-span-4 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[var(--dv-border)] flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-bold text-[var(--dv-text)] leading-snug">
                {t("xray.ws.findings")}
              </h2>
              {showResults && fill === "populated" ? (
                <p className="mt-0.5 text-[12px] font-medium text-[var(--dv-primary)]">
                  {copy.demoDataBadge}
                </p>
              ) : null}
            </div>
            <span className="font-mono-num text-[12px] font-bold px-2 py-0.5 rounded-[6px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-primary)]">
              {visibleFindings.length}
            </span>
          </div>

          <div className="p-4 space-y-3">
            {/* Compact Summary Strip */}
            <div className="grid grid-cols-3 divide-x divide-[var(--dv-border)] rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)]">
              <div className="px-3 py-2">
                <div className="text-[12px] text-[var(--dv-text-secondary)] truncate">{t("xray.ws.findings")}</div>
                <div className="mt-0.5 font-mono-num text-[16px] font-bold text-[var(--dv-text)]">
                  {visibleFindings.length}
                </div>
              </div>
              <div className="px-3 py-2">
                <div className="text-[12px] text-[var(--dv-text-secondary)] truncate">{t("settings.threshold")}</div>
                <div className="mt-0.5 font-mono-num text-[16px] font-bold text-[var(--dv-text)]">
                  {Math.round(threshold * 100)}%
                </div>
              </div>
              <div className="px-3 py-2">
                <div className="text-[12px] text-[var(--dv-text-secondary)] truncate">{copy.selectedTooth}</div>
                <div className="mt-0.5 font-mono-num text-[14px] font-bold text-[var(--dv-primary)]">
                  {showResults && selectedFdi ? `FDI ${selectedFdi}` : "—"}
                </div>
              </div>
            </div>

            {visibleFindings.length > 0 ? (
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
            ) : null}

            {withheldCount > 0 ? (
              <div className="text-[12px] font-mono-num text-[var(--dv-text-secondary)] px-0.5">
                +{withheldCount} &lt; {Math.round(threshold * 100)}% {t("settings.threshold")}
              </div>
            ) : null}

            {/* Structured Finding Rows */}
            {visibleFindings.length === 0 ? (
              <div className="rounded-[10px] border border-[var(--dv-border)] p-7 text-center">
                <p role="status" className="text-[12px] text-[var(--dv-text-secondary)]">
                  {!showResults ? t("cdss.rec.analyzeFirst") : t("pan.emptyFindings")}
                </p>
              </div>
            ) : (
              <ul className="rounded-[10px] border border-[var(--dv-border)] divide-y divide-[var(--dv-border)] bg-[var(--dv-card)] overflow-hidden">
                {visibleFindings.map((item) => {
                  const color = FINDING_COLOR_CSS[item.findingKey] ?? "var(--color-finding-unknown)";
                  const isSelected = selectedFdi === item.fdi;
                  const isExpanded = Boolean(expandedIds[item.id]);
                  const pct = Math.round(item.confidence * 100);
                  return (
                    <li
                      key={item.id}
                      onClick={() => setSelectedFdi(isSelected ? null : item.fdi)}
                      className={cn(
                        "px-3.5 py-3 transition-colors cursor-pointer",
                        isSelected ? "bg-[var(--dv-primary-soft)]" : "hover:bg-[var(--dv-surface-soft)]",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: color }}
                            aria-hidden="true"
                          />
                          <span className="text-[14px] font-semibold text-[var(--dv-text)] truncate">
                            {findingLabel(lang, item.findingKey)}
                          </span>
                          <span
                            className={cn(
                              "shrink-0 rounded-[5px] px-2 py-0.5 font-mono-num text-[11.5px] font-semibold border",
                              isSelected
                                ? "border-[var(--dv-primary)] bg-[var(--dv-card)] text-[var(--dv-primary)]"
                                : "border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text)]",
                            )}
                          >
                            FDI {item.fdi ?? "—"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 pl-2">
                          <span className="font-mono-num text-[16px] font-bold text-[var(--dv-text)] leading-none">
                            {pct}%
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                            }}
                            aria-expanded={isExpanded}
                            aria-label={t("cdss.field.detectionId")}
                            className="inline-flex items-center justify-center w-6 h-6 rounded-[6px] text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface)] cursor-pointer"
                          >
                            <ChevronDown size={14} className={cn("transition-transform", isExpanded && "rotate-180")} />
                          </button>
                        </div>
                      </div>

                      {isExpanded ? (
                        <div
                          className="mt-2.5 ml-4.5 pt-2 border-t border-[var(--dv-border-subtle)] grid grid-cols-2 gap-x-3 gap-y-1 text-[12px]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[var(--dv-text-secondary)]">{t("cdss.field.detectionId")}</span>
                          <span className="font-mono-num text-[var(--dv-text)] text-right">{item.id}</span>
                          <span className="text-[var(--dv-text-secondary)]">{t("cdss.field.diseaseConfidence")}</span>
                          <span className="font-mono-num font-semibold text-[var(--dv-text)] text-right">{pct}%</span>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="text-[12px] text-[var(--dv-text-secondary)] leading-snug pt-1">{copy.noScore}</p>
          </div>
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
