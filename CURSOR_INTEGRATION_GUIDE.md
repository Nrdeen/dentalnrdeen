# DentalVision AI — Complete Platform UI/UX Expansion (V2)
## Cursor Integration Guide, Route Inventory & Backend Integration Requirements

---

## 1. Scope & Functional Boundaries

This package is an **isolated frontend UI/UX design expansion and preview implementation** built on the approved visual design standard established by the Intraoral Image Analysis (`/intraoral`) and Panoramic Analysis (`/xray`) interfaces.

### Explicitly Preserved (Unmodified) Boundaries
- **AI models & inference pipelines**: Not modified. No live inference or fabricated AI outputs are introduced.
- **Clinical rules & medical thresholds**: Protected default confidence threshold (`0.40`, range `0.25–0.90`) and supported intraoral categories (`caries`, `gingiva`) remain untouched.
- **Scientific protocols & FDI conventions**: ISO 3950 adult FDI quadrants (`Q1 18–11`, `Q2 21–28`, `Q4 48–41`, `Q3 31–38`) and neutral-tooth disclaimer ("neutral contour does not imply the tooth is clinically healthy") are preserved across every chart.
- **Production state, backend APIs, auth, & database schemas**: Not modified. All preview state runs inside isolated synthetic preview adapters (`src/preview/context.tsx`, `src/preview/fixtures.ts`, `src/preview/not-a-production-adapter.ts`).
- **Clinical image slots**: All clinical image viewports remain strictly empty by default and accept local drag-and-drop / file-picker images for layout inspection only. No artificial teeth, radiographs, CBCT scans, or segmentation masks are generated.

---

## 2. Approved Visual Identity & Design Tokens

Defined in `src/index.css` and shared via `src/components/ui/DesignPrimitives.tsx`:
- **Page background**: Soft blue-gray (`#F3F6FC` light / `#0F172A` dark)
- **Sidebar & cards**: Pure white (`#FFFFFF` light / `#141E33` dark) with subtle hairline borders (`#E2E8F0` / `#1E2D45`) and minimal shadow elevation
- **Primary clinical accent**: `#0866FF` light / `#2563EB` dark
- **Typography**: Self-hosted `Plus Jakarta Sans` (400, 500, 600, 700, Latin + Latin-Ext for Turkish) + `IBM Plex Mono` (`tabular-nums`) for FDI codes, dates, counts, and timestamps
- **Typography Scale**: `22px` page headers, `16px` section titles & KPIs, `14px` card/finding titles, `13px` body & tables, `12px` labels, tabs, and clinical notes
- **Navigation Tabs**: Consistent `UnderlineTabs` component across redesigned and newly introduced clinical pages
- **Localization**: Full Turkish (`tr`, default) and English (`en`) support via `src/i18n/catalog.ts` + `src/i18n/snapshot.json`
- **Dual Theme**: Complete Light and Dark modes using CSS variables + Tailwind v4 `@custom-variant dark`

---

## 3. Updated Route Inventory

### Preserved Existing Routes
| Route | Sidebar Section | Turkish Label | English Label | Status |
|---|---|---|---|---|
| `/` | GENEL | Ana Sayfa | Home | Preserved |
| `/intraoral` | ANALİZ MERKEZİ | Ağız İçi Görüntü Analizi | Intraoral Image Analysis | Approved Standard (Preserved) |
| `/xray` | ANALİZ MERKEZİ → Röntgen Analizi | Panoramik Analiz | Panoramic Analysis | Approved Standard (Preserved) |
| `/periapical` | ANALİZ MERKEZİ → Röntgen Analizi | Periapikal | Periapical | R&D Workspace (Expanded) |
| `/bitewing` | ANALİZ MERKEZİ → Röntgen Analizi | Bitewing | Bitewing | R&D Workspace (Expanded) |
| `/cephalometric` | ANALİZ MERKEZİ → Röntgen Analizi | Sefalometrik | Cephalometric | R&D Workspace (Expanded) |
| `/cbct` | ANALİZ MERKEZİ → Röntgen Analizi | CBCT / 3B | CBCT / 3D | R&D Workspace (Expanded) |
| `/orthodontic` | ANALİZ MERKEZİ | Ortodontik Analiz | Orthodontic Analysis | R&D Workspace (Expanded) |
| `/multimodal` | ANALİZ MERKEZİ | Çok Modlu Analiz | Multimodal Analysis | Redesigned Hub |
| `/patients` | KLİNİK YÖNETİM | Hasta Yönetimi | Patient Management | Redesigned |
| `/patients/:patientId` | KLİNİK YÖNETİM (child) | Hasta Profili | Patient Profile | Redesigned |
| `/patients/:patientId/compare` | KLİNİK YÖNETİM (child) | Karşılaştırma | Comparison | Redesigned |
| `/report` | RAPORLAR VE KAYITLAR | Birleşik Rapor | Combined Report | Redesigned |
| `/history` | RAPORLAR VE KAYITLAR | Analiz Geçmişi | Analysis History | Redesigned |
| `/settings` | YÖNETİM | Ayarlar | Settings | Redesigned |
| `/login` | Footer / Auth | Oturum Aç | Sign In | Preserved Preview |

### Proposed Routes for New Clinical Workflow Interfaces
| Proposed Route | Sidebar Section | Turkish Label | English Label | Purpose |
|---|---|---|---|---|
| `/compare` | KLİNİK YÖNETİM | Karşılaştırma | Comparison | Direct standalone comparison workspace entry (supports patient switcher in addition to `/patients/:id/compare`) |
| `/treatment-plan` | KLİNİK YÖNETİM | Tedavi Planı | Treatment Plan | Physician-controlled treatment items, FDI tooth sync, stages, appointment scheduling, and clinical notes |
| `/consultation` | KLİNİK YÖNETİM | Hasta Sunum Modu | Patient Consultation View | Chairside presentation view displaying strictly physician-approved (`accepted`) findings with simplified language and hidden technical confidence scores |
| `/audit` | RAPORLAR VE KAYITLAR | Klinik İnceleme Geçmişi | Clinical Review History | Physician accept/reject/pending review log across examinations with timestamps and review notes |

---

## 4. Changed & Added Files Inventory

### Core Styles, Localization & Synthetic Preview Adapters
- `src/index.css` — Fixed Plus Jakarta Sans weight `500` latin `@font-face` source and added `@media print` sheet rules.
- `src/i18n/catalog.ts` — Expanded complete Turkish & English dictionary for all redesigned, R&D, and new clinical workflow interfaces.
- `src/preview/fixtures.ts` — Expanded isolated synthetic fixtures (`readSyntheticMultimodalRows` with conflict/unassigned states, `readSyntheticComparisonVisits`, `readSyntheticHistoryRecords`, `INITIAL_TREATMENT_ITEMS`, `readSyntheticAuditRecords`).
- `src/preview/context.tsx` — Added isolated preview session state for review notes, chart archive toggles, treatment note editing/removal, and report layout preferences.

### Redesigned Existing Pages
- `src/pages/ReportPage.tsx` — Multimodal Combined Report with interactive FDI odontogram, per-tooth side-by-side intraoral/panoramic source cards, explicit uncertainty & conflict grouping, physician review status, underline tabs, and clinical print/PDF preview sheet.
- `src/pages/ComparePage.tsx` — Dual empty clinical viewer workstation with patient selector, modality underline tabs, per-slot visit selectors, optional synchronized zoom/pan toolbar, slot swap (`A ↔ B`), dynamic side-by-side findings, and session comparison observation notes.
- `src/pages/PatientsPage.tsx` — Compact Patient Management table (search, underline status filters, sort, registration form, archive/restore, quick actions) and comprehensive Patient Profile (6 underline tabs including live odontogram tooth-context panel, medical & dental anamnesis, visit timeline + examination history, empty image slots + reports, physician-reviewed findings, and treatment follow-up).
- `src/pages/RecordsPages.tsx` — Redesigned Analysis History (KPI strip, modality underline tabs, review status filter, live search, report/workstation links, empty state) and Settings organized into `Account & Clinic`, `Appearance & Language`, `Reports & Preferences`, and `Privacy & Scope`.

### Research & Development Imaging Workspaces
- `src/pages/ResearchWorkspacesPage.tsx` — Modality-specific empty workspaces for `Periapikal` (region tabs + FDI target), `Bitewing` (bilateral Right+Left dual empty viewports or single view), `Sefalometrik` (Lateral/PA projection + disabled landmark/angle reference checklist), `CBCT / 3B` (MPR 3-plane Axial/Coronal/Sagittal empty slots + explicitly unimplemented 3D/DICOM panel), and `Ortodontik Analiz` (5 orthodontic photo framing tabs). All unavailable analysis, DICOM, 3D rendering, and measurement controls remain strictly disabled.

### New Clinical Workflow Interfaces
- `src/pages/ConsultationPage.tsx` — Patient Consultation View with patient-friendly FDI odontogram, dual empty image slots (Intraoral / Radiograph), strictly physician-approved findings filter, plain-language explanations, zero confidence scores, and full-screen Presentation Mode (`ESC` to exit).
- `src/pages/TreatmentPlanPage.tsx` — Treatment Plan with odontogram tooth sync, progress overview bar, physician-entered procedure form, stage transitions, inline clinical note editing, appointment schedule card, and explicit physician-control notice.
- `src/pages/ClinicalAuditPage.tsx` — Clinical Review History with Accepted/Rejected/Pending underline tabs, modality filter, search, reviewing physician & timestamp columns, expandable editable review notes, and synthetic preview disclaimer.

### Approved Preserved Interfaces (Not Redesigned From Scratch)
- `src/pages/IntraoralPage.tsx`
- `src/pages/PanoramicPage.tsx`
- `src/components/intraoral/IntraoralCdssPanel.tsx`
- `src/components/layout/AppShell.tsx`
- `src/components/analysis/DentalFdiChart.tsx`
- `src/components/ui/DesignPrimitives.tsx`
- `src/components/ui/EmptyClinicalViewer.tsx`

---

## 5. Future Backend & Functional Integration Requirements

When integrating these interfaces into the production DentalVision AI application in Cursor, replace imports from `src/preview/context.tsx` and `src/preview/fixtures.ts` with your production API hooks/stores while preserving the UI contracts below:

1. **Birleşik Rapor (`/report`)**
   - Connect to multimodal aggregation endpoint returning explicitly linked intraoral + panoramic records only when `patient_id` and verified `fdi` match.
   - Preserve separate flags for `aligned`, `single_modality`, `conflict`, and `uncertain` (`fdi === null`). Never auto-merge unrelated exams.
   - Connect the disabled `Download PDF` button to the existing server-side PDF generator endpoint.

2. **Karşılaştırma (`/compare` and `/patients/:patientId/compare`)**
   - Bind Visit A / Visit B selectors to `GET /api/patients/:id/examinations?modality=...`.
   - Load authenticated clinical images into `EmptyClinicalViewer` slots via signed URLs or authenticated blob fetch.
   - Persist physician comparison observations via `POST /api/patients/:id/comparison-notes`. Do not add automated change/progression inference unless scientifically validated.

3. **Hasta Yönetimi & Hasta Profili (`/patients`, `/patients/:patientId`)**
   - Bind table queries, pagination, sorting, and archive toggles to production patient endpoints.
   - Connect registration form to `POST /api/patients`.
   - Populate Medical & Dental History, Visit Timeline, Examination History, Image Archive, Reviewed Findings, and Treatment tabs from their respective domain endpoints.

4. **Analiz Geçmişi (`/history`)**
   - Bind examination records, modality filters, and review summary counts to `GET /api/analyses`.

5. **Ayarlar (`/settings`)**
   - Persist appearance (`theme`), language (`lang`), report display preferences, and supported threshold/category defaults to user preferences storage.
   - Bind Account and Clinic sections to authenticated session/clinic metadata endpoints (do not create client-side auth bypasses).

6. **R&D Workspaces (`/periapical`, `/bitewing`, `/cephalometric`, `/cbct`, `/orthodontic`)**
   - Keep `Start Analysis`, measurement tools, and DICOM/3D controls disabled behind feature flags until validated models and DICOM/MPR services are deployed in production.

7. **Hasta Sunum Modu (`/consultation`)**
   - Enforce server-side and client-side filtering: **only findings with `review_status === "accepted"`** may be returned or rendered.
   - Strip model confidence scores from consultation DTOs so technical scores are never exposed to patients.

8. **Tedavi Planı (`/treatment-plan`)**
   - Create dedicated physician-authored CRUD endpoints (`GET/POST/PATCH/DELETE /api/patients/:id/treatment-items`).
   - Enforce that treatment items require explicit clinician submission (`entered_by_user_id`); never auto-populate treatment items directly from unreviewed AI detections.

9. **Klinik İnceleme Geçmişi (`/audit`)**
   - Replace synthetic records with an append-only backend audit log (`GET /api/reviews/audit`, `POST /api/findings/:id/review`) recording immutable `reviewer_user_id`, `previous_status`, `new_status`, `reviewed_at` (server UTC), and `review_note`.

---

## 6. Cursor Integration Steps

1. Copy updated components (`src/components/**`), pages (`src/pages/**`), styles (`src/index.css`), fonts (`public/fonts/**`), and localization keys (`src/i18n/catalog.ts`) into your production repository.
2. **Do not** copy `src/preview/fixtures.ts` or `src/preview/not-a-production-adapter.ts` into production bundles; replace `usePreview()` calls with your production auth, router, i18n, and API query hooks.
3. Verify routes in your production router match Section 3 above.
4. Run type-checking (`npm run lint`) and production build (`npm run build`) before deployment.
