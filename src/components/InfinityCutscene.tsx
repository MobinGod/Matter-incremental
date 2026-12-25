import React, { useEffect, useRef, useState } from 'react';
import {
  playInfinityBoomSound,
  startInfinityMusic,
  stopInfinityMusic,
} from '../utils/sound';

interface InfinityCutsceneProps {
  onComplete: () => void;
}

type CutscenePhase =
  | 'glitch'
  | 'blackout'
  | 'typing'
  | 'text_fade'
  | 'earth_intro'
  | 'earth_zoom'
  | 'woosh';

const EXTINCTION_TEXT =
  'world....universe....has evolved...long enough...too se the first...extinction';
const EARTH_TEXT = 'thats earth!. our home!';

const GLITCH_MS = 2600;
const PRE_TYPE_BLACK_MS = 950;
const TEXT_FADE_MS = 10000;
const EARTH_TEXT_MS = 5000;
const EARTH_ZOOM_MS = 25000;
const WOOSH_MS = 1700;

interface ContinentPoly {
  points: ReadonlyArray<readonly [number, number]>;
  biome: 'forest' | 'desert' | 'tundra' | 'ice';
}

// Stylized equirectangular continent silhouettes (lon in -180..180, lat in -90..90)
const CONTINENTS: ReadonlyArray<ContinentPoly> = [
  // North America
  {
    biome: 'forest',
    points: [
      [-168, 66], [-152, 71], [-126, 70], [-100, 68], [-82, 62],
      [-74, 52], [-60, 48], [-70, 42], [-76, 35], [-81, 25],
      [-86, 29], [-96, 28], [-97, 20], [-88, 21], [-84, 15],
      [-78, 9], [-83, 8], [-92, 15], [-106, 20], [-112, 31],
      [-122, 35], [-125, 48], [-136, 56], [-152, 60], [-164, 55],
    ],
  },
  // Greenland
  {
    biome: 'ice',
    points: [
      [-52, 60], [-42, 60], [-22, 70], [-18, 80], [-38, 83],
      [-62, 80], [-70, 75], [-56, 68],
    ],
  },
  // South America
  {
    biome: 'forest',
    points: [
      [-78, 9], [-62, 10], [-50, 1], [-35, -6], [-38, -15],
      [-41, -22], [-49, -28], [-55, -36], [-64, -42], [-67, -54],
      [-74, -52], [-72, -40], [-71, -20], [-81, -5],
    ],
  },
  // Europe
  {
    biome: 'forest',
    points: [
      [-9, 37], [-9, 43], [-2, 48], [6, 54], [10, 58],
      [6, 62], [18, 70], [32, 70], [42, 66], [42, 48],
      [30, 45], [26, 40], [20, 38], [15, 38], [10, 44],
      [2, 42], [-5, 36],
    ],
  },
  // UK
  {
    biome: 'forest',
    points: [
      [-6, 50], [2, 51], [1, 56], [-4, 58], [-7, 54],
    ],
  },
  // Africa
  {
    biome: 'desert',
    points: [
      [-17, 15], [-16, 28], [-6, 35], [10, 37], [18, 32],
      [32, 31], [42, 15], [51, 11], [43, 0], [40, -14],
      [34, -26], [26, -34], [18, -34], [13, -18], [9, -2],
      [2, 5], [-9, 5], [-15, 11],
    ],
  },
  // Madagascar
  {
    biome: 'forest',
    points: [
      [44, -25], [47, -25], [50, -13], [48, -12], [44, -19],
    ],
  },
  // Asia
  {
    biome: 'forest',
    points: [
      [28, 41], [42, 46], [42, 66], [68, 72], [104, 76],
      [140, 72], [174, 66], [160, 54], [142, 52], [135, 42],
      [124, 38], [122, 28], [116, 22], [108, 12], [102, 2],
      [96, 16], [88, 22], [80, 10], [74, 20], [60, 26],
      [54, 22], [44, 14], [36, 28], [34, 36],
    ],
  },
  // Arabian Peninsula (desert overlay)
  {
    biome: 'desert',
    points: [
      [36, 28], [44, 14], [55, 18], [58, 24], [50, 30], [38, 32],
    ],
  },
  // Japan
  {
    biome: 'forest',
    points: [
      [130, 32], [134, 34], [141, 41], [144, 44], [140, 42], [132, 35],
    ],
  },
  // SE Asia / Indonesia hint
  {
    biome: 'forest',
    points: [
      [98, 2], [106, -6], [120, -8], [126, -6], [116, -2], [104, 2],
    ],
  },
  // Australia
  {
    biome: 'desert',
    points: [
      [114, -22], [126, -14], [142, -12], [153, -26], [149, -37],
      [138, -36], [126, -32], [114, -33],
    ],
  },
  // Antarctica
  {
    biome: 'ice',
    points: [
      [-180, -72], [-130, -74], [-70, -68], [-20, -72], [30, -70],
      [85, -68], [140, -70], [180, -72], [180, -90], [-180, -90],
    ],
  },
];

// Deterministic hash for subtle terrain & star variation
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

interface EarthTextures {
  day: Uint8ClampedArray;
  clouds: Uint8ClampedArray;
  lights: Uint8ClampedArray;
  width: number;
  height: number;
}

function createEarthTextures(): EarthTextures {
  const width = 512;
  const height = 256;

  // Day texture
  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = width;
  dayCanvas.height = height;
  const dCtx = dayCanvas.getContext('2d');
  if (dCtx) {
    // Rich ocean gradient (deep royal sapphire to polar steel-blue)
    const oceanGrad = dCtx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#1e3a5f');
    oceanGrad.addColorStop(0.18, '#0b3568');
    oceanGrad.addColorStop(0.5, '#062c5c');
    oceanGrad.addColorStop(0.82, '#0b3568');
    oceanGrad.addColorStop(1, '#1e3a5f');
    dCtx.fillStyle = oceanGrad;
    dCtx.fillRect(0, 0, width, height);

    // Subtle ocean bathymetry swirls
    for (let i = 0; i < 65; i++) {
      const cx = hash2(i, 1.3) * width;
      const cy = (0.15 + hash2(i, 4.7) * 0.7) * height;
      const rx = 18 + hash2(i, 7.1) * 46;
      const ry = 8 + hash2(i, 9.2) * 22;
      const g = dCtx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      g.addColorStop(0, 'rgba(14, 116, 184, 0.22)');
      g.addColorStop(1, 'rgba(14, 116, 184, 0)');
      dCtx.fillStyle = g;
      dCtx.beginPath();
      dCtx.ellipse(cx, cy, rx, ry, hash2(i, 2.5) * Math.PI, 0, Math.PI * 2);
      dCtx.fill();
    }

    // Coastal turquoise glow pass + land fill pass
    const toXY = (lon: number, lat: number): [number, number] => [
      ((lon + 180) / 360) * width,
      ((90 - lat) / 180) * height,
    ];

    for (const poly of CONTINENTS) {
      dCtx.beginPath();
      poly.points.forEach(([lon, lat], idx) => {
        const [px, py] = toXY(lon, lat);
        if (idx === 0) dCtx.moveTo(px, py);
        else dCtx.lineTo(px, py);
      });
      dCtx.closePath();

      // Shallow turquoise coastal shelf halo
      dCtx.save();
      dCtx.strokeStyle =
        poly.biome === 'ice'
          ? 'rgba(186, 230, 253, 0.35)'
          : 'rgba(34, 211, 238, 0.26)';
      dCtx.lineWidth = 6;
      dCtx.lineJoin = 'round';
      dCtx.stroke();
      dCtx.restore();

      if (poly.biome === 'ice') {
        dCtx.fillStyle = '#e6f4ff';
      } else if (poly.biome === 'desert') {
        const lg = dCtx.createLinearGradient(0, height * 0.28, 0, height * 0.72);
        lg.addColorStop(0, '#c29b5a');
        lg.addColorStop(0.45, '#d6b672');
        lg.addColorStop(0.68, '#3f7a44');
        lg.addColorStop(1, '#2f6b3a');
        dCtx.fillStyle = lg;
      } else {
        const lg = dCtx.createLinearGradient(0, height * 0.14, 0, height * 0.8);
        lg.addColorStop(0, '#4f7a53');
        lg.addColorStop(0.35, '#2f7c43');
        lg.addColorStop(0.55, '#1f6f3b');
        lg.addColorStop(0.75, '#3b7c42');
        lg.addColorStop(1, '#6f8769');
        dCtx.fillStyle = lg;
      }
      dCtx.fill();

      // Subtle inner mountain / highland highlight
      if (poly.biome !== 'ice') {
        dCtx.save();
        dCtx.clip();
        for (let k = 0; k < 18; k++) {
          const sx = hash2(k, poly.points[0][0]) * width;
          const sy = hash2(k, poly.points[0][1]) * height;
          dCtx.fillStyle =
            k % 3 === 0
              ? 'rgba(198, 174, 114, 0.22)'
              : 'rgba(22, 101, 52, 0.24)';
          dCtx.beginPath();
          dCtx.ellipse(
            sx,
            sy,
            10 + hash2(k, 3.1) * 20,
            6 + hash2(k, 5.4) * 14,
            0,
            0,
            Math.PI * 2
          );
          dCtx.fill();
        }
        dCtx.restore();
      }
    }

    // Crisp subtle equatorial green glow on Africa & Amazon
    dCtx.fillStyle = 'rgba(34, 139, 70, 0.36)';
    dCtx.beginPath();
    dCtx.ellipse(width * 0.56, height * 0.52, 22, 16, 0, 0, Math.PI * 2);
    dCtx.fill();
    dCtx.beginPath();
    dCtx.ellipse(width * 0.33, height * 0.54, 18, 14, 0, 0, Math.PI * 2);
    dCtx.fill();

    // Northern arctic polar ice cap haze
    const arcticGrad = dCtx.createLinearGradient(0, 0, 0, height * 0.14);
    arcticGrad.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
    arcticGrad.addColorStop(1, 'rgba(240, 249, 255, 0)');
    dCtx.fillStyle = arcticGrad;
    dCtx.fillRect(0, 0, width, height * 0.14);
  }

  // Cloud layer texture
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const cCtx = cloudCanvas.getContext('2d');
  if (cCtx) {
    cCtx.clearRect(0, 0, width, height);
    for (let i = 0; i < 190; i++) {
      const cx = hash2(i, 11.4) * width;
      const cy = (0.06 + hash2(i, 17.8) * 0.88) * height;
      const rx = 8 + hash2(i, 23.1) * 34;
      const ry = 3 + hash2(i, 29.3) * 10;
      const alpha = 0.08 + hash2(i, 31.7) * 0.24;
      const g = cCtx.createRadialGradient(cx, cy, 1, cx, cy, rx);
      g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.ellipse(cx, cy, rx, ry, (hash2(i, 5.2) - 0.5) * 0.4, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  // City lights texture (warm amber pinpoints scattered along land belts)
  const lightCanvas = document.createElement('canvas');
  lightCanvas.width = width;
  lightCanvas.height = height;
  const lCtx = lightCanvas.getContext('2d');
  if (lCtx) {
    lCtx.clearRect(0, 0, width, height);
    const hubs: ReadonlyArray<readonly [number, number]> = [
      [-74, 41], [-87, 42], [-118, 34], [-99, 19], [-46, -23], [-58, -34],
      [-0.1, 51.5], [2.3, 48.8], [13.4, 52.5], [37.6, 55.7], [31.2, 30.0],
      [72.8, 19.0], [77.2, 28.6], [103.8, 1.3], [116.4, 39.9], [121.5, 31.2],
      [139.7, 35.7], [151.2, -33.8], [28.0, -26.2],
    ];
    for (const [lon, lat] of hubs) {
      const px = ((lon + 180) / 360) * width;
      const py = ((90 - lat) / 180) * height;
      const g = lCtx.createRadialGradient(px, py, 0.5, px, py, 8);
      g.addColorStop(0, 'rgba(255, 234, 160, 0.95)');
      g.addColorStop(0.4, 'rgba(245, 158, 11, 0.45)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.arc(px, py, 8, 0, Math.PI * 2);
      lCtx.fill();
    }
  }

  return {
    day: dCtx?.getImageData(0, 0, width, height).data ?? new Uint8ClampedArray(width * height * 4),
    clouds: cCtx?.getImageData(0, 0, width, height).data ?? new Uint8ClampedArray(width * height * 4),
    lights: lCtx?.getImageData(0, 0, width, height).data ?? new Uint8ClampedArray(width * height * 4),
    width,
    height,
  };
}

interface StarPoint {
  angle: number;
  dist: number;
  size: number;
  alpha: number;
  tint: string;
}

const STARS: StarPoint[] = Array.from({ length: 170 }, (_, i) => {
  const angle = hash2(i, 41.2) * Math.PI * 2;
  const dist = Math.sqrt(hash2(i, 53.7)) * 0.95 + 0.04;
  const size = 0.65 + hash2(i, 67.3) * 1.9;
  const alpha = 0.35 + hash2(i, 79.1) * 0.65;
  const tintPick = i % 7;
  const tint =
    tintPick === 0
      ? '#dbeafe'
      : tintPick === 1
        ? '#fef9c3'
        : tintPick === 2
          ? '#e0f2fe'
          : '#ffffff';
  return { angle, dist, size, alpha, tint };
});

export const InfinityCutscene: React.FC<InfinityCutsceneProps> = ({
  onComplete,
}) => {
  const [phase, setPhase] = useState<CutscenePhase>('glitch');
  const [typedCount, setTypedCount] = useState<number>(0);
  const [textFadingOut, setTextFadingOut] = useState<boolean>(false);
  const [showEarthText, setShowEarthText] = useState<boolean>(false);
  const [earthTextFading, setEarthTextFading] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const phaseRef = useRef<CutscenePhase>('glitch');
  const earthStartRef = useRef<number>(0);
  const zoomStartRef = useRef<number>(0);
  const wooshStartRef = useRef<number>(0);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    stopInfinityMusic();
    const root = document.getElementById('game-root');
    root?.classList.remove('infinity-violent-glitch');
    onCompleteRef.current();
  };

  // Master timeline + music lifecycle
  useEffect(() => {
    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
      return id;
    };

    const root = document.getElementById('game-root');
    root?.classList.add('infinity-violent-glitch');

    // Begin atmospheric s3 music immediately for the entire cutscene
    startInfinityMusic(0.75);

    // 1. Cut violently to pure black & trigger b1 boom INSTANTLY
    schedule(() => {
      root?.classList.remove('infinity-violent-glitch');
      phaseRef.current = 'blackout';
      setPhase('blackout');
      playInfinityBoomSound(0.95);

      // 2. Start slow golden typewriter sentence
      schedule(() => {
        phaseRef.current = 'typing';
        setPhase('typing');
        let idx = 0;

        const stepType = () => {
          idx += 1;
          setTypedCount(idx);
          if (idx < EXTINCTION_TEXT.length) {
            const ch = EXTINCTION_TEXT[idx - 1];
            const delay = ch === '.' ? 190 : ch === ' ' ? 115 : 88;
            schedule(stepType, delay);
          } else {
            // 3. Fully written: fade away over EXACTLY 10 seconds
            phaseRef.current = 'text_fade';
            setPhase('text_fade');
            window.requestAnimationFrame(() => {
              setTextFadingOut(true);
            });

            // 4. Reveal 3D rotating Earth + "thats earth!. our home!"
            schedule(() => {
              earthStartRef.current = performance.now();
              phaseRef.current = 'earth_intro';
              setPhase('earth_intro');
              setShowEarthText(true);
              setEarthTextFading(false);

              // Fade out Earth text cleanly near the 5s mark
              schedule(() => {
                setEarthTextFading(true);
              }, Math.max(0, EARTH_TEXT_MS - 650));

              // 5. After 5 seconds, text disappears & 25s Earth zoom-in begins
              schedule(() => {
                setShowEarthText(false);
                zoomStartRef.current = performance.now();
                phaseRef.current = 'earth_zoom';
                setPhase('earth_zoom');

                // 6. After 25 seconds, WOOSH dive straight inside Earth
                schedule(() => {
                  wooshStartRef.current = performance.now();
                  phaseRef.current = 'woosh';
                  setPhase('woosh');

                  // 7. End cutscene & stop s3 music
                  schedule(() => {
                    finishOnce();
                  }, WOOSH_MS);
                }, EARTH_ZOOM_MS);
              }, EARTH_TEXT_MS);
            }, TEXT_FADE_MS);
          }
        };

        stepType();
      }, PRE_TYPE_BLACK_MS);
    }, GLITCH_MS);

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
      root?.classList.remove('infinity-violent-glitch');
      stopInfinityMusic();
    };
  }, []);

  // 3D Rotating Earth + Starfield + 25s Zoom + Woosh Dive Renderer
  useEffect(() => {
    if (
      phase !== 'earth_intro' &&
      phase !== 'earth_zoom' &&
      phase !== 'woosh'
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const textures = createEarthTextures();
    const texW = textures.width;
    const texH = textures.height;

    // Reusable offscreen sphere buffer (fast smooth 3D ray-mapped globe)
    const sphereSize = 280;
    const sphereCanvas = document.createElement('canvas');
    sphereCanvas.width = sphereSize;
    sphereCanvas.height = sphereSize;
    const sphereCtx = sphereCanvas.getContext('2d');
    const sphereImg = sphereCtx?.createImageData(sphereSize, sphereSize) ?? null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const TILT = (23.4 * Math.PI) / 180;
    const cosTilt = Math.cos(TILT);
    const sinTilt = Math.sin(TILT);

    // Directional sunlight from front-upper-right
    const sunLen = Math.hypot(0.68, -0.34, 0.65);
    const lx = 0.68 / sunLen;
    const ly = -0.34 / sunLen;
    const lz = 0.65 / sunLen;

    let rafId = 0;

    const drawFrame = (now: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minDim = Math.min(vw, vh);
      const maxDim = Math.max(vw, vh);

      const earthElapsed = (now - earthStartRef.current) / 1000;
      const currentPhase = phaseRef.current;

      // Compute zoom progress (0 during intro, 0 -> 1 over 25s zoom, >1 during woosh)
      let zoomProgress = 0;
      let wooshProgress = 0;
      if (currentPhase === 'earth_zoom') {
        zoomProgress = Math.min(1, Math.max(0, (now - zoomStartRef.current) / EARTH_ZOOM_MS));
      } else if (currentPhase === 'woosh') {
        zoomProgress = 1;
        wooshProgress = Math.min(1, Math.max(0, (now - wooshStartRef.current) / WOOSH_MS));
      }

      // Smooth fade-in of Earth over first 1.2 seconds
      const fadeIn = Math.min(1, earthElapsed / 1.2);

      // Exponential-feeling cinematic ease-in over 25 seconds
      const easedZoom = zoomProgress * zoomProgress * (0.45 + 0.55 * zoomProgress);
      const baseRadius = minDim * 0.19;
      const zoomTargetRadius = maxDim * 0.72;
      const wooshBoost = wooshProgress * wooshProgress * maxDim * 2.6;
      const earthRadius =
        baseRadius + (zoomTargetRadius - baseRadius) * easedZoom + wooshBoost;

      // Subtle atmospheric drift on center during final rush
      const wobbleAmp = (easedZoom * 4 + wooshProgress * 14) * fadeIn;
      const cx = vw * 0.5 + Math.sin(earthElapsed * 1.4) * wobbleAmp;
      const cy = vh * 0.52 + Math.cos(earthElapsed * 1.1) * wobbleAmp * 0.7;

      // Clear deep space background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, vw, vh);

      // Subtle cosmic depth glow behind Earth
      const spaceGrad = ctx.createRadialGradient(
        cx,
        cy,
        earthRadius * 0.4,
        cx,
        cy,
        Math.max(vw, vh) * 0.9
      );
      spaceGrad.addColorStop(0, `rgba(14, 116, 214, ${0.22 * fadeIn})`);
      spaceGrad.addColorStop(0.35, `rgba(10, 42, 102, ${0.14 * fadeIn})`);
      spaceGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, vw, vh);

      // Starfield expanding subtly outward with camera zoom
      const starSpread = 1 + easedZoom * 1.45 + wooshProgress * 3.8;
      ctx.save();
      for (let i = 0; i < STARS.length; i++) {
        const st = STARS[i];
        const dist = st.dist * maxDim * 0.65 * starSpread;
        const sx = vw * 0.5 + Math.cos(st.angle) * dist;
        const sy = vh * 0.5 + Math.sin(st.angle) * dist;
        if (sx < -20 || sx > vw + 20 || sy < -20 || sy > vh + 20) continue;
        const twinkle = 0.78 + 0.22 * Math.sin(earthElapsed * 2.2 + i * 1.7);
        ctx.globalAlpha = st.alpha * twinkle * fadeIn * (1 - wooshProgress * 0.9);
        ctx.fillStyle = st.tint;
        ctx.beginPath();
        ctx.arc(sx, sy, st.size * (1 + wooshProgress * 1.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Update rotating 3D sphere texture buffer
      if (sphereCtx && sphereImg) {
        const data = sphereImg.data;
        const half = sphereSize * 0.5;
        const invR = 1 / (half - 1);
        const rot = earthElapsed * 0.16; // Smooth majestic rotation
        const cloudRot = earthElapsed * 0.215;

        for (let py = 0; py < sphereSize; py++) {
          const ny = (py - half + 0.5) * invR;
          const ny2 = ny * ny;
          for (let px = 0; px < sphereSize; px++) {
            const nx = (px - half + 0.5) * invR;
            const d2 = nx * nx + ny2;
            const idx = (py * sphereSize + px) * 4;
            if (d2 > 1) {
              data[idx + 3] = 0;
              continue;
            }
            const nz = Math.sqrt(1 - d2);

            // Axial tilt transform
            const ty = ny * cosTilt - nz * sinTilt;
            const tz = ny * sinTilt + nz * cosTilt;
            const lat = Math.asin(Math.max(-1, Math.min(1, -ty)));
            const baseLon = Math.atan2(nx, tz);

            // Sample day surface
            let u = ((baseLon + rot) / (Math.PI * 2)) % 1;
            if (u < 0) u += 1;
            const v = 0.5 - lat / Math.PI;
            const tx = Math.min(texW - 1, Math.max(0, Math.floor(u * texW)));
            const tyTex = Math.min(texH - 1, Math.max(0, Math.floor(v * texH)));
            const tIdx = (tyTex * texW + tx) * 4;

            // Sample swirling clouds slightly faster
            let cu = ((baseLon + cloudRot) / (Math.PI * 2)) % 1;
            if (cu < 0) cu += 1;
            const cxTex = Math.min(texW - 1, Math.max(0, Math.floor(cu * texW)));
            const cIdx = (tyTex * texW + cxTex) * 4;

            // Day / Night Lambert lighting + soft twilight wrap
            const ndl = nx * lx + ny * ly + nz * lz;
            const diffuse = Math.max(0.06, Math.min(1, ndl * 0.96 + 0.14));
            const nightFactor = Math.max(0, Math.min(1, -ndl * 2.1 + 0.15));

            // Ocean specular glint
            const specBase = Math.max(0, ndl * 0.8 + nz * 0.2);
            const spec = Math.pow(specBase, 14) * 0.34;

            // Atmospheric Fresnel rim glow
            const fresnel = Math.pow(1 - nz, 2.6);
            const cAlpha = (textures.clouds[cIdx + 3] / 255) * 0.85;

            let r = textures.day[tIdx] * (1 - cAlpha) + 250 * cAlpha;
            let g = textures.day[tIdx + 1] * (1 - cAlpha) + 252 * cAlpha;
            let b = textures.day[tIdx + 2] * (1 - cAlpha) + 255 * cAlpha;

            r = r * diffuse + 225 * spec + 64 * fresnel * (0.45 + diffuse * 0.75);
            g = g * diffuse + 240 * spec + 172 * fresnel * (0.45 + diffuse * 0.75);
            b = b * diffuse + 255 * spec + 255 * fresnel * (0.55 + diffuse * 0.7);

            // Subtle warm city lights on dark hemisphere
            if (nightFactor > 0.05) {
              const la = (textures.lights[tIdx + 3] / 255) * nightFactor * (1 - cAlpha * 0.6);
              r += textures.lights[tIdx] * la;
              g += textures.lights[tIdx + 1] * la;
              b += textures.lights[tIdx + 2] * la;
            }

            // Anti-aliased soft limb edge
            const edgeAlpha = d2 > 0.965 ? Math.max(0, (1 - d2) / 0.035) : 1;

            data[idx] = Math.min(255, r);
            data[idx + 1] = Math.min(255, g);
            data[idx + 2] = Math.min(255, b);
            data[idx + 3] = Math.round(255 * edgeAlpha);
          }
        }
        sphereCtx.putImageData(sphereImg, 0, 0);
      }

      // Outer radiant atmospheric halo
      ctx.save();
      ctx.globalAlpha = fadeIn;
      const haloGrad = ctx.createRadialGradient(
        cx,
        cy,
        earthRadius * 0.88,
        cx,
        cy,
        earthRadius * (1.28 + easedZoom * 0.14)
      );
      haloGrad.addColorStop(0, 'rgba(96, 200, 255, 0.72)');
      haloGrad.addColorStop(0.32, 'rgba(56, 189, 248, 0.34)');
      haloGrad.addColorStop(0.7, 'rgba(14, 116, 214, 0.08)');
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, earthRadius * (1.28 + easedZoom * 0.14), 0, Math.PI * 2);
      ctx.fill();

      // Composite rotating Earth sphere
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const drawSize = earthRadius * 2;
      ctx.drawImage(sphereCanvas, cx - earthRadius, cy - earthRadius, drawSize, drawSize);
      ctx.restore();

      // Woosh dive rush: supersonic radial wind streaks + cloud flash engulfing screen
      if (wooshProgress > 0) {
        ctx.save();
        const rayCount = 46;
        for (let i = 0; i < rayCount; i++) {
          const ang = (i / rayCount) * Math.PI * 2 + wooshProgress * 0.35;
          const rStart = (0.08 + hash2(i, 91.3) * 0.25) * maxDim * (1 - wooshProgress * 0.3);
          const rEnd = rStart + maxDim * (0.3 + wooshProgress * 0.9);
          ctx.strokeStyle =
            i % 3 === 0
              ? `rgba(224, 242, 254, ${wooshProgress * 0.85})`
              : `rgba(125, 211, 252, ${wooshProgress * 0.6})`;
          ctx.lineWidth = 1.5 + (i % 4) * 1.4;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * rStart, cy + Math.sin(ang) * rStart);
          ctx.lineTo(cx + Math.cos(ang) * rEnd, cy + Math.sin(ang) * rEnd);
          ctx.stroke();
        }

        // Blinding atmospheric entry flash -> clean fade-in into post-Infinity black
        if (wooshProgress < 0.72) {
          const flash = Math.pow(wooshProgress / 0.72, 1.8);
          ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(1, flash)})`;
          ctx.fillRect(0, 0, vw, vh);
        } else {
          const fadeBlack = (wooshProgress - 0.72) / 0.28;
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(0, 0, vw, vh);
          ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, fadeBlack)})`;
          ctx.fillRect(0, 0, vw, vh);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase]);

  const showEarth =
    phase === 'earth_intro' || phase === 'earth_zoom' || phase === 'woosh';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Infinity Cutscene"
      className={`fixed inset-0 z-[220] flex items-center justify-center overflow-hidden select-none ${
        phase === 'glitch' ? 'infinity-cutscene-glitch-bg' : 'bg-black'
      }`}
    >
      {/* Phase 1: Violent all-direction glitch tear bars & RGB fractures */}
      {phase === 'glitch' && (
        <div
          aria-hidden="true"
          className="infinity-cutscene-glitch-layer pointer-events-none fixed inset-0 overflow-hidden"
        >
          <span className="inf-tear-bar inf-tear-h1" />
          <span className="inf-tear-bar inf-tear-h2" />
          <span className="inf-tear-bar inf-tear-h3" />
          <span className="inf-tear-bar inf-tear-v1" />
          <span className="inf-tear-bar inf-tear-v2" />
          <span className="inf-tear-bar inf-tear-d1" />
          <span className="inf-tear-bar inf-tear-d2" />
          <div className="infinity-cutscene-strobe absolute inset-0" />
        </div>
      )}

      {/* Phases 2–3: Golden slow typewriter text fading out over 10 seconds */}
      {(phase === 'typing' || phase === 'text_fade') && (
        <div
          className="relative z-10 max-w-4xl px-6 text-center"
          style={{
            opacity: textFadingOut ? 0 : 1,
            transition: `opacity ${TEXT_FADE_MS}ms ease-in-out`,
          }}
        >
          <p className="infinity-extinction-text font-['JetBrains_Mono'] text-xl font-bold leading-relaxed tracking-[0.06em] sm:text-3xl md:text-4xl">
            {EXTINCTION_TEXT.slice(0, typedCount)}
            {phase === 'typing' && (
              <span
                aria-hidden="true"
                className="infinity-type-cursor ml-1 inline-block h-[1em] w-[3px] align-middle"
              />
            )}
          </p>
        </div>
      )}

      {/* Phases 4–6: 3D Rotating Earth + 25s Zoom + Woosh Dive */}
      {showEarth && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 h-full w-full"
          />

          {showEarthText && (
            <div
              className={`pointer-events-none fixed inset-x-0 top-[12%] z-20 flex justify-center px-6 transition-opacity duration-600 sm:top-[14%] ${
                earthTextFading ? 'opacity-0' : 'opacity-100 infinity-earth-text-pop'
              }`}
            >
              <p className="infinity-earth-caption font-display text-center text-2xl font-extrabold tracking-[0.08em] text-[#e0f2fe] sm:text-4xl">
                {EARTH_TEXT}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
