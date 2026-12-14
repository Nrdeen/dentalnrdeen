import snapshot from "./snapshot.json";

export type Lang = "en" | "tr";

const tables = snapshot as {
  en: Record<string, string>;
  tr: Record<string, string>;
  role: string;
};

const EXTRA_KEYS: Record<Lang, Record<string, string>> = {
  tr: {
    "nav.section.clinical": "KLİNİK YÖNETİM",
    "nav.section.records": "RAPORLAR VE KAYITLAR",
    "nav.treatment": "Tedavi Planı",
    "nav.consultation": "Hasta Sunum Modu",
    "nav.compare": "Karşılaştırma",
    "nav.audit": "Klinik İnceleme Geçmişi",
  },
  en: {
    "nav.section.clinical": "CLINICAL MANAGEMENT",
    "nav.section.records": "REPORTS & RECORDS",
    "nav.treatment": "Treatment Plan",
    "nav.consultation": "Patient Consultation",
    "nav.compare": "Comparison",
    "nav.audit": "Clinical Review History",
  },
};

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const extra = EXTRA_KEYS[lang][key];
  const table = lang === "tr" ? tables.tr : tables.en;
  let text = extra ?? table[key] ?? tables.en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

export function findingLabel(lang: Lang, key: string): string {
  const mapped = `findings.${key}`;
  const table = lang === "tr" ? tables.tr : tables.en;
  if (table[mapped]) return table[mapped];
  if (tables.en[mapped]) return tables.en[mapped];
  return key;
}

export const previewCopy = {
  en: {
    brandSubtitle: "Digital Dentistry",
    banner: "Synthetic preview. No backend, database, or live inference.",
    skinRedesign: "Redesign",
    skinCurrent: "Current",
    statePopulated: "Populated",
    stateEmpty: "Empty",
    themeLight: "Light",
    themeDark: "Dark",
    filmMark: "SYNTHETIC — not a patient image",
    noScore: "Model confidence is not a clinical diagnosis or severity score",
    layoutOnly: "Synthetic layout fixture. Clinical rules stay in the protected engine.",
    signInBlocked: "Preview sign-in does not contact a server.",
    pdfBlocked: "Preview export disabled — PDF engine runs in the connected backend.",
    menu: "Menu",
    close: "Close",
    contour: "Contour Layer",
    fdiBadges: "FDI Badges",
    diseaseOverlay: "Disease Overlay",
    selectedTooth: "Selected Tooth",
    neutralNotHealthy: "Neutral contour does not imply the tooth is clinically healthy.",
    quickJump: "Quick jump to route or chart...",
    shortcutHint: "⌘K",
    collapseSidebar: "Collapse sidebar",
    expandSidebar: "Expand sidebar",
    activeChart: "Active Context",
    noActiveChart: "No chart selected",
    clearContext: "Clear",
    readyModulesTitle: "Active Clinical Modules",
    developingModulesTitle: "Research & Developing Modules",
    recentWorkflowsTitle: "Synthetic Demonstration Cases",
    openWorkstation: "Open Workstation",
    downloadPackage: "Export V2 ZIP",
    clinicalDisclaimerShort: "Research decision support tool. Not a standalone diagnostic device.",
    demoDataBadge: "Synthetic Demo Data",
    demoViewerSlotTitle: "Clinical Image Slot (Demo Mode)",
    demoViewerSlotHint: "Ready for real clinical image integration. Upload a local image or inspect the synthetic results.",
    awaitingImage: "Awaiting image",

    // Combined Report
    repTabSummary: "Summary",
    repTabSideBySide: "Side-by-Side Findings",
    repTabUncertainty: "Uncertainty & Conflicts",
    repTabPrint: "Print & PDF Preview",
    repSourceModality: "Source Modality",
    repNoAutoMerge: "Unrelated examinations are never merged automatically. Intraoral and panoramic modalities are linked only when FDI alignment is verified.",
    repConflictBadge: "Conflicting / Unverified",
    repSingleModalityBadge: "Single Modality Only",
    repUnassignedBadge: "Unassigned FDI",
    repAlignedBadge: "Cross-Modality Aligned",
    repPrintSheet: "Print Preview",
    repPhysicianSignoff: "Physician Sign-Off (Preview Placeholder)",
    repToothCompareHint: "Select any tooth on the FDI odontogram to inspect intraoral and panoramic findings side by side.",

    // Comparison
    cmpExamSelector: "Examination / Visit",
    cmpSyncedBadge: "Zoom & Pan Synced",
    cmpNoAutoDiff: "No automated disease progression or unvalidated change detection is computed in this preview.",
    cmpSwapSlots: "Swap A ↔ B",
    cmpSaveNote: "Save Observation",
    cmpSavedNotesTitle: "Recorded Physician Comparison Notes (Session Preview)",
    cmpNoNotesYet: "No comparison observations recorded in this session yet.",

    // Patient Management & Profile
    patSortLabel: "Sort by",
    patSortRecent: "Last visit",
    patSortName: "Name",
    patSortBirth: "Birth year",
    patSortExams: "Examinations",
    patNewBtn: "New Patient (Preview)",
    patMedicalHistory: "Medical & Dental History",
    patTimeline: "Visits & Examination History",
    patImagesReports: "Images & Reports",
    patReviewedFindings: "Physician-Reviewed Findings",
    patTreatmentFollowup: "Treatment & Follow-up",
    patArchiveAction: "Archive",
    patRestoreAction: "Restore",
    patExamHistoryTitle: "Examination History",
    patSelectedToothDetail: "Selected Tooth Context",

    // History
    histFilterReviewAll: "All Reviews",
    histFilterReviewed: "Reviewed",
    histFilterPending: "Pending Review",

    // Settings
    setTabAccount: "Account & Clinic",
    setTabAppearance: "Appearance & Language",
    setTabReports: "Reports & Preferences",
    setTabPrivacy: "Privacy & Scope",
    setClinicSection: "Clinic Information (Preview)",
    setAccountSection: "Physician Account Context (Preview)",
    setReportPrefsTitle: "Report Layout Preferences (Preview)",
    setReportIncludeFdi: "Include FDI odontogram in combined report preview",
    setReportIncludeUnassigned: "Disclose unassigned FDI findings in print sheet",
    setReportOrientation: "Print sheet orientation",
    setPortrait: "Portrait (A4)",
    setLandscape: "Landscape (A4)",
    setSidebarDefault: "Compact collapsed sidebar mode",
    setNotOperationalTitle: "Unsupported / Backend-Managed Capabilities",
    setNotOperationalBody: "Authentication credentials, user role administration, clinic billing, DICOM PACS endpoints, and server-side audit persistence are managed exclusively by the production backend and are intentionally omitted from this frontend preview.",

    // Research Workspaces
    rndStatusBadge: "R&D — Model In Development",
    rndDisabledNotice: "AI analysis, automated measurements, 3D rendering, and DICOM processing are not yet implemented for this modality.",
    rndUploadHint: "Upload a local sample image to inspect viewer framing and brightness/contrast tools.",
    rndDisabledToolsLabel: "Unavailable R&D Tools (Disabled)",

    // Patient Consultation View
    conTitle: "Patient Consultation View",
    conSubtitle: "Chairside visual communication showing only physician-approved clinical findings.",
    conPresentMode: "Presentation Mode",
    conExitPresent: "Exit Presentation",
    conApprovedOnlyBadge: "Physician-Approved Findings Only",
    conNoConfidenceNote: "Technical AI confidence scores are hidden in patient consultation mode.",
    conEmptyApproved: "No physician-approved findings yet. Accept findings in the Clinical Workstation or Review History to display them here.",
    conPrevFinding: "Previous",
    conNextFinding: "Next",
    conWhatItMeans: "What This Means for You",
    conNextSteps: "Suggested Discussion Point",
    conSlotIntraoral: "Intraoral Photo Slot",
    conSlotRadiograph: "Radiograph Slot",

    // Treatment Plan
    trtTitle: "Treatment Plan",
    trtSubtitle: "Physician-entered procedures, treatment stages, appointments, and clinical follow-up.",
    trtPhysicianControlNotice: "Treatment plans are entered and controlled solely by the physician — never generated automatically from AI outputs.",
    trtAddProcedure: "Add Procedure",
    trtStagePlanned: "Planned",
    trtStageActive: "In Progress",
    trtStageCompleted: "Completed",
    trtStageFollowup: "Follow-up",
    trtProgressTitle: "Treatment Progress Overview",
    trtUpcomingAppts: "Appointment Schedule",
    trtRemoveItem: "Remove",

    // Clinical Review History (Audit)
    audTitle: "Clinical Review History",
    audSubtitle: "Track physician acceptance, rejection, and pending review decisions across examinations.",
    audNotProductionAudit: "Synthetic preview review log only — not an immutable production audit trail.",
    audAccepted: "Accepted",
    audRejected: "Rejected",
    audPending: "Pending",
    audPhysician: "Reviewing Physician",
    audTimestamp: "Timestamp",
    audNotes: "Review Notes",
    audSaveNote: "Update Note",
    audResetPending: "Reset",
  },
  tr: {
    brandSubtitle: "Dijital Diş Hekimliği",
    banner: "Sentetik önizleme. Sunucu, veritabanı veya canlı çıkarım yok.",
    skinRedesign: "Yeni Tasarım",
    skinCurrent: "Mevcut",
    statePopulated: "Dolu",
    stateEmpty: "Boş",
    themeLight: "Açık",
    themeDark: "Koyu",
    filmMark: "SENTETİK — hasta görüntüsü değil",
    noScore: "Model güven skoru klinik tanı veya şiddet derecesi değildir",
    layoutOnly: "Sentetik yerleşim fikstürü. Klinik kurallar korumalı motorda kalır.",
    signInBlocked: "Önizleme oturumu bir sunucuya bağlanmaz.",
    pdfBlocked: "Önizleme dışa aktarımı devre dışı — PDF motoru bağlı sunucuda çalışır.",
    menu: "Menü",
    close: "Kapat",
    contour: "Kontur Katmanı",
    fdiBadges: "FDI Etiketleri",
    diseaseOverlay: "Bulgu Katmanı",
    selectedTooth: "Seçili Diş",
    neutralNotHealthy: "Nötr kontur dişin klinik olarak sağlıklı olduğu anlamına gelmez.",
    quickJump: "Rota veya hasta kaydına git...",
    shortcutHint: "⌘K",
    collapseSidebar: "Kenar çubuğunu daralt",
    expandSidebar: "Kenar çubuğunu genişlet",
    activeChart: "Aktif Bağlam",
    noActiveChart: "Kayıt seçilmedi",
    clearContext: "Temizle",
    readyModulesTitle: "Aktif Klinik Modüller",
    developingModulesTitle: "Araştırma ve Geliştirme Modülleri",
    recentWorkflowsTitle: "Sentetik Örnek Vakalar",
    openWorkstation: "Çalışma Alanını Aç",
    downloadPackage: "V2 ZIP İndir",
    clinicalDisclaimerShort: "Araştırma amaçlı klinik karar destek aracı. Tek başına tanı cihazı değildir.",
    demoDataBadge: "Sentetik Örnek Veri",
    demoViewerSlotTitle: "Klinik Görüntü Alanı (Örnek Mod)",
    demoViewerSlotHint: "Gerçek klinik görüntü entegrasyonuna hazır. Kendi görüntünüzü yükleyebilir veya sentetik örnek veriyi inceleyebilirsiniz.",
    awaitingImage: "Görüntü bekleniyor",

    // Combined Report
    repTabSummary: "Özet",
    repTabSideBySide: "Karşılaştırmalı Bulgular",
    repTabUncertainty: "Belirsizlik ve Çelişkiler",
    repTabPrint: "Yazdırma ve PDF Önizleme",
    repSourceModality: "Kaynak Modalite",
    repNoAutoMerge: "İlişkisiz muayeneler otomatik olarak birleştirilmez. Ağız içi ve panoramik bulgular yalnızca doğrulanan FDI eşleşmesiyle ilişkilendirilir.",
    repConflictBadge: "Çelişkili / Doğrulanmamış",
    repSingleModalityBadge: "Yalnızca Tek Modalite",
    repUnassignedBadge: "FDI Atanmamış",
    repAlignedBadge: "Çapraz Modalite Uyumlu",
    repPrintSheet: "Yazdırma Önizleme",
    repPhysicianSignoff: "Hekim Onay Alanı (Önizleme)",
    repToothCompareHint: "Ağız içi ve panoramik bulguları yan yana görmek için FDI odontogramından bir diş seçin.",

    // Comparison
    cmpExamSelector: "Muayene / Ziyaret",
    cmpSyncedBadge: "Yakınlaştırma ve Kaydırma Eşitlendi",
    cmpNoAutoDiff: "Bu önizlemede otomatik hastalık ilerlemesi veya doğrulanmamış değişiklik tespiti hesaplanmaz.",
    cmpSwapSlots: "A ↔ B Değiştir",
    cmpSaveNote: "Gözlemi Kaydet",
    cmpSavedNotesTitle: "Kaydedilen Hekim Karşılaştırma Notları (Oturum Önizlemesi)",
    cmpNoNotesYet: "Bu oturumda henüz karşılaştırma gözlemi kaydedilmedi.",

    // Patient Management & Profile
    patSortLabel: "Sırala",
    patSortRecent: "Son ziyaret",
    patSortName: "Hasta adı",
    patSortBirth: "Doğum yılı",
    patSortExams: "Muayene sayısı",
    patNewBtn: "Yeni Hasta (Önizleme)",
    patMedicalHistory: "Tıbbi ve Dental Geçmiş",
    patTimeline: "Ziyaret ve Muayene Geçmişi",
    patImagesReports: "Görüntüler ve Raporlar",
    patReviewedFindings: "Hekim İncelemeli Bulgular",
    patTreatmentFollowup: "Tedavi ve Takip",
    patArchiveAction: "Arşivle",
    patRestoreAction: "Aktifleştir",
    patExamHistoryTitle: "Muayene Geçmişi",
    patSelectedToothDetail: "Seçili Diş Bağlamı",

    // History
    histFilterReviewAll: "Tüm İncelemeler",
    histFilterReviewed: "İncelenmiş",
    histFilterPending: "İnceleme Bekleyen",

    // Settings
    setTabAccount: "Hesap ve Klinik",
    setTabAppearance: "Görünüm ve Dil",
    setTabReports: "Raporlar ve Tercihler",
    setTabPrivacy: "Gizlilik ve Kapsam",
    setClinicSection: "Klinik Bilgileri (Önizleme)",
    setAccountSection: "Hekim Oturum Bilgisi (Önizleme)",
    setReportPrefsTitle: "Rapor Yerleşim Tercihleri (Önizleme)",
    setReportIncludeFdi: "Birleşik rapor önizlemesinde FDI odontogramını göster",
    setReportIncludeUnassigned: "Yazdırma sayfasında FDI atanmamış bulguları belirt",
    setReportOrientation: "Yazdırma sayfa yönü",
    setPortrait: "Dikey (A4)",
    setLandscape: "Yatay (A4)",
    setSidebarDefault: "Daraltılmış kenar çubuğu görünümü",
    setNotOperationalTitle: "Desteklenmeyen / Sunucu Tarafı Yetenekler",
    setNotOperationalBody: "Kimlik doğrulama bilgileri, kullanıcı rol yönetimi, klinik faturalandırma, DICOM PACS bağlantıları ve sunucu taraflı kalıcı denetim kayıtları yalnızca bağlı üretim sunucusunda yönetilir; bu önizlemede yapay olarak oluşturulmamıştır.",

    // Research Workspaces
    rndStatusBadge: "Ar-Ge — Geliştirme Aşamasında",
    rndDisabledNotice: "Bu modalite için yapay zekâ çıkarımı, otomatik ölçüm, 3B görselleştirme veya DICOM işleme henüz etkin değildir.",
    rndUploadHint: "Görüntü çerçevesini ve parlaklık/kontrast araçlarını önizlemek için yerel bir örnek görüntü yükleyebilirsiniz.",
    rndDisabledToolsLabel: "Etkin Olmayan Ar-Ge Araçları (Devre Dışı)",

    // Patient Consultation View
    conTitle: "Hasta Sunum Modu",
    conSubtitle: "Yalnızca hekim tarafından onaylanmış klinik bulguları hasta dostu açıklamalarla gösterir.",
    conPresentMode: "Sunum Modu",
    conExitPresent: "Sunumdan Çık",
    conApprovedOnlyBadge: "Yalnızca Hekim Onaylı Bulgular",
    conNoConfidenceNote: "Hasta sunum modunda teknik yapay zekâ güven skorları gizlenir.",
    conEmptyApproved: "Henüz hekim tarafından onaylanmış bulgu bulunmuyor. Burada görüntülemek için Çalışma Alanından veya Klinik İnceleme Geçmişinden bulguları onaylayın.",
    conPrevFinding: "Önceki",
    conNextFinding: "Sonraki",
    conWhatItMeans: "Sizin İçin Ne Anlama Gelir?",
    conNextSteps: "Hekimle Görüşme Noktası",
    conSlotIntraoral: "Ağız İçi Fotoğraf Alanı",
    conSlotRadiograph: "Röntgen Alanı",

    // Treatment Plan
    trtTitle: "Tedavi Planı",
    trtSubtitle: "Hekim tarafından girilen işlemler, tedavi aşamaları, randevular ve klinik takip.",
    trtPhysicianControlNotice: "Tedavi planları yalnızca hekim tarafından oluşturulur ve düzenlenir — yapay zekâ bulgularından otomatik plan üretilmez.",
    trtAddProcedure: "İşlem Ekle",
    trtStagePlanned: "Planlandı",
    trtStageActive: "Devam Ediyor",
    trtStageCompleted: "Tamamlandı",
    trtStageFollowup: "Takip",
    trtProgressTitle: "Tedavi İlerleme Özeti",
    trtUpcomingAppts: "Randevu Planlaması",
    trtRemoveItem: "Kaldır",

    // Clinical Review History (Audit)
    audTitle: "Klinik İnceleme Geçmişi",
    audSubtitle: "Muayeneler genelinde hekim kabul, ret ve bekleyen değerlendirme kararlarını takip edin.",
    audNotProductionAudit: "Yalnızca sentetik önizleme kayıtlarıdır — değiştirilemez üretim denetim sistemi değildir.",
    audAccepted: "Kabul Edildi",
    audRejected: "Reddedildi",
    audPending: "Beklemede",
    audPhysician: "İnceleyen Hekim",
    audTimestamp: "Zaman Damgası",
    audNotes: "İnceleme Notları",
    audSaveNote: "Notu Güncelle",
    audResetPending: "Sıfırla",
  },
} as const;
