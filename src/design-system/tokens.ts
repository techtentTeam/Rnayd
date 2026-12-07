/**
 * Noor Al-Amani Platform Design System Tokens (NATDS v2.0 - Sunlit Hope)
 * Compliant with NA-ADR Sovereign Guidelines:
 * - Warm sunlit alabaster daylight canvas with hopeful emerald, sunrise amber, and sky accents
 * - Optional night/dark slate tokens preserved for user toggle
 * - Mathematical spacing scales and WCAG AA contrast compliance
 */

export const DESIGN_TOKENS = {
  colors: {
    bg: {
      primary: '#FAF8F4', // warm sunlit ivory
      secondary: '#FFFFFF', // crisp elevated surface
      tertiary: '#F4EFE6', // warm linen panel
      accentGlow: 'rgba(16, 185, 129, 0.12)',
    },
    border: {
      subtle: 'rgba(214, 206, 190, 0.8)',
      default: '#E5DEC9',
      active: '#059669', // emerald-600
      gold: '#D97706', // amber-600
      rose: '#E11D48', // rose-600
    },
    text: {
      heading: '#0F172A', // slate-900
      body: '#334155', // slate-700
      muted: '#64748B', // slate-500
      emerald: '#047857', // emerald-700
      teal: '#0F766E', // teal-700
      amber: '#B45309', // amber-700
      indigo: '#4338CA', // indigo-700
      rose: '#BE123C', // rose-700
    },
    badge: {
      emerald: {
        bg: '#ECFDF5',
        text: '#047857',
        border: '#A7F3D0',
      },
      amber: {
        bg: '#FFFBEB',
        text: '#B45309',
        border: '#FDE68A',
      },
      teal: {
        bg: '#F0FDFA',
        text: '#0F766E',
        border: '#99F6E4',
      },
      indigo: {
        bg: '#EEF2FF',
        text: '#4338CA',
        border: '#C7D2FE',
      },
    },
    dark: {
      bg: {
        primary: '#020617',
        secondary: '#0f172a',
        tertiary: '#1e293b',
      },
      text: {
        heading: '#f8fafc',
        body: '#cbd5e1',
        muted: '#94a3b8',
      },
    },
  },
  typography: {
    fontFamily: "'Cairo', 'Plus Jakarta Sans', system-ui, sans-serif",
    sizes: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem',
    },
  },
  spacing: {
    cardPadding: '1.25rem',
    containerPadding: '1.5rem',
    gapDefault: '1rem',
  },
  radii: {
    card: '1rem',
    button: '0.75rem',
    badge: '9999px',
  },
  shadows: {
    subtle: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
    card: '0 4px 14px -2px rgba(15, 23, 42, 0.07), 0 2px 6px -2px rgba(16, 185, 129, 0.06)',
    glowEmerald: '0 8px 24px -4px rgba(16, 185, 129, 0.22)',
  },
  transitions: {
    fast: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    default: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
    smooth: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
  humanitarianPolicy: {
    neutrality: 'Non-bias color pairing with clear, high-contrast legibility',
    accessibility: 'Passes WCAG AA ratio (>= 4.5:1 for body text)',
    noSponsoredHighlight: 'Equal visual weight across all publisher elements',
  },
};
