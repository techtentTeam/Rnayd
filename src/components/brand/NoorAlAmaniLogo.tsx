import React, { useId } from 'react';

export interface NoorAlAmaniLogoProps {
  className?: string;
}

/**
 * Official Noor Al-Amani Line-Art Emblem:
 * Wireframe Globe illuminated from behind by radiant multicolored light rays.
 * Pure vector SVG stroke artwork (fill="none" geometry) with theme-safe gradients.
 */
export const NoorAlAmaniLogo: React.FC<NoorAlAmaniLogoProps> = React.memo(({
  className = 'w-8 h-8 sm:w-9 sm:h-9',
}) => {
  const uid = useId().replace(/:/g, '');
  const globeOuterId = `na-globe-outer-${uid}`;
  const latGradId = `na-lat-grad-${uid}`;
  const longGradId = `na-long-grad-${uid}`;
  const raysGradId = `na-rays-grad-${uid}`;
  const auraGradId = `na-aura-grad-${uid}`;
  const haloGlowId = `na-halo-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={haloGlowId} cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
          <stop offset="52%" stopColor="#14b8a6" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={raysGradId} x1="24" y1="24" x2="24" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.65" />
        </linearGradient>

        <linearGradient id={auraGradId} x1="9" y1="18" x2="39" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.85" />
        </linearGradient>

        <linearGradient id={globeOuterId} x1="11" y1="13" x2="37" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="38%" stopColor="#0d9488" />
          <stop offset="72%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>

        <linearGradient id={longGradId} x1="14" y1="13" x2="34" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#7030a0" />
        </linearGradient>

        <linearGradient id={latGradId} x1="11.5" y1="26" x2="36.5" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="50%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>

      {/* Soft luminous backlight glow behind the globe */}
      <circle cx="24" cy="23" r="19" fill={`url(#${haloGlowId})`} />

      {/* Radiant line-art light rays fanning behind the globe */}
      <g stroke={`url(#${raysGradId})`} strokeLinecap="round">
        <line x1="24" y1="12.2" x2="24" y2="3.2" strokeWidth="1.65" />
        <line x1="18.8" y1="13.4" x2="16.7" y2="8.2" strokeWidth="1.3" strokeOpacity="0.9" />
        <line x1="29.2" y1="13.4" x2="31.3" y2="8.2" strokeWidth="1.3" strokeOpacity="0.9" />
        <line x1="14.5" y1="16.4" x2="8.8" y2="10.8" strokeWidth="1.5" />
        <line x1="33.5" y1="16.4" x2="39.2" y2="10.8" strokeWidth="1.5" />
        <line x1="11.4" y1="20.8" x2="6.6" y2="18.7" strokeWidth="1.25" strokeOpacity="0.85" />
        <line x1="36.6" y1="20.8" x2="41.4" y2="18.7" strokeWidth="1.25" strokeOpacity="0.85" />
        <line x1="10.4" y1="26" x2="4.6" y2="26" strokeWidth="1.35" strokeOpacity="0.75" />
        <line x1="37.6" y1="26" x2="43.4" y2="26" strokeWidth="1.35" strokeOpacity="0.75" />
      </g>

      {/* Luminous dawn aura arc crowning behind the globe */}
      <path
        d="M 9.6 20 A 15.6 15.6 0 0 1 38.4 20"
        stroke={`url(#${auraGradId})`}
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />

      {/* Wireframe Globe — multi-color vector lines */}
      <g>
        {/* Outer globe sphere */}
        <circle
          cx="24"
          cy="26"
          r="12.5"
          stroke={`url(#${globeOuterId})`}
          strokeWidth="1.85"
        />

        {/* Meridians (longitude curves) */}
        <line
          x1="24"
          y1="13.5"
          x2="24"
          y2="38.5"
          stroke={`url(#${longGradId})`}
          strokeWidth="1.15"
        />
        <ellipse
          cx="24"
          cy="26"
          rx="5.2"
          ry="12.5"
          stroke={`url(#${longGradId})`}
          strokeWidth="1.2"
        />
        <ellipse
          cx="24"
          cy="26"
          rx="9.4"
          ry="12.5"
          stroke={`url(#${globeOuterId})`}
          strokeWidth="1.05"
          strokeOpacity="0.85"
        />

        {/* Parallels (latitude curves) */}
        <path
          d="M 11.5 26 Q 24 29.3 36.5 26"
          stroke={`url(#${latGradId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M 13.3 19.6 Q 24 22.8 34.7 19.6"
          stroke={`url(#${latGradId})`}
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M 13.3 32.4 Q 24 35.2 34.7 32.4"
          stroke={`url(#${globeOuterId})`}
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
      </g>
    </svg>
  );
});

NoorAlAmaniLogo.displayName = 'NoorAlAmaniLogo';
