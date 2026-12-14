import { Shell } from "./components/layout/AppShell";
import { ClinicalAuditPage } from "./pages/ClinicalAuditPage";
import { ComparePage } from "./pages/ComparePage";
import { ConsultationPage } from "./pages/ConsultationPage";
import { HomePage } from "./pages/HomePage";
import { IntraoralPage } from "./pages/IntraoralPage";
import { PanoramicPage } from "./pages/PanoramicPage";
import { PatientPage, PatientsPage } from "./pages/PatientsPage";
import { HistoryPage, LoginPage, SettingsPage } from "./pages/RecordsPages";
import { ReportPage } from "./pages/ReportPage";
import { MultimodalHubPage, ResearchWorkspacePage } from "./pages/ResearchWorkspacesPage";
import { TreatmentPlanPage } from "./pages/TreatmentPlanPage";
import { usePreview } from "./preview/context";

export default function App() {
  const { path } = usePreview();

  if (path === "/login") {
    return <LoginPage />;
  }

  let page = <HomePage />;

  if (path === "/intraoral") {
    page = <IntraoralPage />;
  } else if (path === "/xray") {
    page = <PanoramicPage />;
  } else if (path === "/periapical") {
    page = <ResearchWorkspacePage moduleId="periapical" />;
  } else if (path === "/bitewing") {
    page = <ResearchWorkspacePage moduleId="bitewing" />;
  } else if (path === "/cephalometric") {
    page = <ResearchWorkspacePage moduleId="cephalometric" />;
  } else if (path === "/cbct") {
    page = <ResearchWorkspacePage moduleId="cbct" />;
  } else if (path === "/orthodontic") {
    page = <ResearchWorkspacePage moduleId="orthodontic" />;
  } else if (path === "/multimodal") {
    page = <MultimodalHubPage />;
  } else if (path === "/patients") {
    page = <PatientsPage />;
  } else if (path === "/compare") {
    page = <ComparePage />;
  } else if (/^\/patients\/[^/]+\/compare\/?$/.test(path)) {
    const patientId = path.split("/")[2] ?? "syn-chart-014";
    page = <ComparePage patientId={patientId} />;
  } else if (/^\/patients\/[^/]+\/?$/.test(path)) {
    const patientId = path.split("/")[2] ?? "syn-chart-014";
    page = <PatientPage patientId={patientId} />;
  } else if (path === "/treatment-plan") {
    page = <TreatmentPlanPage />;
  } else if (path === "/consultation") {
    page = <ConsultationPage />;
  } else if (path === "/report") {
    page = <ReportPage />;
  } else if (path === "/history") {
    page = <HistoryPage />;
  } else if (path === "/audit") {
    page = <ClinicalAuditPage />;
  } else if (path === "/settings") {
    page = <SettingsPage />;
  }

  return <Shell>{page}</Shell>;
}
