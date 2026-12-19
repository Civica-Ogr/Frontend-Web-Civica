import React from 'react';

export const ANDROID_APK_DOWNLOAD_URL =
  (import.meta.env.VITE_ANDROID_APK_URL as string | undefined)?.trim() ||
  '/downloads/civica-citoyen.apk';

/**
 * Logo officiel Android (Bugdroid) en couleur (#3DDC84 / #073042).
 */
export const AndroidLogoIcon: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M9.4 4.7L8.1 2.4M14.6 4.7L15.9 2.4"
      stroke="#3DDC84"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <path d="M6.8 9.2A5.2 5.2 0 0 1 17.2 9.2Z" fill="#3DDC84" />
    <circle cx="9.8" cy="7.0" r="0.65" fill="#073042" />
    <circle cx="14.2" cy="7.0" r="0.65" fill="#073042" />
    <path
      d="M6.8 10.1H17.2V16.9A1.5 1.5 0 0 1 15.7 18.4H8.3A1.5 1.5 0 0 1 6.8 16.9Z"
      fill="#3DDC84"
    />
    <rect x="3.9" y="10.1" width="2.1" height="5.8" rx="1.05" fill="#3DDC84" />
    <rect x="18.0" y="10.1" width="2.1" height="5.8" rx="1.05" fill="#3DDC84" />
    <rect x="8.7" y="17.5" width="2.1" height="4.4" rx="1.05" fill="#3DDC84" />
    <rect x="13.2" y="17.5" width="2.1" height="4.4" rx="1.05" fill="#3DDC84" />
  </svg>
);
