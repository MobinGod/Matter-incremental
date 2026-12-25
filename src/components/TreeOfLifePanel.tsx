import React, { useEffect, useMemo, useRef } from 'react';
import {
  Atom,
  Brain,
  Check,
  Crown,
  Dna,
  Flame,
  GitBranch,
  HeartPulse,
  Infinity as InfinityIcon,
  Leaf,
  Orbit,
  PlusSquare,
  ShieldAlert,
  Skull,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
  Syringe,
  Trees,
  X,
  Zap,
} from 'lucide-react';
import {
  type BigNum,
  fromNumber,
  gteBigNum,
  powBigNum,
} from '../utils/bignum';
import {
  TREE_BRANCH_DEFINITIONS,
  TREE_OF_LIFE_UPGRADES,
  type TreeBranchDefinition,
  type TreeBranchId,
  type TreeOfLifeLevels,
  type TreeOfLifeUpgradeId,
  computeTreeOfLifeBonuses,
  formatEtaSeconds,
  getBigNumLogProgress,
  getEffectiveTreeBranchMaxLevel,
  getTreeBranchBuyMax,
  getTreeBranchCost,
} from '../utils/chapter2';
import { formatMatter, type NotationMode } from '../utils/notation';

interface TreeOfLifePanelProps {
  singleCellOrganisms: BigNum;
  singleCellRatePerSec: BigNum;
  notation: NotationMode;
  treeOfLife: TreeOfLifeLevels;
  treeOfHeavensUnlocked?: boolean;
  infirmaryUnlocked?: boolean;
  evolutionTier?: number;
  isSealed?: boolean;
  infiniteCurrencies: boolean;
  onBuyUpgrade: (id: TreeOfLifeUpgradeId) => void;
  onBuyBranch: (id: TreeBranchId, levels: number) => void;
  onClose: () => void;
}

const BRANCH_ICONS: Record<
  TreeBranchId,
  React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  chloroplast: Leaf,
  mitosis: GitBranch,
  cytoplasm: Trees,
  symbiote: Zap,
  biosphere: Crown,
  dnaHelix: Dna,
  ribosome: Atom,
  mitochondria: Flame,
  neuron: Brain,
  extremophile: Skull,
  primordialApex: Sparkles,
  cosmicPhotosynthesis: Leaf,
  cellularSingularity: Orbit,
  genesisOmega: Sun,
  astralCanopy: Sparkles,
  empyreanSap: Zap,
  celestialRoot: Crown,
  sovereignBloom: Sun,
  triageSpire: PlusSquare,
  marrowConduit: HeartPulse,
  serumCanopy: Syringe,
  sutureRoots: GitBranch,
  vitalWard: ShieldAlert,
  plasmaAtrium: Flame,
  biopsyNexus: Stethoscope,
  quarantineVeil: Skull,
  panaceaHeart: HeartPulse,
  infirmaryApex: Crown,
  infinityRoot: InfinityIcon,
};

interface SvgLeafProps {
  leafRef?: (el: SVGGElement | null) => void;
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  fill: string;
  stroke: string;
  opacity?: number;
}

const SvgLeaf: React.FC<SvgLeafProps> = ({
  leafRef,
  x,
  y,
  rotate,
  scale = 1,
  fill,
  stroke,
  opacity = 0.9,
}) => (
  <g
    ref={leafRef}
    transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
    opacity={opacity}
  >
    <path
      d="M 0 0 C 5 -7, 13 -6, 18 0 C 13 6, 5 7, 0 0 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth="0.9"
    />
    <path d="M 1 0 L 15 0" stroke={stroke} strokeWidth="0.65" opacity="0.65" />
  </g>
);

interface LeafDescriptor {
  id: string;
  x: number;
  y: number;
  baseRotate: number;
  scale: number;
  targetId: TreeBranchId;
  side: -1 | 1;
  phase: number;
  isCrown?: boolean;
}

interface LeafPhysicsState {
  angle: number;
  vel: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
}

// Living World-Tree canvas dimensions (1040 x 980 base; +280 for Heavens; +580 for Infirmary; +230 for Tier 6 Infinity)
const CANVAS_W = 1040;
const BASE_CANVAS_H = 980;
const HEAVENS_SHIFT_Y = 280;
const INFIRMARY_SHIFT_Y = 580;
const INFINITY_SHIFT_Y = 230;

const BASE_NODE_POS: Record<TreeBranchId, { x: number; y: number }> = {
  // Root Row -> Core 5 Branches (y = 720)
  chloroplast: { x: 112, y: 720 },
  mitosis: { x: 316, y: 720 },
  biosphere: { x: 520, y: 720 },
  cytoplasm: { x: 724, y: 720 },
  symbiote: { x: 928, y: 720 },
  // Mid Endgame Canopy (y = 588)
  dnaHelix: { x: 168, y: 588 },
  ribosome: { x: 520, y: 588 },
  mitochondria: { x: 872, y: 588 },
  // Upper Endgame Canopy (y = 456)
  neuron: { x: 274, y: 456 },
  extremophile: { x: 766, y: 456 },
  // Previous Endgame Crown (y = 330)
  primordialApex: { x: 520, y: 330 },
  // 3 Final Upgrade Trees (y = 204 & Final Sun-Crown Apex y = 74)
  cosmicPhotosynthesis: { x: 298, y: 204 },
  cellularSingularity: { x: 742, y: 204 },
  genesisOmega: { x: 520, y: 74 },
  // 4 Heavenly Upgrade Trees (only shown when Tree of Heavens is unlocked, in sky tier above Omega)
  astralCanopy: { x: 192, y: -64 },
  empyreanSap: { x: 520, y: -64 },
  celestialRoot: { x: 848, y: -64 },
  sovereignBloom: { x: 520, y: -202 },
  // 10 Infirmary Upgrade Trees (above Sovereign Bloom)
  triageSpire: { x: 116, y: -356 },
  marrowConduit: { x: 386, y: -356 },
  serumCanopy: { x: 654, y: -356 },
  sutureRoots: { x: 924, y: -356 },
  vitalWard: { x: 200, y: -492 },
  plasmaAtrium: { x: 520, y: -492 },
  biopsyNexus: { x: 840, y: -492 },
  quarantineVeil: { x: 328, y: -628 },
  panaceaHeart: { x: 712, y: -628 },
  infirmaryApex: { x: 520, y: -764 },
  // Evolution Tier 6 Infinity Root (actual y is computed dynamically above highest visible tier)
  infinityRoot: { x: 520, y: -990 },
};

const BASE_ROOT_POS = { x: 520, y: 896 };

interface BranchEdge {
  from: { x: number; y: number };
  to: { x: number; y: number };
  targetId: TreeBranchId;
  width: number;
  controlXOffset?: number;
  isHeavenly?: boolean;
  isInfirmary?: boolean;
}

const BASE_BRANCH_EDGES: ReadonlyArray<BranchEdge> = [
  // Trunk -> Core 5
  { from: { x: 520, y: 858 }, to: BASE_NODE_POS.chloroplast, targetId: 'chloroplast', width: 5.5, controlXOffset: -45 },
  { from: { x: 520, y: 844 }, to: BASE_NODE_POS.mitosis, targetId: 'mitosis', width: 5.5, controlXOffset: -20 },
  { from: { x: 520, y: 858 }, to: BASE_NODE_POS.biosphere, targetId: 'biosphere', width: 7 },
  { from: { x: 520, y: 844 }, to: BASE_NODE_POS.cytoplasm, targetId: 'cytoplasm', width: 5.5, controlXOffset: 20 },
  { from: { x: 520, y: 858 }, to: BASE_NODE_POS.symbiote, targetId: 'symbiote', width: 5.5, controlXOffset: 45 },
  // Core -> Mid Endgame Canopy
  { from: BASE_NODE_POS.chloroplast, to: BASE_NODE_POS.dnaHelix, targetId: 'dnaHelix', width: 4.5 },
  { from: BASE_NODE_POS.mitosis, to: BASE_NODE_POS.dnaHelix, targetId: 'dnaHelix', width: 3.5 },
  { from: BASE_NODE_POS.biosphere, to: BASE_NODE_POS.ribosome, targetId: 'ribosome', width: 5.5 },
  { from: BASE_NODE_POS.cytoplasm, to: BASE_NODE_POS.mitochondria, targetId: 'mitochondria', width: 3.5 },
  { from: BASE_NODE_POS.symbiote, to: BASE_NODE_POS.mitochondria, targetId: 'mitochondria', width: 4.5 },
  // Mid -> Upper Endgame Canopy
  { from: BASE_NODE_POS.dnaHelix, to: BASE_NODE_POS.neuron, targetId: 'neuron', width: 4.5 },
  { from: BASE_NODE_POS.ribosome, to: BASE_NODE_POS.neuron, targetId: 'neuron', width: 4.0 },
  { from: BASE_NODE_POS.ribosome, to: BASE_NODE_POS.extremophile, targetId: 'extremophile', width: 4.0 },
  { from: BASE_NODE_POS.mitochondria, to: BASE_NODE_POS.extremophile, targetId: 'extremophile', width: 4.5 },
  // Upper -> Apex Crown
  { from: BASE_NODE_POS.neuron, to: BASE_NODE_POS.primordialApex, targetId: 'primordialApex', width: 5.0 },
  { from: BASE_NODE_POS.extremophile, to: BASE_NODE_POS.primordialApex, targetId: 'primordialApex', width: 5.0 },
  // Apex Crown -> 3 Final Trees
  { from: BASE_NODE_POS.primordialApex, to: BASE_NODE_POS.cosmicPhotosynthesis, targetId: 'cosmicPhotosynthesis', width: 5.2, controlXOffset: -26 },
  { from: BASE_NODE_POS.primordialApex, to: BASE_NODE_POS.cellularSingularity, targetId: 'cellularSingularity', width: 5.2, controlXOffset: 26 },
  { from: BASE_NODE_POS.cosmicPhotosynthesis, to: BASE_NODE_POS.genesisOmega, targetId: 'genesisOmega', width: 5.6, controlXOffset: -22 },
  { from: BASE_NODE_POS.cellularSingularity, to: BASE_NODE_POS.genesisOmega, targetId: 'genesisOmega', width: 5.6, controlXOffset: 22 },
  // Final Crown -> 4 Heavenly Trees
  { from: BASE_NODE_POS.genesisOmega, to: BASE_NODE_POS.astralCanopy, targetId: 'astralCanopy', width: 5.0, controlXOffset: -42, isHeavenly: true },
  { from: BASE_NODE_POS.genesisOmega, to: BASE_NODE_POS.empyreanSap, targetId: 'empyreanSap', width: 5.4, isHeavenly: true },
  { from: BASE_NODE_POS.genesisOmega, to: BASE_NODE_POS.celestialRoot, targetId: 'celestialRoot', width: 5.0, controlXOffset: 42, isHeavenly: true },
  { from: BASE_NODE_POS.astralCanopy, to: BASE_NODE_POS.sovereignBloom, targetId: 'sovereignBloom', width: 5.4, controlXOffset: -28, isHeavenly: true },
  { from: BASE_NODE_POS.empyreanSap, to: BASE_NODE_POS.sovereignBloom, targetId: 'sovereignBloom', width: 5.8, isHeavenly: true },
  { from: BASE_NODE_POS.celestialRoot, to: BASE_NODE_POS.sovereignBloom, targetId: 'sovereignBloom', width: 5.4, controlXOffset: 28, isHeavenly: true },
  // Sovereign Bloom -> 10 Infirmary Wards
  { from: BASE_NODE_POS.sovereignBloom, to: BASE_NODE_POS.triageSpire, targetId: 'triageSpire', width: 4.5, controlXOffset: -60, isInfirmary: true },
  { from: BASE_NODE_POS.sovereignBloom, to: BASE_NODE_POS.marrowConduit, targetId: 'marrowConduit', width: 4.8, controlXOffset: -18, isInfirmary: true },
  { from: BASE_NODE_POS.sovereignBloom, to: BASE_NODE_POS.serumCanopy, targetId: 'serumCanopy', width: 4.8, controlXOffset: 18, isInfirmary: true },
  { from: BASE_NODE_POS.sovereignBloom, to: BASE_NODE_POS.sutureRoots, targetId: 'sutureRoots', width: 4.5, controlXOffset: 60, isInfirmary: true },
  { from: BASE_NODE_POS.triageSpire, to: BASE_NODE_POS.vitalWard, targetId: 'vitalWard', width: 4.2, isInfirmary: true },
  { from: BASE_NODE_POS.marrowConduit, to: BASE_NODE_POS.vitalWard, targetId: 'vitalWard', width: 4.0, isInfirmary: true },
  { from: BASE_NODE_POS.marrowConduit, to: BASE_NODE_POS.plasmaAtrium, targetId: 'plasmaAtrium', width: 4.5, isInfirmary: true },
  { from: BASE_NODE_POS.serumCanopy, to: BASE_NODE_POS.plasmaAtrium, targetId: 'plasmaAtrium', width: 4.5, isInfirmary: true },
  { from: BASE_NODE_POS.serumCanopy, to: BASE_NODE_POS.biopsyNexus, targetId: 'biopsyNexus', width: 4.0, isInfirmary: true },
  { from: BASE_NODE_POS.sutureRoots, to: BASE_NODE_POS.biopsyNexus, targetId: 'biopsyNexus', width: 4.2, isInfirmary: true },
  { from: BASE_NODE_POS.vitalWard, to: BASE_NODE_POS.quarantineVeil, targetId: 'quarantineVeil', width: 4.6, isInfirmary: true },
  { from: BASE_NODE_POS.plasmaAtrium, to: BASE_NODE_POS.quarantineVeil, targetId: 'quarantineVeil', width: 4.2, isInfirmary: true },
  { from: BASE_NODE_POS.plasmaAtrium, to: BASE_NODE_POS.panaceaHeart, targetId: 'panaceaHeart', width: 4.2, isInfirmary: true },
  { from: BASE_NODE_POS.biopsyNexus, to: BASE_NODE_POS.panaceaHeart, targetId: 'panaceaHeart', width: 4.6, isInfirmary: true },
  { from: BASE_NODE_POS.quarantineVeil, to: BASE_NODE_POS.infirmaryApex, targetId: 'infirmaryApex', width: 5.2, controlXOffset: -24, isInfirmary: true },
  { from: BASE_NODE_POS.panaceaHeart, to: BASE_NODE_POS.infirmaryApex, targetId: 'infirmaryApex', width: 5.2, controlXOffset: 24, isInfirmary: true },
];

export const TreeOfLifePanel: React.FC<TreeOfLifePanelProps> = ({
  singleCellOrganisms,
  singleCellRatePerSec,
  notation,
  treeOfLife,
  treeOfHeavensUnlocked = false,
  infirmaryUnlocked = false,
  evolutionTier = 1,
  isSealed = false,
  infiniteCurrencies,
  onBuyUpgrade,
  onBuyBranch,
  onClose,
}) => {
  const isTier6 = evolutionTier >= 6 && !isSealed;
  const showInfinityNode = isTier6 || (treeOfLife.branches.infinityRoot ?? 0) >= 1;
  const baseShiftY = infirmaryUnlocked
    ? HEAVENS_SHIFT_Y + INFIRMARY_SHIFT_Y
    : treeOfHeavensUnlocked
      ? HEAVENS_SHIFT_Y
      : 0;
  const shiftY = baseShiftY + (showInfinityNode ? INFINITY_SHIFT_Y : 0);
  const CANVAS_H = BASE_CANVAS_H + shiftY;
  const infinityAnchorBase = infirmaryUnlocked
    ? BASE_NODE_POS.infirmaryApex
    : treeOfHeavensUnlocked
      ? BASE_NODE_POS.sovereignBloom
      : BASE_NODE_POS.genesisOmega;
  const infinityNodeY = infinityAnchorBase.y + shiftY - 196;
  const NODE_POS = useMemo(() => {
    const out = {} as Record<TreeBranchId, { x: number; y: number }>;
    for (const k of Object.keys(BASE_NODE_POS) as TreeBranchId[]) {
      out[k] = { x: BASE_NODE_POS[k].x, y: BASE_NODE_POS[k].y + shiftY };
    }
    out.infinityRoot = { x: 520, y: infinityNodeY };
    return out;
  }, [shiftY, infinityNodeY]);
  const ROOT_POS = useMemo(
    () => ({ x: BASE_ROOT_POS.x, y: BASE_ROOT_POS.y + shiftY }),
    [shiftY]
  );
  const BRANCH_EDGES = useMemo(
    () =>
      BASE_BRANCH_EDGES.filter(
        (e) =>
          (!e.isHeavenly || treeOfHeavensUnlocked) &&
          (!e.isInfirmary || infirmaryUnlocked)
      ).map((e) => ({
        ...e,
        from: { x: e.from.x, y: e.from.y + shiftY },
        to: { x: e.to.x, y: e.to.y + shiftY },
      })),
    [shiftY, treeOfHeavensUnlocked, infirmaryUnlocked]
  );
  const visibleBranches = useMemo(
    () =>
      TREE_BRANCH_DEFINITIONS.filter(
        (b) =>
          (!b.isHeavenly || treeOfHeavensUnlocked) &&
          (!b.isInfirmary || infirmaryUnlocked) &&
          (!b.isInfinity || showInfinityNode)
      ),
    [treeOfHeavensUnlocked, infirmaryUnlocked, showInfinityNode]
  );
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leafRefs = useRef<Array<SVGGElement | null>>([]);
  const pointerRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    active: boolean;
  }>({ x: -9999, y: -9999, vx: 0, vy: 0, active: false });

  const leaves = useMemo<LeafDescriptor[]>(() => {
    const list: LeafDescriptor[] = [];
    BRANCH_EDGES.forEach((edge, idx) => {
      const midX = (edge.from.x + edge.to.x) / 2 + (edge.controlXOffset ?? 0);
      const midY = (edge.from.y + edge.to.y) / 2;
      const leafX = 0.25 * edge.from.x + 0.5 * midX + 0.25 * edge.to.x;
      const leafY = 0.25 * edge.from.y + 0.5 * midY + 0.25 * edge.to.y;
      const angle =
        (Math.atan2(edge.to.y - edge.from.y, edge.to.x - edge.from.x) * 180) /
        Math.PI;
      list.push({
        id: `${edge.targetId}-${idx}-a`,
        x: leafX - 6,
        y: leafY,
        baseRotate: angle - 55,
        scale: 0.86,
        targetId: edge.targetId,
        side: -1,
        phase: idx * 1.13,
      });
      list.push({
        id: `${edge.targetId}-${idx}-b`,
        x: leafX + 6,
        y: leafY,
        baseRotate: angle + 55,
        scale: 0.82,
        targetId: edge.targetId,
        side: 1,
        phase: idx * 1.13 + 2.4,
      });
    });
    // Crown leaves flanking Omega Biosphere / Sovereign Bloom
    list.push({
      id: 'crown-left',
      x: 410,
      y: 78 + shiftY,
      baseRotate: -158,
      scale: 1.08,
      targetId: 'genesisOmega',
      side: -1,
      phase: 0.7,
      isCrown: true,
    });
    list.push({
      id: 'crown-right',
      x: 630,
      y: 78 + shiftY,
      baseRotate: -22,
      scale: 1.08,
      targetId: 'genesisOmega',
      side: 1,
      phase: 3.1,
      isCrown: true,
    });
    return list;
  }, [BRANCH_EDGES, shiftY]);

  // 60fps damped spring physics so leaves swish smoothly whenever the mouse passes near them
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const states: LeafPhysicsState[] = leaves.map(() => ({
      angle: 0,
      vel: 0,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    const breezeRadius = 112;
    const springK = 78;
    const damping = 5.8;
    const posK = 105;
    const posDamp = 8.2;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now * 0.001;
      const ptr = pointerRef.current;

      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];
        const st = states[i];
        const el = leafRefs.current[i];

        // Gentle organic ambient sway so the canopy breathes softly
        const ambient =
          Math.sin(tSec * 1.45 + leaf.phase) * 2.4 +
          Math.sin(tSec * 0.72 + leaf.phase * 1.7) * 1.2;

        if (ptr.active) {
          const rx = leaf.x + st.dx - ptr.x;
          const ry = leaf.y + st.dy - ptr.y;
          const dist = Math.hypot(rx, ry);
          if (dist < breezeRadius) {
            const falloff = 1 - dist / breezeRadius;
            const smoothFalloff = falloff * falloff;
            const speed = Math.hypot(ptr.vx, ptr.vy);
            // Push away from cursor + swirl from cursor motion
            const nx = dist > 0.001 ? rx / dist : leaf.side;
            const ny = dist > 0.001 ? ry / dist : -1;
            const swipeTorque =
              (ptr.vx * ny - ptr.vy * nx) * 0.28 +
              ptr.vx * 0.14 * leaf.side;
            const proximityFlutter =
              Math.sin(tSec * 9.5 + leaf.phase) * 95 * smoothFalloff;
            const pushAngle =
              (swipeTorque + (nx * 140 + proximityFlutter)) *
              smoothFalloff *
              (1 + Math.min(1.6, speed * 0.0012));

            st.vel += pushAngle * dt * 11;
            st.vx += (ptr.vx * 0.032 + nx * 18) * smoothFalloff * dt * 14;
            st.vy += (ptr.vy * 0.032 + ny * 18) * smoothFalloff * dt * 14;
          }
        }

        // Clamp impulse extremes so leaves never spin wildly
        st.vel = Math.max(-280, Math.min(280, st.vel));

        // Damped harmonic spring toward ambient angle
        const accel = -springK * st.angle - damping * st.vel;
        st.vel += accel * dt;
        st.angle += st.vel * dt;

        // Soft positional breeze drift
        const ax = -posK * st.dx - posDamp * st.vx;
        const ay = -posK * st.dy - posDamp * st.vy;
        st.vx += ax * dt;
        st.vy += ay * dt;
        st.dx = Math.max(-7, Math.min(7, st.dx + st.vx * dt));
        st.dy = Math.max(-7, Math.min(7, st.dy + st.vy * dt));

        if (el) {
          const finalX = leaf.x + st.dx;
          const finalY = leaf.y + st.dy;
          const finalRot = leaf.baseRotate + ambient + st.angle;
          el.setAttribute(
            'transform',
            `translate(${finalX.toFixed(2)} ${finalY.toFixed(2)}) rotate(${finalRot.toFixed(2)}) scale(${leaf.scale})`
          );
        }
      }

      // Decay cursor velocity smoothly so breeze trails off gently
      ptr.vx *= Math.pow(0.06, dt);
      ptr.vy *= Math.pow(0.06, dt);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [leaves]);

  const handleTreePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    const prev = pointerRef.current;
    if (prev.active) {
      const dx = Math.max(-80, Math.min(80, x - prev.x));
      const dy = Math.max(-80, Math.min(80, y - prev.y));
      prev.vx = prev.vx * 0.45 + dx * 28;
      prev.vy = prev.vy * 0.45 + dy * 28;
    } else {
      prev.vx = 0;
      prev.vy = 0;
    }
    prev.x = x;
    prev.y = y;
    prev.active = true;
  };

  const handleTreePointerLeave = () => {
    pointerRef.current.active = false;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const bonuses = computeTreeOfLifeBonuses(
    treeOfLife,
    treeOfHeavensUnlocked,
    infirmaryUnlocked
  );

  const branchById = (id: TreeBranchId) =>
    TREE_BRANCH_DEFINITIONS.find((b) => b.id === id)!;

  const branchActive = (id: TreeBranchId) => {
    const raw = treeOfLife.branches[id] ?? 0;
    return Number.isFinite(raw) && raw > 0;
  };
  const branchColor = (id: TreeBranchId, activeAlpha: string, idleAlpha: string) => {
    const active = branchActive(id);
    const hex = branchById(id).accentHex;
    return active ? `${hex}${activeAlpha}` : `#4c5b37${idleAlpha}`;
  };

  const renderBranchNode = (def: TreeBranchDefinition) => {
    const Icon = BRANCH_ICONS[def.id];
    const effectiveMax = getEffectiveTreeBranchMaxLevel(def, treeOfHeavensUnlocked);
    const rawLevel = treeOfLife.branches[def.id] ?? 0;
    const level =
      Number.isFinite(rawLevel) && rawLevel > 0 ? Math.floor(rawLevel) : 0;
    const isMaxed = level >= effectiveMax;
    const nextCost = getTreeBranchCost(def, level);
    const canAfford =
      !isMaxed && (infiniteCurrencies || gteBigNum(singleCellOrganisms, nextCost));
    const maxBuy = isMaxed
      ? { levels: 0, totalCost: fromNumber(0) }
      : getTreeBranchBuyMax(
          def,
          level,
          singleCellOrganisms,
          infiniteCurrencies,
          effectiveMax
        );
    const pct = Math.round((level / effectiveMax) * 100);
    const pos = NODE_POS[def.id];

    const currentCellMult =
      def.cellMultPerLevel !== 1
        ? formatMatter(powBigNum(fromNumber(def.cellMultPerLevel), level), notation)
        : null;
    const currentExpBonus =
      def.cellExpPerLevel > 0 ? `+${(def.cellExpPerLevel * level).toFixed(2)}` : null;

    let currentCh1Text = '';
    if (
      def.id === 'chloroplast' ||
      def.id === 'dnaHelix' ||
      def.id === 'cosmicPhotosynthesis' ||
      def.id === 'cellularSingularity' ||
      def.id === 'genesisOmega' ||
      def.id === 'astralCanopy'
    ) {
      currentCh1Text = `${formatMatter(powBigNum(def.matterMultPerLevel, level), notation)}x Mat`;
    } else if (
      def.id === 'mitosis' ||
      def.id === 'ribosome' ||
      def.id === 'empyreanSap'
    ) {
      currentCh1Text = `${formatMatter(powBigNum(fromNumber(def.atomMultPerLevel), level), notation)}x Atom`;
    } else if (def.id === 'cytoplasm' || def.id === 'mitochondria') {
      currentCh1Text = `${formatMatter(powBigNum(fromNumber(def.protonMultPerLevel), level), notation)}x P/N`;
    } else if (def.id === 'symbiote' || def.id === 'neuron') {
      currentCh1Text = `${formatMatter(powBigNum(fromNumber(def.electronMultPerLevel), level), notation)}x E`;
    } else if (def.id === 'sovereignBloom') {
      currentCh1Text = `+${level}% MC/s`;
    } else if (def.id === 'infirmaryApex') {
      currentCh1Text = `+${level * 2}% MC/s`;
    } else if (def.isInfirmary) {
      currentCh1Text = `${formatMatter(powBigNum(def.matterMultPerLevel, level), notation)}x ALL`;
    } else {
      currentCh1Text = `${formatMatter(powBigNum(fromNumber(def.atomMultPerLevel), level), notation)}x Ch.1`;
    }

    const isHeavenly = Boolean(def.isHeavenly);
    const isInfirmary = Boolean(def.isInfirmary);
    const isInfinity = Boolean(def.isInfinity);
    const isAscendedOld =
      !isHeavenly && !isInfirmary && !isInfinity && treeOfHeavensUnlocked && level > def.maxLevel;
    const bonusLevels = isAscendedOld ? level - def.maxLevel : 0;

    if (isInfinity) {
      return (
        <div
          key={def.id}
          style={{
            left: `${(pos.x / CANVAS_W) * 100}%`,
            top: `${(pos.y / CANVAS_H) * 100}%`,
            transform: 'translate(-50%, -50%)',
          }}
          className={`tol-infinity-node-card absolute z-20 flex w-[274px] flex-col rounded-xl border p-3 text-left ${
            isMaxed
              ? 'border-[#fef08a] shadow-[0_0_42px_rgba(253,224,71,0.58),inset_0_1px_0_rgba(255,255,255,0.45)]'
              : canAfford
                ? 'border-[#fde047] shadow-[0_0_34px_rgba(245,158,11,0.52),inset_0_1px_0_rgba(255,251,235,0.38)]'
                : 'border-amber-400/55 shadow-[0_0_24px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(253,224,71,0.2)]'
          }`}
        >
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#fef08a]/75 bg-black/70 text-[#fef08a] shadow-[0_0_14px_rgba(253,224,71,0.55)]">
                <Icon className="h-4 w-4" aria-hidden={true} />
              </span>
              <div className="min-w-0">
                <h3 className="tol-infinity-node-title truncate text-[12px] font-black tracking-[0.06em] uppercase">
                  {def.name}
                </h3>
                <p className="text-[9px] tracking-[0.1em] text-amber-200/70 uppercase">
                  {isSealed ? 'Permanently Unlocked · Never Resets' : 'Manual purchase only · No Autotree'}
                </p>
              </div>
            </div>
            <span className="shrink-0 font-['JetBrains_Mono'] text-[10px] font-bold tabular-nums text-[#fef08a]">
              {level}/{effectiveMax}
            </span>
          </div>

          <p className="relative z-10 mt-2 text-[10px] leading-snug text-amber-50/88">
            {isSealed
              ? 'Sealed in permanent resonance. The fracture has healed, and these roots endure through every reset.'
              : 'Sever the dark-energy roots choking the heavens to awaken the Button of Infinity.'}
          </p>

          <div className="relative z-10 mt-2.5 flex items-center justify-between gap-2 border-t border-amber-300/25 pt-2">
            <span className="font-['JetBrains_Mono'] text-[10.5px] font-bold tabular-nums text-[#fef08a]">
              {isMaxed ? 'AWAKENED' : formatMatter(nextCost, notation)}
            </span>
            {isMaxed ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#fef08a]/70 bg-amber-500/20 px-2 py-0.5 font-['JetBrains_Mono'] text-[9.5px] font-bold text-[#fefce8]">
                <Check className="h-3 w-3" aria-hidden="true" />
                OWNED
              </span>
            ) : (
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onBuyBranch(def.id, 1)}
                className={`rounded-md border px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-bold tracking-wider uppercase transition-[filter,transform] ${
                  canAfford
                    ? 'cursor-pointer border-[#fef08a] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-black shadow-[0_0_18px_rgba(253,224,71,0.65)] hover:brightness-110 active:scale-[0.97]'
                    : 'cursor-not-allowed border-amber-200/20 bg-black/55 text-stone-500'
                }`}
              >
                Buy
              </button>
            )}
          </div>
          {!isMaxed && (
            <div className="relative z-10 mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-zinc-900 via-amber-500 to-[#fef9c3] transition-[width] duration-200"
                style={{
                  width: `${Math.round(
                    getBigNumLogProgress(singleCellOrganisms, nextCost) * 100
                  )}%`,
                }}
              />
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        key={def.id}
        style={{
          left: `${(pos.x / CANVAS_W) * 100}%`,
          top: `${(pos.y / CANVAS_H) * 100}%`,
          transform: 'translate(-50%, -50%)',
          borderColor: isMaxed
            ? `${def.accentHex}dd`
            : isHeavenly
              ? `${def.accentHex}9c`
              : isAscendedOld
                ? 'rgba(253, 224, 71, 0.78)'
                : canAfford
                  ? `${def.accentHex}a8`
                  : def.isEndgame
                    ? `${def.accentHex}38`
                    : 'rgba(110, 102, 92, 0.48)',
          boxShadow: isMaxed
            ? `inset 0 1px 0 rgba(255,255,255,0.24), 0 0 24px ${def.accentHex}4d`
            : isHeavenly
              ? `inset 0 1px 0 rgba(255,251,235,0.26), 0 8px 20px rgba(0,0,0,0.68), 0 0 22px ${def.accentHex}36`
              : canAfford
                ? `inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 20px rgba(0,0,0,0.68), 0 0 16px ${def.accentHex}2a`
                : 'inset 0 1px 0 rgba(255,255,255,0.05), 0 6px 16px rgba(0,0,0,0.6)',
        }}
        className={`absolute z-10 flex w-[172px] flex-col rounded-xl border p-1.5 text-left transition-[border-color,box-shadow,filter] duration-150 ${
          isHeavenly
            ? 'heavens-branch-card hover:brightness-110'
            : isAscendedOld
              ? 'heavens-ascended-branch bg-gradient-to-br from-[#2a2713]/96 via-[#1d1c10]/96 to-[#131009]/97'
              : isMaxed
                ? 'bg-gradient-to-br from-[#253218]/96 via-[#1a2210]/96 to-[#120e09]/97'
                : canAfford
                  ? 'bg-gradient-to-br from-[#223416]/95 via-[#1f1a11]/95 to-[#120d09]/97 hover:brightness-110'
                  : def.isEndgame
                    ? 'bg-gradient-to-br from-[#19131c]/95 to-[#0f0b10]/96 opacity-94'
                    : 'bg-gradient-to-br from-[#191510]/94 to-[#100c08]/95 opacity-92'
        }`}
      >
        <div className="relative z-10 flex items-center justify-between gap-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border bg-black/45"
              style={{
                borderColor: `${def.accentHex}75`,
                color: def.accentHex,
                boxShadow: isHeavenly ? `0 0 8px ${def.accentHex}55` : undefined,
              }}
            >
              <Icon className="h-2.5 w-2.5" aria-hidden={true} />
            </span>
            <h3
              className={`truncate text-[10px] font-bold tracking-wide ${
                isHeavenly ? 'mu-title-heavens' : 'text-amber-50'
              }`}
            >
              {def.name}
            </h3>
          </div>
          <span
            className="shrink-0 font-['JetBrains_Mono'] text-[8.5px] font-bold tabular-nums"
            style={{
              color: isMaxed
                ? def.accentHex
                : isAscendedOld
                  ? '#fde047'
                  : '#d6d3d1',
            }}
          >
            {level}/{effectiveMax}
            {isAscendedOld && (
              <span className="ml-0.5 text-[#fef08a]">(+{bonusLevels})</span>
            )}
          </span>
        </div>

        {/* Thin growth progress bar */}
        <div className="relative z-10 mt-1 h-1 w-full overflow-hidden rounded-full bg-black/50">
          <div
            className="h-full rounded-full transition-[width] duration-200"
            style={{
              width: `${pct}%`,
              background: `linear-gradient(90deg, ${def.accentHex}88, ${def.accentHex})`,
            }}
          />
        </div>

        {/* Compact boost readouts */}
        <div className="relative z-10 mt-1 space-y-0.5 text-[9px] leading-tight">
          <div className="flex items-baseline justify-between gap-1">
            <span className="truncate text-[#d9f99d]/80">{def.cellEffectText}</span>
            <span className="shrink-0 font-['JetBrains_Mono'] font-semibold tabular-nums text-[#ecfccb]">
              {currentCellMult ? `${currentCellMult}x` : ''}
              {currentExpBonus ? ` ${currentExpBonus}` : ''}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="truncate text-amber-100/60">{def.ch1EffectText}</span>
            <span
              className="shrink-0 font-['JetBrains_Mono'] font-semibold tabular-nums"
              style={{ color: def.accentHex }}
            >
              {currentCh1Text}
            </span>
          </div>
        </div>

        {/* Price + tiny Buy / Max controls */}
        <div className="relative z-10 mt-1.5 flex items-center justify-between gap-1 border-t border-white/10 pt-1">
          <span className="font-['JetBrains_Mono'] text-[9px] font-bold tabular-nums text-amber-100/85">
            {isMaxed ? 'MAXED' : formatMatter(nextCost, notation)}
          </span>
          {!isMaxed ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onBuyBranch(def.id, 1)}
                className={`min-h-[20px] rounded-md border px-1.5 font-['JetBrains_Mono'] text-[9px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#a3e635] ${
                  canAfford
                    ? 'cursor-pointer border-[#a3e635]/70 bg-[#2f4b14]/90 text-[#ecfccb] hover:bg-[#3f6212]'
                    : 'cursor-not-allowed border-white/10 bg-black/30 text-stone-500'
                }`}
              >
                +1
              </button>
              {maxBuy.levels > 1 && (
                <button
                  type="button"
                  onClick={() => onBuyBranch(def.id, maxBuy.levels)}
                  className="min-h-[20px] cursor-pointer rounded-md border border-[#bef264]/70 bg-[#4d7c0f]/85 px-1.5 font-['JetBrains_Mono'] text-[9px] font-bold text-[#fefce8] transition-colors hover:bg-[#65a30d] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#a3e635] whitespace-nowrap"
                >
                  +{maxBuy.levels}
                </button>
              )}
            </div>
          ) : (
            <Check
              className="h-3.5 w-3.5"
              style={{ color: def.accentHex }}
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tree-of-life-title"
      className="fixed inset-0 z-[55] flex items-center justify-center bg-[#090503]/84 p-2.5 backdrop-blur-md sm:p-4"
      onClick={onClose}
    >
      <section
        onClick={(e) => e.stopPropagation()}
        className={`tree-of-life-panel relative flex max-h-[94vh] w-full max-w-[1100px] flex-col overflow-hidden rounded-2xl border p-3 text-amber-50 sm:p-4 ${
          isTier6
            ? 'tol-tier6-cracked border-amber-400/55 shadow-[inset_0_1px_0_rgba(255,251,235,0.22),0_32px_96px_rgba(0,0,0,0.96),0_0_72px_rgba(253,224,71,0.22)]'
            : 'border-[#84a95a]/38 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_32px_84px_rgba(0,0,0,0.92),0_0_56px_rgba(63,98,18,0.22)]'
        }`}
      >
        {/* Evolution Tier 6: Cracked-in-half jagged central fissure + golden sparkling light + glitch scanline */}
        {isTier6 && (
          <>
            <div
              aria-hidden="true"
              className="tol-tier6-glitch-overlay pointer-events-none absolute inset-0 z-30"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 800"
              preserveAspectRatio="none"
              className="tol-tier6-fissure pointer-events-none absolute inset-0 z-20 h-full w-full"
            >
              <defs>
                <linearGradient id="tol-fissure-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.95" />
                  <stop offset="40%" stopColor="#fde047" stopOpacity="0.72" />
                  <stop offset="76%" stopColor="#f59e0b" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#050308" stopOpacity="0.85" />
                </linearGradient>
              </defs>
              {/* Soft golden light bleeding out of the crack */}
              <path
                d="M 500 0 L 486 82 L 516 164 L 478 248 L 519 332 L 484 420 L 518 510 L 482 598 L 512 694 L 496 800"
                fill="none"
                stroke="rgba(253, 224, 71, 0.34)"
                strokeWidth="26"
                strokeLinejoin="bevel"
                className="tol-fissure-bleed"
              />
              {/* Dark broken gap down the middle */}
              <path
                d="M 497 0 L 483 82 L 513 164 L 475 248 L 516 332 L 481 420 L 515 510 L 479 598 L 509 694 L 493 800 L 503 800 L 519 694 L 489 598 L 525 510 L 491 420 L 526 332 L 485 248 L 523 164 L 493 82 L 507 0 Z"
                fill="#040206"
                opacity="0.72"
              />
              {/* Jagged glowing fracture line */}
              <path
                d="M 500 0 L 486 82 L 516 164 L 478 248 L 519 332 L 484 420 L 518 510 L 482 598 L 512 694 L 496 800"
                fill="none"
                stroke="url(#tol-fissure-gold)"
                strokeWidth="2.8"
                strokeLinejoin="bevel"
              />
              {/* Secondary splinter fractures */}
              <path d="M 486 82 L 424 128 L 386 122" fill="none" stroke="rgba(254,240,138,0.5)" strokeWidth="1.4" />
              <path d="M 516 164 L 584 202 L 622 192" fill="none" stroke="rgba(254,240,138,0.46)" strokeWidth="1.4" />
              <path d="M 478 248 L 414 294" fill="none" stroke="rgba(254,240,138,0.38)" strokeWidth="1.2" />
              <path d="M 519 332 L 592 384" fill="none" stroke="rgba(254,240,138,0.38)" strokeWidth="1.2" />
              <path d="M 482 598 L 426 646" fill="none" stroke="rgba(168,85,247,0.32)" strokeWidth="1.2" />
              <path d="M 512 694 L 574 736" fill="none" stroke="rgba(20,10,30,0.75)" strokeWidth="1.5" />
            </svg>
          </>
        )}

        {/* Compact Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-amber-200/[0.1] pb-2.5">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                isTier6
                  ? 'border-amber-300/75 bg-black/70 text-[#fef08a] shadow-[0_0_16px_rgba(253,224,71,0.4)]'
                  : 'border-[#9ec96a]/45 bg-[#2a3b18]/75 text-[#d9f99d] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]'
              }`}
            >
              <Sprout className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="tree-of-life-title"
                className={`font-display text-sm font-bold tracking-wide sm:text-[15px] ${
                  isTier6 ? 'tol-tier6-glitch-title text-[#fef9c3]' : 'text-amber-50'
                }`}
              >
                The Upgrade Tree of Life
              </h2>
              <p className="font-['JetBrains_Mono'] text-[10.5px] text-[#c7e69b]/90 tabular-nums">
                {formatMatter(singleCellOrganisms, notation)} single cells{' '}
                <span className="text-amber-200/60">
                  (+{formatMatter(singleCellRatePerSec, notation)}/s)
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade tree of life"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-amber-200/[0.14] bg-black/35 text-amber-200/80 transition-colors hover:border-amber-200/35 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3c96e]/80"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Living World-Tree Canvas */}
        <div className="relative z-10 flex-1 overflow-auto py-1.5">
          <div
            className="relative mx-auto"
            style={{ width: `${CANVAS_W}px`, height: `${CANVAS_H}px` }}
            onPointerMove={handleTreePointerMove}
            onPointerLeave={handleTreePointerLeave}
          >
            <svg
              ref={svgRef}
              aria-hidden="true"
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <radialGradient id="heavens-sky-grad" cx="50%" cy="22%" r="60%">
                  <stop offset="0%" stopColor="rgba(255, 248, 200, 0.22)" />
                  <stop offset="48%" stopColor="rgba(250, 204, 21, 0.08)" />
                  <stop offset="100%" stopColor="rgba(250, 204, 21, 0)" />
                </radialGradient>
                <linearGradient id="heavens-vein-grad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#d97706" />
                  <stop offset="50%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#fffbeb" />
                </linearGradient>
              </defs>

              {/* Soft canopy glow behind upper crown */}
              <ellipse cx="520" cy={490 + shiftY} rx="450" ry="260" fill="rgba(77, 124, 15, 0.08)" />
              <ellipse cx="520" cy={180 + shiftY} rx="340" ry="150" fill="rgba(250, 204, 21, 0.06)" />
              <ellipse cx="520" cy={84 + shiftY} rx="190" ry="70" fill="rgba(253, 224, 71, 0.09)" />

              {/* Evolution Tier 6: Golden Sparkling Infinity Tree + Corrupting Black Dark Energy Roots of Heavens */}
              {isTier6 && (
                <g>
                  <defs>
                    <radialGradient id="tol-inf-gold-aura" cx="50%" cy="50%" r="55%">
                      <stop offset="0%" stopColor="rgba(254, 249, 195, 0.42)" />
                      <stop offset="38%" stopColor="rgba(250, 204, 21, 0.22)" />
                      <stop offset="72%" stopColor="rgba(180, 83, 9, 0.08)" />
                      <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                    </radialGradient>
                    <linearGradient id="tol-corrupt-root-grad" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#020103" />
                      <stop offset="34%" stopColor="#09040d" />
                      <stop offset="62%" stopColor="#b45309" />
                      <stop offset="86%" stopColor="#fde047" />
                      <stop offset="100%" stopColor="#fffbeb" />
                    </linearGradient>
                  </defs>

                  {/* Golden sparkling canopy revealed through the crack */}
                  <ellipse
                    cx="520"
                    cy={infinityNodeY}
                    rx="420"
                    ry="135"
                    fill="url(#tol-inf-gold-aura)"
                    className="tol-gold-pulse"
                  />

                  {/* Golden Roots of Heavens connecting upward to Infinity, corrupting to black dark energy at their base */}
                  {[
                    `M 520 ${infinityAnchorBase.y + shiftY} C 430 ${infinityAnchorBase.y + shiftY - 68}, 410 ${infinityNodeY + 92}, 520 ${infinityNodeY + 34}`,
                    `M 520 ${infinityAnchorBase.y + shiftY} C 610 ${infinityAnchorBase.y + shiftY - 68}, 630 ${infinityNodeY + 92}, 520 ${infinityNodeY + 34}`,
                    `M 520 ${infinityAnchorBase.y + shiftY} L 520 ${infinityNodeY + 34}`,
                  ].map((d, i) => (
                    <g key={`inf-root-${i}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke="#030106"
                        strokeWidth={i === 2 ? 12 : 8.5}
                        strokeLinecap="round"
                        opacity="0.92"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="url(#tol-corrupt-root-grad)"
                        strokeWidth={i === 2 ? 6.5 : 4.2}
                        strokeLinecap="round"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="#fef9c3"
                        strokeWidth={i === 2 ? 2.4 : 1.6}
                        strokeLinecap="round"
                        className="tol-golden-sap-flow"
                      />
                    </g>
                  ))}

                  {/* Animated dark-energy corruption tendrils radiating from the base of the roots */}
                  <g className="tol-dark-corrupt-pulse">
                    <ellipse
                      cx="520"
                      cy={infinityAnchorBase.y + shiftY}
                      rx="116"
                      ry="34"
                      fill="rgba(5, 2, 10, 0.85)"
                    />
                    {[
                      `M 520 ${infinityAnchorBase.y + shiftY} Q 456 ${infinityAnchorBase.y + shiftY - 12} 418 ${infinityAnchorBase.y + shiftY + 18}`,
                      `M 520 ${infinityAnchorBase.y + shiftY} Q 584 ${infinityAnchorBase.y + shiftY - 14} 624 ${infinityAnchorBase.y + shiftY + 16}`,
                      `M 520 ${infinityAnchorBase.y + shiftY} Q 492 ${infinityAnchorBase.y + shiftY - 38} 458 ${infinityAnchorBase.y + shiftY - 52}`,
                      `M 520 ${infinityAnchorBase.y + shiftY} Q 548 ${infinityAnchorBase.y + shiftY - 36} 584 ${infinityAnchorBase.y + shiftY - 48}`,
                    ].map((td, idx) => (
                      <path
                        key={`corrupt-tendril-${idx}`}
                        d={td}
                        fill="none"
                        stroke="#050209"
                        strokeWidth="6"
                        strokeLinecap="round"
                        className="tol-corrupt-tendril"
                        style={{ animationDelay: `${idx * 0.45}s` }}
                      />
                    ))}
                  </g>

                  {/* Sparkling golden stars swirling around the Infinity canopy */}
                  {[
                    { x: 240, y: infinityNodeY - 18, s: 7, d: '0s' },
                    { x: 318, y: infinityNodeY + 34, s: 5, d: '0.7s' },
                    { x: 392, y: infinityNodeY - 54, s: 6, d: '1.3s' },
                    { x: 650, y: infinityNodeY - 52, s: 6.5, d: '0.4s' },
                    { x: 726, y: infinityNodeY + 36, s: 5, d: '1.1s' },
                    { x: 804, y: infinityNodeY - 14, s: 7, d: '1.8s' },
                    { x: 472, y: infinityNodeY - 76, s: 5.5, d: '0.9s' },
                    { x: 572, y: infinityNodeY - 74, s: 5.5, d: '1.5s' },
                  ].map((sp, idx) => (
                    <path
                      key={`inf-spark-${idx}`}
                      className="tol-gold-sparkle"
                      style={{
                        transformOrigin: `${sp.x}px ${sp.y}px`,
                        animationDelay: sp.d,
                      }}
                      d={`M ${sp.x} ${sp.y - sp.s} L ${sp.x + sp.s * 0.25} ${sp.y - sp.s * 0.25} L ${sp.x + sp.s} ${sp.y} L ${sp.x + sp.s * 0.25} ${sp.y + sp.s * 0.25} L ${sp.x} ${sp.y + sp.s} L ${sp.x - sp.s * 0.25} ${sp.y + sp.s * 0.25} L ${sp.x - sp.s} ${sp.y} L ${sp.x - sp.s * 0.25} ${sp.y - sp.s * 0.25} Z`}
                      fill="#fef08a"
                    />
                  ))}
                </g>
              )}

              {/* Clean golden connector when Infinity is permanently sealed */}
              {!isTier6 && showInfinityNode && (
                <g>
                  {[
                    `M 520 ${infinityAnchorBase.y + shiftY} C 455 ${infinityAnchorBase.y + shiftY - 64}, 445 ${infinityNodeY + 86}, 520 ${infinityNodeY + 34}`,
                    `M 520 ${infinityAnchorBase.y + shiftY} C 585 ${infinityAnchorBase.y + shiftY - 64}, 595 ${infinityNodeY + 86}, 520 ${infinityNodeY + 34}`,
                    `M 520 ${infinityAnchorBase.y + shiftY} L 520 ${infinityNodeY + 34}`,
                  ].map((d, i) => (
                    <path
                      key={`sealed-inf-root-${i}`}
                      d={d}
                      fill="none"
                      stroke={i === 2 ? '#fde047' : '#d97706'}
                      strokeWidth={i === 2 ? 3.2 : 2.2}
                      strokeLinecap="round"
                      opacity="0.72"
                    />
                  ))}
                </g>
              )}

              {/* Celestial Sanctuary Tier (visible when The Tree of Heavens is unlocked) */}
              {treeOfHeavensUnlocked && (
                <g>
                  <ellipse cx="520" cy={128 + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0)} rx="500" ry="190" fill="url(#heavens-sky-grad)" />
                  {/* Subtle gilded horizon arc separating classic crown from Heavens */}
                  <path
                    d={`M 110 ${294 + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0)} Q 520 ${268 + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0)} 930 ${294 + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0)}`}
                    fill="none"
                    stroke="rgba(253, 224, 71, 0.28)"
                    strokeWidth="1.2"
                    strokeDasharray="6 8"
                  />
                  {/* Rotating celestial sunburst halo behind Sovereign Bloom */}
                  <g className="heavens-halo-spin" style={{ transformOrigin: `520px ${78 + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0)}px` }}>
                    {Array.from({ length: 16 }).map((_, idx) => {
                      const angle = (idx * 360) / 16;
                      const cyHalo = 78 + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0);
                      return (
                        <line
                          key={idx}
                          x1="520"
                          y1={cyHalo}
                          x2={520 + Math.cos((angle * Math.PI) / 180) * 145}
                          y2={cyHalo + Math.sin((angle * Math.PI) / 180) * 145}
                          stroke={idx % 2 === 0 ? 'rgba(254, 240, 138, 0.14)' : 'rgba(255, 255, 255, 0.08)'}
                          strokeWidth={idx % 2 === 0 ? '2.2' : '1.1'}
                          strokeLinecap="round"
                        />
                      );
                    })}
                    <circle
                      cx="520"
                      cy={78 + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0)}
                      r="108"
                      fill="none"
                      stroke="rgba(253, 224, 71, 0.26)"
                      strokeWidth="1.1"
                      strokeDasharray="4 6"
                    />
                  </g>
                  {/* Twinkling sky stars */}
                  {[
                    { x: 118, y: 122, s: 5, d: '0s' },
                    { x: 318, y: 66, s: 4, d: '0.8s' },
                    { x: 724, y: 68, s: 4.5, d: '1.6s' },
                    { x: 924, y: 126, s: 5, d: '0.4s' },
                    { x: 244, y: 268, s: 3.5, d: '2.1s' },
                    { x: 798, y: 266, s: 3.5, d: '1.2s' },
                  ].map((st, idx) => {
                    const sy = st.y + (infirmaryUnlocked ? INFIRMARY_SHIFT_Y : 0) + (showInfinityNode ? INFINITY_SHIFT_Y : 0);
                    return (
                      <path
                        key={idx}
                        className="heavens-twinkle"
                        style={{
                          transformOrigin: `${st.x}px ${sy}px`,
                          animationDelay: st.d,
                        }}
                        d={`M ${st.x} ${sy - st.s} L ${st.x + st.s * 0.26} ${sy - st.s * 0.26} L ${st.x + st.s} ${sy} L ${st.x + st.s * 0.26} ${sy + st.s * 0.26} L ${st.x} ${sy + st.s} L ${st.x - st.s * 0.26} ${sy + st.s * 0.26} L ${st.x - st.s} ${sy} L ${st.x - st.s * 0.26} ${sy - st.s * 0.26} Z`}
                        fill="#fef9c3"
                      />
                    );
                  })}
                </g>
              )}

              {/* Infirmary Sanctuary Backdrop (visible when The Infirmary... is unlocked) */}
              {infirmaryUnlocked && (
                <g>
                  <ellipse cx="520" cy={290 + (showInfinityNode ? INFINITY_SHIFT_Y : 0)} rx="510" ry="270" fill="rgba(127, 29, 29, 0.14)" />
                  <ellipse cx="520" cy={110 + (showInfinityNode ? INFINITY_SHIFT_Y : 0)} rx="220" ry="100" fill="rgba(248, 113, 113, 0.10)" />
                  <path
                    d={`M 80 ${572 + (showInfinityNode ? INFINITY_SHIFT_Y : 0)} Q 520 ${546 + (showInfinityNode ? INFINITY_SHIFT_Y : 0)} 960 ${572 + (showInfinityNode ? INFINITY_SHIFT_Y : 0)}`}
                    fill="none"
                    stroke="rgba(248, 113, 113, 0.34)"
                    strokeWidth="1.2"
                    strokeDasharray="6 8"
                  />
                </g>
              )}

              {/* Earthy root flares under root node (corrupted darker on Tier 6) */}
              <path d={`M 510 ${928 + shiftY} Q 465 ${952 + shiftY} 418 ${970 + shiftY}`} fill="none" stroke={isTier6 ? '#120817' : '#5c3f26'} strokeWidth="5.5" strokeLinecap="round" opacity={isTier6 ? '0.92' : '0.62'} />
              <path d={`M 530 ${928 + shiftY} Q 575 ${952 + shiftY} 622 ${970 + shiftY}`} fill="none" stroke={isTier6 ? '#120817' : '#5c3f26'} strokeWidth="5.5" strokeLinecap="round" opacity={isTier6 ? '0.92' : '0.62'} />
              <path d={`M 520 ${932 + shiftY} Q 508 ${956 + shiftY} 496 ${974 + shiftY}`} fill="none" stroke={isTier6 ? '#050209' : '#4a311d'} strokeWidth="4" strokeLinecap="round" opacity={isTier6 ? '0.95' : '0.55'} />

              {/* Curved living branches + inner glowing sap vein (+ flowing golden pulse in Heavens) */}
              {BRANCH_EDGES.map((edge, idx) => {
                const midX = (edge.from.x + edge.to.x) / 2 + (edge.controlXOffset ?? 0);
                const midY = (edge.from.y + edge.to.y) / 2;
                const d = `M ${edge.from.x} ${edge.from.y} Q ${midX} ${midY} ${edge.to.x} ${edge.to.y}`;
                return (
                  <g key={`${edge.targetId}-${idx}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={edge.isHeavenly ? '#6b4914' : '#5a3d24'}
                      strokeWidth={edge.width + 2.5}
                      strokeLinecap="round"
                      opacity={edge.isHeavenly ? '0.78' : '0.88'}
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={
                        edge.isHeavenly
                          ? 'url(#heavens-vein-grad)'
                          : branchColor(edge.targetId, 'cc', '77')
                      }
                      strokeWidth={edge.width - 1.5}
                      strokeLinecap="round"
                    />
                    {edge.isHeavenly && (
                      <path
                        d={d}
                        fill="none"
                        stroke="#fffbeb"
                        strokeWidth={Math.max(1.5, edge.width - 3)}
                        strokeLinecap="round"
                        opacity="0.82"
                        className="heavens-sap-flow"
                      />
                    )}
                  </g>
                );
              })}

              {/* Interactive breeze-responsive veined leaves */}
              {leaves.map((leaf, i) => {
                const active = branchActive(leaf.targetId);
                const hex = branchById(leaf.targetId).accentHex;
                const fill = leaf.isCrown
                  ? active
                    ? '#facc15'
                    : '#3f3b1e'
                  : active
                    ? hex
                    : leaf.side < 0
                      ? '#2d401e'
                      : '#273819';
                const stroke = leaf.isCrown
                  ? active
                    ? '#fef9c3'
                    : '#6d663a'
                  : active
                    ? leaf.side < 0
                      ? '#fefce8'
                      : '#ecfccb'
                    : leaf.side < 0
                      ? '#586e42'
                      : '#4e633b';
                const opacity = leaf.isCrown
                  ? active
                    ? 0.95
                    : 0.48
                  : active
                    ? leaf.side < 0
                      ? 0.88
                      : 0.82
                    : leaf.side < 0
                      ? 0.45
                      : 0.42;

                return (
                  <SvgLeaf
                    key={leaf.id}
                    leafRef={(el) => {
                      leafRefs.current[i] = el;
                    }}
                    x={leaf.x}
                    y={leaf.y}
                    rotate={leaf.baseRotate}
                    scale={leaf.scale}
                    fill={fill}
                    stroke={stroke}
                    opacity={opacity}
                  />
                );
              })}
            </svg>

            {/* All Branch Upgrade Nodes (5 core + 6 endgame + 3 final + 4 heavenly when unlocked) */}
            {visibleBranches.map(renderBranchNode)}

            {/* Central Root Node: Automate everything in chapter 1 */}
            {TREE_OF_LIFE_UPGRADES.map((up) => {
              const owned = treeOfLife[up.id];
              const canAfford =
                !owned &&
                (infiniteCurrencies || gteBigNum(singleCellOrganisms, up.cost));
              return (
                <button
                  key={up.id}
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onBuyUpgrade(up.id)}
                  style={{
                    left: `${(ROOT_POS.x / CANVAS_W) * 100}%`,
                    top: `${(ROOT_POS.y / CANVAS_H) * 100}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute z-10 w-[262px] rounded-xl border p-2.5 text-left transition-[border-color,box-shadow,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3c96e]/85 ${
                    owned
                      ? 'cursor-default border-[#84a95a]/80 bg-gradient-to-br from-[#233316]/96 via-[#1a2410]/96 to-[#141009]/96 shadow-[inset_0_1px_0_rgba(199,230,155,0.22),0_0_22px_rgba(101,163,13,0.26)]'
                      : canAfford
                        ? 'cursor-pointer border-[#a3c96e]/85 bg-gradient-to-br from-[#2f451c]/96 via-[#281f13]/96 to-[#17100a]/96 shadow-[inset_0_1px_0_rgba(217,249,157,0.25),0_10px_24px_rgba(0,0,0,0.68),0_0_20px_rgba(132,204,22,0.26)] hover:brightness-110'
                        : 'cursor-not-allowed border-stone-600/50 bg-gradient-to-br from-[#1b1611]/95 to-[#110d09]/96 opacity-90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Sprout
                        className={`h-3.5 w-3.5 shrink-0 ${
                          owned
                            ? 'text-[#bef264]'
                            : canAfford
                              ? 'text-[#a3e635]'
                              : 'text-stone-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[11px] font-bold tracking-wide text-amber-50">
                        {up.name}
                      </span>
                    </div>
                    {owned && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#bef264]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[9.5px] leading-snug text-amber-100/68">
                    Auto-buys every Ch. 1 upgrade & passively generates Atoms, P, N, and E.
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-white/10 pt-1.5 text-[9.5px]">
                    <span className="text-stone-400">
                      {owned
                        ? 'Persists through Evolution'
                        : canAfford
                          ? 'Ready'
                          : `ETA ${formatEtaSeconds(singleCellOrganisms, up.cost, singleCellRatePerSec)}`}
                    </span>
                    <span
                      className={`font-['JetBrains_Mono'] font-bold tabular-nums ${
                        owned
                          ? 'text-[#bef264]'
                          : canAfford
                            ? 'text-[#d9f99d]'
                            : 'text-amber-200/75'
                      }`}
                    >
                      {owned ? 'OWNED' : `${formatMatter(up.cost, notation)}`}
                    </span>
                  </div>
                  {!owned && (
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-black/45">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#4d7c0f] via-[#84cc16] to-[#d9f99d] transition-[width] duration-200"
                        style={{
                          width: `${Math.round(
                            getBigNumLogProgress(singleCellOrganisms, up.cost) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Total Boost Summary Strip + Close */}
        <div className="relative z-10 flex flex-col gap-2 border-t border-amber-200/[0.1] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border border-white/[0.06] bg-black/25 px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] tabular-nums text-amber-100/70">
            <span className="text-[#d9f99d]">
              Cells {formatMatter(bonuses.cellMult, notation)}x
            </span>
            {bonuses.cellExpBonus > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#bef264]">
                  Exp +{bonuses.cellExpBonus.toFixed(3)}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="text-purple-200">
              Matter {formatMatter(bonuses.matterMult, notation)}x
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-200">
              Atoms {formatMatter(bonuses.atomMult, notation)}x
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-200">
              P/N {formatMatter(bonuses.protonMult, notation)}x
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-sky-200">
              E {formatMatter(bonuses.electronMult, notation)}x
            </span>
            {bonuses.passiveMcPercent > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#fde047]">
                  Passive MC +{bonuses.passiveMcPercent}%/s
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-xl border border-amber-200/20 bg-black/35 px-3.5 py-1.5 text-xs font-medium text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors hover:border-amber-200/40 hover:bg-white/[0.09]"
          >
            Back
          </button>
        </div>
      </section>
    </div>
  );
};
