import {
  Contrast,
  Hand,
  ImagePlus,
  Maximize2,
  MousePointer,
  RotateCcw,
  SunMedium,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { usePreview } from "../../preview/context";
import { Button, Card, cn } from "./DesignPrimitives";

export function EmptyClinicalViewer({
  title,
  hint,
  badgeLabel,
  uploadLabel,
  modalityTag,
  minHeightClass = "min-h-[320px] sm:min-h-[360px]",
  compact = false,
  externalZoom,
  externalPan,
  onExternalZoomChange,
  onExternalPanChange,
  extraToolbar,
  headerLeft,
  headerRight,
}: {
  title: string;
  hint: string;
  badgeLabel?: string;
  uploadLabel?: string;
  modalityTag?: string;
  minHeightClass?: string;
  compact?: boolean;
  externalZoom?: number;
  externalPan?: { x: number; y: number };
  onExternalZoomChange?: (z: number) => void;
  onExternalPanChange?: (p: { x: number; y: number }) => void;
  extraToolbar?: React.ReactNode;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
}) {
  const { lang, copy } = usePreview();
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [tool, setTool] = useState<"select" | "pan">("select");
  const [localZoom, setLocalZoom] = useState(1);
  const [localPan, setLocalPan] = useState({ x: 0, y: 0 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [invert, setInvert] = useState(false);

  const zoom = externalZoom ?? localZoom;
  const pan = externalPan ?? localPan;
  const setZoom = onExternalZoomChange ?? setLocalZoom;
  const setPan = onExternalPanChange ?? setLocalPan;

  const hasImage = Boolean(imageUrl);

  const loadFile = (file?: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImageUrl(URL.createObjectURL(file));
  };

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    loadFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    loadFile(e.dataTransfer.files?.[0]);
  };

  const reset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
    setInvert(false);
  };

  return (
    <Card className="overflow-hidden">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleUpload}
      />

      {(headerLeft || headerRight || modalityTag) ? (
        <div className="px-4 py-2 border-b border-[var(--dv-border)] flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <div className="flex items-center gap-2 min-w-0">
            {headerLeft}
            {modalityTag ? (
              <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)]">
                {modalityTag}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            {headerRight}
            {hasImage ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setImageUrl(null);
                  reset();
                }}
              >
                <Trash2 size={13} />
                <span>{lang === "tr" ? "Kaldır" : "Remove"}</span>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onPointerDown={(e) => {
          if (tool !== "pan" || !hasImage) return;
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
          "relative flex items-center justify-center overflow-hidden select-none",
          minHeightClass,
          hasImage ? "bg-[var(--dv-film)]" : "p-4 bg-[var(--dv-card)]",
          hasImage && tool === "pan" && "cursor-grab active:cursor-grabbing",
        )}
      >
        {hasImage && imageUrl ? (
          <div
            className="w-full h-full flex items-center justify-center transition-transform duration-75"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? "invert(1)" : ""}`,
            }}
          >
            <img src={imageUrl} alt={title} className="max-h-[340px] w-auto object-contain" draggable={false} />
          </div>
        ) : (
          <div
            onClick={() => fileRef.current?.click()}
            className={cn(
              "w-full h-full min-h-[260px] rounded-[10px] border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-colors",
              compact ? "p-4" : "p-6",
              dragOver
                ? "border-[var(--dv-primary)] bg-[var(--dv-primary-soft)]"
                : "border-[#CBD5E1] dark:border-[var(--dv-border)] bg-[var(--dv-surface-soft)] hover:border-[var(--dv-primary)]/60",
            )}
          >
            {badgeLabel ? (
              <span className="mb-2 inline-flex items-center px-2.5 py-0.5 rounded-[6px] border border-[var(--dv-primary)]/25 bg-[var(--dv-primary-soft)] text-[12px] font-semibold text-[var(--dv-primary)]">
                {badgeLabel}
              </span>
            ) : null}

            <div className="w-10 h-10 rounded-[10px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-primary)] flex items-center justify-center mb-2.5">
              <ImagePlus size={19} />
            </div>
            <h3 className="text-[14px] font-bold text-[var(--dv-text)]">{title}</h3>
            <p className="mt-1 text-[12px] text-[var(--dv-text-secondary)] max-w-sm leading-relaxed">{hint}</p>
            <div className="mt-3.5">
              <Button
                variant="primary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  fileRef.current?.click();
                }}
              >
                <Upload size={13.5} />
                <span>{uploadLabel ?? (lang === "tr" ? "Görüntü Yükle" : "Upload Image")}</span>
              </Button>
            </div>
            <span className="mt-2 text-[11px] font-mono-num text-[var(--dv-text-secondary)]">
              {copy.noScore ? "JPG · PNG · JPEG" : "JPG · PNG"}
            </span>
          </div>
        )}
      </div>

      <div className="px-3.5 py-2 border-t border-[var(--dv-border)] bg-[var(--dv-card)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <ViewerToolBtn active={tool === "select"} disabled={!hasImage} label="Select" onClick={() => setTool("select")}>
            <MousePointer size={13} />
          </ViewerToolBtn>
          <ViewerToolBtn active={tool === "pan"} disabled={!hasImage} label="Pan" onClick={() => setTool("pan")}>
            <Hand size={13} />
          </ViewerToolBtn>
          <span className="w-px h-4 bg-[var(--dv-border)] mx-1" aria-hidden="true" />
          <ViewerToolBtn
            disabled={!hasImage}
            label="Zoom out"
            onClick={() => setZoom(Math.max(0.6, Number((zoom - 0.2).toFixed(2))))}
          >
            <ZoomOut size={13} />
          </ViewerToolBtn>
          <span className="font-mono-num text-[12px] font-semibold px-1 text-[var(--dv-text)]">
            {Math.round(zoom * 100)}%
          </span>
          <ViewerToolBtn
            disabled={!hasImage}
            label="Zoom in"
            onClick={() => setZoom(Math.min(2.4, Number((zoom + 0.2).toFixed(2))))}
          >
            <ZoomIn size={13} />
          </ViewerToolBtn>
          <ViewerToolBtn disabled={!hasImage} label="Reset" onClick={reset}>
            <Maximize2 size={13} />
          </ViewerToolBtn>
          {extraToolbar}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1 text-[12px] text-[var(--dv-text-secondary)]">
            <SunMedium size={12.5} />
            <input
              type="range"
              min={60}
              max={150}
              value={brightness}
              disabled={!hasImage}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-14 accent-[var(--dv-primary)]"
              aria-label="Brightness"
            />
          </label>
          <label className="flex items-center gap-1 text-[12px] text-[var(--dv-text-secondary)]">
            <Contrast size={12.5} />
            <input
              type="range"
              min={60}
              max={150}
              value={contrast}
              disabled={!hasImage}
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-14 accent-[var(--dv-primary)]"
              aria-label="Contrast"
            />
          </label>
          <ViewerToolBtn active={invert} disabled={!hasImage} label="Invert" onClick={() => setInvert((v) => !v)}>
            <span className="text-[11px]">Inv</span>
          </ViewerToolBtn>
          <ViewerToolBtn disabled={!hasImage} label="Reset view" onClick={reset}>
            <RotateCcw size={13} />
          </ViewerToolBtn>
        </div>
      </div>
    </Card>
  );
}

function ViewerToolBtn({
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
        "inline-flex items-center justify-center min-w-7 h-7 px-1.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
        active
          ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] border border-[var(--dv-primary)]/30"
          : "bg-transparent text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)]",
      )}
    >
      {children}
    </button>
  );
}
