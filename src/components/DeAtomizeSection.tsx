import React from 'react';
import { ArrowUpRight, Check, Clock, Flame, Zap } from 'lucide-react';
import {
  type BigNum,
  cmpBigNum,
  gteBigNum,
  mulBigNum,
  normalizeBigNum,
  powBigNum,
  fromNumber,
} from '../utils/bignum';
import {
  type ActiveElectronResearch,
  ELECTRON_RESEARCH_DEFINITIONS,
  type ElectronResearchCompleted,
  type ElectronResearchId,
  NEUTRON_UPGRADE_DEFINITIONS,
  type NeutronUpgradeId,
  type NeutronUpgradeLevels,
  PROTON_UPGRADE_DEFINITIONS,
  type ProtonUpgradeId,
  type ProtonUpgradeLevels,
  REACTOR_UPGRADE_DEFINITIONS,
  type ReactorUpgradeId,
  type ReactorUpgradeLevels,
  formatResearchDuration,
  getDeAtomizeCurrencyGains,
  getEffectiveResearchLevel,
  getElectronAtomMultiplier,
  getElectronBonusResearchLevels,
  getElectronMatterMultiplier,
  getElectronResearchSpeedMultiplier,
  getElectronSpeedMultiplierBigNum,
  getNeutronSpeedMultiplier,
  getNeutronUpgradeCost,
  getProtonAtomMultiplier,
  getProtonUpgradeCost,
  getReactorBonuses,
  getReactorUpgradeCost,
} from '../utils/deatomize';
import { formatMatter, type NotationMode } from '../utils/notation';

interface DeAtomizeSectionProps {
  atoms: BigNum;
  matter: BigNum;
  notation: NotationMode;
  protons: BigNum;
  neutrons: BigNum;
  electrons: BigNum;
  protonUpgrades: ProtonUpgradeLevels;
  neutronUpgrades: NeutronUpgradeLevels;
  electronCompleted: ElectronResearchCompleted;
  reactorUpgrades: ReactorUpgradeLevels;
  activeResearch: ActiveElectronResearch | null;
  autoCollectEnabled: boolean;
  atomAutoBuyEnabled: boolean;
  pnAutoBuyEnabled: boolean;
  adminMultiplier?: number;
  onToggleAutoCollect: () => void;
  onToggleAtomAutoBuy: () => void;
  onTogglePnAutoBuy: () => void;
  onDeAtomize: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onBuyProtonUpgrade: (
    id: ProtonUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => void;
  onBuyNeutronUpgrade: (
    id: NeutronUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => void;
  onStartElectronResearch: (
    id: ElectronResearchId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => void;
  onBuyReactorUpgrade: (
    id: ReactorUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => void;
}

const OVERHEAT_CHARS = Array.from('THE OVERHEAT');

export const DeAtomizeSection: React.FC<DeAtomizeSectionProps> = ({
  atoms,
  matter,
  notation,
  protons,
  neutrons,
  electrons,
  protonUpgrades,
  neutronUpgrades,
  electronCompleted,
  reactorUpgrades,
  activeResearch,
  autoCollectEnabled,
  atomAutoBuyEnabled,
  pnAutoBuyEnabled,
  adminMultiplier = 1,
  onToggleAutoCollect,
  onToggleAtomAutoBuy,
  onTogglePnAutoBuy,
  onDeAtomize,
  onBuyProtonUpgrade,
  onBuyNeutronUpgrade,
  onStartElectronResearch,
  onBuyReactorUpgrade,
}) => {
  const rawGains = getDeAtomizeCurrencyGains(
    atoms,
    reactorUpgrades,
    electronCompleted,
    protons,
    neutrons,
    electrons
  );
  const adminMultBig = fromNumber(Math.max(1, adminMultiplier));
  const gains = {
    ...rawGains,
    protons: mulBigNum(rawGains.protons, adminMultBig),
    neutrons: mulBigNum(rawGains.neutrons, adminMultBig),
    electrons: mulBigNum(rawGains.electrons, adminMultBig),
  };
  const canReset = rawGains.base.mantissa > 0;
  const formattedProtonGain = formatMatter(gains.protons, notation);
  const formattedNeutronGain = formatMatter(gains.neutrons, notation);
  const formattedElectronGain = formatMatter(gains.electrons, notation);
  const allEqualGain =
    cmpBigNum(gains.protons, gains.neutrons) === 0 &&
    cmpBigNum(gains.neutrons, gains.electrons) === 0;

  const protonMult = getProtonAtomMultiplier(protonUpgrades);
  const neutronSpeedMult = getNeutronSpeedMultiplier(neutronUpgrades);
  const electronGodLevel = reactorUpgrades.electronGod;
  const bonusResearchLevels = getElectronBonusResearchLevels(electronGodLevel);
  const researchSpeedMult =
    getElectronResearchSpeedMultiplier(electronGodLevel) *
    Math.max(1, adminMultiplier);
  const electronAtomMult = getElectronAtomMultiplier(
    electronCompleted,
    electronGodLevel
  );
  const electronSpeedMult = getElectronSpeedMultiplierBigNum(
    electronCompleted,
    electronGodLevel
  );
  const electronMatterMult = getElectronMatterMultiplier(
    electronCompleted,
    electronGodLevel
  );
  const reactorBonuses = getReactorBonuses(
    protons,
    neutrons,
    electrons,
    reactorUpgrades
  );

  const visibleResearches = ELECTRON_RESEARCH_DEFINITIONS.filter(
    (res) => res.unlockElectronGodLevel <= electronGodLevel
  );

  const anyAtomAutoBuyUnlocked =
    electronCompleted.autoAtomizer ||
    electronCompleted.autoMaker ||
    electronCompleted.autoUltimacy ||
    electronCompleted.autoPassiveMaker;

  const anyPnAutoBuyUnlocked =
    electronCompleted.autoProtonBuy || electronCompleted.autoNeutronBuy;

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      {/* De-Atomize Reset Header Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/15 bg-gradient-to-br from-[#100d1b] to-[#08070d] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="text-sm font-bold tracking-tight text-white sm:text-base">
              de-atomize
            </h3>
            <span className="font-['JetBrains_Mono'] text-[11px] text-slate-400">
              10k atoms = +1 Protons · +1 Neutrons · +1 Electrons
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-300/80">
            Splits your atoms into sub-atomic currencies and resets your atoms
            and the 4 atom upgrades.
          </p>
          <p className="mt-1 font-['JetBrains_Mono'] text-xs tabular-nums text-slate-200">
            Reset reward:{' '}
            <span className="text-emerald-300">
              +{formattedProtonGain} Protons
            </span>
            <span className="text-slate-500"> · </span>
            <span className="text-red-300">
              +{formattedNeutronGain} Neutrons
            </span>
            <span className="text-slate-500"> · </span>
            <span className="text-sky-300">
              +{formattedElectronGain} Electrons
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {electronCompleted.autoCollect && (
            <button
              type="button"
              onClick={onToggleAutoCollect}
              className={`min-h-[40px] cursor-pointer rounded-lg border px-3 py-2 font-['JetBrains_Mono'] text-xs font-medium transition-colors whitespace-nowrap ${
                autoCollectEnabled
                  ? 'border-sky-400/55 bg-[#071928] text-sky-200 hover:bg-[#0c263b]'
                  : 'border-white/15 bg-[#07060b] text-slate-400 hover:border-white/30 hover:text-slate-200'
              }`}
            >
              Auto-Collect: {autoCollectEnabled ? 'ON' : 'OFF'}
            </button>
          )}

          {anyAtomAutoBuyUnlocked && (
            <button
              type="button"
              onClick={onToggleAtomAutoBuy}
              className={`min-h-[40px] cursor-pointer rounded-lg border px-3 py-2 font-['JetBrains_Mono'] text-xs font-medium transition-colors whitespace-nowrap ${
                atomAutoBuyEnabled
                  ? 'border-sky-400/55 bg-[#071928] text-sky-200 hover:bg-[#0c263b]'
                  : 'border-white/15 bg-[#07060b] text-slate-400 hover:border-white/30 hover:text-slate-200'
              }`}
            >
              Auto-Buy Atoms: {atomAutoBuyEnabled ? 'ON' : 'OFF'}
            </button>
          )}

          {anyPnAutoBuyUnlocked && (
            <button
              type="button"
              onClick={onTogglePnAutoBuy}
              className={`min-h-[40px] cursor-pointer rounded-lg border px-3 py-2 font-['JetBrains_Mono'] text-xs font-medium transition-colors whitespace-nowrap ${
                pnAutoBuyEnabled
                  ? 'border-sky-400/55 bg-[#071928] text-sky-200 hover:bg-[#0c263b]'
                  : 'border-white/15 bg-[#07060b] text-slate-400 hover:border-white/30 hover:text-slate-200'
              }`}
            >
              Auto-Buy P/N: {pnAutoBuyEnabled ? 'ON' : 'OFF'}
            </button>
          )}

          <button
            type="button"
            disabled={!canReset}
            onClick={onDeAtomize}
            className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold tracking-wide transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap shrink-0 ${
              canReset
                ? 'cursor-pointer border-white bg-white text-[#07060b] shadow-[0_6px_20px_rgba(255,255,255,0.22)] hover:bg-slate-100 active:scale-[0.97]'
                : 'cursor-not-allowed border-white/15 bg-[#07060b] text-slate-500'
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80`}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {!canReset
                ? 'Need 10k atoms'
                : allEqualGain
                  ? `De-Atomize (+${formattedProtonGain} each)`
                  : 'De-Atomize'}
            </span>
          </button>
        </div>
      </div>

      {/* 3 Separated Sub-Atomic Currency Sections Stacked Vertically */}
      <div className="mt-3 flex flex-col gap-3">
        {/* PROTONS (GREEN) */}
        <div className="flex flex-col gap-1.5">
          <div
            aria-label="Protons balance"
            className="flex w-full items-baseline justify-between gap-4 rounded-lg border border-emerald-400/45 bg-gradient-to-r from-[#0a2916] to-[#06180d] px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(74,222,128,0.2),0_6px_16px_rgba(16,185,129,0.14)] sm:w-fit sm:min-w-[200px]"
          >
            <span className="text-xs font-semibold tracking-wide text-emerald-300">
              Protons
            </span>
            <span className="font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-emerald-100 sm:text-base">
              {formatMatter(protons, notation)}
            </span>
          </div>

          <section
            aria-label="Proton upgrades"
            className="rounded-xl border border-emerald-400/40 bg-gradient-to-br from-[#092715] via-[#071f11] to-[#04130a] p-3 shadow-[inset_0_1px_0_rgba(74,222,128,0.15),0_10px_24px_rgba(6,28,15,0.6)]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-emerald-300/20 pb-1.5">
              <h4 className="text-xs font-bold tracking-wide text-emerald-200">
                Proton Boosts
              </h4>
              <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-emerald-300/90">
                Total boost: {formatMatter(protonMult, notation)}x atoms
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {PROTON_UPGRADE_DEFINITIONS.map((up) => {
                const level = protonUpgrades[up.id];
                const isMaxed = level >= up.maxLevel;
                const cost = getProtonUpgradeCost(up.id, level);
                const canAfford = !isMaxed && gteBigNum(protons, cost);
                const progressRatio = Math.min(1, level / up.maxLevel);
                const totalFactor = Math.pow(up.gainPerLevel, level);

                return (
                  <article
                    key={up.id}
                    className="flex flex-col justify-between rounded-lg border border-emerald-300/25 bg-black/30 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-1.5">
                        <h5 className="text-xs font-semibold leading-tight text-emerald-100">
                          {up.name}
                        </h5>
                        <span className="font-['JetBrains_Mono'] text-[10px] tabular-nums text-emerald-200 whitespace-nowrap shrink-0">
                          {level}/{up.maxLevel}
                        </span>
                      </div>

                      <p className="mt-1 text-[10px] leading-snug text-emerald-100/75">
                        {up.gainPerLevel.toFixed(2)}x atoms / lv
                      </p>

                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="font-['JetBrains_Mono'] text-[10px] tabular-nums text-emerald-300">
                          {totalFactor >= 1000
                            ? `${formatMatter(totalFactor, notation)}x`
                            : `${totalFactor.toFixed(2)}x`}
                        </span>
                        <svg
                          className="h-1 w-12 shrink-0 overflow-hidden rounded-full bg-emerald-950/90"
                          viewBox="0 0 100 4"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <rect
                            x="0"
                            y="0"
                            width={Math.round(progressRatio * 100)}
                            height="4"
                            fill="#4ade80"
                          />
                        </svg>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || isMaxed}
                      onClick={(e) => onBuyProtonUpgrade(up.id, e)}
                      className={`mt-2 flex min-h-[32px] w-full items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 whitespace-nowrap ${
                        isMaxed
                          ? 'cursor-default border-emerald-400/30 bg-emerald-950/60 text-emerald-300'
                          : canAfford
                            ? 'cursor-pointer border-emerald-300 bg-emerald-400 text-[#04140a] hover:bg-emerald-300 active:scale-[0.97]'
                            : 'cursor-not-allowed border-emerald-300/20 bg-black/35 text-emerald-300/45'
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300`}
                    >
                      <span>{isMaxed ? 'Max' : 'Buy'}</span>
                      <span className="flex items-center gap-0.5 font-['JetBrains_Mono'] tabular-nums">
                        {isMaxed ? (
                          <span>
                            {up.maxLevel}/{up.maxLevel}
                          </span>
                        ) : (
                          <>
                            <span>{formatMatter(cost, notation)} P</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* NEUTRONS (RED) */}
        <div className="flex flex-col gap-1.5">
          <div
            aria-label="Neutrons balance"
            className="flex w-full items-baseline justify-between gap-4 rounded-lg border border-red-400/45 bg-gradient-to-r from-[#2e0b10] to-[#1b0608] px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(248,113,113,0.2),0_6px_16px_rgba(239,68,68,0.14)] sm:w-fit sm:min-w-[200px]"
          >
            <span className="text-xs font-semibold tracking-wide text-red-300">
              Neutrons
            </span>
            <span className="font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-red-100 sm:text-base">
              {formatMatter(neutrons, notation)}
            </span>
          </div>

          <section
            aria-label="Neutron upgrades"
            className="rounded-xl border border-red-400/40 bg-gradient-to-br from-[#2b090e] via-[#23080b] to-[#140406] p-3 shadow-[inset_0_1px_0_rgba(248,113,113,0.15),0_10px_24px_rgba(32,7,10,0.6)]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-red-300/20 pb-1.5">
              <h4 className="text-xs font-bold tracking-wide text-red-200">
                Neutron Speeds
              </h4>
              <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-red-300/90">
                Total speed:{' '}
                {neutronSpeedMult >= 1000
                  ? `${formatMatter(neutronSpeedMult, notation)}x`
                  : `${neutronSpeedMult.toFixed(2)}x`}{' '}
                spawn
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {NEUTRON_UPGRADE_DEFINITIONS.map((up) => {
                const level = neutronUpgrades[up.id];
                const isMaxed = level >= up.maxLevel;
                const cost = getNeutronUpgradeCost(up.id, level);
                const canAfford = !isMaxed && gteBigNum(neutrons, cost);
                const progressRatio = Math.min(1, level / up.maxLevel);
                const totalFactor = Math.pow(up.speedPerLevel, level);

                return (
                  <article
                    key={up.id}
                    className="flex flex-col justify-between rounded-lg border border-red-300/25 bg-black/30 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h5 className="text-xs font-semibold text-red-100">
                          {up.name}
                        </h5>
                        <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-red-200 whitespace-nowrap shrink-0">
                          Lv {level}/{up.maxLevel}
                        </span>
                      </div>

                      <p className="mt-0.5 text-[11px] leading-snug text-red-100/75">
                        {up.description}
                      </p>

                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-red-300">
                          {totalFactor >= 1000
                            ? `${formatMatter(totalFactor, notation)}x`
                            : `${totalFactor.toFixed(2)}x`}
                        </span>
                        <svg
                          className="h-1 w-20 shrink-0 overflow-hidden rounded-full bg-red-950/90"
                          viewBox="0 0 100 4"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <rect
                            x="0"
                            y="0"
                            width={Math.round(progressRatio * 100)}
                            height="4"
                            fill="#f87171"
                          />
                        </svg>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || isMaxed}
                      onClick={(e) => onBuyNeutronUpgrade(up.id, e)}
                      className={`mt-2 flex min-h-[32px] w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 whitespace-nowrap ${
                        isMaxed
                          ? 'cursor-default border-red-400/30 bg-red-950/60 text-red-300'
                          : canAfford
                            ? 'cursor-pointer border-red-300 bg-red-400 text-[#1b0507] hover:bg-red-300 active:scale-[0.97]'
                            : 'cursor-not-allowed border-red-300/20 bg-black/35 text-red-300/45'
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300`}
                    >
                      <span>{isMaxed ? 'Max Level' : 'Upgrade'}</span>
                      <span className="flex items-center gap-1 font-['JetBrains_Mono'] tabular-nums">
                        {isMaxed ? (
                          <span>
                            {up.maxLevel}/{up.maxLevel}
                          </span>
                        ) : (
                          <>
                            <span>{formatMatter(cost, notation)} N</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* ELECTRONS (LIGHT BLUE) */}
        <div className="flex flex-col gap-1.5">
          <div
            aria-label="Electrons balance"
            className="flex w-full items-baseline justify-between gap-4 rounded-lg border border-sky-400/45 bg-gradient-to-r from-[#0a243a] to-[#051522] px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(56,189,248,0.22),0_6px_16px_rgba(56,189,248,0.14)] sm:w-fit sm:min-w-[200px]"
          >
            <span className="text-xs font-semibold tracking-wide text-sky-300">
              Electrons
            </span>
            <span className="font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-sky-100 sm:text-base">
              {formatMatter(electrons, notation)}
            </span>
          </div>

          <section
            aria-label="Electron research"
            className="rounded-xl border border-sky-400/40 bg-gradient-to-br from-[#092238] via-[#071b2b] to-[#04101a] p-3 shadow-[inset_0_1px_0_rgba(56,189,248,0.16),0_10px_24px_rgba(6,24,38,0.6)]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sky-300/20 pb-1.5">
              <h4 className="text-xs font-bold tracking-wide text-sky-200">
                Electron Research
              </h4>
              <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-sky-300/90">
                {formatMatter(electronAtomMult, notation)}x atoms ·{' '}
                {electronSpeedMult.exponent >= 3
                  ? `${formatMatter(electronSpeedMult, notation)}x`
                  : `${(
                      electronSpeedMult.mantissa *
                      Math.pow(10, electronSpeedMult.exponent)
                    ).toFixed(1)}x`}{' '}
                speed
                {electronMatterMult.exponent > 0 ||
                electronMatterMult.mantissa > 1
                  ? ` · ${formatMatter(electronMatterMult, notation)}x matter`
                  : ''}
                {electronGodLevel > 0
                  ? ` · ${
                      researchSpeedMult >= 1000
                        ? `${formatMatter(researchSpeedMult, notation)}x`
                        : `${researchSpeedMult}x`
                    } research speed`
                  : ''}
                {bonusResearchLevels > 0
                  ? ` · +${bonusResearchLevels} God Lv`
                  : ''}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {visibleResearches.map((res) => {
                const isDone = electronCompleted[res.id];
                const effectiveLv = getEffectiveResearchLevel(
                  res.id,
                  electronCompleted,
                  electronGodLevel
                );
                const isRunning = activeResearch?.id === res.id;
                const anotherRunning =
                  activeResearch !== null && activeResearch.id !== res.id;
                const canAfford =
                  !isDone &&
                  !isRunning &&
                  !anotherRunning &&
                  gteBigNum(electrons, res.cost);

                const effectiveRemaining = isRunning
                  ? Math.max(0, activeResearch.remainingSeconds) /
                    researchSpeedMult
                  : res.durationSeconds / researchSpeedMult;
                const progressRatio = isDone
                  ? 1
                  : isRunning
                    ? Math.min(
                        1,
                        1 -
                          Math.max(0, activeResearch.remainingSeconds) /
                            Math.max(1, res.durationSeconds)
                      )
                    : 0;

                return (
                  <article
                    key={res.id}
                    className={`flex flex-col justify-between rounded-lg border p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors ${
                      isRunning
                        ? 'border-sky-300/65 bg-sky-950/55'
                        : isDone
                          ? 'border-sky-400/35 bg-sky-950/25'
                          : 'border-sky-300/25 bg-black/30'
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-1.5">
                        <h5 className="text-xs font-semibold leading-tight text-sky-100">
                          {res.name}
                        </h5>
                        <span className="flex items-center gap-1 font-['JetBrains_Mono'] text-[10px] tabular-nums text-sky-200 whitespace-nowrap shrink-0">
                          {isDone ? (
                            <span>Lv {effectiveLv}</span>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              <span>
                                {formatResearchDuration(effectiveRemaining)}
                              </span>
                            </>
                          )}
                        </span>
                      </div>

                      <p className="mt-1 text-[10px] leading-snug text-sky-100/75">
                        {res.description}
                      </p>

                      {bonusResearchLevels > 0 && (
                        <p className="mt-1 font-['JetBrains_Mono'] text-[10px] leading-snug text-sky-300/90">
                          {isDone
                            ? `${res.levelScalingText} (+${bonusResearchLevels} God Lv)`
                            : `Unlocks at Lv ${1 + bonusResearchLevels}`}
                        </p>
                      )}

                      {(isRunning || isDone) && (
                        <div className="mt-1.5">
                          <svg
                            className="h-1 w-full overflow-hidden rounded-full bg-sky-950/90"
                            viewBox="0 0 100 4"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <rect
                              x="0"
                              y="0"
                              width={Math.round(progressRatio * 100)}
                              height="4"
                              fill="#38bdf8"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || isDone || isRunning || anotherRunning}
                      onClick={(e) => onStartElectronResearch(res.id, e)}
                      className={`mt-2 flex min-h-[32px] w-full items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 whitespace-nowrap ${
                        isDone
                          ? 'cursor-default border-sky-400/35 bg-sky-950/60 text-sky-300'
                          : isRunning
                            ? 'cursor-wait border-sky-300/60 bg-sky-900/50 text-sky-100'
                            : canAfford
                              ? 'cursor-pointer border-sky-300 bg-sky-300 text-[#04131f] hover:bg-sky-200 active:scale-[0.97]'
                              : 'cursor-not-allowed border-sky-300/20 bg-black/35 text-sky-300/45'
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300`}
                    >
                      <span>
                        {isDone
                          ? 'Completed'
                          : isRunning
                            ? 'Researching'
                            : anotherRunning
                              ? 'Lab Busy'
                              : 'Research'}
                      </span>
                      <span className="flex items-center gap-0.5 font-['JetBrains_Mono'] tabular-nums">
                        {isDone ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : isRunning ? (
                          <span>
                            {formatResearchDuration(effectiveRemaining)}
                          </span>
                        ) : (
                          <>
                            <span>{formatMatter(res.cost, notation)} E</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* THE REACTOR (UNDER ELECTRONS) */}
        <section
          aria-label="The Reactor"
          className="relative rounded-xl border border-amber-300/40 bg-gradient-to-br from-[#181129] via-[#0e0a1a] to-[#08070f] p-3.5 shadow-[inset_0_1px_0_rgba(251,191,36,0.16),0_14px_34px_rgba(245,158,11,0.12)] sm:p-4"
        >
          <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
            <div className="flex items-center gap-3.5">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/35 bg-black/40">
                <svg
                  viewBox="0 0 40 40"
                  className={`h-8 w-8 ${
                    reactorBonuses.isActive ? 'animate-matter-orbit' : ''
                  }`}
                  aria-hidden="true"
                >
                  <circle
                    cx="20"
                    cy="20"
                    r="14"
                    fill="none"
                    stroke="rgba(251, 191, 36, 0.35)"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <circle cx="20" cy="6" r="2.2" fill="#4ade80" />
                  <circle cx="32" cy="27" r="2.2" fill="#f87171" />
                  <circle cx="8" cy="27" r="2.2" fill="#38bdf8" />
                  <circle
                    cx="20"
                    cy="20"
                    r="5.2"
                    fill={
                      reactorBonuses.isActive
                        ? '#fde68a'
                        : 'rgba(255,255,255,0.35)'
                    }
                  />
                </svg>
              </div>

              <div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h4 className="text-sm font-bold tracking-tight text-amber-100">
                    The Reactor
                  </h4>
                  <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-amber-300/90">
                    {reactorBonuses.isActive
                      ? `Core Output: ${
                          reactorBonuses.powerScoreBN.exponent >= 3
                            ? formatMatter(reactorBonuses.powerScoreBN, notation)
                            : reactorBonuses.powerScore.toFixed(2)
                        }`
                      : 'Dormant · Needs P / N / E'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-slate-300/85">
                  Operates stronger the more Protons, Neutrons, and Electrons
                  you hold.
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 font-['JetBrains_Mono'] text-[11px] tabular-nums">
                  <span className="text-emerald-300">
                    {formatMatter(protons, notation)} Protons
                  </span>
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-red-300">
                    {formatMatter(neutrons, notation)} Neutrons
                  </span>
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-sky-300">
                    {formatMatter(electrons, notation)} Electrons
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-stretch gap-2">
              <div className="min-w-[138px] flex-1 rounded-lg border border-purple-300/30 bg-black/40 px-3 py-2 shadow-[inset_0_1px_0_rgba(216,180,254,0.08)]">
                <p className="text-[11px] font-medium tracking-wide text-purple-200/80">
                  Matter Boost
                </p>
                <p className="mt-0.5 font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-purple-100">
                  +{formatMatter(reactorBonuses.matterBonusPercent, notation)}%
                </p>
                <p className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-purple-300/85">
                  {formatMatter(reactorBonuses.matterMultiplier, notation)}x
                </p>
              </div>

              <div className="min-w-[138px] flex-1 rounded-lg border border-amber-300/30 bg-black/40 px-3 py-2 shadow-[inset_0_1px_0_rgba(251,191,36,0.08)]">
                <p className="text-[11px] font-medium tracking-wide text-amber-200/80">
                  Atoms Boost
                </p>
                <p className="mt-0.5 font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-amber-100">
                  +{formatMatter(reactorBonuses.atomBonusPercent, notation)}%
                </p>
                <p className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-amber-300/85">
                  {formatMatter(reactorBonuses.atomMultiplier, notation)}x
                </p>
              </div>

              {reactorUpgrades.protonEnhancer >= 1 && (
                <div className="min-w-[138px] flex-1 rounded-lg border border-emerald-400/35 bg-black/40 px-3 py-2 shadow-[inset_0_1px_0_rgba(74,222,128,0.08)]">
                  <p className="text-[11px] font-medium tracking-wide text-emerald-200/85">
                    Proton Boost
                  </p>
                  <p className="mt-0.5 font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-emerald-100">
                    +{formatMatter(reactorBonuses.protonBonusPercent, notation)}%
                  </p>
                  <p className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-emerald-300/85">
                    {formatMatter(reactorBonuses.protonMultiplier, notation)}x
                  </p>
                </div>
              )}

              {reactorUpgrades.neutronEnhancer >= 1 && (
                <div className="min-w-[138px] flex-1 rounded-lg border border-red-400/35 bg-black/40 px-3 py-2 shadow-[inset_0_1px_0_rgba(248,113,113,0.08)]">
                  <p className="text-[11px] font-medium tracking-wide text-red-200/85">
                    Neutron Boost
                  </p>
                  <p className="mt-0.5 font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-red-100">
                    +{formatMatter(reactorBonuses.neutronBonusPercent, notation)}%
                  </p>
                  <p className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-red-300/85">
                    {formatMatter(reactorBonuses.neutronMultiplier, notation)}x
                  </p>
                </div>
              )}

              {reactorUpgrades.electronEnhancer >= 1 && (
                <div className="min-w-[138px] flex-1 rounded-lg border border-sky-400/35 bg-black/40 px-3 py-2 shadow-[inset_0_1px_0_rgba(56,189,248,0.08)]">
                  <p className="text-[11px] font-medium tracking-wide text-sky-200/85">
                    Electron Boost
                  </p>
                  <p className="mt-0.5 font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-sky-100">
                    +{formatMatter(reactorBonuses.electronBonusPercent, notation)}%
                  </p>
                  <p className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-sky-300/85">
                    {formatMatter(reactorBonuses.electronMultiplier, notation)}x
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 4 Reactor Columns: Gods + Compact Enhancers underneath + THE OVERHEAT */}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { godId: 'protonGod', enhancerId: 'protonEnhancer' },
                { godId: 'neutronGod', enhancerId: 'neutronEnhancer' },
                { godId: 'electronGod', enhancerId: 'electronEnhancer' },
              ] as const
            ).map(({ godId, enhancerId }) => {
              const up = REACTOR_UPGRADE_DEFINITIONS.find(
                (u) => u.id === godId
              )!;
              const enh = REACTOR_UPGRADE_DEFINITIONS.find(
                (u) => u.id === enhancerId
              )!;

              const level = reactorUpgrades[up.id];
              const isMaxed = level >= up.maxLevel;
              const cost = getReactorUpgradeCost(up.id, level);
              const balance =
                up.currency === 'protons'
                  ? protons
                  : up.currency === 'neutrons'
                    ? neutrons
                    : electrons;
              const canAfford = !isMaxed && gteBigNum(balance, cost);
              const progressRatio = Math.min(1, level / up.maxLevel);

              const enhLevel = reactorUpgrades[enh.id];
              const enhMaxed = enhLevel >= enh.maxLevel;
              const enhCost = getReactorUpgradeCost(enh.id, enhLevel);
              const enhCanAfford = !enhMaxed && gteBigNum(balance, enhCost);

              const cardStyleClass =
                up.id === 'protonGod'
                  ? 'reactor-proton-god border-emerald-400/55 shadow-[0_10px_28px_rgba(16,185,129,0.2)]'
                  : up.id === 'neutronGod'
                    ? 'reactor-neutron-god border-red-400/55 shadow-[0_10px_28px_rgba(239,68,68,0.2)]'
                    : 'reactor-electron-god border-sky-400/55 shadow-[0_10px_28px_rgba(56,189,248,0.2)]';

              const titleStyleClass =
                up.id === 'protonGod'
                  ? 'name-glitch-green'
                  : up.id === 'neutronGod'
                    ? 'name-glitch-red'
                    : 'name-glitch-blue';

              const barFill =
                up.id === 'protonGod'
                  ? '#4ade80'
                  : up.id === 'neutronGod'
                    ? '#f87171'
                    : '#38bdf8';

              const barBg =
                up.id === 'protonGod'
                  ? 'bg-emerald-950/90'
                  : up.id === 'neutronGod'
                    ? 'bg-red-950/90'
                    : 'bg-sky-950/90';

              const buttonActiveClass =
                up.id === 'protonGod'
                  ? 'cursor-pointer border-emerald-300 bg-emerald-400 text-[#04140a] hover:bg-emerald-300 active:scale-[0.97] focus-visible:ring-emerald-300'
                  : up.id === 'neutronGod'
                    ? 'cursor-pointer border-red-300 bg-red-400 text-[#1b0507] hover:bg-red-300 active:scale-[0.97] focus-visible:ring-red-300'
                    : 'cursor-pointer border-sky-300 bg-sky-300 text-[#04131f] hover:bg-sky-200 active:scale-[0.97] focus-visible:ring-sky-300';

              const buttonMaxClass =
                up.id === 'protonGod'
                  ? 'cursor-default border-emerald-400/35 bg-emerald-950/60 text-emerald-300'
                  : up.id === 'neutronGod'
                    ? 'cursor-default border-red-400/35 bg-red-950/60 text-red-300'
                    : 'cursor-default border-sky-400/35 bg-sky-950/60 text-sky-300';

              const buttonDisabledClass =
                up.id === 'protonGod'
                  ? 'cursor-not-allowed border-emerald-300/20 bg-black/40 text-emerald-300/45'
                  : up.id === 'neutronGod'
                    ? 'cursor-not-allowed border-red-300/20 bg-black/40 text-red-300/45'
                    : 'cursor-not-allowed border-sky-300/20 bg-black/40 text-sky-300/45';

              const effectBoost = normalizeBigNum(1, level);
              const researchSpeedFactor =
                up.id === 'electronGod'
                  ? powBigNum(fromNumber(5), level)
                  : null;

              return (
                <div key={up.id} className="flex flex-col gap-2 pt-4">
                  <article
                    className={`flex flex-1 flex-col justify-between rounded-xl border p-3.5 ${cardStyleClass}`}
                  >
                    <div className="relative z-10">
                      <div className="flex items-baseline justify-between gap-1.5">
                        <h5
                          className={`text-xs font-black tracking-wide ${titleStyleClass}`}
                        >
                          {up.name}
                        </h5>
                        <span className="font-['JetBrains_Mono'] text-[10px] tabular-nums text-slate-200 whitespace-nowrap shrink-0">
                          {level}/{up.maxLevel}
                        </span>
                      </div>

                      <p className="mt-1.5 text-[10px] leading-snug text-slate-200/80">
                        {up.description}
                      </p>

                      <div className="mt-2 space-y-0.5 font-['JetBrains_Mono'] text-[10px] tabular-nums text-slate-100">
                        <p>
                          Gain: {formatMatter(effectBoost, notation)}x{' '}
                          {up.currency}
                        </p>
                        {up.id === 'electronGod' && researchSpeedFactor && (
                          <>
                            <p className="text-sky-200">
                              Research:{' '}
                              {formatMatter(researchSpeedFactor, notation)}x
                              faster
                            </p>
                            <p className="text-sky-300/90">
                              {level <= 10
                                ? `Researches added: ${level}/10`
                                : `Researches: 10/10 · +${bonusResearchLevels} Lv each`}
                            </p>
                          </>
                        )}
                      </div>

                      <div className="mt-2">
                        <svg
                          className={`h-1 w-full overflow-hidden rounded-full ${barBg}`}
                          viewBox="0 0 100 4"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <rect
                            x="0"
                            y="0"
                            width={Math.round(progressRatio * 100)}
                            height="4"
                            fill={barFill}
                          />
                        </svg>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || isMaxed}
                      onClick={(e) => onBuyReactorUpgrade(up.id, e)}
                      className={`relative z-10 mt-3 flex min-h-[36px] w-full items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-[transform,background-color,border-color,color] duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                        isMaxed
                          ? buttonMaxClass
                          : canAfford
                            ? buttonActiveClass
                            : buttonDisabledClass
                      }`}
                    >
                      <span>{isMaxed ? 'Max Level' : 'Ascend'}</span>
                      <span className="flex items-center gap-0.5 font-['JetBrains_Mono'] tabular-nums">
                        {isMaxed ? (
                          <span>
                            {up.maxLevel}/{up.maxLevel}
                          </span>
                        ) : (
                          <>
                            <span>
                              {formatMatter(cost, notation)} {up.currencySymbol}
                            </span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    </button>
                  </article>

                  {/* Compact One-Time Enhancer Directly Under Matching God */}
                  <article
                    className={`flex flex-col justify-between rounded-xl border px-2.5 py-2 ${cardStyleClass}`}
                  >
                    <div className="relative z-10 flex items-baseline justify-between gap-1.5">
                      <h6
                        className={`text-[11px] font-black tracking-wide truncate ${titleStyleClass}`}
                      >
                        {enh.name}
                      </h6>
                      <span className="font-['JetBrains_Mono'] text-[10px] tabular-nums text-slate-200 whitespace-nowrap shrink-0">
                        {enhLevel}/{enh.maxLevel}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={!enhCanAfford || enhMaxed}
                      onClick={(e) => onBuyReactorUpgrade(enh.id, e)}
                      className={`relative z-10 mt-1.5 flex min-h-[28px] w-full items-center justify-between gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-bold transition-[transform,background-color,border-color,color] duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                        enhMaxed
                          ? buttonMaxClass
                          : enhCanAfford
                            ? buttonActiveClass
                            : buttonDisabledClass
                      }`}
                    >
                      <span>{enhMaxed ? 'Unlocked' : 'Enhance'}</span>
                      <span className="flex items-center gap-0.5 font-['JetBrains_Mono'] tabular-nums">
                        {enhMaxed ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <>
                            <span>
                              {formatMatter(enhCost, notation)}{' '}
                              {enh.currencySymbol}
                            </span>
                            <ArrowUpRight
                              className="h-2.5 w-2.5"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </span>
                    </button>
                  </article>
                </div>
              );
            })}

            {/* 4th Column: THE OVERHEAT */}
            {(() => {
              const up = REACTOR_UPGRADE_DEFINITIONS.find(
                (u) => u.id === 'overheat'
              )!;
              const level = reactorUpgrades.overheat;
              const isMaxed = level >= up.maxLevel;
              const cost = getReactorUpgradeCost('overheat', level);
              const canAfford = !isMaxed && gteBigNum(matter, cost);

              return (
                <div key={up.id} className="relative pt-4">
                  {/* Animated Dark-Red Flames Rising Out of THE OVERHEAT */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 inset-x-3 z-0 flex items-end justify-around overflow-visible"
                  >
                    <svg
                      viewBox="0 0 60 44"
                      className="animate-overheat-flame h-11 w-14 text-red-900/90"
                    >
                      <path
                        d="M30 2 C24 14 14 18 16 30 C17 38 24 44 30 44 C36 44 44 38 44 30 C46 18 35 12 30 2 Z"
                        fill="#7f1d1d"
                      />
                      <path
                        d="M30 13 C26 21 21 25 22 33 C23 39 27 43 30 43 C34 43 38 39 38 33 C39 25 33 20 30 13 Z"
                        fill="#b91c1c"
                      />
                    </svg>
                    <svg
                      viewBox="0 0 70 50"
                      className="animate-overheat-flame-alt h-12 w-16 text-red-950"
                    >
                      <path
                        d="M35 2 C27 16 15 21 18 34 C20 44 28 49 35 49 C43 49 51 44 52 34 C55 21 43 14 35 2 Z"
                        fill="#6b0f13"
                      />
                      <path
                        d="M35 15 C30 24 24 28 26 36 C27 43 31 47 35 47 C39 47 44 43 44 36 C46 28 40 23 35 15 Z"
                        fill="#991b1b"
                      />
                    </svg>
                    <svg
                      viewBox="0 0 60 44"
                      className="animate-overheat-flame h-10 w-12 text-red-900/90"
                    >
                      <path
                        d="M30 3 C23 15 15 19 17 31 C18 39 24 44 30 44 C36 44 43 39 43 31 C45 19 35 12 30 3 Z"
                        fill="#7f1d1d"
                      />
                      <path
                        d="M30 16 C27 23 22 27 23 34 C24 39 27 43 30 43 C33 43 37 39 37 34 C38 27 33 21 30 16 Z"
                        fill="#b91c1c"
                      />
                    </svg>
                  </div>

                  <article className="reactor-overheat-card relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-xl border border-red-800/75 p-3.5 shadow-[0_10px_28px_rgba(127,29,29,0.45)]">
                    <div>
                      <div className="flex items-baseline justify-between gap-1.5">
                        <h5
                          aria-label="THE OVERHEAT"
                          className="name-overheat-wave text-xs font-black tracking-wide"
                        >
                          {OVERHEAT_CHARS.map((ch, idx) => (
                            <span
                              key={idx}
                              className="overheat-char"
                              aria-hidden="true"
                            >
                              {ch === ' ' ? '\u00A0' : ch}
                            </span>
                          ))}
                        </h5>
                        <span className="font-['JetBrains_Mono'] text-[10px] tabular-nums text-red-300 whitespace-nowrap shrink-0">
                          {level}/{up.maxLevel}
                        </span>
                      </div>

                      <p className="mt-1.5 text-[11px] leading-snug text-red-100/80">
                        {up.description}
                      </p>

                      <p className="mt-2 font-['JetBrains_Mono'] text-[10px] tabular-nums text-red-300/90">
                        {isMaxed
                          ? 'BREAK UNIVERSE unlocked'
                          : `Dormant · Awaiting ${formatMatter(cost, notation)} Matter`}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || isMaxed}
                      onClick={(e) => onBuyReactorUpgrade('overheat', e)}
                      className={`mt-3 flex min-h-[36px] w-full items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-[transform,background-color,border-color,color] duration-150 whitespace-nowrap ${
                        isMaxed
                          ? 'cursor-default border-red-700/60 bg-red-950/75 text-red-200'
                          : canAfford
                            ? 'cursor-pointer border-red-500 bg-red-700 text-white shadow-[0_0_16px_rgba(185,28,28,0.6)] hover:bg-red-600 active:scale-[0.97]'
                            : 'cursor-not-allowed border-red-900/50 bg-black/50 text-red-300/45'
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400`}
                    >
                      <span>{isMaxed ? 'Overheated' : 'Ignite'}</span>
                      <span className="flex items-center gap-0.5 font-['JetBrains_Mono'] tabular-nums">
                        {isMaxed ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <>
                            <span>{formatMatter(cost, notation)}</span>
                            <Flame className="h-3 w-3" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    </button>
                  </article>
                </div>
              );
            })()}
          </div>
        </section>
      </div>
    </div>
  );
};
