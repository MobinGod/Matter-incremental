import React, { useId } from 'react';
import { type RuneId } from '../utils/mytosis';

interface RuneSigilProps {
  id: RuneId;
  color: string;
  secondaryColor?: string;
  /** Optional third stop (e.g. prismatic Mythical runes) */
  tertiaryColor?: string;
  radiant?: boolean;
  /** Activates bespoke per-rune living SVG animation */
  animated?: boolean;
  className?: string;
}

/**
 * Custom carved mineral/biological geometric sigil for each of the 10 Runes of Cycle.
 * When unlocked (`animated`), every rune performs its own signature living choreography.
 */
export const RuneSigil: React.FC<RuneSigilProps> = ({
  id,
  color,
  secondaryColor,
  tertiaryColor,
  radiant = false,
  animated = false,
  className = 'h-6 w-6',
}) => {
  const reactId = useId().replace(/:/g, '');
  const gradId = `rune-grad-${id}-${reactId}`;
  const strokePaint = secondaryColor ? `url(#${gradId})` : color;

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      style={
        radiant
          ? { filter: `drop-shadow(0 0 7px ${color}d0) drop-shadow(0 0 14px ${(secondaryColor ?? color)}88)` }
          : secondaryColor
            ? { filter: `drop-shadow(0 0 5px ${color}80)` }
            : undefined
      }
      aria-hidden="true"
    >
      {secondaryColor && (
        <defs>
          <linearGradient id={gradId} x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={color} />
            {tertiaryColor && <stop offset="52%" stopColor={tertiaryColor} />}
            <stop offset="100%" stopColor={secondaryColor} />
          </linearGradient>
        </defs>
      )}
      <circle
        cx="18"
        cy="18"
        r="15.5"
        stroke={strokePaint}
        strokeWidth={radiant ? '1.35' : '1.1'}
        strokeOpacity={radiant ? '0.88' : '0.5'}
        className={animated && radiant ? 'sigil-spin-slow' : undefined}
        strokeDasharray={radiant ? '8 3 2 3' : undefined}
      />
      {radiant && (
        <circle
          cx="18"
          cy="18"
          r="13.2"
          stroke={secondaryColor ?? color}
          strokeWidth="0.7"
          strokeOpacity="0.55"
          strokeDasharray="2 3"
          className={animated ? 'sigil-spin-reverse' : undefined}
        />
      )}
      {id === 'genesis' && (
        <g className={animated ? 'sigil-breathe' : undefined}>
          <circle cx="18" cy="18" r="6" stroke={strokePaint} strokeWidth="1.8" />
          <circle cx="18" cy="18" r="2.1" fill={strokePaint} className={animated ? 'sigil-pulse-core' : undefined} />
          <path d="M18 6v4M18 26v4M6 18h4M26 18h4" stroke={strokePaint} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}
      {id === 'cellular' && (
        <g className={animated ? 'sigil-sway' : undefined}>
          <circle cx="14" cy="18" r="6" stroke={strokePaint} strokeWidth="1.7" />
          <circle cx="22" cy="18" r="6" stroke={strokePaint} strokeWidth="1.7" strokeOpacity="0.9" />
          <circle cx="14" cy="18" r="1.8" fill={color} className={animated ? 'sigil-pulse-core' : undefined} />
          <circle cx="22" cy="18" r="1.8" fill={secondaryColor ?? color} className={animated ? 'sigil-pulse-core' : undefined} style={{ animationDelay: '0.7s' }} />
        </g>
      )}
      {id === 'mutation' && (
        <g className={animated ? 'sigil-breathe' : undefined}>
          <path d="M11 8c6 3 8 7 14 10M25 8c-6 3-8 7-14 10M11 18c6 3 8 7 14 10M25 18c-6 3-8 7-14 10" stroke={strokePaint} strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="18" cy="13" r="1.8" fill={color} className={animated ? 'sigil-pulse-core' : undefined} />
          <circle cx="18" cy="23" r="1.8" fill={secondaryColor ?? color} className={animated ? 'sigil-pulse-core' : undefined} style={{ animationDelay: '0.9s' }} />
        </g>
      )}
      {id === 'symbiosis' && (
        <>
          <path d="M18 8c5.5 0 9 4.5 9 10s-3.5 10-9 10-9-4.5-9-10 3.5-10 9-10Z" stroke={strokePaint} strokeWidth="1.35" strokeDasharray="3 2.5" className={animated ? 'sigil-spin-reverse' : undefined} />
          <ellipse cx="18" cy="18" rx="9" ry="4.5" stroke={strokePaint} strokeWidth="1.6" className={animated ? 'sigil-spin-slow' : undefined} />
          <ellipse cx="18" cy="18" rx="4.5" ry="9" stroke={strokePaint} strokeWidth="1.6" className={animated ? 'sigil-spin-reverse-fast' : undefined} />
          <circle cx="18" cy="18" r="2.2" fill={strokePaint} className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'adaptation' && (
        <>
          <polygon points="18,6 28,13 25,26 11,26 8,13" stroke={strokePaint} strokeWidth="1.65" strokeLinejoin="round" className={animated ? 'sigil-spin-slow-gentle' : undefined} />
          <path d="M18 11v11M13 17l5-5 5 5" stroke={strokePaint} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={animated ? 'sigil-float-y' : undefined} />
        </>
      )}
      {id === 'chromosome' && (
        <g className={animated ? 'sigil-sway' : undefined}>
          <path d="M11 8c4 4 4 16 0 20M25 8c-4 4-4 16 0 20" stroke={strokePaint} strokeWidth="2.15" strokeLinecap="round" />
          <path d="M13 13h10M14 18h8M13 23h10" stroke={strokePaint} strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.95" className={animated ? 'sigil-pulse-core' : undefined} />
        </g>
      )}
      {id === 'ascension' && (
        <>
          <path d="M9 23l9-10 9 10" stroke={strokePaint} strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" className={animated ? 'sigil-ascend' : undefined} />
          <path d="M12 27l6-7 6 7" stroke={strokePaint} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.9" className={animated ? 'sigil-ascend' : undefined} style={{ animationDelay: '0.45s' }} />
          <polygon points="18,5 21.2,9.5 18,12.8 14.8,9.5" fill={strokePaint} className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'primordial' && (
        <>
          <path d="M18 18m-2 0a2 2 0 1 0 4 0a4 4 0 1 0 -8 0a7 7 0 1 0 14 0a10 10 0 1 0 -20 0" stroke={strokePaint} strokeWidth="1.8" strokeLinecap="round" className={animated ? 'sigil-spin-medium' : undefined} />
          <circle cx="18" cy="18" r="2.2" fill={color} className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'transcendence' && (
        <>
          <path d="M6 18c4-6 20-6 24 0-4 6-20 6-24 0Z" stroke={strokePaint} strokeWidth="1.85" strokeLinejoin="round" className={animated ? 'sigil-eye-breathe' : undefined} />
          <circle cx="18" cy="18" r="4.1" stroke={strokePaint} strokeWidth="1.7" className={animated ? 'sigil-spin-slow' : undefined} strokeDasharray="5 2" />
          <circle cx="18" cy="18" r="1.9" fill={strokePaint} className={animated ? 'sigil-pulse-core' : undefined} />
          <path d="M18 5v4M18 27v4" stroke={strokePaint} strokeWidth="1.65" strokeLinecap="round" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'omnigenesis' && (
        <>
          <polygon points="18,4.2 21.6,14.4 31.8,18 21.6,21.6 18,31.8 14.4,21.6 4.2,18 14.4,14.4" stroke={strokePaint} strokeWidth="1.7" strokeLinejoin="round" className={animated ? 'sigil-spin-slow' : undefined} />
          <polygon points="18,9 20.8,15.2 27,18 20.8,20.8 18,27 15.2,20.8 9,18 15.2,15.2" stroke={secondaryColor ?? color} strokeWidth="1.05" strokeOpacity="0.9" className={animated ? 'sigil-spin-reverse-fast' : undefined} />
          <circle cx="18" cy="18" r="6" stroke={strokePaint} strokeWidth="1.35" className={animated ? 'sigil-breathe' : undefined} />
          <circle cx="18" cy="18" r="2.7" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'solstice' && (
        <>
          <circle cx="18" cy="18" r="6.2" stroke={strokePaint} strokeWidth="1.75" className={animated ? 'sigil-breathe' : undefined} />
          <path d="M18 4.8v4.2M18 27v4.2M4.8 18H9M27 18h4.2M8.7 8.7l2.9 2.9M24.4 24.4l2.9 2.9M27.3 8.7l-2.9 2.9M11.6 24.4l-2.9 2.9" stroke={strokePaint} strokeWidth="1.6" strokeLinecap="round" className={animated ? 'sigil-spin-slow' : undefined} />
          <circle cx="18" cy="18" r="2.8" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'aetheris' && (
        <>
          <path d="M6.5 19.5c3.5-8 19.5-8 23 0" stroke={strokePaint} strokeWidth="1.7" strokeLinecap="round" className={animated ? 'sigil-float-y' : undefined} />
          <path d="M9.5 23.5c3-5.2 14-5.2 17 0" stroke={secondaryColor ?? color} strokeWidth="1.3" strokeLinecap="round" className={animated ? 'sigil-float-y' : undefined} style={{ animationDelay: '0.35s' }} />
          <polygon points="18,6 20.4,11.6 26,14 20.4,16.4 18,22 15.6,16.4 10,14 15.6,11.6" stroke={strokePaint} strokeWidth="1.3" fill="rgba(255,255,255,0.22)" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'luminara' && (
        <>
          <path d="M18 4.5v27M11.5 11.5h13M13.5 24.5h9" stroke={strokePaint} strokeWidth="1.75" strokeLinecap="round" className={animated ? 'sigil-breathe' : undefined} />
          <polygon points="18,7 25.5,18 18,29 10.5,18" stroke={secondaryColor ?? color} strokeWidth="1.45" strokeLinejoin="round" className={animated ? 'sigil-spin-slow-gentle' : undefined} />
          <circle cx="18" cy="18" r="2.6" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'seraphim' && (
        <>
          <path d="M6 17c4-6 8.5-7.5 12-4 3.5-3.5 8-2 12 4-4 1.5-8 4-12 9.5C14 21 10 18.5 6 17Z" stroke={strokePaint} strokeWidth="1.55" strokeLinejoin="round" className={animated ? 'sigil-breathe' : undefined} />
          <path d="M9 12.5l9 6 9-6" stroke={secondaryColor ?? color} strokeWidth="1.2" strokeLinecap="round" className={animated ? 'sigil-float-y' : undefined} />
          <circle cx="18" cy="10" r="2.2" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
          <circle cx="18" cy="18" r="2.1" fill={secondaryColor ?? '#fde68a'} className={animated ? 'sigil-pulse-core' : undefined} style={{ animationDelay: '0.5s' }} />
        </>
      )}
      {id === 'empyrean' && (
        <>
          <ellipse cx="18" cy="18" rx="11.5" ry="5" transform="rotate(-24 18 18)" stroke={strokePaint} strokeWidth="1.45" className={animated ? 'sigil-spin-slow' : undefined} />
          <ellipse cx="18" cy="18" rx="11.5" ry="5" transform="rotate(24 18 18)" stroke={secondaryColor ?? color} strokeWidth="1.35" className={animated ? 'sigil-spin-reverse' : undefined} />
          <polygon points="18,6.5 21,15 29.5,18 21,21 18,29.5 15,21 6.5,18 15,15" stroke={strokePaint} strokeWidth="1.4" fill="rgba(255,253,240,0.18)" className={animated ? 'sigil-breathe' : undefined} />
          <circle cx="18" cy="18" r="2.8" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'halcyon' && (
        <>
          <polygon points="18,5 28.5,11 28.5,25 18,31 7.5,25 7.5,11" stroke={strokePaint} strokeWidth="1.5" strokeLinejoin="round" className={animated ? 'sigil-spin-slow-gentle' : undefined} />
          <circle cx="18" cy="18" r="7.5" stroke={secondaryColor ?? color} strokeWidth="1.2" strokeDasharray="4 3" className={animated ? 'sigil-spin-reverse' : undefined} />
          <circle cx="18" cy="18" r="3.4" stroke="#ffffff" strokeWidth="1.6" fill="rgba(255,250,220,0.28)" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'celestia' && (
        <>
          <path d="M8 23.5l2.5-10.5 4.8 4.8L18 9.5l2.7 8.3 4.8-4.8L28 23.5H8Z" stroke={strokePaint} strokeWidth="1.65" strokeLinejoin="round" fill="rgba(255,248,200,0.16)" className={animated ? 'sigil-float-y' : undefined} />
          <path d="M9.5 26.5h17" stroke={secondaryColor ?? color} strokeWidth="1.8" strokeLinecap="round" className={animated ? 'sigil-breathe' : undefined} />
          <circle cx="18" cy="6.8" r="2" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'eternity' && (
        <>
          <circle cx="18" cy="18" r="11.5" stroke={strokePaint} strokeWidth="1.35" strokeDasharray="5 2.5" className={animated ? 'sigil-spin-slow' : undefined} />
          <path d="M7.5 18c0-3.2 2.4-5.2 5.2-5.2 3.1 0 4.5 2.8 5.3 5.2.8 2.4 2.2 5.2 5.3 5.2 2.8 0 5.2-2 5.2-5.2s-2.4-5.2-5.2-5.2c-3.1 0-4.5 2.8-5.3 5.2-.8 2.4-2.2 5.2-5.3 5.2-2.8 0-5.2-2-5.2-5.2Z" stroke={strokePaint} strokeWidth="1.85" className={animated ? 'sigil-breathe' : undefined} />
          <polygon points="18,4 19.6,8.2 23.8,9.8 19.6,11.4 18,15.6 16.4,11.4 12.2,9.8 16.4,8.2" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
          <circle cx="18" cy="18" r="2.2" fill={secondaryColor ?? '#ffd700'} className={animated ? 'sigil-pulse-core' : undefined} style={{ animationDelay: '0.6s' }} />
        </>
      )}
      {id === 'bloodspire' && (
        <>
          <path d="M18 4.5l4.8 11.2L29.5 18l-6.7 2.3L18 31.5l-4.8-11.2L6.5 18l6.7-2.3Z" stroke={strokePaint} strokeWidth="1.6" strokeLinejoin="round" fill="rgba(185,28,28,0.22)" className={animated ? 'sigil-breathe' : undefined} />
          <path d="M18 9.5c2.8 4.2 5 6.8 5 9.8a5 5 0 0 1-10 0c0-3 2.2-5.6 5-9.8Z" fill="rgba(239,68,68,0.42)" stroke="#fca5a5" strokeWidth="1.15" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'hematarch' && (
        <>
          <polygon points="18,4.5 29,11 29,25 18,31.5 7,25 7,11" stroke={strokePaint} strokeWidth="1.6" strokeLinejoin="round" className={animated ? 'sigil-spin-slow' : undefined} />
          <polygon points="18,9.5 25,18 18,26.5 11,18" stroke="#fca5a5" strokeWidth="1.4" fill="rgba(127,29,29,0.45)" className={animated ? 'sigil-spin-reverse' : undefined} />
          <circle cx="18" cy="18" r="2.4" fill="#fee2e2" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'scarlet_omen' && (
        <>
          <path d="M5.5 18C9.2 11.2 13.5 9 18 9s8.8 2.2 12.5 9c-3.7 6.8-8 9-12.5 9s-8.8-2.2-12.5-9Z" stroke={strokePaint} strokeWidth="1.65" fill="rgba(136,19,55,0.34)" className={animated ? 'sigil-breathe' : undefined} />
          <circle cx="18" cy="18" r="4.6" stroke="#fda4af" strokeWidth="1.3" className={animated ? 'sigil-spin-slow' : undefined} strokeDasharray="3 2" />
          <ellipse cx="18" cy="18" rx="1.6" ry="3.8" fill="#ffe4e6" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'abyssal_clot' && (
        <>
          <circle cx="18" cy="18" r="11" stroke={strokePaint} strokeWidth="1.5" strokeDasharray="4 2 1 2" className={animated ? 'sigil-spin-reverse-fast' : undefined} />
          <path d="M18 6v24M6 18h24M9.5 9.5l17 17M26.5 9.5l-17 17" stroke="#f87171" strokeWidth="1.15" strokeOpacity="0.82" className={animated ? 'sigil-spin-slow' : undefined} />
          <circle cx="18" cy="18" r="5" fill="#450a0a" stroke="#ef4444" strokeWidth="1.6" className={animated ? 'sigil-pulse-core' : undefined} />
          <circle cx="18" cy="18" r="1.9" fill="#ffffff" />
        </>
      )}
      {id === 'crimson_sentient' && (
        <>
          <polygon points="18,3.8 21.8,12.2 31.2,13.5 24.4,19.8 26.2,29.2 18,24.5 9.8,29.2 11.6,19.8 4.8,13.5 14.2,12.2" stroke={strokePaint} strokeWidth="1.45" fill="rgba(127,29,29,0.4)" className={animated ? 'sigil-spin-slow-gentle' : undefined} />
          <circle cx="18" cy="18" r="6.4" stroke="#fecdd3" strokeWidth="1.25" strokeDasharray="3 2" className={animated ? 'sigil-spin-reverse' : undefined} />
          <path d="M18 12.6l3.2 5.4-3.2 5.4-3.2-5.4Z" fill="#ff2e4c" stroke="#ffffff" strokeWidth="0.9" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'null_cipher' && (
        <>
          <rect x="7" y="7" width="22" height="22" rx="3" stroke="#71717a" strokeWidth="1.35" strokeDasharray="6 3 2 2" fill="rgba(9,9,11,0.7)" className={animated ? 'secret-sigil-jitter' : undefined} />
          <circle cx="18" cy="18" r="7" stroke={strokePaint} strokeWidth="1.5" strokeDasharray="4 2" className={animated ? 'sigil-spin-reverse-fast' : undefined} />
          <path d="M11 25L25 11" stroke="#e4e4e7" strokeWidth="1.8" strokeLinecap="square" className={animated ? 'sigil-pulse-core' : undefined} />
          <rect x="15.5" y="15.5" width="5" height="5" fill="#09090b" stroke="#a1a1aa" strokeWidth="0.9" />
        </>
      )}
      {id === 'void_redact' && (
        <>
          <rect x="6" y="8" width="24" height="4.5" fill="#27272a" stroke="#a1a1aa" strokeWidth="0.9" className={animated ? 'secret-sigil-jitter' : undefined} />
          <rect x="4" y="15.5" width="28" height="5" fill="#09090b" stroke="#e4e4e7" strokeWidth="1.15" className={animated ? 'sigil-pulse-core' : undefined} />
          <rect x="9" y="23.5" width="18" height="4.5" fill="#3f3f46" stroke="#71717a" strokeWidth="0.9" className={animated ? 'secret-sigil-jitter' : undefined} />
          <path d="M14 6L22 30" stroke="#f4f4f5" strokeWidth="0.95" opacity="0.65" />
        </>
      )}
      {id === 'black_eclipse' && (
        <>
          <circle cx="18" cy="18" r="11.5" stroke="#a1a1aa" strokeWidth="1.1" strokeDasharray="2 3" className={animated ? 'sigil-spin-slow' : undefined} />
          <circle cx="18" cy="18" r="8.2" fill="#09090b" stroke={strokePaint} strokeWidth="1.7" className={animated ? 'sigil-breathe' : undefined} />
          <circle cx="20.5" cy="16.5" r="6.2" fill="#000000" stroke="#52525b" strokeWidth="0.9" className={animated ? 'secret-sigil-jitter' : undefined} />
          <path d="M6 18h4M26 18h4M18 6v4M18 26v4" stroke="#e4e4e7" strokeWidth="1.15" />
        </>
      )}
      {id === 'ash_seraph' && (
        <>
          <path d="M18 6L6 15l5 2.5L18 12l7 5.5L30 15L18 6Z" fill="rgba(113,113,122,0.28)" stroke={strokePaint} strokeWidth="1.35" className={animated ? 'secret-sigil-jitter' : undefined} />
          <path d="M18 14l5.5 8.5L18 30l-5.5-7.5L18 14Z" fill="#09090b" stroke="#cbd5e1" strokeWidth="1.3" className={animated ? 'sigil-breathe' : undefined} />
          <circle cx="18" cy="21" r="2.2" fill="#e2e8f0" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'dead_pulse' && (
        <>
          <rect x="5" y="7" width="26" height="22" rx="2.5" fill="rgba(3,7,18,0.82)" stroke="#52525b" strokeWidth="1.25" strokeDasharray="5 2 1 2" />
          <path d="M6.5 18h5l2.5-6.5 3.2 13 3-8.5 2.2 2h7.1" stroke="#e5e7eb" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" className={animated ? 'secret-sigil-jitter' : undefined} />
          <circle cx="14" cy="11.5" r="1.4" fill="#9ca3af" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
      {id === 'classified_zero' && (
        <>
          <polygon points="18,4 30,18 18,32 6,18" fill="#000000" stroke="#a1a1aa" strokeWidth="1.4" strokeDasharray="3 2 6 2" className={animated ? 'sigil-spin-reverse-fast' : undefined} />
          <ellipse cx="18" cy="18" rx="5.2" ry="8.2" fill="#09090b" stroke="#ffffff" strokeWidth="1.6" className={animated ? 'secret-sigil-jitter' : undefined} />
          <path d="M10 18h16M13 11.5l10 13" stroke="#71717a" strokeWidth="1.3" />
          <circle cx="18" cy="18" r="1.9" fill="#ffffff" className={animated ? 'sigil-pulse-core' : undefined} />
        </>
      )}
    </svg>
  );
};
