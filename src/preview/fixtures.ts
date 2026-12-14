import { asProductionAdapter, MODULE_ROLE } from "./not-a-production-adapter";

export { MODULE_ROLE };

/** Adult FDI arches. Quadrants match src/lib/dentaai/fdi.ts: 1 UR, 2 UL, 3 LL, 4 LR (patient view). */
export const FDI_UPPER = ["18", "17", "16", "15", "14", "13", "12", "11", "21", "22", "23", "24", "25", "26", "27", "28"] as const;
export const FDI_LOWER = ["48", "47", "46", "45", "44", "43", "42", "41", "31", "32", "33", "34", "35", "36", "37", "38"] as const;

export type NavPermission = "analysis.read" | "patient.read";

export type NavLeaf = {
  kind: "link";
  id: string;
  to: string;
  titleKey: string;
  moduleId?: string;
  permission?: NavPermission;
  developing?: boolean;
};

export type NavGroup = {
  kind: "group";
  id: string;
  titleKey: string;
  permission?: NavPermission;
  children: readonly NavLeaf[];
};

export type NavEntry = NavLeaf | NavGroup;

export type ShellSection = {
  id: "general" | "analysis" | "clinical" | "records" | "admin";
  titleKey: string;
  entries: readonly NavEntry[];
};

/** Expanded platform navigation organized into 5 clinical sections */
export const SHELL_SECTIONS: readonly ShellSection[] = [
  {
    id: "general",
    titleKey: "nav.section.general",
    entries: [{ kind: "link", id: "home", to: "/", titleKey: "nav.home" }],
  },
  {
    id: "analysis",
    titleKey: "nav.section.analysis",
    entries: [
      { kind: "link", id: "intraoral", to: "/intraoral", titleKey: "mod.intraoralTitle", moduleId: "intraoral", permission: "analysis.read" },
      {
        kind: "group",
        id: "radiograph",
        titleKey: "nav.radiograph",
        permission: "analysis.read",
        children: [
          { kind: "link", id: "panoramic", to: "/xray", titleKey: "mod.panoramicTitle", moduleId: "panoramic", permission: "analysis.read" },
          { kind: "link", id: "periapical", to: "/periapical", titleKey: "mod.periapicalTitle", moduleId: "periapical", permission: "analysis.read", developing: true },
          { kind: "link", id: "bitewing", to: "/bitewing", titleKey: "mod.bitewingTitle", moduleId: "bitewing", permission: "analysis.read", developing: true },
          { kind: "link", id: "cephalometric", to: "/cephalometric", titleKey: "mod.cephalometricTitle", moduleId: "cephalometric", permission: "analysis.read", developing: true },
          { kind: "link", id: "cbct", to: "/cbct", titleKey: "mod.cbctTitle", moduleId: "cbct", permission: "analysis.read", developing: true },
        ],
      },
      { kind: "link", id: "orthodontic", to: "/orthodontic", titleKey: "mod.orthodonticTitle", moduleId: "orthodontic", permission: "analysis.read", developing: true },
      { kind: "link", id: "multimodal", to: "/multimodal", titleKey: "mod.multimodalTitle", moduleId: "multimodal", permission: "analysis.read" },
    ],
  },
  {
    id: "clinical",
    titleKey: "nav.section.clinical",
    entries: [
      { kind: "link", id: "patients", to: "/patients", titleKey: "patients.title", permission: "patient.read" },
      { kind: "link", id: "treatment", to: "/treatment-plan", titleKey: "nav.treatment", permission: "patient.read" },
      { kind: "link", id: "consultation", to: "/consultation", titleKey: "nav.consultation", permission: "patient.read" },
      { kind: "link", id: "compare", to: "/compare", titleKey: "nav.compare", permission: "analysis.read" },
    ],
  },
  {
    id: "records",
    titleKey: "nav.section.records",
    entries: [
      { kind: "link", id: "report", to: "/report", titleKey: "nav.combined", permission: "analysis.read" },
      { kind: "link", id: "history", to: "/history", titleKey: "nav.history", permission: "analysis.read" },
      { kind: "link", id: "audit", to: "/audit", titleKey: "nav.audit", permission: "analysis.read" },
    ],
  },
  {
    id: "admin",
    titleKey: "nav.section.admin",
    entries: [{ kind: "link", id: "settings", to: "/settings", titleKey: "nav.settings" }],
  },
];

export function isNavLeafActive(leaf: NavLeaf, pathname: string): boolean {
  if (leaf.to === "/compare") {
    return pathname === "/compare" || /^\/patients\/[^/]+\/compare\/?$/.test(pathname);
  }
  if (leaf.to === "/patients") {
    return (
      pathname === "/patients" ||
      (/^\/patients\/[^/]+\/?$/.test(pathname) && !pathname.endsWith("/compare"))
    );
  }
  return pathname === leaf.to;
}

/** Snapshot of ANALYSIS_MODULES status. Not a live import. */
export const MODULES = [
  { id: "intraoral", to: "/intraoral", titleKey: "mod.intraoralTitle", descKey: "mod.intraoral", status: "ready", group: "intraoral" },
  { id: "panoramic", to: "/xray", titleKey: "mod.panoramicTitle", descKey: "mod.panoramic", status: "ready", group: "xray" },
  { id: "periapical", to: "/periapical", titleKey: "mod.periapicalTitle", descKey: "mod.periapical", status: "developing", group: "xray" },
  { id: "bitewing", to: "/bitewing", titleKey: "mod.bitewingTitle", descKey: "mod.bitewing", status: "developing", group: "xray" },
  { id: "cephalometric", to: "/cephalometric", titleKey: "mod.cephalometricTitle", descKey: "mod.cephalometric", status: "developing", group: "xray" },
  { id: "cbct", to: "/cbct", titleKey: "mod.cbctTitle", descKey: "mod.cbct", status: "developing", group: "xray" },
  { id: "orthodontic", to: "/orthodontic", titleKey: "mod.orthodonticTitle", descKey: "mod.orthodontic", status: "developing", group: "ortho" },
  { id: "multimodal", to: "/multimodal", titleKey: "mod.multimodalTitle", descKey: "mod.multimodal", status: "ready", group: "fusion" },
] as const;

export const CATEGORIES = [
  { id: "caries", enabled: true },
  { id: "gingiva", enabled: true },
  { id: "calculus", enabled: false },
  { id: "plaque", enabled: false },
  { id: "restoration", enabled: false },
  { id: "other", enabled: false },
] as const;

export const VIEW_TYPES = ["front", "right", "left", "upper", "lower"] as const;
export type ViewType = (typeof VIEW_TYPES)[number];

export type Fill = "empty" | "populated";
export type ReviewStatus = "pending" | "accepted" | "rejected";

/** Preserved semantic finding color tokens */
export const FINDING_COLOR_CSS: Record<string, string> = {
  caries: "var(--color-finding-caries)",
  permanentCaries: "var(--color-finding-permanent-caries)",
  primaryCaries: "var(--color-finding-primary-caries)",
  deepCaries: "var(--color-finding-deep)",
  impacted: "var(--color-finding-impacted)",
  missing: "var(--color-finding-missing)",
  periapical: "var(--color-finding-periapical)",
  gingivitis: "var(--color-finding-gingivitis)",
  plaque: "var(--color-finding-plaque)",
  fracture: "var(--color-finding-fracture)",
  ulcer: "var(--color-finding-ulcer)",
  periodontitis: "var(--color-finding-periodontitis)",
  crown: "var(--color-finding-crown)",
  filling: "var(--color-finding-filling)",
  implant: "var(--color-finding-implant)",
  bridge: "var(--color-finding-bridge)",
  abrasion: "var(--color-finding-abrasion)",
  kanal: "var(--color-finding-kanal)",
  unknown: "var(--color-finding-unknown)",
};

export type SyntheticChart = {
  synthetic: true;
  id: string;
  chartCode: string;
  displayLabel: string;
  birthYear: number;
  sex: "F" | "M";
  registeredOn: string;
  lastExamOn: string;
  archived: boolean;
  notes: string;
  examCount: number;
  imageCount: number;
  runCount: number;
  reportCount: number;
};

const CHARTS: SyntheticChart[] = [
  {
    synthetic: true,
    id: "syn-chart-014",
    chartCode: "SYN-014",
    displayLabel: "Sentetik Vaka SYN-014",
    birthYear: 1984,
    sex: "F",
    registeredOn: "2026-01-15",
    lastExamOn: "2026-03-02",
    archived: false,
    notes: "Ağız içi ve panoramik eşleştirme incelemesi için sentetik örnek vaka kaydı.",
    examCount: 3,
    imageCount: 4,
    runCount: 3,
    reportCount: 2,
  },
  {
    synthetic: true,
    id: "syn-chart-015",
    chartCode: "SYN-015",
    displayLabel: "Sentetik Vaka SYN-015",
    birthYear: 1991,
    sex: "M",
    registeredOn: "2026-02-02",
    lastExamOn: "2026-02-28",
    archived: false,
    notes: "Panoramik seri karşılaştırması ve takip incelemesi için sentetik vaka.",
    examCount: 2,
    imageCount: 2,
    runCount: 2,
    reportCount: 1,
  },
  {
    synthetic: true,
    id: "syn-chart-016",
    chartCode: "SYN-016",
    displayLabel: "Sentetik Vaka SYN-016",
    birthYear: 1978,
    sex: "F",
    registeredOn: "2025-11-19",
    lastExamOn: "2025-12-10",
    archived: true,
    notes: "Arşiv filtresi doğrulaması için tamamlanmış sentetik vaka kaydı.",
    examCount: 1,
    imageCount: 1,
    runCount: 1,
    reportCount: 0,
  },
];

export function readSyntheticCharts(fill: Fill): SyntheticChart[] {
  return fill === "populated" ? CHARTS : [];
}

export function readSyntheticChart(id: string): SyntheticChart | null {
  return CHARTS.find((row) => row.id === id) ?? null;
}

export type SyntheticIntraoralTooth = {
  id: string;
  fdi: string | null;
  points: [number, number][];
  cx: number;
  cy: number;
  associatedFindingId: string | null;
  findingKey: string | null;
  diseaseScore: number | null;
  numberingScore: number | null;
};

export const SYNTHETIC_INTRAORAL_TEETH: SyntheticIntraoralTooth[] = [
  { id: "syn-tooth-14", fdi: "14", points: [[148, 172], [186, 152], [202, 224], [190, 290], [150, 286], [136, 224]], cx: 168, cy: 222, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.912 },
  { id: "syn-tooth-13", fdi: "13", points: [[204, 146], [248, 134], [262, 218], [244, 294], [206, 290], [198, 218]], cx: 228, cy: 214, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.941 },
  { id: "syn-tooth-12", fdi: "12", points: [[262, 132], [312, 126], [322, 216], [308, 292], [264, 292], [254, 216]], cx: 288, cy: 212, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.954 },
  { id: "syn-tooth-11", fdi: "11", points: [[322, 124], [392, 122], [398, 218], [386, 302], [324, 300], [316, 218]], cx: 358, cy: 214, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.978 },
  { id: "syn-tooth-21", fdi: "21", points: [[406, 122], [476, 124], [482, 218], [472, 300], [412, 302], [400, 218]], cx: 441, cy: 214, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.975 },
  { id: "syn-tooth-22", fdi: "22", points: [[486, 126], [536, 132], [544, 216], [532, 292], [488, 292], [478, 216]], cx: 511, cy: 212, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.948 },
  { id: "syn-tooth-23", fdi: "23", points: [[550, 134], [594, 146], [600, 218], [592, 290], [552, 294], [538, 218]], cx: 571, cy: 214, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.933 },
  { id: "syn-tooth-16", fdi: "16", points: [[608, 152], [662, 168], [674, 232], [656, 292], [608, 288], [596, 224]], cx: 634, cy: 222, associatedFindingId: "syn-det-16", findingKey: "caries", diseaseScore: 0.84, numberingScore: 0.926 },
  { id: "syn-tooth-44", fdi: "44", points: [[154, 362], [198, 358], [208, 434], [192, 494], [156, 488], [142, 428]], cx: 175, cy: 426, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.901 },
  { id: "syn-tooth-43", fdi: "43", points: [[208, 354], [254, 352], [262, 432], [248, 498], [210, 494], [200, 430]], cx: 231, cy: 425, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.919 },
  { id: "syn-tooth-42", fdi: "42", points: [[266, 352], [310, 350], [316, 428], [306, 498], [266, 498], [258, 428]], cx: 287, cy: 424, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.934 },
  { id: "syn-tooth-41", fdi: "41", points: [[322, 350], [374, 348], [378, 426], [370, 500], [322, 500], [316, 426]], cx: 348, cy: 424, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.952 },
  { id: "syn-tooth-31", fdi: "31", points: [[386, 348], [438, 350], [442, 426], [436, 500], [388, 500], [382, 426]], cx: 412, cy: 424, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.951 },
  { id: "syn-tooth-32", fdi: "32", points: [[448, 350], [492, 352], [498, 428], [488, 498], [450, 498], [442, 428]], cx: 470, cy: 424, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.931 },
  { id: "syn-tooth-33", fdi: "33", points: [[504, 352], [550, 354], [558, 430], [548, 494], [510, 498], [498, 432]], cx: 528, cy: 425, associatedFindingId: null, findingKey: null, diseaseScore: null, numberingScore: 0.916 },
  { id: "syn-tooth-unassigned", fdi: null, points: [[562, 358], [614, 366], [624, 434], [608, 490], [564, 492], [554, 430]], cx: 588, cy: 426, associatedFindingId: "syn-det-unassigned", findingKey: "caries", diseaseScore: 0.58, numberingScore: null },
];

export type SyntheticCdssFinding = {
  synthetic: true;
  detectionId: string;
  displayIndex: number;
  findingKey: string;
  fdi: string | null;
  toothId: string | null;
  associationKind: "linked_to_tooth" | "associated_unknown_fdi" | "unassociated";
  diseaseConfidence: number | null;
  fdiNumberingScore: number | null;
  localization: "tooth_contour" | "image_level" | "region_mask" | "bbox_internal" | "none";
  experimentalChannel: boolean;
  fdiExperimental: boolean;
  defaultReview: ReviewStatus;
};

export function readSyntheticCdssFindings(fill: Fill): SyntheticCdssFinding[] {
  if (fill === "empty") return [];
  return [
    {
      synthetic: true,
      detectionId: "syn-det-16",
      displayIndex: 1,
      findingKey: "caries",
      fdi: "16",
      toothId: "syn-tooth-16",
      associationKind: "linked_to_tooth",
      diseaseConfidence: 0.84,
      fdiNumberingScore: 0.926,
      localization: "tooth_contour",
      experimentalChannel: false,
      fdiExperimental: true,
      defaultReview: "pending",
    },
    {
      synthetic: true,
      detectionId: "syn-det-unassigned",
      displayIndex: 2,
      findingKey: "caries",
      fdi: null,
      toothId: "syn-tooth-unassigned",
      associationKind: "associated_unknown_fdi",
      diseaseConfidence: 0.58,
      fdiNumberingScore: null,
      localization: "tooth_contour",
      experimentalChannel: false,
      fdiExperimental: true,
      defaultReview: "pending",
    },
  ];
}

export type SyntheticPanoramicFinding = {
  synthetic: true;
  id: string;
  findingKey: string;
  fdi: string | null;
  confidence: number;
  x: number;
  y: number;
  w: number;
  h: number;
  contour: [number, number][];
  defaultReview: ReviewStatus;
};

export function readSyntheticPanoramicFindings(fill: Fill): SyntheticPanoramicFinding[] {
  if (fill === "empty") return [];
  return [
    {
      synthetic: true,
      id: "syn-pano-16",
      findingKey: "caries",
      fdi: "16",
      confidence: 0.81,
      x: 238,
      y: 192,
      w: 44,
      h: 64,
      contour: [[242, 196], [278, 196], [280, 248], [266, 256], [244, 252]],
      defaultReview: "accepted",
    },
    {
      synthetic: true,
      id: "syn-pano-36",
      findingKey: "filling",
      fdi: "36",
      confidence: 0.89,
      x: 682,
      y: 282,
      w: 48,
      h: 66,
      contour: [[686, 286], [724, 286], [726, 338], [712, 348], [688, 344]],
      defaultReview: "accepted",
    },
    {
      synthetic: true,
      id: "syn-pano-48",
      findingKey: "impacted",
      fdi: "48",
      confidence: 0.76,
      x: 158,
      y: 286,
      w: 52,
      h: 48,
      contour: [[162, 294], [204, 288], [208, 326], [168, 332]],
      defaultReview: "rejected",
    },
  ];
}

export function readSyntheticFinding(fill: Fill) {
  if (fill === "empty") return null;
  return {
    synthetic: true as const,
    detectionId: "syn-det-16",
    findingKey: "caries" as const,
    fdi: "16",
    localization: "tooth_contour" as const,
    review: "pending" as const,
  };
}

/** Synthetic Multimodal Report Rows (explicitly tracks source modality, conflicts, & alignment uncertainty) */
export type SyntheticMultimodalRow = {
  synthetic: true;
  id: string;
  fdi: string | null;
  findingKey: string;
  intraoralStatus: "present" | "absent" | "unassigned" | "conflict";
  panoramicStatus: "present" | "absent" | "conflict";
  alignmentStatus: "aligned" | "single_modality" | "uncertain" | "conflict";
  sourceDetailTr: string;
  sourceDetailEn: string;
  intraoralNoteTr: string;
  intraoralNoteEn: string;
  panoramicNoteTr: string;
  panoramicNoteEn: string;
  uncertaintyTr?: string;
  uncertaintyEn?: string;
  reviewId: string;
  defaultReview: ReviewStatus;
};

export function readSyntheticMultimodalRows(fill: Fill): SyntheticMultimodalRow[] {
  if (fill === "empty") return [];
  return [
    {
      synthetic: true,
      id: "mm-16-caries",
      fdi: "16",
      findingKey: "caries",
      intraoralStatus: "present",
      panoramicStatus: "present",
      alignmentStatus: "aligned",
      sourceDetailTr: "Ağız İçi (Ön) + Panoramik OPG",
      sourceDetailEn: "Intraoral (Front) + Panoramic OPG",
      intraoralNoteTr: "Oklüzal yüzey renk değişimi ve çürük bulgusu (FDI 16).",
      intraoralNoteEn: "Occlusal surface discoloration and caries finding (FDI 16).",
      panoramicNoteTr: "Koronal radyolusensi doğrulandı (OPG · FDI 16).",
      panoramicNoteEn: "Coronal radiolucency verified (OPG · FDI 16).",
      reviewId: "syn-pano-16",
      defaultReview: "accepted",
    },
    {
      synthetic: true,
      id: "mm-36-filling",
      fdi: "36",
      findingKey: "filling",
      intraoralStatus: "absent",
      panoramicStatus: "present",
      alignmentStatus: "single_modality",
      sourceDetailTr: "Yalnızca Panoramik OPG",
      sourceDetailEn: "Panoramic OPG Only",
      intraoralNoteTr: "Ön ağız içi çekim alanında arka bölge görüntülenmedi.",
      intraoralNoteEn: "Posterior arch outside front intraoral field of view.",
      panoramicNoteTr: "Radyoopak koronal restorasyon sınırları izleniyor.",
      panoramicNoteEn: "Radiopaque coronal restoration margins visible.",
      uncertaintyTr: "Ağız içi ön görünümde arka bölge sınırı görüntü dışında kalabilir; otomatik birleştirme yapılmadı.",
      uncertaintyEn: "Posterior arch may lie outside front intraoral frame; not auto-merged.",
      reviewId: "syn-pano-36",
      defaultReview: "accepted",
    },
    {
      synthetic: true,
      id: "mm-26-conflict",
      fdi: "26",
      findingKey: "gingivitis",
      intraoralStatus: "conflict",
      panoramicStatus: "absent",
      alignmentStatus: "conflict",
      sourceDetailTr: "Ağız İçi (Sağ/Sol Bukkal) — Panoramikte Karşılığı Yok",
      sourceDetailEn: "Intraoral (Buccal) — No Radiographic Correlate",
      intraoralNoteTr: "Yumuşak doku marjinal eritem önizleme işareti (MIO kanalı).",
      intraoralNoteEn: "Soft-tissue marginal erythema preview marker (MIO channel).",
      panoramicNoteTr: "2B radyografide yumuşak doku değerlendirmesi yapılamaz.",
      panoramicNoteEn: "Soft-tissue inflammation cannot be evaluated on 2D radiograph.",
      uncertaintyTr: "Modalite kapsam farkı: Yumuşak doku bulgusu panoramik görüntü ile otomatik ilişkilendirilmez; hekim klinik muayenesi gerekir.",
      uncertaintyEn: "Modality scope difference: soft-tissue finding is never auto-linked with panoramic radiograph; clinical exam required.",
      reviewId: "syn-det-16",
      defaultReview: "pending",
    },
    {
      synthetic: true,
      id: "mm-48-impacted",
      fdi: "48",
      findingKey: "impacted",
      intraoralStatus: "absent",
      panoramicStatus: "present",
      alignmentStatus: "single_modality",
      sourceDetailTr: "Yalnızca Panoramik OPG",
      sourceDetailEn: "Panoramic OPG Only",
      intraoralNoteTr: "Klinik olarak sürme alanı görüntülenmedi.",
      intraoralNoteEn: "Not visible in clinical intraoral view.",
      panoramicNoteTr: "Üçüncü molar konum adayı — hekim incelemesi ile reddedildi.",
      panoramicNoteEn: "Third molar position candidate — rejected on physician review.",
      reviewId: "syn-pano-48",
      defaultReview: "rejected",
    },
    {
      synthetic: true,
      id: "mm-unassigned-caries",
      fdi: null,
      findingKey: "caries",
      intraoralStatus: "unassigned",
      panoramicStatus: "absent",
      alignmentStatus: "uncertain",
      sourceDetailTr: "Ağız İçi (FDI Atanmamış)",
      sourceDetailEn: "Intraoral (Unassigned FDI)",
      intraoralNoteTr: "Diş konturu tespit edildi ancak FDI numarası doğrulanamadı.",
      intraoralNoteEn: "Tooth contour detected, but FDI numbering remains unconfirmed.",
      panoramicNoteTr: "FDI eşleşmesi olmadığı için panoramikle ilişkilendirilmedi.",
      panoramicNoteEn: "Not linked to panoramic record due to unassigned FDI.",
      uncertaintyTr: "Deneysel FDI eşleştirmesi diş numarasını doğrulayamadığı için panoramik bulguyla birleştirilmedi.",
      uncertaintyEn: "Experimental FDI association could not confirm tooth number; left unmerged.",
      reviewId: "syn-det-unassigned",
      defaultReview: "pending",
    },
  ];
}

/** Synthetic Comparison Visits per Modality */
export type SyntheticComparisonVisit = {
  id: string;
  label: string;
  date: string;
  modality: "panoramic" | "intraoral";
  viewLabelTr: string;
  viewLabelEn: string;
  findings: Array<{
    fdi: string | null;
    findingKey: string;
    review: ReviewStatus;
    noteTr: string;
    noteEn: string;
  }>;
};

export function readSyntheticComparisonVisits(modality: "panoramic" | "intraoral"): SyntheticComparisonVisit[] {
  if (modality === "panoramic") {
    return [
      {
        id: "2026-01-15 · syn-opg-01",
        label: "2026-01-15 · OPG #01",
        date: "2026-01-15",
        modality: "panoramic",
        viewLabelTr: "Başlangıç Panoramik (OPG)",
        viewLabelEn: "Baseline Panoramic (OPG)",
        findings: [
          { fdi: "36", findingKey: "filling", review: "accepted", noteTr: "Mevcut koronal dolgu kaydı", noteEn: "Existing coronal restoration noted" },
        ],
      },
      {
        id: "2026-02-14 · syn-opg-02",
        label: "2026-02-14 · OPG #02",
        date: "2026-02-14",
        modality: "panoramic",
        viewLabelTr: "Kontrol Panoramik (OPG)",
        viewLabelEn: "Follow-up Panoramic (OPG)",
        findings: [
          { fdi: "16", findingKey: "caries", review: "pending", noteTr: "Koronal radyolusensi ilk inceleme", noteEn: "Initial coronal radiolucency review" },
          { fdi: "36", findingKey: "filling", review: "accepted", noteTr: "Restorasyon sınırları izlendi", noteEn: "Restoration margins reviewed" },
        ],
      },
      {
        id: "2026-03-02 · syn-opg-03",
        label: "2026-03-02 · OPG #03",
        date: "2026-03-02",
        modality: "panoramic",
        viewLabelTr: "Güncel Panoramik (OPG)",
        viewLabelEn: "Current Panoramic (OPG)",
        findings: [
          { fdi: "16", findingKey: "caries", review: "accepted", noteTr: "Hekim tarafından doğrulandı", noteEn: "Confirmed by physician" },
          { fdi: "36", findingKey: "filling", review: "accepted", noteTr: "Mevcut dolgu stabil", noteEn: "Existing filling stable" },
          { fdi: "48", findingKey: "impacted", review: "rejected", noteTr: "Hekim incelemesinde reddedildi", noteEn: "Rejected upon clinical review" },
        ],
      },
    ];
  }

  return [
    {
      id: "2026-02-14 · syn-intra-01",
      label: "2026-02-14 · Ön (Front) #01",
      date: "2026-02-14",
      modality: "intraoral",
      viewLabelTr: "Ağız İçi Ön Görünüm",
      viewLabelEn: "Intraoral Front View",
      findings: [
        { fdi: "16", findingKey: "caries", review: "pending", noteTr: "Oklüzal yüzey gözlemi", noteEn: "Occlusal surface observation" },
      ],
    },
    {
      id: "2026-03-02 · syn-intra-02",
      label: "2026-03-02 · Ön (Front) #02",
      date: "2026-03-02",
      modality: "intraoral",
      viewLabelTr: "Ağız İçi Kontrol Çekimi",
      viewLabelEn: "Intraoral Follow-up Capture",
      findings: [
        { fdi: "16", findingKey: "caries", review: "accepted", noteTr: "Klinik muayene ile doğrulandı", noteEn: "Verified during clinical exam" },
        { fdi: null, findingKey: "caries", review: "pending", noteTr: "FDI ataması bekleniyor", noteEn: "FDI assignment pending" },
      ],
    },
  ];
}

/** Synthetic Analysis History Records */
export type SyntheticHistoryRecord = {
  synthetic: true;
  id: string;
  chartId: string;
  chartCode: string;
  modality: "xray" | "intraoral";
  subLabelTr: string;
  subLabelEn: string;
  date: string;
  count: number;
  accepted: number;
  rejected: number;
  pending: number;
  hasReport: boolean;
};

export function readSyntheticHistoryRecords(fill: Fill): SyntheticHistoryRecord[] {
  if (fill === "empty") return [];
  return [
    {
      synthetic: true,
      id: "syn-hist-04",
      chartId: "syn-chart-014",
      chartCode: "SYN-014",
      modality: "intraoral",
      subLabelTr: "Ağız İçi · Ön (Front)",
      subLabelEn: "Intraoral · Front View",
      date: "2026-03-02",
      count: 2,
      accepted: 0,
      rejected: 0,
      pending: 2,
      hasReport: true,
    },
    {
      synthetic: true,
      id: "syn-hist-03",
      chartId: "syn-chart-014",
      chartCode: "SYN-014",
      modality: "xray",
      subLabelTr: "Panoramik · OPG",
      subLabelEn: "Panoramic · OPG",
      date: "2026-03-01",
      count: 3,
      accepted: 2,
      rejected: 1,
      pending: 0,
      hasReport: true,
    },
    {
      synthetic: true,
      id: "syn-hist-02",
      chartId: "syn-chart-015",
      chartCode: "SYN-015",
      modality: "xray",
      subLabelTr: "Panoramik · OPG Kontrol",
      subLabelEn: "Panoramic · OPG Follow-up",
      date: "2026-02-28",
      count: 2,
      accepted: 2,
      rejected: 0,
      pending: 0,
      hasReport: true,
    },
    {
      synthetic: true,
      id: "syn-hist-01",
      chartId: "syn-chart-016",
      chartCode: "SYN-016",
      modality: "intraoral",
      subLabelTr: "Ağız İçi · Üst Ark",
      subLabelEn: "Intraoral · Upper Arch",
      date: "2025-12-10",
      count: 1,
      accepted: 1,
      rejected: 0,
      pending: 0,
      hasReport: false,
    },
  ];
}

/** Synthetic Patient Visit Timeline & Medical History */
export type SyntheticPatientVisit = {
  id: string;
  date: string;
  typeTr: string;
  typeEn: string;
  summaryTr: string;
  summaryEn: string;
  modality: "intraoral" | "panoramic" | "consultation";
  physician: string;
};

export function readSyntheticPatientVisits(fill: Fill): SyntheticPatientVisit[] {
  if (fill === "empty") return [];
  return [
    {
      id: "vis-03",
      date: "2026-03-02",
      typeTr: "Ağız İçi Muayene ve Fotoğraf",
      typeEn: "Intraoral Examination & Imaging",
      summaryTr: "Ön ve sağ bukkal çekimler alındı. Diş 16 değerlendirmeye alındı.",
      summaryEn: "Front and right buccal views acquired. Tooth 16 flagged for review.",
      modality: "intraoral",
      physician: "Dr. A. Kaya (Sentetik)",
    },
    {
      id: "vis-02",
      date: "2026-03-01",
      typeTr: "Panoramik Radyografi (OPG)",
      typeEn: "Panoramic Radiograph (OPG)",
      summaryTr: "FDI 16 ve 36 bulguları hekim incelemesine sunuldu.",
      summaryEn: "FDI 16 and 36 findings queued for clinician review.",
      modality: "panoramic",
      physician: "Dr. A. Kaya (Sentetik)",
    },
    {
      id: "vis-01",
      date: "2026-01-15",
      typeTr: "İlk Kayıt ve Anamnez",
      typeEn: "Initial Registration & Anamnesis",
      summaryTr: "Bilinen sistemik alerji bildirilmedi (Sentetik demo kaydı).",
      summaryEn: "No systemic allergy reported (Synthetic demonstration record).",
      modality: "consultation",
      physician: "Dr. A. Kaya (Sentetik)",
    },
  ];
}

/** Synthetic Physician-Entered Treatment Plan Items (Strictly manual/physician-entered) */
export type TreatmentStage = "planned" | "in_progress" | "completed" | "followup";

export type TreatmentPlanItem = {
  synthetic: true;
  id: string;
  chartId: string;
  fdi: string;
  procedureTr: string;
  procedureEn: string;
  stage: TreatmentStage;
  appointmentDate: string;
  followupStatusTr: string;
  followupStatusEn: string;
  notesTr: string;
  notesEn: string;
  enteredBy: string;
};

export const INITIAL_TREATMENT_ITEMS: TreatmentPlanItem[] = [
  {
    synthetic: true,
    id: "trt-16-rest",
    chartId: "syn-chart-014",
    fdi: "16",
    procedureTr: "Oklüzal Kompozit Restorasyon Değerlendirmesi",
    procedureEn: "Occlusal Composite Restoration Evaluation",
    stage: "planned",
    appointmentDate: "2026-03-18",
    followupStatusTr: "Randevu planlandı",
    followupStatusEn: "Appointment scheduled",
    notesTr: "Hekim muayenesi sonrası direkt restorasyon planlandı.",
    notesEn: "Direct restoration planned following physician examination.",
    enteredBy: "Dr. A. Kaya (Sentetik)",
  },
  {
    synthetic: true,
    id: "trt-36-ctrl",
    chartId: "syn-chart-014",
    fdi: "36",
    procedureTr: "Mevcut Dolgu Kenar Uyumu Kontrolü",
    procedureEn: "Existing Restoration Margin Follow-up",
    stage: "followup",
    appointmentDate: "2026-04-15",
    followupStatusTr: "3 aylık kontrol",
    followupStatusEn: "3-month checkup",
    notesTr: "Klinik şikâyet yok, rutin kontrolde izlenecek.",
    notesEn: "Asymptomatic; monitor at routine checkup.",
    enteredBy: "Dr. A. Kaya (Sentetik)",
  },
  {
    synthetic: true,
    id: "trt-perio-hyg",
    chartId: "syn-chart-014",
    fdi: "Genel",
    procedureTr: "Periodontal Hijyen ve Plak Kontrol Seansı",
    procedureEn: "Periodontal Hygiene & Plaque Control Session",
    stage: "in_progress",
    appointmentDate: "2026-03-12",
    followupStatusTr: "Seans devam ediyor",
    followupStatusEn: "Session active",
    notesTr: "Hasta hijyen eğitimi verildi.",
    notesEn: "Oral hygiene instruction delivered.",
    enteredBy: "Dr. A. Kaya (Sentetik)",
  },
  {
    synthetic: true,
    id: "trt-11-polish",
    chartId: "syn-chart-014",
    fdi: "11",
    procedureTr: "Yüzey Polisaj ve Koruyucu Flor Uygulaması",
    procedureEn: "Surface Polishing & Preventive Fluoride Application",
    stage: "completed",
    appointmentDate: "2026-02-20",
    followupStatusTr: "Tamamlandı",
    followupStatusEn: "Completed",
    notesTr: "İşlem sorunsuz tamamlandı, 6 ay kontrol önerildi.",
    notesEn: "Completed without complication; 6-month recall suggested.",
    enteredBy: "Dr. A. Kaya (Sentetik)",
  },
];

/** Synthetic Clinical Review Audit Entries */
export type SyntheticAuditRecord = {
  synthetic: true;
  id: string;
  detectionId: string;
  modality: "intraoral" | "panoramic";
  examLabel: string;
  fdi: string | null;
  findingKey: string;
  defaultStatus: ReviewStatus;
  physician: string;
  timestamp: string;
  notesTr: string;
  notesEn: string;
};

export function readSyntheticAuditRecords(fill: Fill): SyntheticAuditRecord[] {
  if (fill === "empty") return [];
  return [
    {
      synthetic: true,
      id: "aud-01",
      detectionId: "syn-pano-16",
      modality: "panoramic",
      examLabel: "SYN-014 · Panoramik OPG",
      fdi: "16",
      findingKey: "caries",
      defaultStatus: "accepted",
      physician: "Dr. Ahmet Kaya (Sentetik)",
      timestamp: "2026-03-02 10:18",
      notesTr: "Radyolusent alan klinik muayene ile doğrulandı.",
      notesEn: "Radiolucency confirmed with clinical examination.",
    },
    {
      synthetic: true,
      id: "aud-02",
      detectionId: "syn-pano-36",
      modality: "panoramic",
      examLabel: "SYN-014 · Panoramik OPG",
      fdi: "36",
      findingKey: "filling",
      defaultStatus: "accepted",
      physician: "Dr. Ahmet Kaya (Sentetik)",
      timestamp: "2026-03-02 10:20",
      notesTr: "Mevcut restorasyon sınırları stabil.",
      notesEn: "Existing restoration margins intact.",
    },
    {
      synthetic: true,
      id: "aud-03",
      detectionId: "syn-pano-48",
      modality: "panoramic",
      examLabel: "SYN-014 · Panoramik OPG",
      fdi: "48",
      findingKey: "impacted",
      defaultStatus: "rejected",
      physician: "Dr. Ahmet Kaya (Sentetik)",
      timestamp: "2026-03-02 10:24",
      notesTr: "Sürme pozisyonu tam gömülü sınıfına uymuyor; hekim kararıyla reddedildi.",
      notesEn: "Eruption angulation does not match impacted criteria; rejected by physician.",
    },
    {
      synthetic: true,
      id: "aud-04",
      detectionId: "syn-det-16",
      modality: "intraoral",
      examLabel: "SYN-014 · Ağız İçi (Ön)",
      fdi: "16",
      findingKey: "caries",
      defaultStatus: "pending",
      physician: "—",
      timestamp: "2026-03-02 11:05",
      notesTr: "Hekim onayı bekleniyor.",
      notesEn: "Awaiting physician confirmation.",
    },
    {
      synthetic: true,
      id: "aud-05",
      detectionId: "syn-det-unassigned",
      modality: "intraoral",
      examLabel: "SYN-014 · Ağız İçi (Ön)",
      fdi: null,
      findingKey: "caries",
      defaultStatus: "pending",
      physician: "—",
      timestamp: "2026-03-02 11:06",
      notesTr: "FDI ataması doğrulanmadığı için inceleme bekliyor.",
      notesEn: "Pending review; experimental FDI numbering unassigned.",
    },
  ];
}

export function refuseProductionImport(): never {
  return asProductionAdapter();
}
