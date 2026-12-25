import React from 'react';

const RAIL_PARTICLES = [
  { top: '0%', left: '6%', size: 3, delay: '0s', dur: '5.6s' },
  { top: '0%', left: '24%', size: 2.5, delay: '1.1s', dur: '6.2s' },
  { top: '0%', left: '46%', size: 3.5, delay: '2.3s', dur: '5.4s' },
  { top: '0%', left: '72%', size: 2.5, delay: '0.7s', dur: '6.6s' },
  { top: '0%', left: '91%', size: 3, delay: '1.8s', dur: '5.8s' },
] as const;

const FLOATING_SPECKS = [
  { left: '12%', top: '18%', size: 2.5, delay: '0s', dur: '4.4s' },
  { left: '22%', top: '78%', size: 2, delay: '0.9s', dur: '5.1s' },
  { left: '37%', top: '14%', size: 3, delay: '1.7s', dur: '4.8s' },
  { left: '49%', top: '82%', size: 2.5, delay: '0.4s', dur: '5.4s' },
  { left: '63%', top: '20%', size: 2, delay: '2.2s', dur: '4.5s' },
  { left: '76%', top: '76%', size: 3, delay: '1.2s', dur: '5.2s' },
  { left: '88%', top: '24%', size: 2.5, delay: '2.6s', dur: '4.7s' },
  { left: '54%', top: '10%', size: 2, delay: '1.5s', dur: '5.0s' },
] as const;

const PHRASE = 'the infinity awaits....';

export const InfinityAwaitsBanner: React.FC = () => (
  <div
    aria-label="the infinity awaits...."
    className="infinity-awaits-shell pointer-events-none relative mx-auto mt-5 flex w-full max-w-4xl select-none flex-col items-center justify-center overflow-hidden px-4 py-6 sm:mt-6 sm:py-8"
  >
    {/* Soft darkmatter-gold nebula wash behind text */}
    <div
      aria-hidden="true"
      className="infinity-awaits-nebula absolute inset-0"
    />

    {/* Upper golden particle-lined rail */}
    <div
      aria-hidden="true"
      className="infinity-particle-rail relative mb-4 w-full max-w-2xl"
    >
      <span className="infinity-particle-rail-dots" />
      <span className="infinity-particle-rail-spark" />
      {RAIL_PARTICLES.map((p, idx) => (
        <span
          key={`top-${idx}`}
          className="infinity-rail-node absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            top: p.top,
            left: p.left,
            width: p.size * 2,
            height: p.size * 2,
            animationDelay: p.delay,
            animationDuration: p.dur,
          }}
        />
      ))}
    </div>

    {/* Ambient drifting golden specks */}
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {FLOATING_SPECKS.map((s, idx) => (
        <span
          key={idx}
          className="infinity-speck-drift absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: s.size * 1.6,
            height: s.size * 1.6,
            animationDelay: s.delay,
            animationDuration: s.dur,
          }}
        />
      ))}
    </div>

    {/* Golden Glitchy Text */}
    <p
      data-text={PHRASE}
      className="infinity-glitch-text relative z-10 text-center font-display text-[1.45rem] font-extrabold lowercase tracking-[0.2em] sm:text-[2.1rem] sm:tracking-[0.26em]"
    >
      {PHRASE}
    </p>

    {/* Lower golden particle-lined rail */}
    <div
      aria-hidden="true"
      className="infinity-particle-rail infinity-particle-rail-reverse relative mt-4 w-full max-w-2xl"
    >
      <span className="infinity-particle-rail-dots" />
      <span className="infinity-particle-rail-spark" />
      {RAIL_PARTICLES.map((p, idx) => (
        <span
          key={`bot-${idx}`}
          className="infinity-rail-node absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            top: p.top,
            left: `${100 - parseFloat(p.left)}%`,
            width: p.size * 2,
            height: p.size * 2,
            animationDelay: `${parseFloat(p.delay) + 0.6}s`,
            animationDuration: p.dur,
          }}
        />
      ))}
    </div>
  </div>
);
