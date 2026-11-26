import React from 'react';

interface FoodBoxLogoProps {
  size?: number;
  className?: string;
}

export const FoodBoxLogo: React.FC<FoodBoxLogoProps> = ({ size = 38, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Логотип СеверБокс"
    >
      <defs>
        <linearGradient id="fbBgGrad" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="fbLeafGrad" x1="28" y1="10" x2="46" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Rounded App Badge */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#fbBgGrad)" />

      {/* Leaf / Freshness Sparkle emerging from box */}
      <path
        d="M33 25C33 17.5 39 12.5 46 12C46 19.5 41 25 33 25Z"
        fill="url(#fbLeafGrad)"
      />
      <path
        d="M32 25C29.5 20 24.5 17 19 17.5C19.5 23 24.5 26 32 25Z"
        fill="#A7F3D0"
      />

      {/* Open Box Flaps */}
      <path
        d="M15 28L22 22H42L49 28H15Z"
        fill="#ECFDF5"
        fillOpacity="0.92"
      />

      {/* Main Box Body */}
      <rect x="15" y="28" width="34" height="22" rx="4.5" fill="#FFFFFF" />

      {/* Subtle Ribbon / Smile Accent on Box */}
      <path
        d="M25.5 37.5C27.2 39.8 29.5 41 32 41C34.5 41 36.8 39.8 38.5 37.5"
        stroke="#059669"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
};
