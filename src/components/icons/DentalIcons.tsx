import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export function BrandMark({ size = 30, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <rect width="32" height="32" rx="8" fill="var(--dv-primary)" />
      <rect x="2.5" y="2.5" width="27" height="27" rx="6" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <path
        d="M11.7 8.2c-2 0-3.4 1.5-3.4 3.7 0 1.4.5 2.6 1.1 3.8.6 1.3.7 2.8 1 4.5.2 1.1.7 2.7 1.8 2.7 1 0 1.3-1.7 1.6-2.9.3-.8.8-1.3 1.5-1.3s1.2.5 1.5 1.3c.3 1.2.6 2.9 1.6 2.9 1.1 0 1.6-1.6 1.8-2.7.3-1.7.4-3.2 1-4.5.6-1.2 1.1-2.4 1.1-3.8 0-2.2-1.4-3.7-3.4-3.7-1.4 0-2.4.8-3.6.8s-2.2-.8-3.6-.8Z"
        fill="#FFFFFF"
      />
      <circle cx="22.8" cy="9.2" r="2" fill="#93C5FD" />
    </svg>
  );
}

export function ToothIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M8 3.5C5.6 3.5 4 5.4 4 8c0 1.8.7 3.3 1.4 4.7.8 1.6.9 3.4 1.2 5.4.2 1.3.9 2.4 1.9 2.4 1.1 0 1.4-1.8 1.8-3.2.3-1 .8-1.6 1.7-1.6s1.4.6 1.7 1.6c.4 1.4.7 3.2 1.8 3.2 1 0 1.7-1.1 1.9-2.4.3-2 .4-3.8 1.2-5.4.7-1.4 1.4-2.9 1.4-4.7 0-2.6-1.6-4.5-4-4.5-1.6 0-2.7.9-4 .9s-2.4-.9-4-.9Z" />
    </svg>
  );
}

export function IntraoralIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9" />
      <path d="M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9" />
      <path d="M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15" />
      <path d="M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15" />
      <path d="M9.4 7.8c-1.5 0-2.4 1.1-2.4 2.7 0 1.1.4 2 .8 2.8.4.9.5 1.8.7 2.8.1.7.5 1.4 1.1 1.4.7 0 .8-1 1.1-1.9.2-.5.5-.9 1.3-.9s1.1.4 1.3.9c.3.9.4 1.9 1.1 1.9.6 0 1-.7 1.1-1.4.2-1 .3-1.9.7-2.8.4-.8.8-1.7.8-2.8 0-1.6-.9-2.7-2.4-2.7-1 0-1.7.6-2.6.6s-1.6-.6-2.6-.6Z" />
    </svg>
  );
}

export function PanoramicIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="M6 10.5c1.8 2 3.8 3 6 3s4.2-1 6-3" />
      <path d="M7.5 13.5v2" />
      <path d="M10.5 14v2" />
      <path d="M13.5 14v2" />
      <path d="M16.5 13.5v2" />
    </svg>
  );
}

export function PeriapicalIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9.5 7.5h5c.8 0 1.4.7 1.2 1.6l-.8 3.7-.9 4.2c-.1.5-.6.5-.8 0l-1.2-3.4-1.2 3.4c-.2.5-.7.5-.8 0l-.9-4.2-.8-3.7c-.2-.9.4-1.6 1.2-1.6Z" />
    </svg>
  );
}

export function BitewingIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M6.5 9.5h3v2.5h-3z" />
      <path d="M10.5 9.5h3v2.5h-3z" />
      <path d="M14.5 9.5h3v2.5h-3z" />
      <path d="M6.5 13.5h3V16h-3z" />
      <path d="M10.5 13.5h3V16h-3z" />
      <path d="M14.5 13.5h3V16h-3z" />
    </svg>
  );
}

export function CephalometricIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M14.5 4.5a6.5 6.5 0 0 0-6.5 6.5c0 1.8.7 3.1 1.4 4.3.5.9.6 2 .6 3.2h5.5l1-3.2 2.2-.8.6-2-1.4-2.2c.2-.6.3-1.2.3-1.8a4 4 0 0 0-3.7-4Z" />
      <path d="M9 12.5h8" strokeDasharray="2 2" />
      <path d="M12.5 7v11" strokeDasharray="2 2" />
    </svg>
  );
}

export function CbctIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 3 4.5 7.2v9.6L12 21l7.5-4.2V7.2L12 3Z" />
      <path d="M12 12 4.5 7.2" />
      <path d="M12 12l7.5-4.8" />
      <path d="M12 12v9" />
    </svg>
  );
}

export function OrthodonticIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3 12h18" />
      <rect x="5" y="9" width="4" height="6" rx="1" />
      <rect x="10" y="9" width="4" height="6" rx="1" />
      <rect x="15" y="9" width="4" height="6" rx="1" />
    </svg>
  );
}

export function MultimodalIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
      <path d="m4 12 8 4.5 8-4.5" />
      <path d="m4 16.5 8 4.5 8-4.5" />
    </svg>
  );
}

export function HomeClinicIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function PatientChartIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="9.5" cy="7.5" r="3.2" />
      <path d="M3.5 19.5a6 6 0 0 1 12 0" />
      <path d="M16.5 8h4" />
      <path d="M18.5 6v4" />
      <path d="M16.5 14h4" />
    </svg>
  );
}

export function ClinicalReportIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M7 3.5h7l4.5 4.5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z" />
      <path d="M14 3.5V8h4.5" />
      <path d="M9 12h6" />
      <path d="M9 15.5h4" />
    </svg>
  );
}

export function HistoryTimelineIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
      <path d="M3.5 4.5v3.8h3.8" />
      <path d="M12 7.5v4.5l3 1.8" />
    </svg>
  );
}

export function SettingsSlidersIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 7h8m4 0h4" />
      <circle cx="14" cy="7" r="2" />
      <path d="M4 12h4m4 0h8" />
      <circle cx="10" cy="12" r="2" />
      <path d="M4 17h10m4 0h2" />
      <circle cx="16" cy="17" r="2" />
    </svg>
  );
}

export function TreatmentPlanIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M8 9.5h8" />
      <path d="M8 13.5h5" />
      <path d="m15 16.5 1.5 1.5 3-3" />
    </svg>
  );
}

export function ConsultationIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="4.5" width="18" height="12" rx="2" />
      <path d="M8 20h8" />
      <path d="M12 16.5V20" />
      <path d="M9.5 10.5h5" />
      <path d="M12 8v5" />
    </svg>
  );
}

export function CompareWorkstationIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="7.5" height="14" rx="1.8" />
      <rect x="13.5" y="5" width="7.5" height="14" rx="1.8" />
      <path d="M9 12h6" />
    </svg>
  );
}

export function AuditHistoryIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 3.5 5 6.5v5.5c0 4.4 3 8.1 7 9.5 4-1.4 7-5.1 7-9.5V6.5l-7-3Z" />
      <path d="m9.2 12 2 2 3.8-4" />
    </svg>
  );
}

export function ModuleIconById({ id, size = 18, className }: { id: string; size?: number; className?: string }) {
  const props = { size, className };
  switch (id) {
    case "home":
      return <HomeClinicIcon {...props} />;
    case "intraoral":
      return <IntraoralIcon {...props} />;
    case "panoramic":
    case "radiograph":
      return <PanoramicIcon {...props} />;
    case "periapical":
      return <PeriapicalIcon {...props} />;
    case "bitewing":
      return <BitewingIcon {...props} />;
    case "cephalometric":
      return <CephalometricIcon {...props} />;
    case "cbct":
      return <CbctIcon {...props} />;
    case "orthodontic":
      return <OrthodonticIcon {...props} />;
    case "multimodal":
      return <MultimodalIcon {...props} />;
    case "patients":
      return <PatientChartIcon {...props} />;
    case "treatment":
      return <TreatmentPlanIcon {...props} />;
    case "consultation":
      return <ConsultationIcon {...props} />;
    case "compare":
      return <CompareWorkstationIcon {...props} />;
    case "report":
      return <ClinicalReportIcon {...props} />;
    case "history":
      return <HistoryTimelineIcon {...props} />;
    case "audit":
      return <AuditHistoryIcon {...props} />;
    case "settings":
      return <SettingsSlidersIcon {...props} />;
    default:
      return <ToothIcon {...props} />;
  }
}
