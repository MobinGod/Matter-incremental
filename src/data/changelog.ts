export interface ChangelogEntry {
  version: string;
  title: string;
  changes: string[];
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: '0.1',
    title: 'Core Matter Game & Upgrades',
    changes: [
      'Created the core Matter incremental clicker with persistent localStorage saving and scientific / static notations.',
      'Added core upgrades: The Expo Matter, The Matter Generator, and The Matter Duplicator.',
      'Added special progression upgrades: the matterfication (Auto-Buy), THE UNMATTERIZE (raised caps & boost), and The ???????? unlock.',
      'Added Faster Matter bulk-buy scaling upgrade, particle & shockwave visual effects, and dark purple ambient UI.',
    ],
  },
  {
    version: '0.2',
    title: 'Settings, Admin Panel & Timers',
    changes: [
      'Added top-right Setting menu with notation switching, Hard Reset with confirmation, and hidden Admin Panel.',
      'Added Game Time and Real Time tracking inside Admin Panel and a small transparent bottom-right timers HUD.',
      'Expanded Admin Panel Time Warp controls with a logarithmic slider, numeric input, and presets up to 100kx (100,000x).',
    ],
  },
  {
    version: '0.3',
    title: 'Achievements System',
    changes: [
      'Added bright yellow Achievements button and modal with randomized active rewards (Matter, Atoms, Game Speed) and Rewards ON/OFF toggle.',
      'Expanded achievements through multiple tiers up to 79 total achievements, including endgame and new upgrade milestones.',
      'Added Achievement Unlocked toast notifications.',
    ],
  },
  {
    version: '0.4',
    title: 'The ???????? Atom Field & Atom Upgrades',
    changes: [
      'Added the interactive ???????? atom field panel with drifting glowing white atoms, Atom Cap, and Spawn Speed counters.',
      'Added Atom upgrades: the atomizer, the atom maker, and the ultimacy atom.',
      'Added ATOM MAKER (bright green-red-blue waving RGB upgrade, levels 0–10) generating collected atom value × level per second passively.',
      'Added early post-atom achievement for ATOM MAKER and balanced its cost curve.',
      'Removed manual atom collection explosion, ring, sparks, flash, and floating-text VFX; added layered waving shades drifting around the small atoms counter panel.',
    ],
  },
  {
    version: '0.5',
    title: 'De-Atomize: Protons, Neutrons & Electrons',
    changes: [
      'Added the De-Atomize reset layer converting atoms into Protons, Neutrons, and Electrons (10k atoms base rate).',
      'Added Proton upgrades: Proton Charge, Quark Density, Nucleon Binding, Baryon Surge, and Proton Singularity.',
      'Added Neutron upgrades: Neutron Pulse, Chain Reaction, and Fission Tempo.',
      'Added timed Electron Research tree including Auto-Collect Field, Atomizer/Maker/Ultimacy/ATOM MAKER Auto-Buy, Orbital Resonance, Rapid Auto-Sweep, Electron Overdrive, Lepton Lattice, Meson Catalyst, Positron Surge, Proton & Neutron Auto-Synth, Boson Harmonics, Tachyon Field, Vacuum Condenser, Hyper Ionization, and Omega Singularity.',
      'Fixed atom spawn speed soft/hard cap beyond 1SxDc by switching to uncapped BigNum overflow rate math.',
    ],
  },
  {
    version: '0.6',
    title: 'The Reactor, Gods & Enhancers',
    changes: [
      'Added the Reactor panel displaying live Matter Boost, Atoms Boost, and unlockable Proton/Neutron/Electron Boost cards.',
      'Added THE PROTON GOD, THE NEUTRON GOD, and THE ELECTRON GOD (max Lv 100 each, costs divided by 10 to start at 10no).',
      'Added 3 compact one-time Reactor Enhancers (1TDc each): THE PROTON ENHANCER, NEUTRON ENHANCER, and ELECTRON ENHANCER, unlocking percentage Reactor boosts for P/N/E and scaling multiplicatively.',
      'Upgraded static notation past 1e99999 to display abbreviated exponents (e.g. 1e100k, 1e10M, 1e10B) using standard suffixes.',
      'Rebalanced Reactor Matter Boost to scale exponentially so all three main Reactor Gods must reach Lv 100 to afford THE OVERHEAT (1e1M Matter).',
      'Added 3 Reactor Enhancer achievements and refined the Heart of the Atom endgame achievement to track THE OVERHEAT.',
      'Added THE OVERHEAT upgrade with waving dark-red to black title animation and rising flame effects.',
    ],
  },
  {
    version: '0.7',
    title: 'UI Refinements',
    changes: [
      'Compacted and sharpened panels, spacing, and typography while preserving the original game look and layout.',
      'Added ominous abyssal dark-matter styling, sweeping shadows, wider breathing text, and periodic 4.2s void-distortion glitches to the BREAK UNIVERSE button.',
      'Moved the BREAK UNIVERSE button outside and underneath both the Reactor and ???????? panels.',
    ],
  },
  {
    version: '0.8',
    title: 'Break Universe Cutscene & Chapter 2',
    changes: [
      'Added the full Break Universe cinematic cutscene: escalating 4s glitching collapse, blackout, glowing quotes, glowing event-horizon dot pulling particles and text inward, heavily glitching dark-purple "big bang" text, dot devouring and growing, instant collapse, 5-second spiral galaxy explosion, blinding whiteout, and smooth fade-in.',
      'Post-break Chapter 1 constantly glitches every number and currency into massive hyper-exponentials (such as 1ee1Uce), Infinity, and NaN.',
      'Made BREAK UNIVERSE a one-time trigger per run affected only by Hard Reset (allowing replay after a Hard Reset).',
      'Added the brown "chapter 2?..." button under the Matter HUD opening the Chapter 2 screen that overrides Chapter 1 while keeping Setting and Achievements permanently on top.',
      'Added the purplish "go back to chapter 1" button inside Chapter 2.',
    ],
  },
  {
    version: '0.9',
    title: 'Changelog',
    changes: [
      'Added a smaller "changelog" button under Achievements that opens a full black-background changelog screen with a Go Back button.',
      'Recorded the complete history of updates from the start of the game up to now.',
    ],
  },
  {
    version: '1.0',
    title: 'Chapter 2 Environment & Admin Cheats',
    changes: [
      'Styled Chapter 2 with a dark brown earthy background.',
      'Added a compact Chapter 1 currency tracker on the left side of Chapter 2 showing live real balances (Matter, Atoms, Protons, Neutrons, Electrons) using Chapter 1 styling and VFX.',
      'Added 3 Admin Panel cheats: All Stats Multiplier (1x to 1Mx across all current and future stats), Infinite Currencies toggle (prevents spending currencies when buying upgrades), and one-click Unlock All Achievements.',
    ],
  },
  {
    version: '1.1',
    title: 'Evolution, Single Cell Organism & Tree of Life',
    changes: [
      'Added the green-to-brown EVOLUTION button and stony grey evolution tiers panel (3 tiers, Tier 1 costing 1e1.2M Matter) inside Chapter 2.',
      'Evolving resets everything in Chapter 1 and Chapter 2 while preserving the Upgrade Tree of Life, Big Bang, achievements, and settings.',
      'Tier 1 unlocks the small Single Cell Organism currency panel (+1/s passive gain) and the Upgrade Tree of Life button beneath it.',
      'Added the Upgrade Tree of Life panel with the 100k Single Cell Organism upgrade "Automate everything in chapter 1", which auto-buys every Chapter 1 upgrade and passively generates Atoms, Protons, Neutrons, and Electrons per second based on reset gains.',
      'Clicking EVOLUTION now permanently fixes the post–Big Bang glitchy numbers without resetting the Big Bang itself.',
      'Added a full-screen exploding cells and life animation (dividing cells, organic shockwave rings, drifting spores, and TIER EVOLVED banner) on every Evolution tier up.',
    ],
  },
  {
    version: '1.2',
    title: 'Graphics Quality Presets & Bug Fixes',
    changes: [
      'Added a Graphics section under Notation in Settings with 8 saved presets: LOW, MED, HIGH, ULTRA, INSANE, REALISTIC, ULTRA-REALISTIC, and REAL LIFE.',
      'LOW–MED optimize FPS by stripping blurs, shadows, waves, and extra particles; ULTRA–INSANE boost atmospheric gradients, stars, shockwaves, and dual-ring atoms.',
      'REALISTIC, ULTRA-REALISTIC, and REAL LIFE add directional key lighting, beveled optical glass rims, sculpted stone depth, drifting depth-of-field bokeh, volumetric light shafts, and star-core lens flares.',
      'Fixed all UI preset bugs: removed background filter stacking traps on INSANE, restored modal pop-in animations and soft Tailwind aura blurs, fixed invisible/colorless titles on LOW, hid stuck flash/glitch/sweep stripes and frozen motes, clipped the Matter balance flash inside its card, and fixed a per-frame canvas resize loop in the atom field.',
    ],
  },
  {
    version: '1.3',
    title: '3D Glass Cell Jar, Single Cell Upgrades & Branching Tree of Life',
    changes: [
      'Added the interactive 3D glass jar under EVOLUTION with thick refractive walls, cork stopper, swinging brass tag, sloshing meniscus waves, volumetric sunbeams, caustics, tap-to-ripple shockwaves, jar shake, and a soft-body deformable cell you can toss around.',
      'The jar ecosystem evolves live as you buy upgrades: companion cells multiply, golden fireflies & a happy smile appear, and a pebble/moss/fern terrarium grows inside.',
      'Added 3 Single Cell Organism upgrades with progress bars, ETAs, live previews, Buy +1 / Max +N buttons, and a rate formula readout: so many cells (5x/lv), cells be happy :D (^1.1/lv), and cells household (5% faster multiplicative/lv).',
      'Expanded the Upgrade Tree of Life into a compact wooden-to-emerald branching tree with curved SVG branches, root flares, and veined leaves.',
      'Added 5 fixed-price branch upgrade trees boosting both Single Cells and Chapter 1 stats: Chloroplast Surge (Lv 73), Mitosis Roots (Lv 54), Primordial Bark (Lv 85), Electron Mycelium (Lv 62), and Canopy Ascension (Lv 41).',
      'Rebalanced Chapter 2 into a cohesive ~2.5-hour progression curve across all 5 acts (without altering Evolution costs or tiers).',
      'Fixed Evolution Burst animation restarting when changing graphics quality mid-animation and raised its mitosis split cap for ultra-high presets.',
    ],
  },
  {
    version: '1.4',
    title: 'Expanded Cell Caps & 25 Green Tier 9 Achievements',
    changes: [
      'Expanded Single Cell Organism upgrade caps: so many cells raised from Lv 50 to Lv 100 (+50), cells household raised from Lv 10 to Lv 60 (+50), and cells be happy :D raised from Lv 3 to Lv 13 (+10), with smooth scaling costs through the new endgame.',
      'Added 25 green Tier 9 Chapter 2 achievements (bringing the total to 104) covering Evolution, Single Cell milestones, upgrade levels, and Tree of Life mastery.',
      'Tier 9 achievements stand out in emerald green instead of yellow and grant 2 much stronger random boosts (6.5%–13.5% each) instead of 1.',
      'Added a guaranteed 3rd fixed reward on all Tier 9+ achievements: a 100% chance for a 50%–125% multiplicative Chapter 2 Single Cell Organism boost, shown in the Achievements bonus bar and applied live to Single Cell production.',
    ],
  },
  {
    version: '1.5',
    title: '15-Minute Rebalance, 6 Endgame Tree Branches & Tier 10 Finale',
    changes: [
      'Rebalanced Chapter 2 (without touching Evolution or Evolution Tiers) from ~3 hours down to ~15–16 minutes total to max out every Chapter 2 upgrade including all 11 Tree of Life branches.',
      'Expanded the Upgrade Tree of Life canopy with 6 insanely hard endgame branches featuring varied max levels (9–24) and steep exponential per-level cost scaling: Genesis Double-Helix (Lv 21), Ribosome Citadel (Lv 16), Mitochondrial Core (Lv 24), Proto-Neural Web (Lv 12), Void Extremophile (Lv 9), and Heart of the Biosphere (Lv 19).',
      'Redesigned the Tree of Life layout into a 1040×740 multi-tier World Tree displaying the root, all 5 core branches, and all 6 endgame canopy branches connected by curved veined-leaf limbs.',
      'Added 6 dedicated green Tier 9 achievements — one for maxing each of the 6 new endgame branches.',
      'Added the final radiant Tier 10 achievement ("Current Endgame Complete") for unlocking Evolution Tier 1, maxing all 3 Single Cell Organism upgrades, and maxing the entire Tree of Life (root + all 11 branches), bringing the total to 111 achievements.',
    ],
  },
  {
    version: '1.6',
    title: 'Living Breeze Leaves & Modern Visual Polish',
    changes: [
      'Made every leaf on the Upgrade Tree of Life gently sway and swish smoothly with damped spring physics whenever your cursor moves near it.',
      'Introduced the modern Outfit geometric display font paired with Plus Jakarta Sans and tabular JetBrains Mono numerals across headings, HUD balances, modals, and upgrades.',
      'Refined Chapter 1 and Chapter 2 atmospheric backgrounds with richer depth, softer nebula and sunlit canopy lighting, and theme-matched slim scrollbars.',
      'Polished cards, buttons, Achievements, Settings, Changelog, and the Tree of Life with frosted glass depth, subtle top specular rim highlights, and crisper hairline borders while preserving all 8 graphics quality presets.',
    ],
  },
  {
    version: '1.7',
    title: 'Evolution Tiers Cleanup',
    changes: [
      'Removed placeholder Evolution Tier 2 and Tier 3 for now until their full boosts and features are added.',
      'Tier 1 (Primordial Spark) is now the sole current Evolution tier, and existing saves above Tier 1 safely clamp back to Tier 1.',
    ],
  },
  {
    version: '1.8',
    title: 'Graphics Quality Bug Fixes',
    changes: [
      'Extended INSANE, REALISTIC, ULTRA-REALISTIC, and REAL LIFE optical glass blur rules to cover backdrop-blur-sm and backdrop-blur-md panels (Matter HUD, Settings, Achievements, and Tree of Life) so they scale consistently.',
      'Fixed Atom Field rendering where REALISTIC, ULTRA-REALISTIC, and REAL LIFE previously fell back to HIGH values for base shading, waving halo, wave stroke width, atom glow, and electron ring brightness.',
      'Fixed click shockwave line thickness dropping back down above INSANE; it now scales smoothly through REAL LIFE.',
      'Fixed switching to LOW leaving floating click labels stuck on canvas or keeping shadows on Chapter 2 panels, and stopped residual ambient flashes and animations from freezing mid-frame on MEDIUM.',
      'Added missing REALISTIC+ depth/elevation overrides for the Evolution button, 3D Cell Jar, Tree of Life, and Cell Upgrade shimmer, and scaled volumetric jar rays and caustic pools smoothly across every preset.',
    ],
  },
  {
    version: '1.9',
    title: 'Evolution Tier 2, 3 Final Crown Trees & Sun Options Menu',
    changes: [
      'Added Evolution Tier 2 (Ascendant Evolution) costing (Tier 1 cost)^1000 = 1e1.2B Matter. No unlocks are attached to Tier 2 yet.',
      'Added 3 final crown upgrade trees at the apex of the Upgrade Tree of Life (total 14 branches), balanced to take ~5 minutes alone after the previous endgame and mainly boosting Matter & Single Cells: Cosmic Photosynthesis (Lv 14, 1e772.66 → 1e932.82), Cellular Singularity (Lv 22, 1e945.54 → 1e1336.17), and Omega Biosphere (Lv 17, 1e1356.27 → 1e1850.43).',
      'Replaced the permanently stacked top-right buttons with a bright sun-like Options button that smoothly drops down a compact tab containing Setting, Achievements, and changelog.',
      'Added a dark obsidian error recovery boundary so unexpected runtime errors never leave a blank white screen.',
    ],
  },
  {
    version: '1.10',
    title: 'Global Click Audio, Living Cell Creature Sounds & Tier 2 Cost Update',
    changes: [
      'Fixed a missing icon import in the Tree of Life panel (Cellular Singularity branch) that could trigger a blank white screen.',
      'Updated the cost of Evolution Tier 2 (Ascendant Evolution) from 1e1.2B Matter to 1e415.5B Matter (still no unlocks attached yet).',
      'Added a global low-latency button click sound that automatically plays for every enabled button across the game (current and future), supporting rapid overlapping clicks.',
      'Gave the Single Cell Organism in the jar random idle noises (noise-1 and noise-2) every 5–10 seconds ONLY while the jar is actively visible on screen; switching tabs, scrolling away, leaving Chapter 2, or opening overlays pauses and stops them immediately.',
      'Added a continuous looping screaming sound whenever you grab and hold the creature in the jar, stopping cleanly as soon as you release it.',
      'Animated the creature’s mouth to open in sync with live audio loudness whenever it speaks or screams—opening wide with jittering eyes, rosy cheeks, and subtle sound-wave ripples while grabbed.',
      'Added a glass-hitting impact sound whenever the creature bounces off any wall of the jar after being tossed or is slammed into the glass while dragged, with velocity-scaled volume, subtle pitch variation, and a crisp cooldown.',
    ],
  },
  {
    version: '1.11',
    title: 'UI Polish, Mytosis, Rune of Cycle & Living Animated Runes',
    changes: [
      'Polished the Changelog screen with a locked header & Back button, vertical timeline spine, Newest/Oldest sort toggle, and Escape-to-close.',
      'Polished the Achievements modal with a pinned header, completion bar, sliding Rewards toggle, 4-card bonus strip, status/chapter filters, tier-grouped progress cards, and a live countdown toast.',
      'Polished the Settings modal with a pinned header, accent bars, checkmark medallions, 4×2 graphics grid, sliding Infinite Currencies switch, and a 2-card timer strip.',
      'Added Evolution Tier 2 power boosts: ^2 Single Cell Organisms and ^100 all Chapter 1 gains (Matter, Atoms, Protons, Neutrons, and Electrons), reflected in Evolution Tiers and the Chapter 2 Formula readout.',
      'Added the carved stone-and-earth Mytosis reset layer with the new Multicells currency (1e1883 Single Cells for +1, scaling exponentially). Resets Single Cells, 3 cell upgrades, and Tree of Life branches while preserving Evolution, Chapter 1, Chapter 1 automation, achievements, settings, and runes.',
      'Added the Rune of Cycle with all 10 runes from Genesis (1/1, guaranteed first roll) to Omnigenesis (1/10M), explosive rarity-scaled duplicate leveling, Rune Luck / Bulk / Speed stats strip, and Automate Runes (100 Multicells, unlocks 1/s auto-rolling), balanced around ~2.5 hours.',
      'Gave every unlocked rune its own unique jewel, metallic, aurora, or prismatic color palette that grows dramatically richer with rarity, complete with custom living sigil animations, rotating conic energy borders, flowing aurora backdrops, floating embers/spores/starlight, holographic foil sweeps, shimmering titles, and expanding altar reveal shockwaves.',
    ],
  },
  {
    version: '1.12',
    title: '50 Tier 10 Achievements & Tier 11 Sovereign Crown Finale',
    changes: [
      'Added 50 new Tier 10 Chapter 2 achievements (bringing the total to 161) covering Evolution Tier 2, Hyper-Dimensional Matter (1e1T), the 3 final crown Tree of Life branches, post-Tier-2 Single Cell milestones up to 1e10000, Mytosis resets, Multicells currency, Rune of Cycle rolls, Automate Runes, discovering all 10 runes individually, and rune codex leveling mastery.',
      'Gave Tier 10 achievements their own luminous crystal sapphire-teal aesthetic with elevated dual random boosts (12%–24%) plus the guaranteed 50%–125% multiplicative Chapter 2 Single Cell boost.',
      'Promoted the final Current Endgame Complete achievement to Tier 11 and re-locked it for everyone who previously unlocked it, now requiring Evolution Tier 2, all 3 Single Cell upgrades maxed, the entire Tree of Life (root + all 14 branches) maxed, Automate Runes unlocked, and all 10 Runes of Cycle discovered.',
      'Removed all stat boosts from the Tier 11 Endgame achievement — it is now a pure prestige trophy.',
      'Designed the Tier 11 Endgame card as a radiant crown showcase with a spinning gold-diamond-ruby-emerald-sapphire conic frame, flowing sovereign aurora backdrop, animated jeweled SVG crown, holographic foil sweep, liquid gold-to-diamond title shimmer, floating diamond sparkles, and 4-point starlight bursts.',
    ],
  },
  {
    version: '1.13',
    title: 'Electron Audio Support & Codebase Bug Fixes',
    changes: [
      'Fixed packaged Electron (.exe) builds not loading or playing sounds by switching Vite to relative (./) asset paths, resolving audio URLs relative to the app bundle, and skipping blocked file:// fetch() calls so button clicks, glass bounces, and creature noises play cleanly via HTML audio.',
      'Fixed ETA countdowns overflowing past 1e308 and falsely displaying "Ready" on late-game Tree of Life branches and Mytosis thresholds by computing remaining time in log space.',
      'Fixed a floating-point rounding off-by-one bug where hitting exact Mytosis reset thresholds (such as 1e1884.6 Single Cells for +2 Multicells) could award 1 fewer base Multicell.',
      'Fixed Hard Reset leaving stale derived bonus refs (runes, Tree of Life, achievements, electron, and reactor multipliers) for a brief window before the next render frame.',
    ],
  },
  {
    version: '1.14',
    title: 'Limitless Numbers, Rune Master, Rune Lottery & 8 Divinity Runes',
    changes: [
      'Removed the 1e308 ceiling across the entire game with a limitless hyper-log BigNum layer engine (no hard cap on Matter, Atoms, Single Cells, Multicells, De-Atomize, Reactor boosts, or Rune copies).',
      'Updated large-number formatting to show clean exponent suffixes (such as 1e1k, 1e1M, 1e1B, 1e1T, 1e1qa) instead of stacked eeeee strings; normal numbers still keep their 999.9Uce cap, while after 1e999Uce the Uce cap is removed to continue in standard notation (1e1Dce, 1e1Tce, 1e1Mi, and beyond) up to hyper-layers (1e^N(...)).',
      'Fixed Matter gain dropping to 0 after Evolution Tier 2 reset and fixed Automate Runes firing faster than 1/s real time.',
      'Added The Rune Master under Automate Runes (shining diamond theme with shadowy refraction animation, Lv 0–10,000, 1.25x Rune Bulk per level, starting at 125 Multicells) with Buy +1 and Max +N buttons.',
      'Added The Rune Lottery under The Rune Master (shining green emerald theme with shadowy sweeping animation, Lv 0–10,000, 1.1x Rune Luck per level, starting at 250 Multicells) with Buy +1 and Max +N buttons, plus a live luck-adjusted chance readout next to every rune’s real base odds once unlocked.',
      'Added 8 new Divinity runes after Omnigenesis (18 runes total) in golden shining white with bespoke animated sigils, rotating gold-to-white borders, shimmering titles, and starlight effects: Solstice, Aetheris, Luminara, Seraphim, Empyrean, Halcyon, Celestia, and Eternity (scaling from 1 / 1e700 up to 1 / 1e1300).',
      'Rebalanced Rune upgrades and Divinity runes into a two-phase curve: Lv 0–5,000 (~2.5 hours) for Genesis through Omnigenesis, and Lv 5,000–10,000 (~4 hours) paired with maxing the 8 Divinity runes (~3 hours).',
      'Added instant statistical batch rolling and BigNum rune copy storage so massive Rune Bulk counts execute with zero lag, and compacted the Mytosis & Rune of Cycle panel into a clean 3-column 18-rune codex.',
    ],
  },
  {
    version: '1.15',
    title: 'The Rune Forger, Ch.2 Automation, Tier 11 & Blood Sovereign Tier 12',
    changes: [
      'Added The Rune Forger under The Rune Lottery (stony grey card with pulsing coal glow and rising ember sparks, Lv 0–25, starting at 550 MC with 2.68× growth, paced for ~50 minutes), smoothly accelerating automatic rune opening from 1.00s (1/s) down to 0.01s (100/s) at max level with Buy +1 and Max +N buttons.',
      'Added Singlecells no longer manual! (warm cream cell-like one-time upgrade, 750 MC) with an Active/Paused toggle that automatically buys max affordable levels for all Single Cell upgrades every tick.',
      'Added The Autotree directly underneath (one-time upgrade, 1k MC) with an Active/Paused toggle that automatically buys the Tree of Life root upgrade and max affordable levels across every branch upgrade.',
      'Added 20 new Tier 10 Chapter 2 achievements (bringing Tier 10 to 70) covering The Rune Master, The Rune Lottery, 1e100 rune rolls, the first Divinity runes, The Rune Forger (Lv 1 / 10 / 25), Singlecells no longer manual!, and The Autotree.',
      'Added 13 new Tier 11 Chapter 2 achievements styled in radiant golden-white (two 18%–36% divine boosts + 50%–125% Ch.2 boost): 5 Divinity mastery & Lv 10,000 cap achievements plus 8 insanely hard Rune of Cycle total-roll milestones from 1e500 up to 1e975.',
      'Promoted Current Endgame Complete to Tier 12 (re-locked, pure prestige with NO stat boosts) with a blood-dark-red, crimson, gold, diamond, ruby, amethyst, emerald, and sapphire Sovereign Crown showcase and matching toast notification. It now requires Evolution Tier 2, all Single Cell upgrades, the entire Tree of Life, all automation unlocks, Forger Lv 25, Master & Lottery Lv 10,000, all 18 runes maxed, and 1e975 total Runes of Cycle opened (194 achievements total).',
    ],
  },
  {
    version: '1.16',
    title: '1/1 Rune Guarantee Fix & Save Integrity Protection',
    changes: [
      'Clamped every rune’s luck-adjusted drop chance strictly at 1 / 1 (100%) so odds never go lower, and switched rune rolling to independent per-rune checks so hitting 1 / 1 on higher runes never blocks or starves lower runes from continuing to drop and level up.',
      'Added a keyed integrity seal over saved currencies, upgrades, Evolution Tier, Tree of Life, Mytosis/Runes, and unlocked achievements to detect and reject manual localStorage edits, corrupted seals, and cross-tab tampering (existing unsealed saves migrate silently).',
      'Added tick delta-time clamping against debugger-pause and clock-skip exploits, and replaced the plain-text Admin Panel code with a salted one-way hash while keeping autoclickers fully allowed and the Admin Panel as the sole authorized override path.',
    ],
  },
  {
    version: '1.17',
    title: 'Limitless Multicell Scaling, Admin Panel Ch.2 Fixes & Notation Polish',
    changes: [
      'Removed the 44,600 Multicell threshold overflow bug (where next reset cost collapsed to 0) and the 1e300 base Multicell gain cap by upgrading both formulas to limitless hyper-log BigNum math.',
      'Fixed Infinite Currencies in Single Cell Upgrades, The Upgrade Tree of Life (root & all 14 branches), Singlecells no longer manual!, and The Autotree so upgrades can be bought immediately even when your balance is below cost.',
      'Connected All Stats Multiplier to Multicell reset gains, Rune Bulk, and Rune Luck (reflected live across Mytosis and all 18 rune cards), and connected Time Warp to Automate Runes with zero-lag batch scaling up to 100,000x.',
      'Updated rune percentage bonuses and 1-in-X odds to follow your selected notation mode (STATIC / STANDARD / SCIENTIFIC) and cleanly abbreviate massive exponents and hyper-layers.',
      'Fixed the Rune of Cycle altar highlight during multi-roll batches to showcase the rarest rune actually pulled, and hardened the remaining Admin Panel multiplier input guards.',
    ],
  },
  {
    version: '1.18',
    title: 'Divinity Dead-Zone Fix & Limitless Growth Audit',
    changes: [
      'Fixed the progression freeze at 1e28.63QnDc Single Cells and 61.15UDc Multicells: Solstice (and every following Divinity rune through Eternity) previously gave weaker boosts than the prior maxed rune until dozens of unreachable levels deep. Every Divinity rune now grants immediate Multicell, Single Cell, and Chapter 1 upgrades from Lv 1 and bridges smoothly past Master & Lottery Lv 10,000.',
      'Upgraded rune boost math (Single Cell, Chapter 1, and Multicell bonuses) to overflow-safe limitless BigNum exponent math, removing the hidden 1e308 JavaScript double ceiling.',
      'Removed the Segment 1 Buy Max exponent clamp in The Rune Master & The Rune Lottery so massive Multicell budgets calculate cleanly across both cost phases.',
      'Removed the 1e250 display cap on Electron Research speed and the 1.80e308 display cap on The Reactor Core Output by switching both readouts to limitless BigNum formatting.',
      'Hardened hyper-layer guards inside batch rune rolling so Multicells above layer 0 never fall back to standard exponent math.',
    ],
  },
  {
    version: '1.19',
    title: 'Mytosis Upgrades & The Tree of Heavens',
    changes: [
      'Added the new Mytosis Upgrades panel directly under the runes (unlocked at Evolution Tier 2) with three endgame upgrades paced to take roughly 15–30 minutes to max even with all 18 runes unlocked.',
      'Added The Enchant (Lv 0–5): grants +100 max levels to all 18 runes per level (+500 total), starting at 1e74 MC so it becomes buyable right after unlocking Luminara, with tuned post-cap duplicate scaling so every enchanted level is reachable at Master & Lottery Lv 10,000.',
      'Added Absolute Cells (Lv 0–10): grants +50 max levels to all 3 Single Cell upgrades per level (+500 total), starting at 1e173 MC so it unlocks strictly after maxing Eternity, with limitless hyper-log cost scaling past base caps.',
      'Added The Tree of Heavens (Lv 0–1, 2.51e173 MC): expands all 14 existing Tree of Life branches by +50 max levels and reveals 4 new Heavenly upgrade trees above the canopy — Astral Canopy (Lv 28), Empyrean Sap (Lv 34), Celestial Root (Lv 39), and Sovereign Bloom (Lv 43, granting +1% passive Multicells/s per level up to +43%/s).',
      'Connected live passive Multicell/s income, full localStorage persistence across expanded caps, Singlecells no longer manual! / The Autotree auto-buying for new levels and Heavenly branches, and Admin Panel support while preserving all 194 existing achievements.',
    ],
  },
  {
    version: '1.20',
    title: 'Mytosis Upgrades & Tree of Heavens VFX Overhaul',
    changes: [
      'Redesigned the Mytosis Upgrades panel into a sleek, compact triptych with bespoke animated emblems, floating motes, prism sheen sweeps, shimmering titles, glowing level pip bars, and radial purchase burst shockwaves.',
      'Gave The Enchant a rotating sacred-geometry rune-prism sigil and prismatic amethyst aura (plus shimmering aura & star glint on any rune leveled past its base cap).',
      'Gave Absolute Cells a bioluminescent twin-nucleus dividing cell sigil, subtle membrane lattice, and glowing emerald aura on Single Cell upgrades leveled past their base caps.',
      'Gave The Tree of Heavens rotating golden god-rays, a sunlit world-tree halo crest, flowing golden sap veins across all 4 Heavenly Tree branches, a rotating celestial sunburst behind Sovereign Bloom, twinkling stars, and gilded glow on classic branches inside their +50 bonus levels.',
    ],
  },
  {
    version: '1.21',
    title: 'Fresh Enchanted Rune Unlocking & Rebalance',
    changes: [
      'Changed The Enchant so newly added rune levels (+100 per tier, up to +500) must be freshly unlocked by rolling each maxed rune instead of auto-filling from old pre-banked copies.',
      'Rune cards now track live Enchant roll progress cleanly ("Enchant X/Y rolls") with separate rarity pacing (Divinity takes the full run; lower rarities finish faster).',
      'Rebalanced Enchant roll requirements (10.0 min total across all 5 tiers at Forger Lv 25) alongside The Enchant and Absolute Cells costs so maxing the entire Mytosis Upgrades layer still lands squarely in ~15–30 minutes even with all 18 runes unlocked.',
    ],
  },
  {
    version: '1.22',
    title: 'Tier 11–13 Achievements & The Infinity Teaser',
    changes: [
      'Added 25 new Tier 11 Chapter 2 achievements covering The Enchant (Lv 1–5), Absolute Cells (Lv 1–10), expanded Single Cell upgrades (600/513/560), The Tree of Heavens, all 4 Heavenly branches, and the +50 classic Tree branch bonuses.',
      'Added 115 new Tier 12 Chapter 2 achievements (Prismatic Amethyst theme, with full random rewards) dedicated exclusively to fresh Enchanted rune level ups (+1 and +100/+200/+300/+400/+500 on every rune plus 7 global bonus-level milestones up to 9,000/9,000).',
      'Promoted the pure-prestige endgame achievement to Tier 13 Darkmatter Sovereign with a blended darkmatter-gold, blood-crimson, and multi-gem crown showcase; re-locked it for every previous holder under a new ID and expanded its requirements to include maxing every new system (334 total achievements).',
      'Added the golden glitchy, particle-lined "the infinity awaits...." teaser beneath the Mytosis Upgrades panel once everything old and new in the game is maxed out.',
    ],
  },
  {
    version: '1.23',
    title: 'Manual Bonus Levels for Absolute Cells & Tree of Heavens',
    changes: [
      'Capped Singlecells no longer manual! at each Single Cell upgrade’s original base cap (100 / 13 / 60), so all +500 bonus levels unlocked by Absolute Cells must be purchased manually using Buy or Buy Max.',
      'Capped The Autotree at each classic Tree of Life branch’s original base cap and excluded the 4 Heavenly branches, so all +50 classic bonus levels and every Heavenly tree level must be purchased manually inside the Tree of Life panel.',
      'Updated the auto-buyer and Mytosis Upgrades card descriptions to clarify that bonus and Heavenly levels are manual.',
    ],
  },
  {
    version: '1.24',
    title: 'Full Auto-Buyers Restored & Endgame Rebalance',
    changes: [
      'Re-enabled both auto-buyers — Singlecells no longer manual! now covers all +500 bonus levels from Absolute Cells (up to 600 / 513 / 560), and The Autotree now covers all +50 classic Tree branch bonus levels plus all 4 Heavenly Tree branches — while keeping manual Buy and Buy Max available.',
      'Re-stretched all 4 Heavenly Tree branch costs (Astral Canopy, Empyrean Sap, Celestial Root, and Sovereign Bloom) across the full Enchant 1–5 climb (exp 186–541) so they scale continuously and finish during Enchant 5 instead of maxing early at Enchant 3.',
      'Re-stretched Absolute Cells Single Cell upgrade bonus costs (Lv 100–600, 13–513, 60–560) across exp 185–536 so every tier unlocks meaningful progression alongside Enchanted runes.',
      'Rebalanced fresh Enchanted rune roll counts (100 / 120 / 145 / 170 / 200 avg hits/lv for Divinity, ~12.25 min pure rolling at Forger Lv 25) along with The Enchant (1e74–1e319.8 MC) and Absolute Cells (1e173–1e389.95 MC) costs so maxing the entire endgame lands cleanly at ~17 min (speedrun) to ~26 min (pure idle).',
      'Restored auto-buyer and Mytosis Upgrades card descriptions to match the updated automation behavior.',
    ],
  },
  {
    version: '1.25',
    title: 'Evolution Tier 3 — Sovereign Transcendence',
    changes: [
      'Added Evolution Tier 3 costing 1e^4(19.45k) Matter in the Evolution Tiers panel.',
      'Tier 3 grants ^2 Chapter 2 stats (Single Cells and Multicells only — stacking with Tier 2’s ^2 Single Cells for ^4 total Single Cells and ^2 Multicells on both active Mytosis resets and passive Multicell/s) and raises Chapter 1 stats to ^1.5k.',
    ],
  },
  {
    version: '1.26',
    title: 'Full Evolution Reset Fix & Tier 3 Re-Lock',
    changes: [
      'Fixed Evolution resets failing to wipe Mytosis, Multicells, Runes, Rune upgrades (Master / Lottery / Forger), Enchant, Absolute Cells, Tree of Heavens, auto-buyer unlocks, Enchanted hits, Heavenly Tree branches, the +50 classic Tree branch bonus levels, and cached Chapter 1 multiplier refs.',
      'Evolution now cleanly resets all of Chapter 1 & Chapter 2 while preserving automateCh1, the 14 base Tree of Life branches, Big Bang, Achievements, and Settings.',
      'Applied a one-time re-lock moving existing Tier 3 saves back to Tier 2 so everyone can experience Tier 3 with the fixed full reset.',
    ],
  },
  {
    version: '1.27',
    title: 'Evolution ETA & Tier 3 Cost Adjustment',
    changes: [
      'Lowered Evolution Tier 3 cost from 1e^4(19.45k) Matter to 1e^4(3.5k) Matter.',
      'Added a live estimated time readout (ETA) in the bottom-left corner of the Evolution button.',
    ],
  },
  {
    version: '1.28',
    title: 'Hyper-Growth Ascension Panel (Tier 3 Anomaly)',
    changes: [
      'Added the Chapter 1–themed Hyper-Growth Ascension panel above Single Cell upgrades, revealed with a pop-in animation upon unlocking Evolution Tier 3.',
      'Two omniscient multiversal hands emerge from cracked pitch-black void rifts behind the panel and are repeatedly repelled by a pulsing magnetic forcefield.',
      'Added 3 infinite (Lv 0 → ∞) Chapter 1–only upgrades costing Single Cells: The Exponent Growth (^(2^Lv)), The Tetration Growth (a ↑↑ (Lv×2)), and The Pentation Growth (a ↑↑↑ (Lv×2)), gated behind maxed non-Divinity runes (+500), maxed runes through Luminara (+500), and full game completion.',
      'Balanced charge pacing across all 3 upgrades: Lv 0 → 150 (~10m), Lv 150 → 200 (~20m total), Lv 200 → 350 (~35m total), and steep multi-hour walls beyond Lv 350.',
      'Upgraded hyper-exponent static notation so layer counts above 1,000 abbreviate cleanly (e.g. 1e^10k(...), 1e^1M(...)).',
    ],
  },
  {
    version: '1.29',
    title: 'Hyper-Growth Visual Overhaul, 2^b Scaling & Buy Max',
    changes: [
      'Upgraded the Hyper-Growth Ascension panel with a live 60fps Chapter 1 cosmic canvas (drifting nebula clouds, twinkling cross-glint stars, pulsing resonance rings, and energy streams), cursor-reactive magnetic spotlight, shimmering title, and geometric crest watermarks on each card.',
      'Rebuilt the flanking void fractures with flickering crack lightning and drifting spacetime shards, upgraded both omniscient hands with spinning golden wrist astrolabes and rotating sacred palm eyes, and synced dual repulsion shockwaves and radial sparks off the magnetic dome.',
      'Changed The Tetration Growth from a ↑↑ (b×2) to a ↑↑ (2^b) and The Pentation Growth from a ↑↑↑ (b×2) to a ↑↑↑ (2^b), raising the safe finite hyper-tower cap to 1e15 layers.',
      'Added Buy Max to all three Hyper-Growth upgrades and enabled charge banking so idle or warped time accumulates seamlessly into bulk purchases while keeping the exact same pacing (10m → Lv 150, 20m → Lv 200, 35m → Lv 350, and multi-hour walls beyond Lv 350).',
    ],
  },
  {
    version: '1.30',
    title: 'Hyper-Growth Rig Polish, Performance Overhaul & Cost Rebalance',
    changes: [
      'Rebalanced The Exponent / Tetration / Pentation base Single Cell costs to 1e535 / 1e544 / 1e552 (capped at 1e558) and removed the hidden total-roll gate so Pentation Lv 1 is cleanly purchasable once all milestones are maxed.',
      'Rebuilt the flanking void rifts, omniscient hands, and magnetic forcefield arcs into a unified mirrored rig with corner anchor pylons, counter-rotating wrist astrolabe rings, starry arm flecks, and blur-free SVG strokes—fixing right-hand clipping and inward overlap.',
      'Optimized overall performance by batching high-frequency saves and integrity sealing every 1.5 seconds (with immediate exit/tab-hide flushing), throttling the progression clock to 1Hz, caching Hyper-Growth prerequisites, and memoizing the cosmic backdrop canvas at 30fps with automatic offscreen/hidden pause.',
    ],
  },
  {
    version: '1.31',
    title: 'Limitless Knuth Up-Arrow BigNums',
    changes: [
      'Removed the 1e^1qa (1e15 power-tower layer) ceiling from BigNum and Hyper-Growth Ascension so numbers can climb limitlessly without overflowing to Infinity or NaN.',
      'Added full Knuth up-arrow tiers across arithmetic, comparisons, saves, and all three notations: Tetration continues smoothly past 1e^1qa (e.g. 1e^1.13qa, 1e^2.29QaTg), Pentation scales directly as 10↑↑↑2, 10↑↑↑4, 10↑↑↑8, ... and higher tiers promote cleanly into 10↑↑↑↑ and 10{N}.',
    ],
  },
  {
    version: '1.32',
    title: 'Evolution Tier 4 & 5 Blood-Crimson Sentiental Runes',
    changes: [
      'Added Evolution Tier 4 (cost: 10↑↑↑2.29QaTg / 10↑↑↑2.29e105 Matter, balanced right at Hyper-Growth Ascension Lv 350).',
      'Evolution Tier 4 grants ^10 Chapter 2 stats (Single Cells & Multicells), 10↑↑↑1e200 Chapter 1 stats, and unlocks 5 new blood-crimson Sentiental runes while keeping Hyper-Growth Ascension untouched across every Evolution reset.',
      'Added the 5 blood-crimson Sentiental runes (Bloodspire, Hematarch, Scarlet Omen, Abyssal Clot, and Crimson Sentient) with custom animated crimson sigils, glowing frames, massive MC/SC/Ch.1 multipliers, compounding ^% Rune Bulk, ^% Rune Luck, and 10↑↑↑... Matter pentation boosts.',
      'Capped all 5 Sentiental runes strictly at Level 1000 (excluded from The Enchant upgrade) and balanced their staggered progression cascade to take exactly 35 minutes to max all five at Forger Lv 25 (100 rolls/s).',
    ],
  },
  {
    version: '1.33',
    title: 'Sliding Rune Tabs, Sentiental Fix & Hyper-Growth Lv 350–1500 Balance',
    changes: [
      'Added a compact sliding tab bar to the Rune Codex grouping runes into Origins (10), Divinity (8), and Sentiental (5, at Evolution Tier 4) with left/right arrow buttons, discovered counts, a color-coded sliding pill, page dots, keyboard arrow support, and smooth horizontal + height-synced sliding animations.',
      'Fixed Sentiental runes failing to level up: rolls now save updated hit counts, save loading preserves full targetTotalHits progress regardless of Enchant level, and achievement checks now read hit-paced Sentiental levels without blocking Enchant completion milestones (keeping the exact 35-minute max cascade).',
      'Fixed Hyper-Growth Ascension re-locking after evolving to Tier 4 so all three upgrades remain permanently unlocked and purchasable through Tier 4+ resets.',
      'Rebalanced Hyper-Growth Ascension charge pacing beyond Lv 350: Lv 350 → 455 (2 min), Lv 455 → 560 (10 min), Lv 560 → 750 (35 min), and Lv 750 → 1500 (45 min), moving the steep multi-hour wall past Lv 1500.',
    ],
  },
  {
    version: '1.34',
    title: 'Evolution Tier 5, Secretency Runes & The Infirmary',
    changes: [
      'Added Evolution Tier 5 (cost: 10↑↑↑1e6.25k Matter, gated on all 3 Hyper-Growth Ascension upgrades at Lv 1,500 and all 5 Sentiental runes maxed at Lv 1,000), granting 10↑↑↑1e10k Chapter 1 stats and ^25 Chapter 2 stats while preserving Hyper-Growth Ascension.',
      'Added 6 glitchy dark-black/ash-grey Secretency runes (2 per tab: Null Cipher & Void Redact in Origins, Black Eclipse & Ash Seraph in Divinity, Dead Pulse & Classified Zero in Sentiental) with max Lv 5,000, raw discovery odds with a strict under-3-hour guarantee, complete immunity to Rune Bulk, Rune Luck, and Rune Enchants, and exploding super-exponential boosts per level.',
      'Added 3 new Tier 5 Mytosis Upgrades: The Absolute Enchant (0–10, unlocks +1,000 Enchant levels per tier for Sentiental runes up to Lv 11,000, ~35m to max and ~2.5h to finish Sentiental enchanted levels at max tier, with final tiers requiring 1–2 Secretency runes discovered), Rolls Bulk (0–5, raises enchanted roll bulk to ^(level) with a live readout under Rune Bulk), and The Infirmary... (0–1, unlocks 10 new Infirmary Upgrade Tree of Life branches balanced so early levels start immediately while maxing all 10 demands Sentiental +2,000 Enchant levels and 2+ Secretency runes).',
      'Added 100 new Tier 14 achievements covering Evolution Tier 5, Absolute Enchant, Sentiental Enchanted levels, Rolls Bulk, The Infirmary... and its 10 Tree branches, and all 6 Secretency runes (zero Secretency enchanted-level achievements).',
    ],
  },
  {
    version: '1.35',
    title: 'Tier 14 Endgame Relock, Tier 5 Relic UIs & Tier 3 Cost Nerf',
    changes: [
      'Relocked the pure-prestige Current Endgame Complete achievement under a new ID and promoted it to Tier 14 Darkmatter Sovereign (still grants zero stat boosts). It now requires maxing every system through Evolution Tier 5: all 3 Hyper-Growth Ascension upgrades at Lv 1,500, all 18 classic runes (+500 Enchanted), The Absolute Enchant Lv 10 with all 5 Sentiental runes at Lv 11,000, Rolls Bulk Lv 5, all 6 Secretency runes discovered & maxed at Lv 5,000, Absolute Cells Lv 10 with all SC upgrades maxed, The Tree of Heavens & The Infirmary... with every classic (+50), Heavenly, and Infirmary branch maxed, all automation unlocked, Forger Lv 25, Master & Lottery Lv 10,000, and 1e975 total Runes of Cycle.',
      'Moved all 100 Evolution V, Absolute Enchant, Sentiental Enchanted, Rolls Bulk, Infirmary, and Secretency achievements from Tier 14 to Tier 13 (keeping their randomized rewards and zero Secretency enchanted-level achievements).',
      'Redesigned the 3 Tier 5 Mytosis upgrades with distinct bespoke UIs, animated sigils, and explicit Multicell (MC) cost displays: Blood Seal forged-relic styling with rising embers for The Absolute Enchant, Velocity Vault cobalt blueprint with drifting speed streaks and ^1–^5 power cells for Rolls Bulk, and a Bio-Archive sanctuary card with an animated ECG heartbeat trace for The Infirmary...',
      'Nerfed Evolution Tier 3 cost from 1e^4(3.5k) Matter to 1e^4(1.5k) Matter.',
    ],
  },
  {
    version: '1.36',
    title: 'Hyper-Growth Lv 1,500–25,000+ Pacing & Standard Level Notation',
    changes: [
      'Gated Hyper-Growth Ascension beyond Lv 1,500 behind Evolution Tier 5 with everything maxed across all systems.',
      'Rebalanced post-Tier-5 Hyper-Growth Ascension charge pacing: Lv 1,500 → 2,500 (5 min), Lv 2,500 → 5,000 (10 min), Lv 5,000 → 10,000 (20 min), Lv 10,000 → 25,000 (30 min), and a steep multi-hour wall starting at Lv 25,000 → 25,001+ (2h+ per level).',
      'Added standard suffix notation exclusively for Hyper-Growth Ascension levels at 10,000 and above (e.g. 10k, 20k, 25k, 25.001k).',
    ],
  },
  {
    version: '1.37',
    title: 'Unlock-Only Secretency Gate, Band-Locked Hyper-Growth & Tier 5 Relic Motion',
    changes: [
      'Updated the max-completion gate (for unlocking Hyper-Growth Ascension Lv 1,500+ and the Tier 14 Current Endgame Complete achievement) so all 6 Secretency runes only need to be unlocked rather than maxed to Lv 5,000.',
      'Added 20 new Tier 13 Chapter 2 achievements for Hyper-Growth Ascension post-Tier-5 milestones (Lv 2,500, 5,000, 10k, 25k, and 25.001k for each upgrade plus 5 trio milestones, bringing Tier 13 to 120 achievements with zero Secretency enchanted-level achievements).',
      'Locked Hyper-Growth Ascension charging strictly to each active stage band so charge never overflows across stages and Buy Max can never skip straight to max — you must wait the real duration for each stage (5m, 10m, 20m, 30m, and hours per level at 25k+). Added a live Stage Timer, dual-layer band progress meter, and Max → stage-cap button label inside each card.',
      'Upgraded the 3 Tier 5 Multicell upgrades (The Absolute Enchant, Rolls Bulk, and The Infirmary...) with continuous ambient and intensified active animations including pulsing blood-seal borders, rotating forge halos, rising embers, ruby seal waves, velocity streaks, radar pings, power-cell waves, double-beat heart rings, glowing ECG traces, and sweeping MC progress-bar shimmers.',
    ],
  },
  {
    version: '1.38',
    title: 'Rolls Bulk Applies to All Non-Secret Runes',
    changes: [
      'Updated Rolls Bulk so its ^(level) roll multiplier applies to the roll counter of every non-secret rune — including Classic & Divinity Enchanted runes and both base (Lv 1–1,000) and Absolute Enchant (Lv 1,001–11,000) Sentiental runes, carrying overflow smoothly across the base-to-enchant boundary.',
      'Kept all 6 Secretency runes strictly excluded from Rolls Bulk (their discovery odds, pity timer, and level-up rolls remain untouched).',
    ],
  },
  {
    version: '1.39',
    title: 'Evolution Tier 6, Cracked Tree of Life & The Button of Infinity',
    changes: [
      'Added Evolution Tier 6 (cost: 10↑↑↑1e720k Matter) with a darker, glitchy card, periodic white flashing dot, and constantly cycling gibberish description.',
      'Five seconds after evolving to Tier 6, the Upgrade Tree of Life button shatters with a glass-breaking sound and stays visibly cracked.',
      'Reworked the Upgrade Tree of Life in Tier 6+ into a glitched panel cracked in half to reveal a golden sparkling tree with the Roots of Heavens connecting upward while corrupting with dark black energy at their base.',
      'Added one manual-only upgrade inside the Upgrade Tree of Life — Roots of Infinity (excluded from auto-buy and balanced to require maxing everything including all 6 Secretency runes at Lv 5,000). Buying it replaces "the infinity awaits..." with the dormant, unclickable Button of Infinity.',
      'Added the animated Tier 14 Chapter 2 achievement "unlock the infinity" and promoted the Endgame achievement to Tier 15 with harder requirements (relocked for everyone under a new ID).',
      'Re-optimized the Cell in the Jar simulation with cached gradients, paused rendering when off-screen or hidden, reduced passive frame rates, and lighter particle/caustic blending for smoother performance.',
    ],
  },
  {
    version: '1.40',
    title: 'Roots of Infinity Fix & Glass-Breaking Audio Integration',
    changes: [
      'Fixed a bug where buying Roots of Infinity turned its level into NaN/1 due to hyper-layer log math in the fixed-cost buy calculation, and added extra safety guards against invalid levels or pre-Tier-6 purchases.',
      'Fixed the transition so "the infinity awaits...." stays visible until Roots of Infinity is purchased, then cleanly switches to the dormant Button of Infinity and unlocks the Tier 14 achievement.',
      'Moved the glass-breaking sound into the audio folder, removed the old aistudio folder, and integrated it into the shared Web Audio preloading and fallback sound system to match every other sound in the game.',
    ],
  },
  {
    version: '1.41',
    title: 'The Awakening of Infinity, Earth Cutscene & Infinite Seals',
    changes: [
      'Made the one-time Button of Infinity clickable (never resets except on Hard Reset), triggering a full-screen cutscene with violent multi-directional glitching, instant blackout boom ("b1"), slow golden extinction text with a 10-second fade-out, a 3D rotating Earth with a 5-second caption, a 25-second zoom-in, and a diving woosh finish scored by the "s3" music track.',
      'Moved both "b1" and "s3" into the audio folder, removed the temporary aistudio folder, and wired them into the shared Web Audio preloader and fallback sound system.',
      'After the cutscene ends, everything resets including Evolution Tiers (except Break Universe and the permanently unlocked Roots of Infinity), the Upgrade Tree of Life crack seals back to normal along with its panel, and the new unboosted Infinities currency begins ticking passively at +0.01/s.',
      'Added the dark-gold "infinite seals" button directly beneath the Upgrade Tree of Life button, opening a pure black screen containing only Options, Back, and the small black Infinities balance HUD.',
    ],
  },
];
