import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { previewCopy, translate, type Lang } from "../i18n/catalog";
import {
  INITIAL_TREATMENT_ITEMS,
  type Fill,
  type ReviewStatus,
  type SyntheticChart,
  type TreatmentPlanItem,
  type ViewType,
} from "./fixtures";

export type ThemeName = "light" | "dark";
export type ReportOrientation = "portrait" | "landscape";

type Ctx = {
  path: string;
  search: string;
  lang: Lang;
  theme: ThemeName;
  fill: Fill;
  capture: boolean;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (next: boolean) => void;
  activeChartId: string | null;
  setActiveChartId: (id: string | null) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  threshold: number;
  setThreshold: (val: number) => void;
  overlayDefault: boolean;
  setOverlayDefault: (val: boolean) => void;
  intraoralViewDefault: ViewType;
  setIntraoralViewDefault: (val: ViewType) => void;
  intraoralCloseUpDefault: boolean;
  setIntraoralCloseUpDefault: (val: boolean) => void;
  enabledIntraoralCats: string[];
  toggleIntraoralCat: (cat: string) => void;
  reportIncludeFdi: boolean;
  setReportIncludeFdi: (val: boolean) => void;
  reportIncludeUnassigned: boolean;
  setReportIncludeUnassigned: (val: boolean) => void;
  reportOrientation: ReportOrientation;
  setReportOrientation: (val: ReportOrientation) => void;
  findingReviews: Record<string, ReviewStatus>;
  reviewTimestamps: Record<string, string>;
  reviewNotes: Record<string, string>;
  setFindingReview: (id: string, status: ReviewStatus) => void;
  setFindingReviewNote: (id: string, note: string) => void;
  customCharts: SyntheticChart[];
  archivedOverrides: Record<string, boolean>;
  addSyntheticChart: (chart: SyntheticChart) => void;
  toggleArchiveChart: (id: string, currentArchived: boolean) => void;
  treatmentItems: TreatmentPlanItem[];
  addTreatmentItem: (item: TreatmentPlanItem) => void;
  updateTreatmentStage: (id: string, stage: TreatmentPlanItem["stage"]) => void;
  updateTreatmentNote: (id: string, note: string) => void;
  removeTreatmentItem: (id: string) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  copy: (typeof previewCopy)[Lang];
  go: (to: string) => void;
  patch: (next: Partial<{ lang: Lang; theme: ThemeName; state: Fill }>) => void;
};

const PreviewContext = createContext<Ctx | null>(null);

function readParams() {
  const params = new URLSearchParams(window.location.search);
  const lang: Lang = params.get("lang") === "en" ? "en" : "tr";
  const theme: ThemeName = params.get("theme") === "dark" ? "dark" : "light";
  const fill: Fill = params.get("state") === "empty" ? "empty" : "populated";
  const capture = params.get("capture") === "1";
  return { lang, theme, fill, capture };
}

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => window.location.pathname || "/");
  const [search, setSearch] = useState(() => window.location.search);
  const [query, setQuery] = useState(readParams);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeChartId, setActiveChartId] = useState<string | null>("syn-chart-014");
  const [commandOpen, setCommandOpen] = useState(false);
  const [threshold, setThreshold] = useState(0.4); // Protected default 0.4, range 0.25-0.9
  const [overlayDefault, setOverlayDefault] = useState(true);
  const [intraoralViewDefault, setIntraoralViewDefault] = useState<ViewType>("front");
  const [intraoralCloseUpDefault, setIntraoralCloseUpDefault] = useState(false);
  const [enabledIntraoralCats, setEnabledIntraoralCats] = useState<string[]>(["caries", "gingiva"]);
  const [reportIncludeFdi, setReportIncludeFdi] = useState(true);
  const [reportIncludeUnassigned, setReportIncludeUnassigned] = useState(true);
  const [reportOrientation, setReportOrientation] = useState<ReportOrientation>("portrait");
  const [findingReviews, setFindingReviews] = useState<Record<string, ReviewStatus>>({});
  const [reviewTimestamps, setReviewTimestamps] = useState<Record<string, string>>({});
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [customCharts, setCustomCharts] = useState<SyntheticChart[]>([]);
  const [archivedOverrides, setArchivedOverrides] = useState<Record<string, boolean>>({});
  const [treatmentItems, setTreatmentItems] = useState<TreatmentPlanItem[]>(INITIAL_TREATMENT_ITEMS);

  useEffect(() => {
    const sync = () => {
      setPath(window.location.pathname || "/");
      setSearch(window.location.search);
      setQuery(readParams());
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("preview-nav", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("preview-nav", sync);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = query.lang === "tr" ? "tr" : "en";
    root.dataset.theme = query.theme;
    if (query.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [query.lang, query.theme]);

  useEffect(() => {
    if (query.fill === "empty") {
      setActiveChartId(null);
    } else {
      setActiveChartId((prev) => prev ?? "syn-chart-014");
    }
  }, [query.fill]);

  const ctx = useMemo<Ctx>(() => {
    const go = (to: string) => {
      const url = new URL(to, window.location.origin);
      const current = new URL(window.location.href);
      for (const key of ["theme", "lang", "state", "capture"]) {
        if (!url.searchParams.has(key) && current.searchParams.has(key)) {
          url.searchParams.set(key, current.searchParams.get(key) ?? "");
        }
      }
      window.history.pushState({}, "", `${url.pathname}${url.search}`);
      window.dispatchEvent(new Event("preview-nav"));
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };

    const patch: Ctx["patch"] = (next) => {
      const url = new URL(window.location.href);
      if (next.lang) url.searchParams.set("lang", next.lang);
      if (next.theme) url.searchParams.set("theme", next.theme);
      if (next.state) url.searchParams.set("state", next.state);
      window.history.pushState({}, "", `${url.pathname}${url.search}`);
      window.dispatchEvent(new Event("preview-nav"));
    };

    const toggleIntraoralCat = (cat: string) => {
      if (cat !== "caries" && cat !== "gingiva") return;
      setEnabledIntraoralCats((prev) =>
        prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat],
      );
    };

    const setFindingReview = (id: string, status: ReviewStatus) => {
      setFindingReviews((prev) => ({ ...prev, [id]: status }));
      const now = new Date();
      const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
      setReviewTimestamps((prev) => ({ ...prev, [id]: stamp }));
    };

    const setFindingReviewNote = (id: string, note: string) => {
      setReviewNotes((prev) => ({ ...prev, [id]: note }));
    };

    const addSyntheticChart = (chart: SyntheticChart) => {
      setCustomCharts((prev) => [chart, ...prev]);
    };

    const toggleArchiveChart = (id: string, currentArchived: boolean) => {
      setArchivedOverrides((prev) => ({ ...prev, [id]: !currentArchived }));
    };

    const addTreatmentItem = (item: TreatmentPlanItem) => {
      setTreatmentItems((prev) => [item, ...prev]);
    };

    const updateTreatmentStage = (id: string, stage: TreatmentPlanItem["stage"]) => {
      setTreatmentItems((prev) => prev.map((it) => (it.id === id ? { ...it, stage } : it)));
    };

    const updateTreatmentNote = (id: string, note: string) => {
      setTreatmentItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, notesTr: note, notesEn: note } : it)),
      );
    };

    const removeTreatmentItem = (id: string) => {
      setTreatmentItems((prev) => prev.filter((it) => it.id !== id));
    };

    return {
      path,
      search,
      ...query,
      sidebarCollapsed,
      setSidebarCollapsed,
      activeChartId,
      setActiveChartId,
      commandOpen,
      setCommandOpen,
      threshold,
      setThreshold: (val) => setThreshold(Math.min(0.9, Math.max(0.25, val))),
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
      findingReviews,
      reviewTimestamps,
      reviewNotes,
      setFindingReview,
      setFindingReviewNote,
      customCharts,
      archivedOverrides,
      addSyntheticChart,
      toggleArchiveChart,
      treatmentItems,
      addTreatmentItem,
      updateTreatmentStage,
      updateTreatmentNote,
      removeTreatmentItem,
      t: (key, vars) => translate(query.lang, key, vars),
      copy: previewCopy[query.lang],
      go,
      patch,
    };
  }, [
    path,
    search,
    query,
    sidebarCollapsed,
    activeChartId,
    commandOpen,
    threshold,
    overlayDefault,
    intraoralViewDefault,
    intraoralCloseUpDefault,
    enabledIntraoralCats,
    reportIncludeFdi,
    reportIncludeUnassigned,
    reportOrientation,
    findingReviews,
    reviewTimestamps,
    reviewNotes,
    customCharts,
    archivedOverrides,
    treatmentItems,
  ]);

  return <PreviewContext.Provider value={ctx}>{children}</PreviewContext.Provider>;
}

export function usePreview() {
  const ctx = useContext(PreviewContext);
  if (!ctx) throw new Error("PreviewProvider missing");
  return ctx;
}
