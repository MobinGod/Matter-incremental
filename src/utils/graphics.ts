export type GraphicsQuality =
  | 'low'
  | 'medium'
  | 'high'
  | 'ultra'
  | 'insane'
  | 'realistic'
  | 'ultra-realistic'
  | 'real-life';

export const GRAPHICS_STORAGE_KEY = 'incremental_graphics_quality';

export interface GraphicsPreset {
  id: GraphicsQuality;
  label: string;
  shortLabel: string;
  description: string;
  maxDpr: number;
  particleCount: number;
  shockwaveCount: number;
  shadowBlurScale: number;
  enableParticles: boolean;
  enableCanvasGlow: boolean;
  waveLayers: number;
  waveStepPx: number;
  starCount: number;
  bokehCount: number;
  lightShafts: boolean;
  extraAtomRing: boolean;
  coreFlare: boolean;
  enableRadialBgShades: boolean;
}

export const GRAPHICS_PRESETS: ReadonlyArray<GraphicsPreset> = [
  {
    id: 'low',
    label: 'LOW',
    shortLabel: 'LOW',
    description:
      'Best performance. Disables blur, ambient animations, waves, and click particles for maximum FPS.',
    maxDpr: 1,
    particleCount: 0,
    shockwaveCount: 0,
    shadowBlurScale: 0,
    enableParticles: false,
    enableCanvasGlow: false,
    waveLayers: 0,
    waveStepPx: 24,
    starCount: 0,
    bokehCount: 0,
    lightShafts: false,
    extraAtomRing: false,
    coreFlare: false,
    enableRadialBgShades: false,
  },
  {
    id: 'medium',
    label: 'MEDIUM',
    shortLabel: 'MED',
    description:
      'Balanced optimization. Lighter shadows, fewer waves, reduced particles, and 1x canvas resolution.',
    maxDpr: 1,
    particleCount: 6,
    shockwaveCount: 1,
    shadowBlurScale: 0,
    enableParticles: true,
    enableCanvasGlow: false,
    waveLayers: 2,
    waveStepPx: 16,
    starCount: 0,
    bokehCount: 0,
    lightShafts: false,
    extraAtomRing: false,
    coreFlare: false,
    enableRadialBgShades: true,
  },
  {
    id: 'high',
    label: 'HIGH',
    shortLabel: 'HIGH',
    description:
      'Standard visuals with full animations, blur, layered waves, glows, and smooth particles.',
    maxDpr: 2,
    particleCount: 14,
    shockwaveCount: 1,
    shadowBlurScale: 1,
    enableParticles: true,
    enableCanvasGlow: true,
    waveLayers: 5,
    waveStepPx: 8,
    starCount: 0,
    bokehCount: 0,
    lightShafts: false,
    extraAtomRing: false,
    coreFlare: false,
    enableRadialBgShades: true,
  },
  {
    id: 'ultra',
    label: 'ULTRA',
    shortLabel: 'ULTRA',
    description:
      'Enhanced bloom, deeper atmospheric lighting, twinkling star dust, smoother waves, and richer bursts.',
    maxDpr: 2,
    particleCount: 24,
    shockwaveCount: 2,
    shadowBlurScale: 1.55,
    enableParticles: true,
    enableCanvasGlow: true,
    waveLayers: 5,
    waveStepPx: 6,
    starCount: 26,
    bokehCount: 0,
    lightShafts: false,
    extraAtomRing: false,
    coreFlare: false,
    enableRadialBgShades: true,
  },
  {
    id: 'insane',
    label: 'INSANE',
    shortLabel: 'INSANE',
    description:
      'Maximum spectacle. Intense luminous bloom, dual-ring atoms, dense starfield, and triple shockwaves.',
    maxDpr: 2.5,
    particleCount: 38,
    shockwaveCount: 3,
    shadowBlurScale: 2.25,
    enableParticles: true,
    enableCanvasGlow: true,
    waveLayers: 5,
    waveStepPx: 4,
    starCount: 54,
    bokehCount: 0,
    lightShafts: false,
    extraAtomRing: true,
    coreFlare: false,
    enableRadialBgShades: true,
  },
  {
    id: 'realistic',
    label: 'REALISTIC',
    shortLabel: 'REAL',
    description:
      'Grounded directional lighting, beveled glass rims, contact shadows, soft depth bokeh, and natural falloff glow.',
    maxDpr: 2.5,
    particleCount: 46,
    shockwaveCount: 3,
    shadowBlurScale: 2.35,
    enableParticles: true,
    enableCanvasGlow: true,
    waveLayers: 5,
    waveStepPx: 4,
    starCount: 72,
    bokehCount: 8,
    lightShafts: false,
    extraAtomRing: true,
    coreFlare: false,
    enableRadialBgShades: true,
  },
  {
    id: 'ultra-realistic',
    label: 'ULTRA-REALISTIC',
    shortLabel: 'U-REAL',
    description:
      'Observatory-grade optical glass, multi-temp light scattering, sculpted stone relief, volumetric shafts, and caustic sheen.',
    maxDpr: 3,
    particleCount: 58,
    shockwaveCount: 4,
    shadowBlurScale: 2.65,
    enableParticles: true,
    enableCanvasGlow: true,
    waveLayers: 5,
    waveStepPx: 3,
    starCount: 96,
    bokehCount: 14,
    lightShafts: true,
    extraAtomRing: true,
    coreFlare: true,
    enableRadialBgShades: true,
  },
  {
    id: 'real-life',
    label: 'REAL LIFE',
    shortLabel: 'LIFE',
    description:
      'Full cinematic realism. Natural canopy skylight, deep-space dust bands, rich embossed stone, optical lens flare, and silky high-DPR bokeh.',
    maxDpr: 3,
    particleCount: 72,
    shockwaveCount: 4,
    shadowBlurScale: 3,
    enableParticles: true,
    enableCanvasGlow: true,
    waveLayers: 5,
    waveStepPx: 2.5,
    starCount: 120,
    bokehCount: 20,
    lightShafts: true,
    extraAtomRing: true,
    coreFlare: true,
    enableRadialBgShades: true,
  },
];

export const GRAPHICS_PRESET_MAP: Record<GraphicsQuality, GraphicsPreset> = {
  low: GRAPHICS_PRESETS[0],
  medium: GRAPHICS_PRESETS[1],
  high: GRAPHICS_PRESETS[2],
  ultra: GRAPHICS_PRESETS[3],
  insane: GRAPHICS_PRESETS[4],
  realistic: GRAPHICS_PRESETS[5],
  'ultra-realistic': GRAPHICS_PRESETS[6],
  'real-life': GRAPHICS_PRESETS[7],
};

export function loadSavedGraphicsQuality(): GraphicsQuality {
  try {
    const raw = localStorage.getItem(GRAPHICS_STORAGE_KEY);
    if (
      raw === 'low' ||
      raw === 'medium' ||
      raw === 'high' ||
      raw === 'ultra' ||
      raw === 'insane' ||
      raw === 'realistic' ||
      raw === 'ultra-realistic' ||
      raw === 'real-life'
    ) {
      return raw;
    }
    return 'high';
  } catch {
    return 'high';
  }
}
