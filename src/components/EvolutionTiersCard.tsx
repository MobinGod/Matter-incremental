import React, { useEffect, useRef, useState } from 'react';
import { type EvolutionTierDefinition } from '../utils/chapter2';
import { type HyperGrowthState } from '../utils/hyperGrowth';
import { type NotationMode, formatMatter } from '../utils/notation';

interface EvolutionTiersCardProps {
  tiers: ReadonlyArray<EvolutionTierDefinition>;
  evolutionTier: number;
  notation: NotationMode;
  hyperGrowth: HyperGrowthState;
  tier5HgReady: boolean;
  tier5SentCount: number;
  tier5SentTotal: number;
  tier5SentReady: boolean;
}

const GIBBERISH_WORDS_A = [
  'vrelk',
  'xozan',
  'qumbi',
  'frend',
  'klyth',
  'zorpa',
  'mivok',
  'trelv',
  'gnorb',
  'sypha',
  'wexul',
  'plazk',
] as const;

const GIBBERISH_WORDS_B = [
  'nortq',
  'brvix',
  'calym',
  'drovu',
  'ezkln',
  'gthra',
  'hymze',
  'juxop',
  'kravl',
  'lompq',
  'pzyth',
  'vuxem',
] as const;

const GIBBERISH_WORDS_C = [
  'aethryx',
  'bovklem',
  'cryntoz',
  'duplakv',
  'elmnorq',
  'fravzix',
  'glorbex',
  'hzqutyl',
  'ixplovn',
  'krazvum',
  'mynxtor',
  'qwertyz',
] as const;

export const EvolutionTiersCard: React.FC<EvolutionTiersCardProps> = ({
  tiers,
  evolutionTier,
  notation,
  hyperGrowth,
  tier5HgReady,
  tier5SentCount,
  tier5SentTotal,
  tier5SentReady,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tierRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const hasScrolledRef = useRef(false);
  const [canScrollDown, setCanScrollDown] = useState(tiers.length > 2);
  const [gibberishIdx, setGibberishIdx] = useState(0);

  const hasTier6 = tiers.some((t) => t.tier === 6);

  useEffect(() => {
    if (!hasTier6) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setGibberishIdx((prev) => (prev + 1) % 10000);
    }, 150);
    return () => window.clearInterval(id);
  }, [hasTier6]);

  const updateScrollHint = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const activeGoalTier = Math.min(
      tiers[tiers.length - 1]?.tier ?? 1,
      evolutionTier + 1
    );
    const target = tierRefs.current[activeGoalTier];
    if (target) {
      const top = Math.max(0, target.offsetTop - 4);
      el.scrollTo({
        top,
        behavior: hasScrolledRef.current ? 'smooth' : 'auto',
      });
    }
    hasScrolledRef.current = true;
    updateScrollHint();
  }, [evolutionTier, tiers]);

  const gibberishText = `(${GIBBERISH_WORDS_A[gibberishIdx % GIBBERISH_WORDS_A.length]} ${GIBBERISH_WORDS_B[(gibberishIdx * 5 + 3) % GIBBERISH_WORDS_B.length]} ${GIBBERISH_WORDS_C[(gibberishIdx * 7 + 1) % GIBBERISH_WORDS_C.length]})`;

  return (
    <aside
      aria-label="Evolution tiers"
      className="evolution-tiers-stone flex min-w-[248px] flex-1 flex-col overflow-hidden rounded-2xl border border-stone-500/45 px-3.5 py-2.5 text-stone-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_34px_rgba(0,0,0,0.72)]"
    >
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-stone-400/20 pb-1.5">
        <h2 className="shrink-0 font-display text-[10.5px] font-bold tracking-[0.14em] text-stone-200 uppercase">
          evolution tiers
        </h2>
        <span className="font-['JetBrains_Mono'] text-[9.5px] font-semibold tabular-nums text-stone-400">
          {evolutionTier}/{tiers.length}
        </span>
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateScrollHint}
          className="flex max-h-[126px] flex-col gap-1.5 overflow-y-auto overscroll-contain pr-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(168,162,158,0.45)_transparent]"
        >
          {tiers.map((tierDef) => {
            const unlocked = evolutionTier >= tierDef.tier;
            const isNext = evolutionTier + 1 === tierDef.tier;
            const isTier6 = tierDef.tier === 6;
            return (
              <div
                key={tierDef.tier}
                ref={(node) => {
                  tierRefs.current[tierDef.tier] = node;
                }}
                className={`relative shrink-0 overflow-hidden rounded-lg border px-2.5 py-1.5 ${
                  isTier6
                    ? 'evo-tier6-glitch-card border-zinc-600/75 bg-[#070609] text-zinc-200'
                    : unlocked
                      ? 'border-stone-400/50 bg-stone-700/35 text-stone-200'
                      : isNext
                        ? 'border-stone-400/35 bg-stone-800/55 text-stone-300'
                        : 'border-stone-700/60 bg-stone-900/50 text-stone-500'
                }`}
              >
                {isTier6 && (
                  <>
                    <span
                      aria-hidden="true"
                      className="evo-tier6-flash-dot pointer-events-none absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full bg-white"
                    />
                    <span
                      aria-hidden="true"
                      className="evo-tier6-scanline pointer-events-none absolute inset-0"
                    />
                  </>
                )}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span
                    className={`text-[11px] font-semibold ${
                      isTier6 ? 'evo-tier6-glitch-text tracking-[0.06em] text-zinc-100' : ''
                    }`}
                  >
                    Tier {tierDef.tier}
                  </span>
                  <span
                    className={`font-['JetBrains_Mono'] text-[10px] tabular-nums ${
                      isTier6 ? 'pr-3 text-zinc-300/90' : ''
                    }`}
                  >
                    {unlocked
                      ? 'Unlocked'
                      : formatMatter(tierDef.cost, notation)}
                  </span>
                </div>
                <p
                  className={`relative z-10 mt-0.5 text-[10px] leading-snug ${
                    isTier6
                      ? 'evo-tier6-gibberish font-[\'JetBrains_Mono\'] tracking-[0.08em] text-zinc-400/95'
                      : 'text-stone-400'
                  }`}
                >
                  {isTier6 ? gibberishText : tierDef.unlocksText}
                </p>
                {tierDef.tier === 5 && isNext && (
                  <div className="mt-1.5 flex flex-wrap gap-1 font-['JetBrains_Mono'] text-[9px] tabular-nums">
                    <span
                      className={`rounded border px-1.5 py-0.5 ${
                        tier5HgReady
                          ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                          : 'border-stone-500/40 bg-black/30 text-stone-400'
                      }`}
                    >
                      HG 1500 ({Math.min(hyperGrowth.exponent, hyperGrowth.tetration, hyperGrowth.pentation)}/1500)
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 ${
                        tier5SentReady
                          ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                          : 'border-stone-500/40 bg-black/30 text-stone-400'
                      }`}
                    >
                      Sentiental {tier5SentCount}/{tier5SentTotal} (Lv 1000)
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {canScrollDown && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-5 rounded-b-lg bg-gradient-to-t from-[#191614]/85 to-transparent"
          />
        )}
      </div>
    </aside>
  );
};
