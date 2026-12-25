import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, ArrowLeft, ScrollText } from 'lucide-react';
import { CHANGELOG_ENTRIES } from '../data/changelog';

interface ChangelogScreenProps {
  onBack: () => void;
}

export const ChangelogScreen: React.FC<ChangelogScreenProps> = ({ onBack }) => {
  const [newestFirst, setNewestFirst] = useState(true);

  const latestVersion =
    CHANGELOG_ENTRIES[CHANGELOG_ENTRIES.length - 1]?.version ?? '1.0';

  const entries = useMemo(
    () =>
      newestFirst ? [...CHANGELOG_ENTRIES].reverse() : CHANGELOG_ENTRIES,
    [newestFirst]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-title"
      className="fixed inset-0 z-[110] flex flex-col bg-[#050408] text-slate-100 bg-[radial-gradient(ellipse_72%_42%_at_50%_0%,rgba(126,34,206,0.2)_0%,transparent_66%),radial-gradient(ellipse_46%_34%_at_85%_100%,rgba(88,28,135,0.12)_0%,transparent_70%)]"
    >
      {/* Locked top header so Back stays pinned while scrolling entries */}
      <header className="relative z-20 shrink-0 border-b border-white/[0.09] bg-[#07050d]/82 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-300/30 bg-gradient-to-br from-purple-500/20 to-indigo-950/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_16px_rgba(147,51,234,0.22)]">
              <ScrollText
                className="h-4.5 w-4.5 text-purple-200"
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2.5">
                <h1
                  id="changelog-title"
                  className="font-display truncate text-xl font-bold tracking-tight text-white sm:text-2xl"
                >
                  Changelog
                </h1>
                <span className="hidden font-['JetBrains_Mono'] text-[11px] font-medium text-purple-300/85 tabular-nums sm:inline">
                  v{latestVersion}
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400 sm:text-xs">
                {CHANGELOG_ENTRIES.length} updates from the start of the game
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setNewestFirst((prev) => !prev)}
              className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-[11px] font-medium text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-purple-300/35 hover:bg-purple-500/12 hover:text-white active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/60 whitespace-nowrap sm:text-xs"
              aria-label={`Sort changelog: currently ${newestFirst ? 'newest first' : 'oldest first'}`}
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-purple-300/90" aria-hidden="true" />
              <span className="hidden sm:inline">
                {newestFirst ? 'Newest' : 'Oldest'}
              </span>
            </button>

            <button
              type="button"
              onClick={onBack}
              className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-purple-300/35 bg-gradient-to-b from-purple-500/22 to-purple-900/28 px-3.5 py-2 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_14px_rgba(0,0,0,0.35)] transition-[transform,background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-purple-200/60 hover:from-purple-500/34 hover:to-purple-800/38 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_6px_20px_rgba(147,51,234,0.28)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75 whitespace-nowrap sm:px-4"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </header>

      {/* Independent scrollable timeline area */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 sm:py-8">
          <div className="relative pl-6 sm:pl-8">
            {/* Subtle continuous timeline spine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 bottom-6 left-[7px] w-px bg-gradient-to-b from-purple-400/55 via-purple-300/20 to-white/[0.06] sm:left-[9px]"
            />

            <div className="space-y-4 pb-10 sm:space-y-5 sm:pb-14">
              {entries.map((entry) => {
                const isLatest = entry.version === latestVersion;
                return (
                  <section
                    key={entry.version}
                    className={`relative rounded-2xl border p-4 backdrop-blur-sm transition-[border-color,background-color,box-shadow] duration-200 sm:p-5 ${
                      isLatest
                        ? 'border-purple-300/35 bg-gradient-to-br from-purple-500/[0.11] via-white/[0.035] to-indigo-950/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_40px_rgba(0,0,0,0.52),0_0_32px_rgba(147,51,234,0.12)] hover:border-purple-200/50'
                        : 'border-white/[0.08] bg-white/[0.025] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_28px_rgba(0,0,0,0.42)] hover:border-purple-300/25 hover:bg-white/[0.038]'
                    }`}
                  >
                    {/* Timeline node marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-5 -left-6 flex h-3.5 w-3.5 items-center justify-center rounded-full sm:-left-8 sm:h-4.5 sm:w-4.5 ${
                        isLatest
                          ? 'bg-purple-400/25 ring-1 ring-purple-300/65 shadow-[0_0_12px_rgba(192,132,252,0.7)]'
                          : 'bg-[#090710] ring-1 ring-purple-300/30'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${
                          isLatest ? 'bg-purple-200' : 'bg-purple-400/60'
                        }`}
                      />
                    </span>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span
                          className={`font-['JetBrains_Mono'] text-xs font-bold tabular-nums sm:text-[13px] ${
                            isLatest ? 'text-purple-200' : 'text-purple-300/90'
                          }`}
                        >
                          v{entry.version}
                        </span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <h2 className="font-display text-base font-semibold tracking-tight text-white sm:text-[17px]">
                          {entry.title}
                        </h2>
                      </div>
                      <span
                        className={`font-['JetBrains_Mono'] text-[10px] font-medium tracking-wider uppercase tabular-nums ${
                          isLatest ? 'text-amber-200/90' : 'text-slate-500'
                        }`}
                      >
                        {isLatest
                          ? 'Latest'
                          : `${entry.changes.length} ${entry.changes.length === 1 ? 'change' : 'changes'}`}
                      </span>
                    </div>

                    <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-slate-300/92 sm:text-[13.5px]">
                      {entry.changes.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1px] ${
                              isLatest
                                ? 'bg-purple-300/90 shadow-[0_0_6px_rgba(192,132,252,0.55)]'
                                : 'bg-purple-400/65'
                            }`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
