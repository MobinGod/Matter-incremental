function resolveAudioUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const base =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : './';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}${clean}`;
}

function isFileProtocol(): boolean {
  return (
    typeof window !== 'undefined' && window.location?.protocol === 'file:'
  );
}

const BUTTON_CLICK_SOUND_URL = resolveAudioUrl(
  'assets/audio/denielcz-immersivecontrol-button-click-sound-463065_8d81cbfe.mp3'
);

export const CELL_NOISE_URLS = [
  resolveAudioUrl('assets/audio/noise-1_54e8958e.mp3'),
  resolveAudioUrl('assets/audio/noise-2_8f6b18c5.mp3'),
] as const;

export const CELL_SCREAM_URL = resolveAudioUrl(
  'assets/audio/screaming_4ad089c0.mp3'
);

export const CELL_GLASS_HIT_URL = resolveAudioUrl(
  'assets/audio/glass-hitting_3c5d271e.mp3'
);

export const GLASS_BREAKING_URL = resolveAudioUrl(
  'assets/audio/glass-breaking_aea4c3ab.mp3'
);

export const INFINITY_BOOM_URL = resolveAudioUrl(
  'assets/audio/b1_ef1a8c59.mp3'
);

export const INFINITY_MUSIC_URL = resolveAudioUrl(
  'assets/audio/s3_aec4f1ed.mp3'
);

const BUTTON_SELECTOR =
  'button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]';

let audioCtx: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;
let bufferLoadPromise: Promise<void> | null = null;
let fallbackAudio: HTMLAudioElement | null = null;
let installed = false;

const decodedBuffers = new Map<string, AudioBuffer>();
const loadingBuffers = new Map<string, Promise<AudioBuffer | null>>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioCtx) return audioCtx;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    audioCtx = new AudioCtx();
    return audioCtx;
  } catch {
    return null;
  }
}

export function resumeAudioContextIfNeeded(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
}

function getFallbackAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!fallbackAudio) {
    try {
      const el = new Audio(BUTTON_CLICK_SOUND_URL);
      el.preload = 'auto';
      fallbackAudio = el;
    } catch {
      return null;
    }
  }
  return fallbackAudio;
}

function preloadAudioBuffer(url: string): Promise<AudioBuffer | null> {
  // fetch() is blocked for file:// URLs in Electron/Chromium; use HTMLAudioElement fallback instead.
  if (isFileProtocol()) return Promise.resolve(null);

  const existing = decodedBuffers.get(url);
  if (existing) return Promise.resolve(existing);

  const pending = loadingBuffers.get(url);
  if (pending) return pending;

  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve(null);

  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((data) => ctx.decodeAudioData(data))
    .then((decoded) => {
      decodedBuffers.set(url, decoded);
      if (url === BUTTON_CLICK_SOUND_URL) {
        clickBuffer = decoded;
      }
      return decoded;
    })
    .catch(() => {
      loadingBuffers.delete(url);
      return null;
    });

  loadingBuffers.set(url, promise);
  return promise;
}

function preloadButtonClickBuffer(): Promise<void> {
  if (clickBuffer) return Promise.resolve();
  if (bufferLoadPromise) return bufferLoadPromise;
  bufferLoadPromise = preloadAudioBuffer(BUTTON_CLICK_SOUND_URL).then(() => {
    if (!clickBuffer) {
      bufferLoadPromise = null;
    }
  });
  return bufferLoadPromise;
}

function playFallback(): void {
  const base = getFallbackAudio();
  if (!base) return;
  try {
    const clone = base.cloneNode(true) as HTMLAudioElement;
    clone.currentTime = 0;
    const result = clone.play();
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        // Ignore browser autoplay rejection
      });
    }
  } catch {
    // Ignore playback errors
  }
}

export function playButtonClickSound(): void {
  if (typeof window === 'undefined') return;

  const ctx = getAudioContext();
  if (ctx && clickBuffer) {
    try {
      resumeAudioContextIfNeeded();
      const source = ctx.createBufferSource();
      source.buffer = clickBuffer;
      source.connect(ctx.destination);
      source.start(0);
      return;
    } catch {
      // Fall through to HTMLAudioElement fallback
    }
  }

  void preloadButtonClickBuffer();
  playFallback();
}

function isDisabledControl(el: Element): boolean {
  if (el.getAttribute('aria-disabled') === 'true') return true;
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) {
    return true;
  }
  return false;
}

/**
 * Installs a single capturing document click listener so every current and
 * future button anywhere in the app plays the button click sound automatically.
 */
export function installGlobalButtonClickSound(): void {
  if (typeof document === 'undefined' || installed) return;
  installed = true;

  // Warm both Web Audio buffer and HTMLAudio fallback immediately
  void preloadButtonClickBuffer();
  getFallbackAudio();

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest(BUTTON_SELECTOR);
      if (!button || isDisabledControl(button)) return;
      playButtonClickSound();
    },
    { capture: true }
  );
}

let glassBreakingFallbackEl: HTMLAudioElement | null = null;

function getGlassBreakingFallbackAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!glassBreakingFallbackEl) {
    try {
      const el = new Audio(GLASS_BREAKING_URL);
      el.preload = 'auto';
      glassBreakingFallbackEl = el;
    } catch {
      return null;
    }
  }
  return glassBreakingFallbackEl;
}

export function preloadGlassBreakingSound(): void {
  if (typeof window === 'undefined') return;
  void preloadAudioBuffer(GLASS_BREAKING_URL);
  getGlassBreakingFallbackAudio();
}

export function playGlassBreakingSound(volume = 0.72): void {
  if (typeof window === 'undefined') return;
  const clampedVol = Math.max(0.05, Math.min(1, volume));
  const ctx = getAudioContext();
  const buffer = decodedBuffers.get(GLASS_BREAKING_URL);

  if (ctx && buffer) {
    try {
      resumeAudioContextIfNeeded();
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = clampedVol;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    } catch {
      // Fall through to HTMLAudioElement fallback
    }
  }

  if (!buffer) {
    void preloadAudioBuffer(GLASS_BREAKING_URL);
  }

  const base = getGlassBreakingFallbackAudio();
  if (!base) return;
  try {
    const clone = base.cloneNode(true) as HTMLAudioElement;
    clone.volume = clampedVol;
    clone.currentTime = 0;
    const playPromise = clone.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay rejection
      });
    }
  } catch {
    // Ignore playback errors
  }
}

// ============================================================================
// Infinity Cutscene Audio (b1 Boom + s3 Music)
// ============================================================================

let infinityBoomFallbackEl: HTMLAudioElement | null = null;
let infinityMusicWeb: ActiveWebSource | null = null;
let infinityMusicEl: HTMLAudioElement | null = null;
let infinityMusicActive = false;

function getInfinityBoomFallbackAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!infinityBoomFallbackEl) {
    try {
      const el = new Audio(INFINITY_BOOM_URL);
      el.preload = 'auto';
      infinityBoomFallbackEl = el;
    } catch {
      return null;
    }
  }
  return infinityBoomFallbackEl;
}

export function preloadInfinityAudio(): void {
  if (typeof window === 'undefined') return;
  void preloadAudioBuffer(INFINITY_BOOM_URL);
  void preloadAudioBuffer(INFINITY_MUSIC_URL);
  getInfinityBoomFallbackAudio();
  if (typeof Audio !== 'undefined' && !infinityMusicEl) {
    try {
      const el = new Audio(INFINITY_MUSIC_URL);
      el.preload = 'auto';
      el.loop = true;
      infinityMusicEl = el;
    } catch {
      // Ignore Audio construction errors
    }
  }
}

export function playInfinityBoomSound(volume = 0.95): void {
  if (typeof window === 'undefined') return;
  const clampedVol = Math.max(0.05, Math.min(1, volume));
  const ctx = getAudioContext();
  const buffer = decodedBuffers.get(INFINITY_BOOM_URL);

  if (ctx && buffer) {
    try {
      resumeAudioContextIfNeeded();
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = clampedVol;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    } catch {
      // Fall through to HTMLAudioElement fallback
    }
  }

  if (!buffer) {
    void preloadAudioBuffer(INFINITY_BOOM_URL);
  }

  const base = getInfinityBoomFallbackAudio();
  if (!base) return;
  try {
    const clone = base.cloneNode(true) as HTMLAudioElement;
    clone.volume = clampedVol;
    clone.currentTime = 0;
    const playPromise = clone.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay rejection
      });
    }
  } catch {
    // Ignore playback errors
  }
}

export function startInfinityMusic(volume = 0.72): void {
  if (typeof window === 'undefined' || infinityMusicActive) return;
  const clampedVol = Math.max(0.05, Math.min(1, volume));
  infinityMusicActive = true;

  const ctx = getAudioContext();
  const buffer = decodedBuffers.get(INFINITY_MUSIC_URL);
  resumeAudioContextIfNeeded();

  if (ctx && buffer) {
    try {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(clampedVol, ctx.currentTime + 0.15);
      source.connect(gain);
      gain.connect(ctx.destination);
      infinityMusicWeb = { source, gain };
      source.start(0);
      return;
    } catch {
      infinityMusicWeb = null;
    }
  }

  if (!buffer) {
    void preloadAudioBuffer(INFINITY_MUSIC_URL);
  }

  try {
    const el = infinityMusicEl ?? new Audio(INFINITY_MUSIC_URL);
    el.loop = true;
    el.volume = clampedVol;
    el.currentTime = 0;
    infinityMusicEl = el;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay rejection
      });
    }
  } catch {
    infinityMusicActive = false;
  }
}

export function stopInfinityMusic(): void {
  infinityMusicActive = false;

  const activeWeb = infinityMusicWeb;
  infinityMusicWeb = null;
  if (activeWeb) {
    const ctx = getAudioContext();
    try {
      if (ctx && ctx.state === 'running') {
        const now = ctx.currentTime;
        activeWeb.gain.gain.cancelScheduledValues(now);
        activeWeb.gain.gain.setValueAtTime(
          Math.max(0.001, activeWeb.gain.gain.value),
          now
        );
        activeWeb.gain.gain.linearRampToValueAtTime(0.0001, now + 0.18);
        activeWeb.source.stop(now + 0.22);
        window.setTimeout(() => {
          try {
            activeWeb.source.disconnect();
            activeWeb.gain.disconnect();
          } catch {
            // Ignore disconnect errors
          }
        }, 280);
      } else {
        activeWeb.source.stop(0);
        activeWeb.source.disconnect();
        activeWeb.gain.disconnect();
      }
    } catch {
      // Ignore already-stopped nodes
    }
  }

  const activeEl = infinityMusicEl;
  if (activeEl) {
    try {
      activeEl.pause();
      activeEl.currentTime = 0;
    } catch {
      // Ignore pause errors
    }
  }
}

// ============================================================================
// Single-Cell Creature Voice & Scream Controller
// ============================================================================

export interface CellAudioState {
  isSpeaking: boolean;
  isScreaming: boolean;
  /** Normalized real-time loudness in 0..1 for mouth animation */
  level: number;
}

interface ActiveWebSource {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

export class CellCreatureAudio {
  private analyser: AnalyserNode | null = null;
  private analyserData: Uint8Array<ArrayBuffer> | null = null;
  private noiseWeb: ActiveWebSource | null = null;
  private noiseEl: HTMLAudioElement | null = null;
  private screamWeb: ActiveWebSource | null = null;
  private screamEl: HTMLAudioElement | null = null;
  private isSpeaking = false;
  private isScreaming = false;
  private usingFallbackForActive = false;
  private fallbackPhase = 0;
  private lastGlassHitMs = 0;
  private glassFallbackEl: HTMLAudioElement | null = null;

  preload(): void {
    if (typeof window === 'undefined') return;
    for (const url of CELL_NOISE_URLS) {
      void preloadAudioBuffer(url);
    }
    void preloadAudioBuffer(CELL_SCREAM_URL);
    void preloadAudioBuffer(CELL_GLASS_HIT_URL);
    if (typeof Audio !== 'undefined' && !this.glassFallbackEl) {
      try {
        const el = new Audio(CELL_GLASS_HIT_URL);
        el.preload = 'auto';
        this.glassFallbackEl = el;
      } catch {
        // Ignore Audio construction errors
      }
    }
  }

  playGlassHit(intensity = 0.75): void {
    if (typeof window === 'undefined') return;
    const now = performance.now();
    if (now - this.lastGlassHitMs < 85) return;
    this.lastGlassHitMs = now;

    const clamped = Math.max(0.15, Math.min(1, intensity));
    const volume = 0.28 + clamped * 0.67;
    const ctx = getAudioContext();
    const buffer = decodedBuffers.get(CELL_GLASS_HIT_URL);

    if (ctx && buffer) {
      try {
        resumeAudioContextIfNeeded();
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        // Subtle pitch variation so consecutive bounces feel natural
        source.playbackRate.value = 0.92 + Math.random() * 0.18;
        gain.gain.value = volume;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(0);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (!buffer) {
      void preloadAudioBuffer(CELL_GLASS_HIT_URL);
    }

    try {
      const base =
        this.glassFallbackEl ?? new Audio(CELL_GLASS_HIT_URL);
      const clone = base.cloneNode(true) as HTMLAudioElement;
      clone.volume = volume;
      clone.playbackRate = 0.92 + Math.random() * 0.18;
      clone.currentTime = 0;
      const playPromise = clone.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore browser autoplay rejection
        });
      }
    } catch {
      // Ignore playback errors
    }
  }

  private ensureAnalyser(): AnalyserNode | null {
    const ctx = getAudioContext();
    if (!ctx) return null;
    if (!this.analyser) {
      try {
        const node = ctx.createAnalyser();
        node.fftSize = 256;
        node.smoothingTimeConstant = 0.65;
        node.connect(ctx.destination);
        this.analyser = node;
        this.analyserData = new Uint8Array(
          new ArrayBuffer(node.frequencyBinCount)
        );
      } catch {
        return null;
      }
    }
    return this.analyser;
  }

  playRandomNoise(onEnded?: () => void): boolean {
    if (typeof window === 'undefined' || this.isScreaming) return false;
    this.stopNoise();

    const url =
      CELL_NOISE_URLS[Math.floor(Math.random() * CELL_NOISE_URLS.length)];
    const ctx = getAudioContext();
    const buffer = decodedBuffers.get(url);

    if (ctx && buffer && ctx.state === 'running') {
      try {
        const analyser = this.ensureAnalyser();
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        gain.gain.value = 0.85;
        source.connect(gain);
        if (analyser) {
          gain.connect(analyser);
        } else {
          gain.connect(ctx.destination);
        }
        this.noiseWeb = { source, gain };
        this.isSpeaking = true;
        this.usingFallbackForActive = false;

        source.onended = () => {
          if (this.noiseWeb?.source === source) {
            this.noiseWeb = null;
            this.isSpeaking = false;
            onEnded?.();
          }
        };
        source.start(0);
        return true;
      } catch {
        this.noiseWeb = null;
        this.isSpeaking = false;
      }
    }

    // If AudioContext isn't unlocked yet, try resuming and fall back to HTMLAudio
    resumeAudioContextIfNeeded();
    if (!buffer) {
      void preloadAudioBuffer(url);
    }

    try {
      const el = new Audio(url);
      el.volume = 0.85;
      this.noiseEl = el;
      this.isSpeaking = true;
      this.usingFallbackForActive = true;

      const finish = () => {
        if (this.noiseEl === el) {
          this.noiseEl = null;
          this.isSpeaking = false;
          this.usingFallbackForActive = false;
          onEnded?.();
        }
      };

      el.addEventListener('ended', finish, { once: true });
      el.addEventListener('error', finish, { once: true });

      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          finish();
        });
      }
      return true;
    } catch {
      this.isSpeaking = false;
      this.usingFallbackForActive = false;
      return false;
    }
  }

  stopNoise(): void {
    const activeWeb = this.noiseWeb;
    this.noiseWeb = null;
    if (activeWeb) {
      try {
        activeWeb.source.onended = null;
        activeWeb.source.stop(0);
        activeWeb.source.disconnect();
        activeWeb.gain.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }

    const activeEl = this.noiseEl;
    this.noiseEl = null;
    if (activeEl) {
      try {
        activeEl.pause();
        activeEl.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
    }

    this.isSpeaking = false;
    if (!this.isScreaming) {
      this.usingFallbackForActive = false;
    }
  }

  startScream(): void {
    if (typeof window === 'undefined' || this.isScreaming) return;
    this.stopNoise();
    this.isScreaming = true;

    const ctx = getAudioContext();
    const buffer = decodedBuffers.get(CELL_SCREAM_URL);
    resumeAudioContextIfNeeded();

    if (ctx && buffer) {
      try {
        const analyser = this.ensureAnalyser();
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 0.025);
        source.connect(gain);
        if (analyser) {
          gain.connect(analyser);
        } else {
          gain.connect(ctx.destination);
        }
        this.screamWeb = { source, gain };
        this.usingFallbackForActive = false;
        source.start(0);
        return;
      } catch {
        this.screamWeb = null;
      }
    }

    if (!buffer) {
      void preloadAudioBuffer(CELL_SCREAM_URL);
    }

    try {
      const el = new Audio(CELL_SCREAM_URL);
      el.loop = true;
      el.volume = 0.75;
      this.screamEl = el;
      this.usingFallbackForActive = true;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore browser autoplay rejection
        });
      }
    } catch {
      // Keep isScreaming true so mouth stays wide open while held
    }
  }

  stopScream(): void {
    if (!this.isScreaming && !this.screamWeb && !this.screamEl) return;
    this.isScreaming = false;

    const activeWeb = this.screamWeb;
    this.screamWeb = null;
    if (activeWeb) {
      const ctx = getAudioContext();
      try {
        if (ctx && ctx.state === 'running') {
          const now = ctx.currentTime;
          activeWeb.gain.gain.cancelScheduledValues(now);
          activeWeb.gain.gain.setValueAtTime(
            Math.max(0.001, activeWeb.gain.gain.value),
            now
          );
          activeWeb.gain.gain.linearRampToValueAtTime(0.0001, now + 0.03);
          activeWeb.source.stop(now + 0.035);
          window.setTimeout(() => {
            try {
              activeWeb.source.disconnect();
              activeWeb.gain.disconnect();
            } catch {
              // Ignore disconnect errors
            }
          }, 80);
        } else {
          activeWeb.source.stop(0);
          activeWeb.source.disconnect();
          activeWeb.gain.disconnect();
        }
      } catch {
        // Ignore already-stopped nodes
      }
    }

    const activeEl = this.screamEl;
    this.screamEl = null;
    if (activeEl) {
      try {
        activeEl.pause();
        activeEl.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
    }

    if (!this.isSpeaking) {
      this.usingFallbackForActive = false;
    }
  }

  stopAll(): void {
    this.stopNoise();
    this.stopScream();
  }

  sampleState(dt: number): CellAudioState {
    if (!this.isSpeaking && !this.isScreaming) {
      return { isSpeaking: false, isScreaming: false, level: 0 };
    }

    let level = 0;
    if (this.analyser && this.analyserData && !this.usingFallbackForActive) {
      this.analyser.getByteTimeDomainData(this.analyserData);
      let sumSq = 0;
      for (let i = 0; i < this.analyserData.length; i++) {
        const norm = (this.analyserData[i] - 128) / 128;
        sumSq += norm * norm;
      }
      const rms = Math.sqrt(sumSq / this.analyserData.length);
      level = Math.min(1, rms * 3.8);
    } else {
      // Smooth expressive fallback wobble when HTMLAudioElement is active
      this.fallbackPhase += dt * (this.isScreaming ? 22 : 13);
      level = this.isScreaming
        ? 0.85 + Math.sin(this.fallbackPhase) * 0.12
        : 0.45 + Math.sin(this.fallbackPhase) * 0.32;
    }

    // Keep mouth visibly open while screaming even between loop breaths
    if (this.isScreaming) {
      level = Math.max(0.76, level);
    } else if (this.isSpeaking) {
      level = Math.max(0.24, level);
    }

    return {
      isSpeaking: this.isSpeaking,
      isScreaming: this.isScreaming,
      level,
    };
  }
}
