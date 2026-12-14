import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "./DesignPrimitives";

interface CustomScrollAreaProps {
  children: ReactNode;
  /** Manual fixed thumb height in pixels (e.g., 70 or 80) */
  thumbLength?: number;
  /** Thumb thickness in pixels (default 5px) */
  thumbWidth?: number;
  /** Vertical inset inside track in pixels */
  trackInset?: number;
  className?: string;
  viewportClassName?: string;
  scrollKey?: string | number;
}

export function CustomScrollArea({
  children,
  thumbLength = 76,
  thumbWidth = 5,
  trackInset = 6,
  className,
  viewportClassName,
  scrollKey,
}: CustomScrollAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);

  const [isScrollable, setIsScrollable] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [resolvedThumbLength, setResolvedThumbLength] = useState(thumbLength);

  const metricsRef = useRef({
    maxScroll: 0,
    usableTrack: 0,
    effectiveLength: thumbLength,
  });

  const syncThumb = useCallback(() => {
    const viewport = viewportRef.current;
    const thumb = thumbRef.current;
    if (!viewport) return;

    const { scrollTop, scrollHeight, clientHeight } = viewport;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const scrollable = maxScroll > 2;

    setIsScrollable((prev) => (prev === scrollable ? prev : scrollable));

    const effectiveLength = Math.min(
      thumbLength,
      Math.max(24, clientHeight - trackInset * 2),
    );
    const usableTrack = Math.max(0, clientHeight - trackInset * 2 - effectiveLength);

    metricsRef.current = {
      maxScroll,
      usableTrack,
      effectiveLength,
    };

    setResolvedThumbLength((prev) => (prev === effectiveLength ? prev : effectiveLength));

    if (thumb && scrollable) {
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      const translateY = trackInset + progress * usableTrack;
      thumb.style.transform = `translate3d(0, ${translateY}px, 0)`;
    }
  }, [thumbLength, trackInset]);

  const scheduleSync = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      syncThumb();
    });
  }, [syncThumb]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    syncThumb();

    const handleScroll = () => {
      scheduleSync();
      setIsScrolling(true);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, 900);
    };

    viewport.addEventListener("scroll", handleScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      scheduleSync();
    });
    resizeObserver.observe(viewport);
    if (viewport.firstElementChild) {
      resizeObserver.observe(viewport.firstElementChild);
    }

    const mutationObserver = new MutationObserver(() => {
      scheduleSync();
    });
    mutationObserver.observe(viewport, {
      childList: true,
      subtree: true,
      attributes: false,
    });

    window.addEventListener("resize", scheduleSync);

    return () => {
      viewport.removeEventListener("scroll", handleScroll);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", scheduleSync);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, [scheduleSync, syncThumb]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTop = 0;
    scheduleSync();
  }, [scrollKey, scheduleSync]);

  const handleThumbPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const viewport = viewportRef.current;
    if (!viewport) return;

    const startY = e.clientY;
    const startScrollTop = viewport.scrollTop;
    const { maxScroll, usableTrack } = metricsRef.current;

    setIsDragging(true);
    const prevUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = "none";

    const handleMove = (ev: PointerEvent) => {
      if (usableTrack <= 0 || maxScroll <= 0) return;
      const deltaY = ev.clientY - startY;
      const nextScroll = startScrollTop + (deltaY / usableTrack) * maxScroll;
      viewport.scrollTop = Math.min(maxScroll, Math.max(0, nextScroll));
    };

    const handleUp = () => {
      setIsDragging(false);
      document.body.style.userSelect = prevUserSelect;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target === thumbRef.current) return;
    const viewport = viewportRef.current;
    const track = e.currentTarget;
    if (!viewport) return;

    const rect = track.getBoundingClientRect();
    const { maxScroll, usableTrack, effectiveLength } = metricsRef.current;
    if (usableTrack <= 0 || maxScroll <= 0) return;

    const clickOffset = e.clientY - rect.top - trackInset - effectiveLength / 2;
    const ratio = Math.min(1, Math.max(0, clickOffset / usableTrack));
    viewport.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
  };

  const thumbOpacityClass = isDragging
    ? "opacity-100 bg-[var(--dv-primary)]"
    : isHovered || isScrolling
      ? "opacity-90 bg-[#94A3B8] dark:bg-[#475569]"
      : "opacity-55 bg-[#CBD5E1] dark:bg-[#334155]";

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn("relative min-h-0 overflow-hidden", className)}
    >
      <div
        ref={viewportRef}
        className={cn(
          "custom-scroll-host h-full w-full overflow-y-auto overflow-x-hidden",
          viewportClassName,
        )}
      >
        {children}
      </div>

      {/* Custom Fixed-Length Minimal JS Scrollbar */}
      {isScrollable ? (
        <div
          aria-hidden="true"
          onPointerDown={handleTrackPointerDown}
          className="absolute top-0 right-1 bottom-0 z-20 w-2.5 cursor-pointer select-none flex justify-center"
        >
          <div
            ref={thumbRef}
            onPointerDown={handleThumbPointerDown}
            style={{
              width: `${thumbWidth}px`,
              height: `${resolvedThumbLength}px`,
              transform: `translate3d(0, ${trackInset}px, 0)`,
            }}
            className={cn(
              "rounded-full transition-[opacity,background-color] duration-200 will-change-transform",
              thumbOpacityClass,
            )}
          />
        </div>
      ) : null}
    </div>
  );
}
