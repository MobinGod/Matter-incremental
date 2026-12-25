import React, { useState } from 'react';
import { Check, Sprout } from 'lucide-react';
import { type BigNum, ZERO, gteBigNum } from '../utils/bignum';
import { getBigNumLogProgress } from '../utils/chapter2';
import {
  ABSOLUTE_CELLS_LEVELS_PER_TIER,
  ABSOLUTE_CELLS_MAX_LEVEL,
  ABSOLUTE_ENCHANT_LEVELS_PER_TIER,
  ABSOLUTE_ENCHANT_MAX_LEVEL,
  ENCHANT_LEVELS_PER_TIER,
  ENCHANT_MAX_LEVEL,
  INFIRMARY_COST,
  ROLLS_BULK_MAX_LEVEL,
  TREE_OF_HEAVENS_COST,
  type MytosisState,
  getAbsoluteCellsBuyMax,
  getAbsoluteCellsCost,
  getAbsoluteEnchantBuyMax,
  getAbsoluteEnchantCost,
  getEnchantBuyMax,
  getEnchantCost,
  getRollsBulkBuyMax,
  getRollsBulkCost,
  getRollsBulkExponent,
  getRollsBulkPerSec,
} from '../utils/mytosis';
import { formatMatter, type NotationMode } from '../utils/notation';

interface MytosisUpgradesPanelProps {
  mytosis: MytosisState;
  evolutionTier?: number;
  passiveMcPercent: number;
  passiveMcRatePerSec: BigNum;
  notation: NotationMode;
  infiniteCurrencies: boolean;
  onBuyEnchant: (buyMax: boolean) => void;
  onBuyAbsoluteCells: (buyMax: boolean) => void;
  onBuyTreeOfHeavens: () => void;
  onBuyAbsoluteEnchant: (buyMax: boolean) => void;
  onBuyRollsBulk: (buyMax: boolean) => void;
  onBuyInfirmary: () => void;
  onOpenTreeOfLife: () => void;
}

const ENCHANT_MOTES = [
  { left: '12%', delay: '0s', dur: '3.8s', size: 2.5, color: '#f0abfc' },
  { left: '34%', delay: '1.1s', dur: '4.4s', size: 2, color: '#c084fc' },
  { left: '62%', delay: '0.5s', dur: '3.6s', size: 2.5, color: '#fef08a' },
  { left: '84%', delay: '1.8s', dur: '4.2s', size: 2, color: '#e879f9' },
] as const;

const CELL_MOTES = [
  { left: '15%', delay: '0.3s', dur: '4.2s', size: 3, color: '#bef264' },
  { left: '42%', delay: '1.4s', dur: '4.8s', size: 2.5, color: '#4ade80' },
  { left: '70%', delay: '0.8s', dur: '3.9s', size: 3, color: '#86efac' },
  { left: '88%', delay: '2.1s', dur: '4.5s', size: 2, color: '#d9f99d' },
] as const;

const HEAVEN_MOTES = [
  { left: '10%', delay: '0.2s', dur: '4.6s', size: 2.5, color: '#fef08a' },
  { left: '28%', delay: '1.5s', dur: '4.1s', size: 2, color: '#ffffff' },
  { left: '54%', delay: '0.9s', dur: '5.0s', size: 3, color: '#fde047' },
  { left: '76%', delay: '1.9s', dur: '4.3s', size: 2, color: '#fffbeb' },
  { left: '90%', delay: '0.6s', dur: '4.8s', size: 2.5, color: '#fbbf24' },
] as const;

const EnchantSigil: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
    <g className={active ? 'mu-spin-slow' : ''}>
      <circle
        cx="20"
        cy="20"
        r="16.5"
        fill="none"
        stroke="#d8b4fe"
        strokeWidth="1.2"
        strokeDasharray="3.5 3"
        opacity={active ? 0.9 : 0.45}
      />
      <polygon
        points="20,4.5 33.4,12.2 33.4,27.8 20,35.5 6.6,27.8 6.6,12.2"
        fill="none"
        stroke="#e879f9"
        strokeWidth="0.95"
        opacity={active ? 0.72 : 0.32}
      />
    </g>
    <g className={active ? 'mu-spin-reverse' : ''}>
      <rect
        x="11.5"
        y="11.5"
        width="17"
        height="17"
        rx="2"
        fill="none"
        stroke="#fef08a"
        strokeWidth="0.85"
        opacity={active ? 0.75 : 0.25}
      />
    </g>
    <polygon
      points="20,9 28,20 20,31 12,20"
      fill="url(#mu-enchant-gem)"
      stroke="#fdf4ff"
      strokeWidth="0.9"
    />
    <path d="M20 9 L20 31 M12 20 L28 20" stroke="#ffffff" strokeWidth="0.6" opacity="0.7" />
    <defs>
      <linearGradient id="mu-enchant-gem" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fdf4ff" />
        <stop offset="48%" stopColor="#e879f9" />
        <stop offset="100%" stopColor="#7e22ce" />
      </linearGradient>
    </defs>
  </svg>
);

const AbsoluteCellsSigil: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
    <circle
      cx="20"
      cy="20"
      r="16.2"
      fill="rgba(22,163,74,0.16)"
      stroke="#86efac"
      strokeWidth="1.25"
      className={active ? 'mu-cell-breathe' : ''}
      opacity={active ? 0.92 : 0.45}
    />
    <circle
      cx="20"
      cy="20"
      r="13.2"
      fill="none"
      stroke="#bef264"
      strokeWidth="0.7"
      strokeDasharray="2.5 3.5"
      className={active ? 'mu-spin-slow' : ''}
      opacity={active ? 0.75 : 0.3}
    />
    <g className={active ? 'mu-cell-divide-l' : ''}>
      <circle cx="15.5" cy="20" r="6.8" fill="rgba(74,222,128,0.28)" stroke="#bef264" strokeWidth="1.1" />
      <circle cx="15.5" cy="20" r="2.7" fill="#ecfccb" />
    </g>
    <g className={active ? 'mu-cell-divide-r' : ''}>
      <circle cx="24.5" cy="20" r="6.8" fill="rgba(132,204,22,0.24)" stroke="#86efac" strokeWidth="1.1" />
      <circle cx="24.5" cy="20" r="2.7" fill="#d9f99d" />
    </g>
  </svg>
);

const TreeOfHeavensSigil: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
    <g className={active ? 'mu-spin-slow' : ''}>
      <circle
        cx="20"
        cy="17"
        r="12"
        fill="none"
        stroke="#fde047"
        strokeWidth="1"
        strokeDasharray="2 3.4"
        opacity={active ? 0.9 : 0.4}
      />
    </g>
    <circle cx="20" cy="17" r="9.2" fill="rgba(253,224,71,0.16)" stroke="#fef08a" strokeWidth="0.8" />
    {/* Golden Canopy */}
    <path
      d="M20 8 C13 9, 9.5 14, 11.5 19 C13 22, 16.5 22.5, 20 22 C23.5 22.5, 27 22, 28.5 19 C30.5 14, 27 9, 20 8 Z"
      fill="url(#mu-heaven-canopy)"
      stroke="#fffbeb"
      strokeWidth="0.85"
    />
    {/* Trunk & Roots */}
    <path
      d="M20 20.5 L20 33 M20 26 L15.5 23 M20 25 L24.5 22.5 M14.5 34 Q18 32 20 32 Q22 32 25.5 34"
      fill="none"
      stroke="#fde68a"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Crown Star */}
    <path
      d="M20 3 L21.1 6.1 L24.2 7.2 L21.1 8.3 L20 11.4 L18.9 8.3 L15.8 7.2 L18.9 6.1 Z"
      fill="#ffffff"
      opacity={active ? 1 : 0.5}
    />
    <defs>
      <linearGradient id="mu-heaven-canopy" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="55%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
    </defs>
  </svg>
);

const ABS_ENCHANT_EMBERS = [
  { left: '14%', delay: '0s', dur: '3.2s', size: 2.5, color: '#fecaca' },
  { left: '38%', delay: '1.1s', dur: '3.9s', size: 2, color: '#f87171' },
  { left: '66%', delay: '0.4s', dur: '3.5s', size: 3, color: '#fb7185' },
  { left: '84%', delay: '1.7s', dur: '4.1s', size: 2, color: '#fca5a5' },
] as const;

const AbsoluteEnchantSigil: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
    <defs>
      <radialGradient id="mu-abs-core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff1f2" />
        <stop offset="42%" stopColor="#fb7185" />
        <stop offset="100%" stopColor="#7f1d1d" />
      </radialGradient>
    </defs>
    {/* Outer Counter-Rotating Forged Seal */}
    <g className="mu-spin-slow" style={{ transformOrigin: '24px 24px', animationDuration: active ? '18s' : '30s' }}>
      <circle
        cx="24"
        cy="24"
        r="20.5"
        fill="none"
        stroke="#fb7185"
        strokeWidth="1.2"
        strokeDasharray="5 3 1.5 3"
        opacity={active ? 0.95 : 0.62}
      />
      <circle
        cx="24"
        cy="24"
        r="17"
        fill="none"
        stroke="#b91c1c"
        strokeWidth="0.9"
        strokeDasharray="2 4"
        opacity={active ? 0.88 : 0.48}
      />
    </g>
    {/* Counter-Rotating Runic Diamond */}
    <g className="mu-spin-reverse" style={{ transformOrigin: '24px 24px', animationDuration: active ? '14s' : '24s' }}>
      <polygon
        points="24,5 43,24 24,43 5,24"
        fill="none"
        stroke="#ef4444"
        strokeWidth="1.15"
        opacity={active ? 0.92 : 0.56}
      />
      <rect
        x="13"
        y="13"
        width="22"
        height="22"
        rx="1.5"
        fill="none"
        stroke="#fecaca"
        strokeWidth="0.85"
        opacity={active ? 0.72 : 0.38}
      />
    </g>
    {/* Pulsing Blood-Ruby Core */}
    <polygon
      points="24,11 33,24 24,37 15,24"
      fill="url(#mu-abs-core)"
      stroke="#ffe4e6"
      strokeWidth="1.1"
      className="mu-t5-core-pulse"
    />
    <path
      d="M24 14 V34 M18 24 H30"
      stroke="#450a0a"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.72"
    />
    <circle cx="24" cy="24" r="3" fill="#fff1f2" />
  </svg>
);

const RollsBulkSigil: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
    <defs>
      <linearGradient id="mu-rb-die-a" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="55%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0369a1" />
      </linearGradient>
      <linearGradient id="mu-rb-die-b" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#bae6fd" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    {/* Kinetic Velocity Orbit Rings */}
    <g className="mu-spin-slow" style={{ transformOrigin: '24px 24px', animationDuration: active ? '11s' : '20s' }}>
      <circle
        cx="24"
        cy="24"
        r="20.5"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="1.1"
        strokeDasharray="10 5 2 5"
        opacity={active ? 0.94 : 0.56}
      />
    </g>
    <g className="mu-spin-reverse" style={{ transformOrigin: '24px 24px', animationDuration: active ? '9s' : '16s' }}>
      <circle
        cx="24"
        cy="24"
        r="16.5"
        fill="none"
        stroke="#e0f2fe"
        strokeWidth="0.9"
        strokeDasharray="4 6"
        opacity={active ? 0.72 : 0.42}
      />
    </g>
    {/* Twin Cascading Dice */}
    <g transform="rotate(-16 18 20)">
      <rect
        x="9"
        y="12"
        width="16"
        height="16"
        rx="3.2"
        fill="rgba(2,132,199,0.28)"
        stroke="url(#mu-rb-die-b)"
        strokeWidth="1.3"
      />
      <circle cx="14" cy="17" r="1.4" fill="#e0f2fe" />
      <circle cx="20" cy="23" r="1.4" fill="#e0f2fe" />
      <circle cx="17" cy="20" r="1.2" fill="#bae6fd" />
    </g>
    <g transform="rotate(12 29 28)" className="mu-t5-core-pulse">
      <rect
        x="21"
        y="19"
        width="17"
        height="17"
        rx="3.4"
        fill="rgba(7,89,133,0.72)"
        stroke="url(#mu-rb-die-a)"
        strokeWidth="1.5"
      />
      <circle cx="26" cy="24" r="1.45" fill="#f0f9ff" />
      <circle cx="33" cy="24" r="1.45" fill="#f0f9ff" />
      <circle cx="29.5" cy="27.5" r="1.6" fill="#ffffff" />
      <circle cx="26" cy="31" r="1.45" fill="#f0f9ff" />
      <circle cx="33" cy="31" r="1.45" fill="#f0f9ff" />
    </g>
  </svg>
);

const InfirmarySigil: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
    <defs>
      <radialGradient id="mu-inf-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(244,63,94,0.42)" />
        <stop offset="70%" stopColor="rgba(127,29,29,0.18)" />
        <stop offset="100%" stopColor="rgba(0,0,0,0)" />
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="21" fill="url(#mu-inf-halo)" />
    {/* Outer Glass Seal */}
    <circle
      cx="24"
      cy="24"
      r="19.5"
      fill="rgba(24,10,14,0.58)"
      stroke="#f1f5f9"
      strokeWidth="1.2"
      opacity={active ? 0.94 : 0.45}
    />
    <circle
      cx="24"
      cy="24"
      r="16.2"
      fill="none"
      stroke="#fb7185"
      strokeWidth="0.9"
      strokeDasharray="3 3"
      className="mu-spin-slow"
      style={{ transformOrigin: '24px 24px', animationDuration: active ? '16s' : '28s' }}
      opacity={active ? 0.88 : 0.52}
    />
    {/* Sanctuary Cross */}
    <g className="mu-t5-core-pulse">
      <path
        d="M24 10.5 V37.5 M10.5 24 H37.5"
        stroke="#e11d48"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M24 12.2 V35.8 M12.2 24 H35.8"
        stroke="#fff1f2"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle
        cx="24"
        cy="24"
        r="3.2"
        fill="#4c0519"
        stroke="#fecdd3"
        strokeWidth="1.1"
      />
    </g>
  </svg>
);

export const MytosisUpgradesPanel: React.FC<MytosisUpgradesPanelProps> = ({
  mytosis,
  evolutionTier = 0,
  passiveMcPercent,
  passiveMcRatePerSec,
  notation,
  infiniteCurrencies,
  onBuyEnchant,
  onBuyAbsoluteCells,
  onBuyTreeOfHeavens,
  onBuyAbsoluteEnchant,
  onBuyRollsBulk,
  onBuyInfirmary,
  onOpenTreeOfLife,
}) => {
  const [bursts, setBursts] = useState<{
    enchant: number;
    cells: number;
    heavens: number;
    absEnchant: number;
    rollsBulk: number;
    infirmary: number;
  }>({ enchant: 0, cells: 0, heavens: 0, absEnchant: 0, rollsBulk: 0, infirmary: 0 });

  const triggerBurst = (
    key: 'enchant' | 'cells' | 'heavens' | 'absEnchant' | 'rollsBulk' | 'infirmary'
  ) => {
    setBursts((prev) => ({ ...prev, [key]: prev[key] + 1 }));
  };

  const mc = mytosis.multicells;

  // 1) The Enchant (Lv 0..5)
  const enchantLv = mytosis.enchantLevel;
  const enchantMaxed = enchantLv >= ENCHANT_MAX_LEVEL;
  const enchantCost = getEnchantCost(enchantLv);
  const enchantCanBuyOne =
    !enchantMaxed && (infiniteCurrencies || gteBigNum(mc, enchantCost));
  const enchantMaxInfo = enchantMaxed
    ? { count: 0, totalCost: ZERO }
    : getEnchantBuyMax(enchantLv, mc, infiniteCurrencies);
  const enchantBonusTotal = enchantLv * ENCHANT_LEVELS_PER_TIER;
  const enchantActive = enchantLv > 0 || enchantCanBuyOne;

  // 2) Absolute Cells (Lv 0..10)
  const absLv = mytosis.absoluteCellsLevel;
  const absMaxed = absLv >= ABSOLUTE_CELLS_MAX_LEVEL;
  const absCost = getAbsoluteCellsCost(absLv);
  const absCanBuyOne =
    !absMaxed && (infiniteCurrencies || gteBigNum(mc, absCost));
  const absMaxInfo = absMaxed
    ? { count: 0, totalCost: ZERO }
    : getAbsoluteCellsBuyMax(absLv, mc, infiniteCurrencies);
  const absBonusTotal = absLv * ABSOLUTE_CELLS_LEVELS_PER_TIER;
  const absActive = absLv > 0 || absCanBuyOne;

  // 3) The Tree of Heavens (Lv 0..1)
  const heavensOwned = mytosis.treeOfHeavensUnlocked;
  const canBuyHeavens =
    !heavensOwned && (infiniteCurrencies || gteBigNum(mc, TREE_OF_HEAVENS_COST));
  const heavensActive = heavensOwned || canBuyHeavens;

  // 4) Tier 5: The Absolute Enchant (Lv 0..10)
  const absEnchantLv = mytosis.absoluteEnchantLevel ?? 0;
  const absEnchantMaxed = absEnchantLv >= ABSOLUTE_ENCHANT_MAX_LEVEL;
  const absEnchantCost = getAbsoluteEnchantCost(absEnchantLv);
  const absEnchantCanBuyOne =
    !absEnchantMaxed && (infiniteCurrencies || gteBigNum(mc, absEnchantCost));
  const absEnchantMaxInfo = absEnchantMaxed
    ? { count: 0, totalCost: ZERO }
    : getAbsoluteEnchantBuyMax(absEnchantLv, mc, infiniteCurrencies);
  const absEnchantBonusTotal = absEnchantLv * ABSOLUTE_ENCHANT_LEVELS_PER_TIER;
  const absEnchantActive = absEnchantLv > 0 || absEnchantCanBuyOne;

  // 5) Tier 5: Rolls Bulk (Lv 0..5)
  const rollsBulkLv = mytosis.rollsBulkLevel ?? 0;
  const rollsBulkMaxed = rollsBulkLv >= ROLLS_BULK_MAX_LEVEL;
  const rollsBulkCost = getRollsBulkCost(rollsBulkLv);
  const rollsBulkCanBuyOne =
    !rollsBulkMaxed && (infiniteCurrencies || gteBigNum(mc, rollsBulkCost));
  const rollsBulkMaxInfo = rollsBulkMaxed
    ? { count: 0, totalCost: ZERO }
    : getRollsBulkBuyMax(rollsBulkLv, mc, infiniteCurrencies);
  const rollsBulkExpNow = getRollsBulkExponent(rollsBulkLv);
  const rollsBulkRateNow = getRollsBulkPerSec(mytosis.runeForgerLevel, rollsBulkLv);
  const rollsBulkActive = rollsBulkLv > 0 || rollsBulkCanBuyOne;

  // 6) Tier 5: The Infirmary... (Lv 0..1)
  const infirmaryOwned = Boolean(mytosis.infirmaryUnlocked);
  const canBuyInfirmary =
    !infirmaryOwned && (infiniteCurrencies || gteBigNum(mc, INFIRMARY_COST));
  const infirmaryActive = infirmaryOwned || canBuyInfirmary;

  return (
    <section
      id="mytosis-upgrades-panel"
      aria-label="Mytosis Upgrades"
      className="mu-panel w-full max-w-[1060px] overflow-hidden rounded-2xl border border-[#c084fc]/32 p-3 text-[#f3ecf8] sm:p-3.5"
    >
      {/* Top hairline prism gleam */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-[#d946ef]/45 via-[#4ade80]/45 to-[#fde047]/65"
      />

      {/* Compact Header */}
      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-white/[0.08] pb-2">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h2 className="font-display text-[15px] font-bold tracking-tight text-[#f8f3ff] sm:text-base">
            Mytosis Upgrades
          </h2>
          <span className="text-[10.5px] text-[#b9a7c7]/78">
            Rune, Cell &amp; Canopy Ascensions
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 font-['JetBrains_Mono'] text-[10.5px] tabular-nums text-[#e9d5ff]/92">
          <span>{formatMatter(mc, notation)} MC</span>
          {passiveMcPercent > 0 && (
            <>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="text-[#fde047]">
                +{passiveMcPercent}%/s (+{formatMatter(passiveMcRatePerSec, notation)}/s)
              </span>
            </>
          )}
        </div>
      </div>

      {/* Compact Aesthetic Triptych */}
      <div className="relative z-10 mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-3">
        {/* 1) The Enchant */}
        <article
          className={`mu-card mu-card-enchant ${enchantActive ? 'mu-card-active' : ''} flex flex-col justify-between rounded-xl border p-2.5 transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-3 ${
            enchantMaxed
              ? 'border-[#e879f9]/80 shadow-[0_0_24px_rgba(217,70,239,0.28)]'
              : enchantCanBuyOne
                ? 'border-[#e879f9]/72 shadow-[0_0_20px_rgba(192,132,252,0.24)] hover:-translate-y-0.5'
                : 'border-[#a855f7]/28'
          }`}
        >
          {/* Floating Arcane Motes */}
          {enchantActive &&
            ENCHANT_MOTES.map((m, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="mu-mote pointer-events-none absolute bottom-2 z-0 rounded-full"
                style={{
                  left: m.left,
                  width: m.size,
                  height: m.size,
                  backgroundColor: m.color,
                  boxShadow: `0 0 8px ${m.color}`,
                  animationDelay: m.delay,
                  animationDuration: m.dur,
                }}
              />
            ))}

          {/* Purchase Burst */}
          {bursts.enchant > 0 && (
            <React.Fragment key={`eb-${bursts.enchant}`}>
              <span
                aria-hidden="true"
                className="mu-buy-burst-flash rounded-xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(240,171,252,0.5) 0%, transparent 70%)',
                }}
              />
              <span
                aria-hidden="true"
                className="mu-buy-burst-ring border-2 border-[#f5d0fe]"
                style={{ boxShadow: '0 0 24px #e879f9' }}
              />
            </React.Fragment>
          )}

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e879f9]/45 bg-[#2a123b]/80"
                  style={{
                    boxShadow: enchantActive
                      ? 'inset 0 1px 0 rgba(255,255,255,0.24), 0 0 16px rgba(217,70,239,0.34)'
                      : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                  }}
                >
                  <EnchantSigil active={enchantActive} />
                </div>
                <div className="min-w-0">
                  <h3
                    className={`truncate font-display text-[13.5px] font-bold tracking-tight ${
                      enchantActive ? 'mu-title-enchant' : 'text-[#f5d0fe]/85'
                    }`}
                  >
                    The Enchant
                  </h3>
                  <p className="truncate text-[10px] text-[#d8b4fe]/72">
                    +{ENCHANT_LEVELS_PER_TIER} max lv · roll to unlock
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[11px] font-bold tabular-nums text-[#f0abfc]">
                {enchantLv}/{ENCHANT_MAX_LEVEL}
              </span>
            </div>

            {/* 5-Crystal Pip Meter */}
            <div className="mt-2 flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: ENCHANT_MAX_LEVEL }).map((_, idx) => {
                const lit = idx < enchantLv;
                return (
                  <span
                    key={idx}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                      lit
                        ? 'bg-gradient-to-r from-[#c084fc] via-[#e879f9] to-[#fdf4ff] shadow-[0_0_8px_rgba(232,121,249,0.75)]'
                        : 'bg-white/[0.08]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-2 text-[10.5px]">
              <span className="text-[#c9b4d9]/75">Past Luminara</span>
              <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-[#f0abfc]">
                +{enchantBonusTotal} lv
                {!enchantMaxed && (
                  <span className="text-[#e9d5ff]/45">
                    {' '}
                    → +{enchantBonusTotal + ENCHANT_LEVELS_PER_TIER}
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="relative z-10 mt-2 space-y-1.5 border-t border-white/[0.08] pt-2">
            <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[10px] tabular-nums">
              <span className="text-[#c4b5cf]/72">
                {enchantMaxed ? 'Completed' : enchantCanBuyOne ? 'Ready' : 'Cost'}
              </span>
              <span className={enchantMaxed ? 'font-bold text-[#f0abfc]' : 'font-bold text-[#fae8ff]'}>
                {enchantMaxed ? 'MAXED' : `${formatMatter(enchantCost, notation)} MC`}
              </span>
            </div>

            {!enchantMaxed ? (
              <>
                <div className="h-1 w-full overflow-hidden rounded-full bg-black/50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9333ea] via-[#e879f9] to-[#fef08a] transition-[width] duration-200"
                    style={{
                      width: `${Math.round(getBigNumLogProgress(mc, enchantCost) * 100)}%`,
                    }}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!enchantCanBuyOne}
                    onClick={() => {
                      onBuyEnchant(false);
                      triggerBurst('enchant');
                    }}
                    className={`flex min-h-[30px] flex-1 items-center justify-center rounded-lg border px-2 font-['JetBrains_Mono'] text-[10.5px] font-bold whitespace-nowrap transition-[transform,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e879f9]/80 ${
                      enchantCanBuyOne
                        ? 'cursor-pointer border-[#e879f9]/80 bg-[#581c87]/90 text-[#fdf4ff] hover:bg-[#701a75] active:scale-[0.97]'
                        : 'cursor-not-allowed border-white/10 bg-black/30 text-[#d8b4fe]/38'
                    }`}
                  >
                    Buy +1
                  </button>
                  {enchantMaxInfo.count > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onBuyEnchant(true);
                        triggerBurst('enchant');
                      }}
                      className="flex min-h-[30px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#f5d0fe]/75 bg-[#86198f]/90 px-2.5 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#fdf4ff] whitespace-nowrap transition-[transform,background-color] duration-150 hover:bg-[#a21caf] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e879f9]/80"
                    >
                      Max +{enchantMaxInfo.count}
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flex min-h-[30px] items-center justify-center gap-1.5 rounded-lg border border-[#e879f9]/50 bg-[#3b154d]/60 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#f5d0fe]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Maxed
              </div>
            )}
          </div>
        </article>

        {/* 2) Absolute Cells */}
        <article
          className={`mu-card mu-card-cells ${absActive ? 'mu-card-active' : ''} flex flex-col justify-between rounded-xl border p-2.5 transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-3 ${
            absMaxed
              ? 'border-[#4ade80]/80 shadow-[0_0_24px_rgba(74,222,128,0.28)]'
              : absCanBuyOne
                ? 'border-[#86efac]/75 shadow-[0_0_20px_rgba(74,222,128,0.22)] hover:-translate-y-0.5'
                : 'border-[#22c55e]/28'
          }`}
        >
          {/* Floating Bioluminescent Spores */}
          {absActive &&
            CELL_MOTES.map((m, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="mu-mote pointer-events-none absolute bottom-2 z-0 rounded-full"
                style={{
                  left: m.left,
                  width: m.size,
                  height: m.size,
                  backgroundColor: m.color,
                  boxShadow: `0 0 8px ${m.color}`,
                  animationDelay: m.delay,
                  animationDuration: m.dur,
                }}
              />
            ))}

          {/* Purchase Burst */}
          {bursts.cells > 0 && (
            <React.Fragment key={`cb-${bursts.cells}`}>
              <span
                aria-hidden="true"
                className="mu-buy-burst-flash rounded-xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(134,239,172,0.48) 0%, transparent 70%)',
                }}
              />
              <span
                aria-hidden="true"
                className="mu-buy-burst-ring border-2 border-[#bef264]"
                style={{ boxShadow: '0 0 24px #4ade80' }}
              />
            </React.Fragment>
          )}

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#86efac]/45 bg-[#103820]/80"
                  style={{
                    boxShadow: absActive
                      ? 'inset 0 1px 0 rgba(255,255,255,0.22), 0 0 16px rgba(74,222,128,0.34)'
                      : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                  }}
                >
                  <AbsoluteCellsSigil active={absActive} />
                </div>
                <div className="min-w-0">
                  <h3
                    className={`truncate font-display text-[13.5px] font-bold tracking-tight ${
                      absActive ? 'mu-title-cells' : 'text-[#bbf7d0]/85'
                    }`}
                  >
                    Absolute Cells
                  </h3>
                  <p className="truncate text-[10px] text-[#bbf7d0]/72">
                    +{ABSOLUTE_CELLS_LEVELS_PER_TIER} cap · 3 Single Cell upgrades
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[11px] font-bold tabular-nums text-[#86efac]">
                {absLv}/{ABSOLUTE_CELLS_MAX_LEVEL}
              </span>
            </div>

            {/* 10-Segment Cellular Meter */}
            <div className="mt-2 flex items-center gap-0.5" aria-hidden="true">
              {Array.from({ length: ABSOLUTE_CELLS_MAX_LEVEL }).map((_, idx) => {
                const lit = idx < absLv;
                return (
                  <span
                    key={idx}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                      lit
                        ? 'bg-gradient-to-r from-[#22c55e] via-[#86efac] to-[#ecfccb] shadow-[0_0_7px_rgba(74,222,128,0.75)]'
                        : 'bg-white/[0.08]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-2 text-[10.5px]">
              <span className="text-[#a9c8b4]/75">Past Eternity</span>
              <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-[#86efac]">
                +{absBonusTotal} lv
                {!absMaxed && (
                  <span className="text-[#bbf7d0]/45">
                    {' '}
                    → +{absBonusTotal + ABSOLUTE_CELLS_LEVELS_PER_TIER}
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="relative z-10 mt-2 space-y-1.5 border-t border-white/[0.08] pt-2">
            <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[10px] tabular-nums">
              <span className="text-[#a9c8b4]/72">
                {absMaxed ? 'Completed' : absCanBuyOne ? 'Ready' : 'Cost'}
              </span>
              <span className={absMaxed ? 'font-bold text-[#86efac]' : 'font-bold text-[#ecfccb]'}>
                {absMaxed ? 'MAXED' : `${formatMatter(absCost, notation)} MC`}
              </span>
            </div>

            {!absMaxed ? (
              <>
                <div className="h-1 w-full overflow-hidden rounded-full bg-black/50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#16a34a] via-[#4ade80] to-[#d9f99d] transition-[width] duration-200"
                    style={{
                      width: `${Math.round(getBigNumLogProgress(mc, absCost) * 100)}%`,
                    }}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!absCanBuyOne}
                    onClick={() => {
                      onBuyAbsoluteCells(false);
                      triggerBurst('cells');
                    }}
                    className={`flex min-h-[30px] flex-1 items-center justify-center rounded-lg border px-2 font-['JetBrains_Mono'] text-[10.5px] font-bold whitespace-nowrap transition-[transform,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ade80]/80 ${
                      absCanBuyOne
                        ? 'cursor-pointer border-[#4ade80]/80 bg-[#166534]/90 text-[#f0fdf4] hover:bg-[#15803d] active:scale-[0.97]'
                        : 'cursor-not-allowed border-white/10 bg-black/30 text-[#bbf7d0]/38'
                    }`}
                  >
                    Buy +1
                  </button>
                  {absMaxInfo.count > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onBuyAbsoluteCells(true);
                        triggerBurst('cells');
                      }}
                      className="flex min-h-[30px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#bef264]/75 bg-[#3f6212]/92 px-2.5 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#fefce8] whitespace-nowrap transition-[transform,background-color] duration-150 hover:bg-[#4d7c0f] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ade80]/80"
                    >
                      Max +{absMaxInfo.count}
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flex min-h-[30px] items-center justify-center gap-1.5 rounded-lg border border-[#4ade80]/50 bg-[#14532d]/60 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#bbf7d0]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Maxed
              </div>
            )}
          </div>
        </article>

        {/* 3) The Tree of Heavens */}
        <article
          className={`mu-card mu-card-heavens ${heavensActive ? 'mu-card-active' : ''} flex flex-col justify-between rounded-xl border p-2.5 transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-3 ${
            heavensOwned
              ? 'border-[#fde047]/85 shadow-[0_0_28px_rgba(250,204,21,0.32)]'
              : canBuyHeavens
                ? 'border-[#fef08a]/85 shadow-[0_0_24px_rgba(253,224,71,0.28)] hover:-translate-y-0.5'
                : 'border-[#eab308]/30'
          }`}
        >
          {/* Rotating Golden God-Rays */}
          {heavensActive && <span aria-hidden="true" className="mu-godrays" />}

          {/* Floating Sunlit Pollen */}
          {heavensActive &&
            HEAVEN_MOTES.map((m, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="mu-mote pointer-events-none absolute bottom-2 z-0 rounded-full"
                style={{
                  left: m.left,
                  width: m.size,
                  height: m.size,
                  backgroundColor: m.color,
                  boxShadow: `0 0 9px ${m.color}`,
                  animationDelay: m.delay,
                  animationDuration: m.dur,
                }}
              />
            ))}

          {/* Purchase Burst */}
          {bursts.heavens > 0 && (
            <React.Fragment key={`hb-${bursts.heavens}`}>
              <span
                aria-hidden="true"
                className="mu-buy-burst-flash rounded-xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(254,240,138,0.6) 0%, transparent 72%)',
                }}
              />
              <span
                aria-hidden="true"
                className="mu-buy-burst-ring border-2 border-[#fffbeb]"
                style={{ boxShadow: '0 0 28px #fde047' }}
              />
            </React.Fragment>
          )}

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#fef08a]/55 bg-[#3e2b09]/80"
                  style={{
                    boxShadow: heavensActive
                      ? 'inset 0 1px 0 rgba(255,255,255,0.3), 0 0 18px rgba(253,224,71,0.4)'
                      : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                  }}
                >
                  <TreeOfHeavensSigil active={heavensActive} />
                </div>
                <div className="min-w-0">
                  <h3
                    className={`truncate font-display text-[13.5px] font-bold tracking-tight ${
                      heavensActive ? 'mu-title-heavens' : 'text-[#fef08a]/85'
                    }`}
                  >
                    The Tree of Heavens
                  </h3>
                  <p className="truncate text-[10px] text-[#fde68a]/76">
                    +50 old caps · 4 Heavenly trees
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[11px] font-bold tabular-nums text-[#fde047]">
                {heavensOwned ? '1/1' : '0/1'}
              </span>
            </div>

            {/* Golden Ascension Bar */}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${
                  heavensOwned
                    ? 'w-full bg-gradient-to-r from-[#ca8a04] via-[#fde047] to-[#fffbeb] shadow-[0_0_10px_rgba(253,224,71,0.8)]'
                    : 'bg-gradient-to-r from-[#854d0e] via-[#eab308] to-[#fef08a]'
                }`}
                style={{
                  width: heavensOwned
                    ? '100%'
                    : `${Math.round(getBigNumLogProgress(mc, TREE_OF_HEAVENS_COST) * 100)}%`,
                }}
              />
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-2 text-[10.5px]">
              <span className="truncate text-[#e6d5a3]/78">
                {heavensOwned ? 'Sovereign Bloom unlocked' : '+1% passive MC/s / lv'}
              </span>
              <span className="shrink-0 font-['JetBrains_Mono'] font-semibold tabular-nums text-[#fde047]">
                {heavensOwned
                  ? passiveMcPercent > 0
                    ? `+${passiveMcPercent}%/s`
                    : 'Active'
                  : 'Lv 28–43'}
              </span>
            </div>
          </div>

          <div className="relative z-10 mt-2 space-y-1.5 border-t border-white/[0.08] pt-2">
            <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[10px] tabular-nums">
              <span className="text-[#d6c9a5]/72">
                {heavensOwned ? 'Unlocked' : canBuyHeavens ? 'Ready' : 'Cost'}
              </span>
              <span className={heavensOwned ? 'font-bold text-[#fde047]' : 'font-bold text-[#fffbeb]'}>
                {heavensOwned ? 'OWNED' : `${formatMatter(TREE_OF_HEAVENS_COST, notation)} MC`}
              </span>
            </div>

            {!heavensOwned ? (
              <button
                type="button"
                disabled={!canBuyHeavens}
                onClick={() => {
                  onBuyTreeOfHeavens();
                  triggerBurst('heavens');
                }}
                className={`flex min-h-[30px] w-full items-center justify-center rounded-lg border px-3 font-['JetBrains_Mono'] text-[10.5px] font-bold whitespace-nowrap transition-[transform,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fde047]/80 ${
                  canBuyHeavens
                    ? 'cursor-pointer border-[#fef08a]/85 bg-gradient-to-r from-[#713f12] via-[#a16207] to-[#713f12] text-[#fffbeb] shadow-[0_0_16px_rgba(253,224,71,0.3)] hover:brightness-110 active:scale-[0.97]'
                    : 'cursor-not-allowed border-white/10 bg-black/30 text-[#fde68a]/38'
                }`}
              >
                Unlock
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenTreeOfLife}
                className="flex min-h-[30px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#fde047]/75 bg-gradient-to-r from-[#4b3309]/90 via-[#6b490c]/90 to-[#4b3309]/90 px-3 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#fefce8] whitespace-nowrap shadow-[0_0_14px_rgba(250,204,21,0.25)] transition-[transform,filter] duration-150 hover:brightness-115 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fde047]/80"
              >
                <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                Open Tree of Life
              </button>
            )}
          </div>
        </article>
      </div>

      {/* Tier 5 Evolution Row: Bespoke Relic, Vault & Sanctuary Cards (all spend Multicells / MC) */}
      {evolutionTier >= 5 && (
        <div className="relative z-10 mt-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
            <div className="flex items-baseline gap-2">
              <h3 className="font-display text-[12px] font-bold tracking-[0.12em] uppercase text-[#ffe4e6]/90">
                Tier V Ascension Relics
              </h3>
              <span className="text-[10.5px] text-[#cbd5e1]/65">
                Blood Seal · Velocity Vault · The Infirmary
              </span>
            </div>
            <span className="font-['JetBrains_Mono'] text-[10px] font-semibold tabular-nums text-[#fda4af]/85">
              Cost Currency: Multicells (MC)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {/* 4) The Absolute Enchant — Blood-Alchemical Forged Relic */}
            <article
              className={`mu-card mu-card-abs-enchant ${absEnchantActive ? 'mu-card-active' : ''} flex flex-col justify-between rounded-2xl border p-3.5 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                absEnchantMaxed
                  ? 'border-[#fda4af]/90 shadow-[0_14px_34px_rgba(0,0,0,0.65),0_0_30px_rgba(225,29,72,0.36)]'
                  : absEnchantCanBuyOne
                    ? 'border-[#fb7185]/85 shadow-[0_12px_28px_rgba(0,0,0,0.6),0_0_24px_rgba(220,38,38,0.28)] hover:-translate-y-0.5'
                    : 'border-[#991b1b]/52 shadow-[0_10px_24px_rgba(0,0,0,0.52)]'
              }`}
            >
              {/* Etched Corner Brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t-2 border-l-2 border-[#fb7185]/60" />
              <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t-2 border-r-2 border-[#fb7185]/60" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-[#dc2626]/55" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-[#dc2626]/55" />

              {/* Pulsing Crimson Aura Border */}
              <span
                aria-hidden="true"
                className="mu-t5-blood-border pointer-events-none absolute inset-0 rounded-2xl"
                style={{ opacity: absEnchantActive ? 0.95 : 0.55 }}
              />

              {/* Continuous Rising Crimson Ember Motes */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{ opacity: absEnchantActive ? 1 : 0.45 }}
              >
                {ABS_ENCHANT_EMBERS.map((m, idx) => (
                  <span
                    key={idx}
                    className="mu-t5-ember absolute bottom-2 rounded-full"
                    style={{
                      left: m.left,
                      width: m.size,
                      height: m.size,
                      backgroundColor: m.color,
                      boxShadow: `0 0 8px ${m.color}`,
                      animationDelay: m.delay,
                      animationDuration: absEnchantActive ? m.dur : '5.2s',
                    }}
                  />
                ))}
              </div>

              {bursts.absEnchant > 0 && (
                <React.Fragment key={`aeb-${bursts.absEnchant}`}>
                  <span
                    aria-hidden="true"
                    className="mu-buy-burst-flash rounded-2xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(248,113,113,0.5) 0%, transparent 70%)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="mu-buy-burst-ring border-2 border-[#fecaca]"
                    style={{ boxShadow: '0 0 26px #dc2626' }}
                  />
                </React.Fragment>
              )}

              <div className="relative z-10">
                <div className="flex items-start gap-3">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#fb7185]/55 bg-gradient-to-br from-[#4c0519]/92 via-[#2b050b]/95 to-[#120205] shadow-[inset_0_1px_0_rgba(255,228,230,0.35),0_0_20px_rgba(225,29,72,0.3)]">
                    <span
                      aria-hidden="true"
                      className="mu-t5-forge-halo pointer-events-none absolute -inset-1 rounded-[14px] opacity-60 blur-[5px]"
                    />
                    <div className="relative z-10 flex items-center justify-center">
                      <AbsoluteEnchantSigil active={absEnchantActive} />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-['JetBrains_Mono'] text-[9.5px] font-bold tracking-[0.16em] uppercase text-[#fda4af]/80">
                        Blood Seal
                      </span>
                      <span className="font-['JetBrains_Mono'] text-[13px] font-bold tabular-nums text-[#ffe4e6]">
                        {absEnchantLv}
                        <span className="text-[10px] font-medium text-[#fda4af]/60">
                          /{ABSOLUTE_ENCHANT_MAX_LEVEL}
                        </span>
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-[15px] font-black tracking-tight text-[#fff1f2]">
                      The Absolute Enchant
                    </h3>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-[#fecdd3]/78">
                      Forges +{ABSOLUTE_ENCHANT_LEVELS_PER_TIER.toLocaleString()} Sentiental cap per tier
                    </p>
                  </div>
                </div>

                {/* 10 Notched Forged-Ruby Seal Bars */}
                <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: ABSOLUTE_ENCHANT_MAX_LEVEL }).map((_, idx) => {
                    const filled = idx < absEnchantLv;
                    return (
                      <span
                        key={idx}
                        className={`h-2.5 flex-1 rounded-[3px] border transition-all duration-200 ${
                          filled
                            ? 'mu-t5-ruby-wave border-[#fecaca]/80 bg-gradient-to-t from-[#7f1d1d] via-[#ef4444] to-[#ffe4e6] shadow-[0_0_10px_rgba(244,63,94,0.72)]'
                            : 'border-[#7f1d1d]/40 bg-black/45'
                        }`}
                        style={filled ? { animationDelay: `${idx * 0.14}s` } : undefined}
                      />
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2 rounded-lg border border-[#fb7185]/22 bg-black/32 px-2.5 py-1.5 text-[10.5px]">
                  <span className="text-[#fecaca]/76">Sentiental Cap</span>
                  <span className="font-['JetBrains_Mono'] font-bold tabular-nums text-[#ffe4e6]">
                    +{absEnchantBonusTotal.toLocaleString()} lv
                    {!absEnchantMaxed && (
                      <span className="font-medium text-[#fda4af]/62">
                        {' '}→ +{(absEnchantBonusTotal + ABSOLUTE_ENCHANT_LEVELS_PER_TIER).toLocaleString()}
                      </span>
                    )}
                  </span>
                </div>
              </div>

              <div className="relative z-10 mt-3 space-y-2 border-t border-[#fb7185]/22 pt-2.5">
                <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[10.5px] tabular-nums">
                  <span className="text-[#fecaca]/72">
                    {absEnchantMaxed ? 'Seal Forged' : 'Multicells Cost'}
                  </span>
                  <span className="font-bold text-[#fff1f2]">
                    {absEnchantMaxed ? 'MAXED' : `${formatMatter(absEnchantCost, notation)} MC`}
                  </span>
                </div>
                {!absEnchantMaxed ? (
                  <>
                    <div className="h-1.5 w-full overflow-hidden rounded-full border border-[#7f1d1d]/50 bg-black/55">
                      <div
                        className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#7f1d1d] via-[#f43f5e] to-[#fff1f2] transition-[width] duration-200"
                        style={{
                          width: `${Math.round(getBigNumLogProgress(mc, absEnchantCost) * 100)}%`,
                        }}
                      >
                        <span aria-hidden="true" className="mu-t5-bar-shimmer absolute inset-y-0 left-0 w-1/2" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!absEnchantCanBuyOne}
                        onClick={() => {
                          onBuyAbsoluteEnchant(false);
                          triggerBurst('absEnchant');
                        }}
                        className={`flex min-h-[32px] flex-1 items-center justify-center rounded-lg border px-2 font-['JetBrains_Mono'] text-[10.5px] font-bold whitespace-nowrap transition-[transform,filter,background-color] duration-150 ${
                          absEnchantCanBuyOne
                            ? 'cursor-pointer border-[#fecdd3]/80 bg-gradient-to-r from-[#7f1d1d] via-[#be123c] to-[#7f1d1d] text-[#fff1f2] shadow-[0_0_14px_rgba(225,29,72,0.38)] hover:brightness-110 active:scale-[0.97]'
                            : 'cursor-not-allowed border-white/10 bg-black/38 text-[#fda4af]/38'
                        }`}
                      >
                        Buy +1
                      </button>
                      {absEnchantMaxInfo.count > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            onBuyAbsoluteEnchant(true);
                            triggerBurst('absEnchant');
                          }}
                          className="flex min-h-[32px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#ffe4e6]/80 bg-[#9f1239] px-2.5 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#fff1f2] whitespace-nowrap transition-[transform,background-color] duration-150 hover:bg-[#be123c] active:scale-[0.97]"
                        >
                          Max +{absEnchantMaxInfo.count}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-[32px] items-center justify-center gap-1.5 rounded-lg border border-[#fb7185]/60 bg-[#4c0519]/75 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#ffe4e6]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Absolute Seal Complete
                  </div>
                )}
              </div>
            </article>

            {/* 5) Rolls Bulk — Kinetic Hyper-Multiplier Vault */}
            <article
              className={`mu-card mu-card-rolls-bulk ${rollsBulkActive ? 'mu-card-active' : ''} flex flex-col justify-between rounded-2xl border p-3.5 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                rollsBulkMaxed
                  ? 'border-[#7dd3fc]/90 shadow-[0_14px_34px_rgba(0,0,0,0.65),0_0_30px_rgba(14,165,233,0.35)]'
                  : rollsBulkCanBuyOne
                    ? 'border-[#38bdf8]/85 shadow-[0_12px_28px_rgba(0,0,0,0.6),0_0_24px_rgba(56,189,248,0.28)] hover:-translate-y-0.5'
                    : 'border-[#0369a1]/48 shadow-[0_10px_24px_rgba(0,0,0,0.52)]'
              }`}
            >
              {/* Continuous Drifting Diagonal Velocity Streaks */}
              <span
                aria-hidden="true"
                className="mu-rolls-streaks pointer-events-none absolute inset-[-20%] z-0"
                style={{
                  opacity: rollsBulkActive ? 1 : 0.45,
                  animationDuration: rollsBulkActive ? '3.8s' : '6.8s',
                }}
              />

              {bursts.rollsBulk > 0 && (
                <React.Fragment key={`rbb-${bursts.rollsBulk}`}>
                  <span
                    aria-hidden="true"
                    className="mu-buy-burst-flash rounded-2xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(125,211,252,0.5) 0%, transparent 70%)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="mu-buy-burst-ring border-2 border-[#e0f2fe]"
                    style={{ boxShadow: '0 0 26px #38bdf8' }}
                  />
                </React.Fragment>
              )}

              <div className="relative z-10">
                <div className="flex items-start gap-3">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#7dd3fc]/55 bg-gradient-to-br from-[#0c4a6e]/92 via-[#082f49]/95 to-[#031320] shadow-[inset_0_1px_0_rgba(224,242,254,0.35),0_0_20px_rgba(56,189,248,0.3)]">
                    <span
                      aria-hidden="true"
                      className="mu-t5-radar-ping pointer-events-none absolute inset-0 rounded-xl border border-[#7dd3fc]/65"
                    />
                    <div className="relative z-10 flex items-center justify-center">
                      <RollsBulkSigil active={rollsBulkActive} />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-['JetBrains_Mono'] text-[9.5px] font-bold tracking-[0.16em] uppercase text-[#7dd3fc]/85">
                        Velocity Vault
                      </span>
                      <span className="font-['JetBrains_Mono'] text-[13px] font-bold tabular-nums text-[#e0f2fe]">
                        {rollsBulkLv}
                        <span className="text-[10px] font-medium text-[#7dd3fc]/62">
                          /{ROLLS_BULK_MAX_LEVEL}
                        </span>
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-[15px] font-black tracking-tight text-[#f0f9ff]">
                      Rolls Bulk
                    </h3>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-[#bae6fd]/78">
                      Raises all non-secret rune rolls to ^(level)
                    </p>
                  </div>
                </div>

                {/* 5 Labeled Power-Cell Towers (^1..^5) */}
                <div className="mt-3 grid grid-cols-5 gap-1.5" aria-hidden="true">
                  {Array.from({ length: ROLLS_BULK_MAX_LEVEL }).map((_, idx) => {
                    const filled = idx < rollsBulkLv;
                    return (
                      <div
                        key={idx}
                        className={`flex h-6 items-center justify-center rounded-md border font-['JetBrains_Mono'] text-[10px] font-bold transition-all duration-200 ${
                          filled
                            ? 'mu-t5-cell-wave border-[#e0f2fe]/80 bg-gradient-to-t from-[#0369a1] via-[#0ea5e9] to-[#7dd3fc] text-[#04111d] shadow-[0_0_12px_rgba(56,189,248,0.65)]'
                            : 'border-[#0c4a6e]/65 bg-black/45 text-[#38bdf8]/40'
                        }`}
                        style={filled ? { animationDelay: `${idx * 0.18}s` } : undefined}
                      >
                        ^{idx + 1}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2 rounded-lg border border-[#38bdf8]/24 bg-black/32 px-2.5 py-1.5 text-[10.5px]">
                  <span className="text-[#bae6fd]/76">Roll Speed</span>
                  <span className="font-['JetBrains_Mono'] font-bold tabular-nums text-[#7dd3fc]">
                    ^{rollsBulkExpNow}{' '}
                    <span className="text-[#e0f2fe]">
                      ({formatMatter(rollsBulkRateNow, notation)}/s)
                    </span>
                  </span>
                </div>
              </div>

              <div className="relative z-10 mt-3 space-y-2 border-t border-[#38bdf8]/24 pt-2.5">
                <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[10.5px] tabular-nums">
                  <span className="text-[#bae6fd]/72">
                    {rollsBulkMaxed ? 'Vault Overclocked' : 'Multicells Cost'}
                  </span>
                  <span className="font-bold text-[#f0f9ff]">
                    {rollsBulkMaxed ? 'MAXED' : `${formatMatter(rollsBulkCost, notation)} MC`}
                  </span>
                </div>
                {!rollsBulkMaxed ? (
                  <>
                    <div className="h-1.5 w-full overflow-hidden rounded-full border border-[#0c4a6e]/60 bg-black/55">
                      <div
                        className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#0369a1] via-[#38bdf8] to-[#f0f9ff] transition-[width] duration-200"
                        style={{
                          width: `${Math.round(getBigNumLogProgress(mc, rollsBulkCost) * 100)}%`,
                        }}
                      >
                        <span aria-hidden="true" className="mu-t5-bar-shimmer absolute inset-y-0 left-0 w-1/2" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!rollsBulkCanBuyOne}
                        onClick={() => {
                          onBuyRollsBulk(false);
                          triggerBurst('rollsBulk');
                        }}
                        className={`flex min-h-[32px] flex-1 items-center justify-center rounded-lg border px-2 font-['JetBrains_Mono'] text-[10.5px] font-bold whitespace-nowrap transition-[transform,filter,background-color] duration-150 ${
                          rollsBulkCanBuyOne
                            ? 'cursor-pointer border-[#bae6fd]/80 bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0369a1] text-[#f0f9ff] shadow-[0_0_14px_rgba(14,165,233,0.4)] hover:brightness-110 active:scale-[0.97]'
                            : 'cursor-not-allowed border-white/10 bg-black/38 text-[#7dd3fc]/38'
                        }`}
                      >
                        Buy +1
                      </button>
                      {rollsBulkMaxInfo.count > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            onBuyRollsBulk(true);
                            triggerBurst('rollsBulk');
                          }}
                          className="flex min-h-[32px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#e0f2fe]/80 bg-[#0284c7] px-2.5 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#f0f9ff] whitespace-nowrap transition-[transform,background-color] duration-150 hover:bg-[#0369a1] active:scale-[0.97]"
                        >
                          Max +{rollsBulkMaxInfo.count}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-[32px] items-center justify-center gap-1.5 rounded-lg border border-[#7dd3fc]/60 bg-[#082f49]/75 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#e0f2fe]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Overclocked ^5
                  </div>
                )}
              </div>
            </article>

            {/* 6) The Infirmary... — Sanctuary Bio-Archive & Ward */}
            <article
              className={`mu-card mu-card-infirmary ${infirmaryActive ? 'mu-card-active' : ''} flex flex-col justify-between rounded-2xl border p-3.5 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                infirmaryOwned
                  ? 'border-[#f1f5f9]/85 shadow-[0_14px_34px_rgba(0,0,0,0.65),0_0_30px_rgba(244,63,94,0.3)]'
                  : canBuyInfirmary
                    ? 'border-[#fecdd3]/85 shadow-[0_12px_28px_rgba(0,0,0,0.6),0_0_24px_rgba(225,29,72,0.28)] hover:-translate-y-0.5'
                    : 'border-[#881337]/48 shadow-[0_10px_24px_rgba(0,0,0,0.52)]'
              }`}
            >
              {/* Continuous Breathing Clinical Rose Glow */}
              <span
                aria-hidden="true"
                className="mu-t5-inf-breathe pointer-events-none absolute inset-0 z-0 rounded-2xl"
              />
              {bursts.infirmary > 0 && (
                <React.Fragment key={`inf-${bursts.infirmary}`}>
                  <span
                    aria-hidden="true"
                    className="mu-buy-burst-flash rounded-2xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(254,226,226,0.54) 0%, transparent 70%)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="mu-buy-burst-ring border-2 border-[#f8fafc]"
                    style={{ boxShadow: '0 0 28px #ef4444' }}
                  />
                </React.Fragment>
              )}

              <div className="relative z-10">
                <div className="flex items-start gap-3">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#f8fafc]/52 bg-gradient-to-br from-[#3f0d1b]/92 via-[#1c090e]/96 to-[#111014] shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_0_20px_rgba(244,63,94,0.28)]">
                    <span
                      aria-hidden="true"
                      className="mu-t5-heart-ring pointer-events-none absolute inset-0 rounded-xl border border-[#fda4af]/70"
                    />
                    <div className="relative z-10 flex items-center justify-center">
                      <InfirmarySigil active={infirmaryActive} />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-['JetBrains_Mono'] text-[9.5px] font-bold tracking-[0.16em] uppercase text-[#fecdd3]/82">
                        Bio-Archive
                      </span>
                      <span className="font-['JetBrains_Mono'] text-[13px] font-bold tabular-nums text-[#f8fafc]">
                        {infirmaryOwned ? '1' : '0'}
                        <span className="text-[10px] font-medium text-[#fecdd3]/62">
                          /1
                        </span>
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-[15px] font-black tracking-tight text-[#ffffff]">
                      The Infirmary...
                    </h3>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-[#f1f5f9]/78">
                      Admits 10 new Tree of Life ward branches
                    </p>
                  </div>
                </div>

                {/* Animated ECG Heartbeat Monitor Strip */}
                <div className="mt-3 overflow-hidden rounded-lg border border-[#f1f5f9]/18 bg-black/48 px-2 py-1">
                  <svg
                    viewBox="0 0 240 24"
                    className="h-5 w-full"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 12 H55 L64 12 L71 5 L79 20 L87 3 L95 16 L102 12 H155 L164 12 L171 6 L179 19 L187 4 L195 15 L202 12 H240"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M0 12 H55 L64 12 L71 5 L79 20 L87 3 L95 16 L102 12 H155 L164 12 L171 6 L179 19 L187 4 L195 15 L202 12 H240"
                      fill="none"
                      stroke={infirmaryOwned ? '#fda4af' : '#fb7185'}
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="mu-t5-ecg-line"
                      style={{
                        filter: 'drop-shadow(0 0 4px rgba(251,113,133,0.75))',
                        animationDuration: infirmaryActive ? '2.1s' : '3.4s',
                      }}
                    />
                  </svg>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2 rounded-lg border border-[#f8fafc]/18 bg-black/32 px-2.5 py-1.5 text-[10.5px]">
                  <span className="truncate text-[#e2e8f0]/78">
                    {infirmaryOwned ? '10 Ward Trees Open' : 'Tree Expansion'}
                  </span>
                  <span className="shrink-0 font-['JetBrains_Mono'] font-bold tabular-nums text-[#fecdd3]">
                    {infirmaryOwned ? 'UNLOCKED' : 'Lv 25–40'}
                  </span>
                </div>
              </div>

              <div className="relative z-10 mt-3 space-y-2 border-t border-[#f8fafc]/20 pt-2.5">
                <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[10.5px] tabular-nums">
                  <span className="text-[#e2e8f0]/72">
                    {infirmaryOwned ? 'Ward Admittance' : 'Multicells Cost'}
                  </span>
                  <span className="font-bold text-[#ffffff]">
                    {infirmaryOwned ? 'OWNED' : `${formatMatter(INFIRMARY_COST, notation)} MC`}
                  </span>
                </div>
                {!infirmaryOwned ? (
                  <>
                    <div className="h-1.5 w-full overflow-hidden rounded-full border border-[#f1f5f9]/25 bg-black/55">
                      <div
                        className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#881337] via-[#fb7185] to-[#f8fafc] transition-[width] duration-300"
                        style={{
                          width: `${Math.round(getBigNumLogProgress(mc, INFIRMARY_COST) * 100)}%`,
                        }}
                      >
                        <span aria-hidden="true" className="mu-t5-bar-shimmer absolute inset-y-0 left-0 w-1/2" />
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canBuyInfirmary}
                      onClick={() => {
                        onBuyInfirmary();
                        triggerBurst('infirmary');
                      }}
                      className={`flex min-h-[32px] w-full items-center justify-center rounded-lg border px-3 font-['JetBrains_Mono'] text-[10.5px] font-bold whitespace-nowrap transition-[transform,filter] duration-150 ${
                        canBuyInfirmary
                          ? 'cursor-pointer border-[#f8fafc]/85 bg-gradient-to-r from-[#881337] via-[#e11d48] to-[#881337] text-[#ffffff] shadow-[0_0_16px_rgba(244,63,94,0.42)] hover:brightness-110 active:scale-[0.97]'
                          : 'cursor-not-allowed border-white/10 bg-black/38 text-[#fecdd3]/38'
                      }`}
                    >
                      Unlock Infirmary
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenTreeOfLife}
                    className="flex min-h-[32px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#f8fafc]/75 bg-gradient-to-r from-[#3f0d1b]/95 via-[#9f1239]/92 to-[#3f0d1b]/95 px-3 font-['JetBrains_Mono'] text-[10.5px] font-bold text-[#ffffff] whitespace-nowrap shadow-[0_0_16px_rgba(244,63,94,0.28)] transition-[transform,filter] duration-150 hover:brightness-115 active:scale-[0.97]"
                  >
                    <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                    Open Tree of Life
                  </button>
                )}
              </div>
            </article>
          </div>
        </div>
      )}
    </section>
  );
};
