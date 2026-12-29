import React, { useId } from 'react';

const base = (size = 18, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  className: className ? `ui-icon ${className}` : 'ui-icon',
});

const DUO = { fill: 'currentColor', fillOpacity: 0.16, stroke: 'none' };

/**
 * Logo chính thức The Nguyen — Biểu tượng monogram TN kết hợp vệt chuyển phát nhanh.
 * Dùng độc lập (đã tích hợp nền squircle đỏ san hô chuyển sắc).
 */
export function BrandLogoMark({ size = 34, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `tn-brand-bg-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className ? `ui-icon tn-logo-svg ${className}` : 'ui-icon tn-logo-svg'}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f35c49" />
          <stop offset="52%" stopColor="#e04332" />
          <stop offset="100%" stopColor="#b8291c" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="35" height="35" rx="10.5" fill={`url(#${gradId})`} />
      <rect
        x="1.25"
        y="1.25"
        width="33.5"
        height="33.5"
        rx="9.75"
        stroke="#ffffff"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      {/* Subtle geometric top sheen */}
      <path d="M5 10.5C5 6.9 7.9 4 11.5 4H24.5C28.1 4 31 6.9 31 10.5V11.2H5V10.5Z" fill="#ffffff" fillOpacity="0.08" />
      {/* Monogram T */}
      <path d="M7.2 10.4H19.4L17.5 13.7H14.1V25.6H10.6V13.7H7.2V10.4Z" fill="#ffffff" />
      {/* Express speed link */}
      <path d="M21 10.4H24.2L22.2 13.7H19L21 10.4Z" fill="#ffffff" fillOpacity="0.48" />
      {/* Monogram N */}
      <path d="M18.3 15.1H21.6L25.5 21.3V10.4H28.8V25.6H25.7L21.6 19V25.6H18.3V15.1Z" fill="#ffffff" />
    </svg>
  );
}

/** Alias tương thích ngược cho các vị trí gọi BrandVaultIcon */
export function BrandVaultIcon({ size = 22, className = '' }) {
  return <BrandLogoMark size={size} className={className} />;
}

/* =========================================================================
   PRECISION DUOTONE ICON SYSTEM (24x24 grid · 1.85px stroke · 0.16 duo-fill)
   ========================================================================= */

export function UsersIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <circle cx="9.5" cy="7.5" r="3.5" {...DUO} />
      <path d="M3 19.5c0-3 2.7-5 6.5-5s6.5 2 6.5 5v.5H3v-.5Z" {...DUO} />
      <circle cx="9.5" cy="7.5" r="3.5" />
      <path d="M3 19.5c0-2.9 2.7-5 6.5-5s6.5 2.1 6.5 5" />
      <path d="M16.5 5.2a3 3 0 0 1 0 5.6" />
      <path d="M18 14.8c2 .6 3.3 2.1 3.3 4.2" />
    </svg>
  );
}

export function PackageSearchIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 3.2 4 7.5v8.8l8 4.4 2.2-1.2V12l5.8-3.2V7.5L12 3.2Z" {...DUO} />
      <path d="M20 10V7.7a1.8 1.8 0 0 0-.9-1.6l-6.2-3.4a1.8 1.8 0 0 0-1.8 0L4.9 6.1A1.8 1.8 0 0 0 4 7.7v8.1a1.8 1.8 0 0 0 .9 1.6l6.2 3.4a1.8 1.8 0 0 0 1.8 0l.8-.4" />
      <path d="M4.3 7.3 12 11.6l7.7-4.3" />
      <path d="M12 11.6v9.2" />
      <circle cx="17.8" cy="16.8" r="2.9" {...DUO} />
      <circle cx="17.8" cy="16.8" r="2.9" />
      <path d="m20 19 1.8 1.8" />
    </svg>
  );
}

export function BarChartIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="4" y="13" width="3.6" height="7" rx="1.2" {...DUO} />
      <rect x="10.2" y="9.5" width="3.6" height="10.5" rx="1.2" {...DUO} />
      <rect x="16.4" y="5" width="3.6" height="15" rx="1.2" {...DUO} />
      <rect x="4" y="13" width="3.6" height="7" rx="1.2" />
      <rect x="10.2" y="9.5" width="3.6" height="10.5" rx="1.2" />
      <rect x="16.4" y="5" width="3.6" height="15" rx="1.2" />
      <path d="M3 20h18" />
    </svg>
  );
}

export function HeadsetIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="3" y="12.5" width="4" height="6.2" rx="1.8" {...DUO} />
      <rect x="17" y="12.5" width="4" height="6.2" rx="1.8" {...DUO} />
      <path d="M4.5 12.5v-1a7.5 7.5 0 0 1 15 0v1" />
      <rect x="3" y="12.5" width="4" height="6.2" rx="1.8" />
      <rect x="17" y="12.5" width="4" height="6.2" rx="1.8" />
      <path d="M19 18.7v.6a2.2 2.2 0 0 1-2.2 2.2H13" />
    </svg>
  );
}

export function ClockBoltIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <circle cx="12" cy="12.5" r="8.5" {...DUO} />
      <circle cx="12" cy="12.5" r="8.5" />
      <path d="M9.5 2.5h5" />
      <path d="M13 8.3 9.8 13h3.4l-1.4 3.8" />
    </svg>
  );
}

export function ShieldUserIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 2.8 4.5 5.6v6.2c0 4.9 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.5 7.5-9.4V5.6L12 2.8Z" {...DUO} />
      <path d="M12 2.8 4.5 5.6v6.2c0 4.9 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.5 7.5-9.4V5.6L12 2.8Z" />
      <circle cx="12" cy="10" r="2.2" />
      <path d="M8.5 16.2c.9-1.5 2.1-2.2 3.5-2.2s2.6.7 3.5 2.2" />
    </svg>
  );
}

export function RouteMapIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <circle cx="6.2" cy="17.8" r="2.6" {...DUO} />
      <circle cx="17.8" cy="6.2" r="2.6" {...DUO} />
      <circle cx="6.2" cy="17.8" r="2.6" />
      <circle cx="17.8" cy="6.2" r="2.6" />
      <path d="M8.8 17.8h4.7a2.8 2.8 0 0 0 0-5.6h-3a2.8 2.8 0 0 1 0-5.6h4.7" />
    </svg>
  );
}

export function CheckSquareIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.2" {...DUO} />
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.2" />
      <path d="m8.4 12.2 2.4 2.4 4.9-5.1" />
    </svg>
  );
}

export function QrCodeIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.6" {...DUO} />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.6" {...DUO} />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.6" {...DUO} />
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.6" />
      <path d="M14.2 14.2h2.8v2.8h-2.8z" fill="currentColor" stroke="none" />
      <path d="M20.2 14.2v3.2" />
      <path d="M14.2 20.2h6" />
    </svg>
  );
}

export function MessageSquareIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M20.5 14.5a3 3 0 0 1-3 3H8.2L4 20.8V6.5a3 3 0 0 1 3-3h10.5a3 3 0 0 1 3 3v8Z" {...DUO} />
      <path d="M20.5 14.5a3 3 0 0 1-3 3H8.2L4 20.8V6.5a3 3 0 0 1 3-3h10.5a3 3 0 0 1 3 3v8Z" />
      <path d="M8.5 9.2h7" />
      <path d="M8.5 12.8h4.5" />
    </svg>
  );
}

export function MenuIcon({ size = 20, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M4 6.5h16" />
      <path d="M4 12h11.5" />
      <path d="M4 17.5h16" />
    </svg>
  );
}

export function CloseIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M17.5 6.5 6.5 17.5" />
      <path d="m6.5 6.5 11 11" />
    </svg>
  );
}

export function PanelLeftCloseIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="3.5" y="4" width="5.5" height="16" rx="1.5" {...DUO} />
      <rect x="3.5" y="4" width="17" height="16" rx="3" />
      <path d="M9.5 4v16" />
      <path d="m15.8 14.8-2.8-2.8 2.8-2.8" />
    </svg>
  );
}

export function PanelLeftOpenIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="3.5" y="4" width="5.5" height="16" rx="1.5" {...DUO} />
      <rect x="3.5" y="4" width="17" height="16" rx="3" />
      <path d="M9.5 4v16" />
      <path d="m13.5 9.2 2.8 2.8-2.8 2.8" />
    </svg>
  );
}

export function GripVerticalIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <circle cx="9" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="9" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SearchIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <circle cx="10.8" cy="10.8" r="6.8" {...DUO} />
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m19.8 19.8-3.9-3.9" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="m6.5 9.2 5.5 5.6 5.5-5.6" />
    </svg>
  );
}

export function LogOutIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="3.5" y="4" width="7.5" height="16" rx="2" {...DUO} />
      <path d="M10.5 20H6a2.2 2.2 0 0 1-2.2-2.2V6.2A2.2 2.2 0 0 1 6 4h4.5" />
      <path d="m16 16.5 4.5-4.5L16 7.5" />
      <path d="M20.2 12H10" />
    </svg>
  );
}

export function LogInIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="13" y="4" width="7.5" height="16" rx="2" {...DUO} />
      <path d="M13.5 4H18a2.2 2.2 0 0 1 2.2 2.2v11.6A2.2 2.2 0 0 1 18 20h-4.5" />
      <path d="m10.2 16.5 4.5-4.5-4.5-4.5" />
      <path d="M14.5 12H3.8" />
    </svg>
  );
}

export function LockIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.8" {...DUO} />
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.8" />
      <path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9" />
      <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShieldCheckIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 2.8 4.5 5.6v6.2c0 4.9 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.5 7.5-9.4V5.6L12 2.8Z" {...DUO} />
      <path d="M12 2.8 4.5 5.6v6.2c0 4.9 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.5 7.5-9.4V5.6L12 2.8Z" />
      <path d="m9 12.1 2.1 2.1 4.1-4.2" />
    </svg>
  );
}

export function SunIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <circle cx="12" cy="12" r="4.2" {...DUO} />
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
    </svg>
  );
}

export function MoonIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M12.5 3.4a6.4 6.4 0 0 0 8.1 8.1A8.5 8.5 0 1 1 12.5 3.4Z" {...DUO} />
      <path d="M12.5 3.4a6.4 6.4 0 0 0 8.1 8.1A8.5 8.5 0 1 1 12.5 3.4Z" />
    </svg>
  );
}

export function MailIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="2.8" y="4.5" width="18.4" height="15" rx="2.8" {...DUO} />
      <rect x="2.8" y="4.5" width="18.4" height="15" rx="2.8" />
      <path d="m3.6 6.8 7.3 5.2a1.9 1.9 0 0 0 2.2 0l7.3-5.2" />
    </svg>
  );
}

export function FileSpreadsheetIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M14.5 2.5H6.8A2.3 2.3 0 0 0 4.5 4.8v14.4a2.3 2.3 0 0 0 2.3 2.3h10.4a2.3 2.3 0 0 0 2.3-2.3V7.5l-5-5Z" {...DUO} />
      <path d="M14.5 2.5H6.8A2.3 2.3 0 0 0 4.5 4.8v14.4a2.3 2.3 0 0 0 2.3 2.3h10.4a2.3 2.3 0 0 0 2.3-2.3V7.5l-5-5Z" />
      <path d="M14.5 2.5V7.5h5" />
      <path d="M8.2 12.8h2.2M13.6 12.8h2.2M8.2 16.5h2.2M13.6 16.5h2.2" />
    </svg>
  );
}

export function UploadCloudIcon({ size = 18, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M6.8 17.5a4.5 4.5 0 0 1-.8-8.9A6.2 6.2 0 0 1 18 7.8a4.2 4.2 0 0 1 .5 8.4" {...DUO} />
      <path d="M6.5 16.8a4.3 4.3 0 0 1-.5-8.5 6.2 6.2 0 0 1 11.9-.6 4.2 4.2 0 0 1 .4 8.3" />
      <path d="M12 12.5v8.2" />
      <path d="m8.8 15.5 3.2-3.2 3.2 3.2" />
    </svg>
  );
}

export function CheckCircleIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <circle cx="12" cy="12" r="8.8" {...DUO} />
      <circle cx="12" cy="12" r="8.8" />
      <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M19 12H5.2" />
      <path d="m11.2 6-6 6 6 6" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M5 12h13.8" />
      <path d="m12.8 6 6 6-6 6" />
    </svg>
  );
}

export function PrinterIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="6.5" y="13.5" width="11" height="7" rx="1.4" {...DUO} />
      <path d="M6.5 8.5V3.5h11v5" />
      <path d="M6.5 17.5H4.8a2.3 2.3 0 0 1-2.3-2.3v-4.4a2.3 2.3 0 0 1 2.3-2.3h14.4a2.3 2.3 0 0 1 2.3 2.3v4.4a2.3 2.3 0 0 1-2.3 2.3h-1.7" />
      <rect x="6.5" y="13.5" width="11" height="7" rx="1.4" />
    </svg>
  );
}

export function DownloadIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M4.2 15.2v3.3a2 2 0 0 0 2 2h11.6a2 2 0 0 0 2-2v-3.3" />
      <path d="M12 3.5v11.3" />
      <path d="m7.8 10.8 4.2 4.2 4.2-4.2" />
    </svg>
  );
}

export function UploadIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M4.2 15.2v3.3a2 2 0 0 0 2 2h11.6a2 2 0 0 0 2-2v-3.3" />
      <path d="M12 15V3.8" />
      <path d="m7.8 7.8 4.2-4.2 4.2 4.2" />
    </svg>
  );
}

export function CopyIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="8.8" y="8.8" width="11.7" height="11.7" rx="2.4" {...DUO} />
      <rect x="8.8" y="8.8" width="11.7" height="11.7" rx="2.4" />
      <path d="M5.6 15.2H5.2a2.2 2.2 0 0 1-2.2-2.2V5.2A2.2 2.2 0 0 1 5.2 3h7.8a2.2 2.2 0 0 1 2.2 2.2v.4" />
    </svg>
  );
}

export function ClipboardIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="5" y="4.5" width="14" height="16.5" rx="2.4" {...DUO} />
      <rect x="8.5" y="2.5" width="7" height="3.8" rx="1.2" />
      <path d="M15.5 4.4h1.3A2.2 2.2 0 0 1 19 6.6v12.2a2.2 2.2 0 0 1-2.2 2.2H7.2A2.2 2.2 0 0 1 5 18.8V6.6a2.2 2.2 0 0 1 2.2-2.2h1.3" />
    </svg>
  );
}

export function ImageIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <rect x="3.2" y="3.8" width="17.6" height="16.4" rx="2.8" {...DUO} />
      <rect x="3.2" y="3.8" width="17.6" height="16.4" rx="2.8" />
      <circle cx="8.8" cy="8.8" r="1.6" />
      <path d="m20.5 15.5-4.3-4.3a1.8 1.8 0 0 0-2.6 0l-6.4 6.5" />
    </svg>
  );
}

export function TypeTextIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M4.5 7.2V4.5h15v2.7" />
      <path d="M12 4.5v15" />
      <path d="M8.8 19.5h6.4" />
    </svg>
  );
}

export function BankIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="m12 3.2 8.8 5H3.2l8.8-5Z" {...DUO} />
      <path d="m12 3.2 8.8 5H3.2l8.8-5Z" />
      <path d="M5.5 10.5v7M9.8 10.5v7M14.2 10.5v7M18.5 10.5v7" />
      <path d="M3 17.5h18M2.2 20.5h19.6" />
    </svg>
  );
}

export function ScanQrIcon({ size = 16, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M3.5 7.5V5.5a2 2 0 0 1 2-2h2" />
      <path d="M16.5 3.5h2a2 2 0 0 1 2 2v2" />
      <path d="M20.5 16.5v2a2 2 0 0 1-2 2h-2" />
      <path d="M7.5 20.5h-2a2 2 0 0 1-2-2v-2" />
      <path d="M6.8 12h10.4" />
    </svg>
  );
}

export function BookmarkIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M18.5 20.5 12 16l-6.5 4.5V5.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15Z" {...DUO} />
      <path d="M18.5 20.5 12 16l-6.5 4.5V5.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15Z" />
    </svg>
  );
}

export function ExternalLinkIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M14.5 3.5h6v6" />
      <path d="M10.5 13.5 20.5 3.5" />
      <path d="M18 13.5v5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
    </svg>
  );
}

export function TrashIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M6.2 6.5h11.6l-.8 12.2a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8L6.2 6.5Z" {...DUO} />
      <path d="M3.8 6.5h16.4" />
      <path d="M17.8 6.5 17 18.7a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8L6.2 6.5" />
      <path d="M9.2 6.5V4.8a1.5 1.5 0 0 1 1.5-1.5h2.6a1.5 1.5 0 0 1 1.5 1.5v1.7" />
    </svg>
  );
}

export function PlusIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function CheckIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ArrowUpIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="m17.5 14.8-5.5-5.6-5.5 5.6" />
    </svg>
  );
}

export function ArrowDownIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="m6.5 9.2 5.5 5.6 5.5-5.6" />
    </svg>
  );
}

export function RotateCcwIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M3.8 12a8.2 8.2 0 1 0 2.5-6L3.8 8.4" />
      <path d="M3.8 3.8v4.6h4.6" />
    </svg>
  );
}

export function SlidersIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M4 6.5h16M4 12h16M4 17.5h16" />
      <circle cx="9" cy="6.5" r="2.1" fill="var(--surface, #fff)" />
      <circle cx="15" cy="12" r="2.1" fill="var(--surface, #fff)" />
      <circle cx="10" cy="17.5" r="2.1" fill="var(--surface, #fff)" />
    </svg>
  );
}

export function PinIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M9.2 4h5.6l-.8 5.2 2.8 2.4v2H7.2v-2L10 9.2 9.2 4Z" {...DUO} />
      <path d="M12 13.6v7" />
      <path d="M8.5 3.8h7" />
      <path d="M9.6 3.8 9 9.4l-2.3 2v2.2h10.6v-2.2l-2.3-2-.6-5.6" />
    </svg>
  );
}

export function FlagIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M5 4.2h11.5l-1.8 4.4 1.8 4.4H5V4.2Z" {...DUO} />
      <path d="M5 20.5V4.2" />
      <path d="M5 4.2h11.5l-1.8 4.4 1.8 4.4H5" />
    </svg>
  );
}

export function CalendarClockIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M3.5 9.5h16.5V6.2a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2v3.3Z" {...DUO} />
      <path d="M8 2.5v3.2M15.5 2.5v3.2" />
      <path d="M20 9.8V6.2a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2v11.6a2 2 0 0 0 2 2h5.2" />
      <path d="M3.5 9.5h16.5" />
      <circle cx="17" cy="16.8" r="3.8" {...DUO} />
      <circle cx="17" cy="16.8" r="3.8" />
      <path d="M17 15v1.8l1.2.9" />
    </svg>
  );
}

export function ListChecksIcon({ size = 15, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="m3.5 7 2 2 3.8-3.8" />
      <path d="m3.5 16.8 2 2 3.8-3.8" />
      <path d="M12.5 7h8" />
      <path d="M12.5 12h8" />
      <path d="M12.5 17h8" />
    </svg>
  );
}

export function CommandIcon({ size = 14, className = '' }) {
  return (
    <svg {...base(size, className)}>
      <path d="M15 6v12a2.8 2.8 0 1 0 2.8-2.8H6.2A2.8 2.8 0 1 0 9 18V6a2.8 2.8 0 1 0-2.8 2.8h11.6A2.8 2.8 0 1 0 15 6Z" />
    </svg>
  );
}

export function SortArrowsSvg({ activeDir }) {
  return (
    <svg
      width="12"
      height="14"
      viewBox="0 0 12 14"
      fill="none"
      aria-hidden="true"
      className="sd-sort-svg"
    >
      <path
        d="M6 1.5L9.5 5.5H2.5L6 1.5Z"
        fill={activeDir === 'asc' ? 'var(--primary)' : 'currentColor'}
        opacity={activeDir === 'asc' ? 1 : 0.32}
      />
      <path
        d="M6 12.5L2.5 8.5H9.5L6 12.5Z"
        fill={activeDir === 'desc' ? 'var(--primary)' : 'currentColor'}
        opacity={activeDir === 'desc' ? 1 : 0.32}
      />
    </svg>
  );
}

export function GoogleLogoIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="google-native-icon">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.55-5.17 3.55-8.65Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4.01 3.1c.94-2.84 3.59-4.95 6.71-4.95Z"
      />
    </svg>
  );
}
