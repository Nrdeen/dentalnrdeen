import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  LogIn,
  Menu,
  Moon,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { usePreview } from "../../preview/context";
import { isNavLeafActive, readSyntheticChart, readSyntheticCharts, SHELL_SECTIONS } from "../../preview/fixtures";
import { BrandMark, ModuleIconById } from "../icons/DentalIcons";
import { CustomScrollArea } from "../ui/CustomScrollArea";
import { cn } from "../ui/DesignPrimitives";

const ALL_SEARCH_ROUTES = [
  { to: "/", titleKey: "nav.home", id: "home" },
  { to: "/intraoral", titleKey: "mod.intraoralTitle", id: "intraoral" },
  { to: "/xray", titleKey: "mod.panoramicTitle", id: "panoramic" },
  { to: "/periapical", titleKey: "mod.periapicalTitle", id: "periapical" },
  { to: "/bitewing", titleKey: "mod.bitewingTitle", id: "bitewing" },
  { to: "/cephalometric", titleKey: "mod.cephalometricTitle", id: "cephalometric" },
  { to: "/cbct", titleKey: "mod.cbctTitle", id: "cbct" },
  { to: "/orthodontic", titleKey: "mod.orthodonticTitle", id: "orthodontic" },
  { to: "/multimodal", titleKey: "mod.multimodalTitle", id: "multimodal" },
  { to: "/patients", titleKey: "patients.title", id: "patients" },
  { to: "/patients/syn-chart-014", titleKey: "patient.profilePageTitle", id: "patients" },
  { to: "/treatment-plan", titleKey: "nav.treatment", id: "treatment" },
  { to: "/consultation", titleKey: "nav.consultation", id: "consultation" },
  { to: "/compare", titleKey: "nav.compare", id: "compare" },
  { to: "/report", titleKey: "nav.combined", id: "report" },
  { to: "/history", titleKey: "nav.history", id: "history" },
  { to: "/audit", titleKey: "nav.audit", id: "audit" },
  { to: "/settings", titleKey: "nav.settings", id: "settings" },
  { to: "/login", titleKey: "login.title", id: "login" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const {
    path,
    lang,
    theme,
    fill,
    capture,
    sidebarCollapsed,
    setSidebarCollapsed,
    activeChartId,
    setActiveChartId,
    commandOpen,
    setCommandOpen,
    t,
    copy,
    go,
    patch,
  } = usePreview();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [radioOpen, setRadioOpen] = useState(true);
  const [paletteQuery, setPaletteQuery] = useState("");

  const activeChart = activeChartId ? readSyntheticChart(activeChartId) : null;
  const charts = readSyntheticCharts(fill);

  const paletteResults = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const routeMatches = ALL_SEARCH_ROUTES.filter((item) => {
      const label = t(item.titleKey).toLowerCase();
      return !q || label.includes(q) || item.to.toLowerCase().includes(q);
    });
    const chartMatches = charts.filter((c) => {
      return !q || c.displayLabel.toLowerCase().includes(q) || c.chartCode.toLowerCase().includes(q);
    });
    return { routeMatches, chartMatches };
  }, [paletteQuery, charts, t]);

  const navigate = (to: string) => {
    setMobileOpen(false);
    setCommandOpen(false);
    go(to);
  };

  return (
    <div className="h-screen overflow-hidden flex bg-[var(--dv-surface)] text-[var(--dv-text)]">
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Pure White International Medical Sidebar (#FFFFFF + #E2E8F0 subtle right border) */}
      <aside
        aria-label="Primary navigation"
        className={cn(
          "fixed lg:sticky top-0 left-0 z-50 h-screen shrink-0 flex flex-col bg-[var(--dv-card)] border-r border-[var(--dv-border)] transition-[width,transform] duration-150",
          sidebarCollapsed ? "lg:w-[68px]" : "lg:w-[238px]",
          mobileOpen ? "translate-x-0 w-[248px]" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Redesigned DentalVision AI Logo Area */}
        <div
          className={cn(
            "h-[58px] flex items-center border-b border-[var(--dv-border)] shrink-0",
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-3.5",
          )}
        >
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0 group"
            title="DentalVision AI"
          >
            <BrandMark size={30} className="shrink-0" />
            {!sidebarCollapsed ? (
              <div className="min-w-0 leading-tight">
                <div className="text-[14px] font-bold tracking-[-0.02em] text-[var(--dv-text)] truncate">
                  DentalVision <span className="text-[var(--dv-primary)]">AI</span>
                </div>
                <div className="text-[10.5px] font-medium text-[var(--dv-text-secondary)] truncate">
                  {copy.brandSubtitle}
                </div>
              </div>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:inline-flex items-center justify-center w-6.5 h-6.5 rounded-[7px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)] hover:text-[var(--dv-primary)] hover:border-[var(--dv-primary)]/40 cursor-pointer shrink-0 transition-colors"
            aria-label={sidebarCollapsed ? copy.expandSidebar : copy.collapseSidebar}
            title={sidebarCollapsed ? copy.expandSidebar : copy.collapseSidebar}
          >
            {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden inline-flex items-center justify-center w-7 h-7 rounded-[7px] text-[var(--dv-text-secondary)] hover:bg-[var(--dv-surface-soft)]"
            aria-label={copy.close}
          >
            <X size={15} />
          </button>
        </div>

        {/* Compact Clinical Navigation List with Fixed-Length Custom JS Scrollbar */}
        <CustomScrollArea thumbLength={72} thumbWidth={5} className="flex-1 min-h-0">
          <nav className="px-2.5 py-3 space-y-3.5">
          {SHELL_SECTIONS.map((section) => (
            <div key={section.id} className="space-y-0.5">
              {!sidebarCollapsed ? (
                <div className="px-2.5 pb-1 text-[10px] font-bold tracking-[0.06em] text-[var(--dv-text-secondary)]/85 uppercase">
                  {t(section.titleKey)}
                </div>
              ) : (
                <div className="h-px mx-2 my-1.5 bg-[var(--dv-border)]" />
              )}

              {section.entries.map((entry) => {
                if (entry.kind === "link") {
                  const active = isNavLeafActive(entry, path);
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => navigate(entry.to)}
                      title={sidebarCollapsed ? t(entry.titleKey) : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative w-full flex items-center gap-2.5 rounded-[8px] text-left text-[13px] transition-colors cursor-pointer",
                        sidebarCollapsed ? "justify-center h-9 px-0" : "h-8.5 px-2.5",
                        active
                          ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] font-semibold"
                          : "font-medium text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)]",
                      )}
                    >
                      {active && !sidebarCollapsed ? (
                        <span
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[var(--dv-primary)]"
                          aria-hidden="true"
                        />
                      ) : null}
                      <ModuleIconById
                        id={entry.id}
                        size={16}
                        className={cn(
                          "shrink-0",
                          active ? "text-[var(--dv-primary)]" : "text-[var(--dv-text-secondary)]",
                        )}
                      />
                      {!sidebarCollapsed ? (
                        <span className="flex-1 truncate">{t(entry.titleKey)}</span>
                      ) : null}
                      {!sidebarCollapsed && entry.developing ? (
                        <span className="text-[9.5px] font-semibold text-[var(--dv-text-secondary)] bg-[var(--dv-surface)] border border-[var(--dv-border)] px-1.5 py-0.5 rounded-[4px] shrink-0">
                          {lang === "tr" ? "Ar-Ge" : "Dev"}
                        </span>
                      ) : null}
                    </button>
                  );
                }

                // Radiograph expandable group
                const groupActive = entry.children.some((c) => isNavLeafActive(c, path));
                return (
                  <div key={entry.id} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (sidebarCollapsed) navigate("/xray");
                        else setRadioOpen((v) => !v);
                      }}
                      title={sidebarCollapsed ? t(entry.titleKey) : undefined}
                      className={cn(
                        "relative w-full flex items-center gap-2.5 rounded-[8px] text-left text-[13px] font-medium transition-colors cursor-pointer",
                        sidebarCollapsed ? "justify-center h-9 px-0" : "h-8.5 px-2.5",
                        groupActive && sidebarCollapsed
                          ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] font-semibold"
                          : groupActive
                            ? "text-[var(--dv-text)] font-semibold hover:bg-[var(--dv-surface-soft)]"
                            : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)]",
                      )}
                    >
                      <ModuleIconById
                        id={entry.id}
                        size={16}
                        className={cn(
                          "shrink-0",
                          groupActive ? "text-[var(--dv-primary)]" : "text-[var(--dv-text-secondary)]",
                        )}
                      />
                      {!sidebarCollapsed ? (
                        <>
                          <span className="flex-1 truncate">{t(entry.titleKey)}</span>
                          <ChevronDown
                            size={13}
                            className={cn(
                              "transition-transform duration-150 shrink-0 text-[var(--dv-text-secondary)]",
                              !radioOpen && "-rotate-90",
                            )}
                          />
                        </>
                      ) : null}
                    </button>

                    {!sidebarCollapsed && radioOpen ? (
                      <div className="pl-2.5 ml-3 border-l border-[var(--dv-border)] space-y-0.5">
                        {entry.children.map((child) => {
                          const active = isNavLeafActive(child, path);
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => navigate(child.to)}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "relative w-full flex items-center gap-2 h-8 px-2.5 rounded-[7px] text-left text-[13px] transition-colors cursor-pointer",
                                active
                                  ? "bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] font-semibold"
                                  : "font-medium text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)]",
                              )}
                            >
                              {active ? (
                                <span
                                  className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-full bg-[var(--dv-primary)]"
                                  aria-hidden="true"
                                />
                              ) : null}
                              <ModuleIconById
                                id={child.id}
                                size={14}
                                className={cn(
                                  "shrink-0",
                                  active ? "text-[var(--dv-primary)]" : "text-[var(--dv-text-secondary)]",
                                )}
                              />
                              <span className="flex-1 truncate">{t(child.titleKey)}</span>
                              {child.developing ? (
                                <span className="text-[9.5px] text-[var(--dv-text-secondary)] opacity-80 shrink-0">
                                  {lang === "tr" ? "Ar-Ge" : "Dev"}
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
          </nav>
        </CustomScrollArea>

        {/* Bottom Clinic Account / Sign-In Footer */}
        <div className="p-2.5 border-t border-[var(--dv-border)] shrink-0">
          <button
            type="button"
            onClick={() => navigate("/login")}
            title={sidebarCollapsed ? t("login.submit") : undefined}
            className={cn(
              "w-full flex items-center gap-2.5 rounded-[8px] text-[13px] font-medium text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)] hover:bg-[var(--dv-surface-soft)] transition-colors cursor-pointer",
              sidebarCollapsed ? "justify-center h-9 px-0" : "h-8.5 px-2.5",
            )}
          >
            <LogIn size={15} className="shrink-0" />
            {!sidebarCollapsed ? <span className="truncate">{t("login.title")}</span> : null}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* Pinned Top Navigation Header (No Duplicate Page Title) */}
        <header className="shrink-0 z-30 h-[56px] flex items-center justify-between gap-3 px-4 lg:px-6 bg-[var(--dv-card)] border-b border-[var(--dv-border)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-8.5 h-8.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text)]"
              aria-label={copy.menu}
            >
              <Menu size={16} />
            </button>

            <button
              type="button"
              onClick={() => {
                setPaletteQuery("");
                setCommandOpen(true);
              }}
              className="hidden sm:flex items-center justify-between gap-3 h-8.5 w-64 lg:w-[340px] px-3 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[12px] text-[var(--dv-text-secondary)] hover:border-[var(--dv-primary)]/40 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search size={13.5} className="text-[var(--dv-text-secondary)] shrink-0" />
                <span className="truncate">{copy.quickJump}</span>
              </span>
              <kbd className="font-mono-num text-[10.5px] px-1.5 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-text-secondary)] shrink-0">
                {copy.shortcutHint}
              </kbd>
            </button>
          </div>

          {!capture ? (
            <div className="flex items-center gap-2 shrink-0">
              <div
                className="hidden sm:inline-flex items-center p-0.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)]"
                role="group"
                aria-label="Fixture state"
              >
                <button
                  type="button"
                  onClick={() => patch({ state: "populated" })}
                  className={cn(
                    "px-2.5 py-1 text-[11px] font-semibold rounded-[6px] whitespace-nowrap cursor-pointer transition-colors",
                    fill === "populated"
                      ? "bg-[var(--dv-card)] text-[var(--dv-primary)] shadow-[var(--dv-shadow-sm)]"
                      : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                  )}
                >
                  {copy.statePopulated}
                </button>
                <button
                  type="button"
                  onClick={() => patch({ state: "empty" })}
                  className={cn(
                    "px-2.5 py-1 text-[11px] font-semibold rounded-[6px] whitespace-nowrap cursor-pointer transition-colors",
                    fill === "empty"
                      ? "bg-[var(--dv-card)] text-[var(--dv-primary)] shadow-[var(--dv-shadow-sm)]"
                      : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                  )}
                >
                  {copy.stateEmpty}
                </button>
              </div>

              <div
                className="inline-flex items-center p-0.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)]"
                role="group"
                aria-label={t("settings.language")}
              >
                <button
                  type="button"
                  onClick={() => patch({ lang: "tr" })}
                  className={cn(
                    "px-2 py-1 text-[11px] font-semibold rounded-[6px] cursor-pointer transition-colors",
                    lang === "tr"
                      ? "bg-[var(--dv-primary)] text-white"
                      : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                  )}
                >
                  TR
                </button>
                <button
                  type="button"
                  onClick={() => patch({ lang: "en" })}
                  className={cn(
                    "px-2 py-1 text-[11px] font-semibold rounded-[6px] cursor-pointer transition-colors",
                    lang === "en"
                      ? "bg-[var(--dv-primary)] text-white"
                      : "text-[var(--dv-text-secondary)] hover:text-[var(--dv-text)]",
                  )}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={() => patch({ theme: theme === "light" ? "dark" : "light" })}
                className="inline-flex items-center justify-center w-8.5 h-8.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[var(--dv-text-secondary)] hover:text-[var(--dv-primary)] hover:bg-[var(--dv-surface-soft)] cursor-pointer transition-colors"
                aria-label={theme === "light" ? copy.themeDark : copy.themeLight}
                title={theme === "light" ? copy.themeDark : copy.themeLight}
              >
                {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
              </button>

              <a
                href="/DentalVision_AI_Complete_Platform_Redesign_V2.zip"
                download="DentalVision_AI_Complete_Platform_Redesign_V2.zip"
                className="hidden xl:inline-flex items-center gap-1.5 h-8.5 px-2.5 rounded-[8px] border border-[var(--dv-border)] bg-[var(--dv-card)] text-[11.5px] font-semibold text-[var(--dv-primary)] hover:bg-[var(--dv-surface-soft)] whitespace-nowrap transition-colors"
                title={copy.downloadPackage}
              >
                <Download size={13.5} />
                <span>{copy.downloadPackage}</span>
              </a>

              <button
                type="button"
                onClick={() => navigate(activeChart ? `/patients/${activeChart.id}` : "/patients")}
                className="hidden sm:flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-[8px] border border-transparent hover:border-[var(--dv-border)] hover:bg-[var(--dv-surface-soft)] transition-colors cursor-pointer text-left"
              >
                <div className="w-7.5 h-7.5 rounded-[7px] bg-[var(--dv-primary-soft)] text-[var(--dv-primary)] flex items-center justify-center shrink-0">
                  <User size={14.5} />
                </div>
                <div className="leading-tight hidden lg:block">
                  <div className="text-[10px] text-[var(--dv-text-secondary)]">{copy.activeChart}</div>
                  <div className="text-[11.5px] font-semibold text-[var(--dv-text)] font-mono-num">
                    {activeChart ? activeChart.chartCode : copy.noActiveChart}
                  </div>
                </div>
              </button>
            </div>
          ) : null}
        </header>

        <CustomScrollArea thumbLength={80} thumbWidth={5} scrollKey={path} className="flex-1 min-h-0">
          <div className="min-h-full flex flex-col">
            <main className="flex-1 p-3.5 lg:p-5">
              <div className="mx-auto max-w-[1440px]">{children}</div>
            </main>

            {!capture ? (
              <footer className="px-4 lg:px-6 py-2 border-t border-[var(--dv-border)] bg-[var(--dv-card)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--dv-text-secondary)]">
                <span>{copy.banner}</span>
                <span>{copy.clinicalDisclaimerShort}</span>
              </footer>
            ) : null}
          </div>
        </CustomScrollArea>
      </div>

      {commandOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/45"
          onClick={() => setCommandOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={copy.quickJump}
            className="w-full max-w-lg rounded-[12px] border border-[var(--dv-border)] bg-[var(--dv-card)] shadow-[var(--dv-shadow-md)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 h-11 border-b border-[var(--dv-border)]">
              <Search size={14.5} className="text-[var(--dv-primary)] shrink-0" />
              <input
                autoFocus
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder={copy.quickJump}
                className="w-full bg-transparent text-[13px] text-[var(--dv-text)] placeholder:text-[var(--dv-text-secondary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-[11px] font-mono-num px-2 py-0.5 rounded-[5px] border border-[var(--dv-border)] bg-[var(--dv-surface-soft)] text-[var(--dv-text-secondary)] cursor-pointer"
              >
                ESC
              </button>
            </div>
            <CustomScrollArea thumbLength={70} thumbWidth={5} viewportClassName="max-h-80 p-2 space-y-2">
              <div>
                <div className="px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[var(--dv-text-secondary)]">
                  {t("nav.section.analysis")} & {t("nav.section.records")}
                </div>
                {paletteResults.routeMatches.map((route) => (
                  <button
                    key={route.to}
                    type="button"
                    onClick={() => navigate(route.to)}
                    className="w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-[7px] text-left text-[12.5px] hover:bg-[var(--dv-surface-soft)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <ModuleIconById id={route.id} size={15} className="text-[var(--dv-primary)] shrink-0" />
                      <span className="truncate font-medium text-[var(--dv-text)]">{t(route.titleKey)}</span>
                    </span>
                    <span className="font-mono-num text-[11px] text-[var(--dv-text-secondary)] shrink-0">
                      {route.to}
                    </span>
                  </button>
                ))}
              </div>
              {paletteResults.chartMatches.length > 0 ? (
                <div className="pt-1 border-t border-[var(--dv-border)]">
                  <div className="px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[var(--dv-text-secondary)]">
                    {t("patients.title")}
                  </div>
                  {paletteResults.chartMatches.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setActiveChartId(c.id);
                        navigate(`/patients/${c.id}`);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-[7px] text-left text-[12.5px] hover:bg-[var(--dv-surface-soft)] cursor-pointer"
                    >
                      <span className="font-medium text-[var(--dv-text)] truncate">{c.displayLabel}</span>
                      <span className="font-mono-num text-[11px] text-[var(--dv-primary)]">{c.chartCode}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </CustomScrollArea>
          </div>
        </div>
      ) : null}
    </div>
  );
}
