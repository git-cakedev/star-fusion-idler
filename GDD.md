# Stellar Forge: Game Design Document

Working title: **Stellar Forge** (repo: `star-fusion-idler`)
Platform: any modern browser, desktop or mobile. Single HTML file, no dependencies.
Genre: idle / incremental.

## 1. Pitch

You are a star. Gather gas, ignite hydrogen, and climb the periodic table as your core grows hotter and heavier, from hydrogen to helium, carbon, neon, oxygen and silicon, until the iron core fails. Then choose your ending: a supernova, a neutron star, or a black hole. Each one makes the next star stronger.

## 2. Design pillars

1. **Mass is everything.** Mass is the only currency, and the star's size on screen reflects how much you have gathered. Growth should be visible.
2. **Real stellar physics as structure.** The element ladder follows real fusion stages (H, He, C, Ne, O, Si, then the Fe dead end). Names, stages and processes are accurate. The numbers are not.
3. **A meaningful ending choice.** Collapse is not one prestige button. Three remnants give three different bonuses, and the player picks between them.
4. **Calm and glanceable.** The game works as a tab left open. Offline progress is credited. Taps are optional but rewarded.
5. **Mobile first.** One column on phones, a two-column layout with a sticky star on wide screens. Tap targets are large.

## 3. Core loop

1. Gather mass by tapping the star and from passive production.
2. Spend mass on fusion reactors and one-off upgrades to raise production.
3. Higher size unlocks heavier elements, which give faster growth.
4. At the core-collapse threshold, choose a remnant. The run resets and a permanent bonus is gained.
5. The next run is faster, which opens further growth.

## 4. Systems

### 4.1 Mass and size

Two numbers track the star:

| Name | Meaning | Spent? |
|---|---|---|
| **Mass** | The currency. | Yes, on reactors and upgrades. |
| **Size** | Total mass gathered this run. | Never. Drives unlocks, stage, visuals. |

Spending mass never shrinks the star. This is a deliberate abstraction so that growth feels monotonic.

A new run starts with 0.05 M☉. Units are solar masses.

### 4.2 Ignition

Below 0.08 M☉ the star is a protostar. Only tapping and a tiny passive trickle (0.0005 M☉/s) work. At 0.08 M☉, hydrogen fusion ignites and reactors start producing.

### 4.3 Accretion (tapping)

Gain per tap = `(0.002 + 0.05 × production per second) × click multipliers × (1 + 0.5 × pulsars)`.

Early on taps matter. Later they scale with production so they never become pointless, but they stay a small share of income.

### 4.4 Fusion reactors

Each element is a reactor type that can be bought repeatedly. Cost of the n-th unit = `base × growth^n`, where growth is 1.25 by default.

| Element | Process | Unlocks at (M☉) | Base cost | Output per unit (M☉/s) |
|---|---|---|---|---|
| Hydrogen | Proton–proton chain | 0.08 | 0.1 | 0.0015 |
| Helium | Triple-alpha process | 1 | 1.5 | 0.015 |
| Carbon | Carbon burning | 10 | 15 | 0.15 |
| Neon | Neon burning | 100 | 150 | 1.5 |
| Oxygen | Oxygen burning | 1,000 | 1,500 | 15 |
| Silicon | Silicon burning | 3,000 | 15,000 | 150 |
| Iron | Fusion dead end | 10,000 | not buyable | none |

Design intent: each tier costs 10× more and produces 10× more than the one before. Payback time is about the same per tier (roughly 67 seconds at the first unit), so the player is always rewarded for moving to the next tier.

Buy modes: ×1, ×10, Max.

Production per element = `owned × output × milestone multiplier × upgrade multipliers × remnant multipliers`.

### 4.5 Milestones

Owning 10, 25, 50, 100, 150, 200 and 300 of an element each double that element's output. The next milestone is shown on the reactor card.

### 4.6 Upgrades

One-time purchases that appear when size reaches their requirement. At most six are shown at once.

| Upgrade | Effect | Cost | Appears at (M☉) |
|---|---|---|---|
| Accretion disc | Taps ×3 | 0.3 | 0.06 |
| Proton chain boost | Hydrogen ×2 | 1.5 | 0.08 |
| Helium flash | Helium ×2 | 40 | 1 |
| Convective mixing | All fusion ×1.5 | 150 | 3 |
| Carbon detonation | Carbon ×2 | 400 | 10 |
| Gravity well | Taps ×5 | 1,500 | 30 |
| Neutrino cooling | Neon ×2 | 3,000 | 100 |
| Shell burning | All fusion ×2 | 10,000 | 300 |
| Oxygen ignition | Oxygen ×2 | 30,000 | 1,000 |
| Silicon flash | Silicon ×2 | 200,000 | 3,000 |
| Radiative zone | All fusion ×2 | 2,000,000 | 8,000 |

Upgrades reset on collapse.

### 4.7 Stellar stages

The stage name and star colour follow size:

| Size (M☉) | Stage |
|---|---|
| < 0.08 | Protostar |
| < 0.5 | Red dwarf |
| < 2 | Yellow dwarf |
| < 10 | Subgiant |
| < 100 | Giant |
| < 1,000 | Bright giant |
| < 20,000 | Supergiant |
| 20,000+ | Core collapse imminent |

### 4.8 Core collapse and remnants

From 10,000 M☉ the iron core appears and the Core collapse panel shows. At 20,000 M☉ the core fails and the player may collapse. A bigger star can keep growing for a better ending.

| Remnant | Needs (M☉) | Reward | Trade-off |
|---|---|---|---|
| **Supernova** | 20,000 | Stardust: 1 per 10,000 M☉ of size. Each stardust gives +25% to all fusion (additive). | Fast and steady. Rewards growing bigger before collapsing. |
| **Neutron star** | 20,000 | 1 pulsar: reactor cost growth −0.01 (floor 1.15) and taps +50%. | Cheaper scaling and stronger taps, but no stardust. |
| **Black hole** | 50,000 | 1 singularity: ×2 to all fusion (multiplicative). | Strongest, but needs a 2.5× bigger star, and gives no stardust. |

All remnant bonuses are permanent and stack across runs. A collapse resets mass, size, reactors and upgrades.

## 5. Progression and pacing

Targets measured with the greedy-buyer simulation in `tools/pacing-sim.js` (perfect play, one tap per second):

| Run | Reaches 20,000 M☉ |
|---|---|
| First run | about 38 minutes |
| With 2 stardust | about 25 minutes |
| With 1 singularity | about 19 minutes |

Real players are less efficient, so expect longer. A black hole at 50,000 M☉ adds a few minutes over a supernova.

Milestones for a first run (perfect play): size 1 at 2.5 min, 10 at 7 min, 100 at 14 min, 1,000 at 23 min, 3,000 at 29 min, 10,000 at 34 min.

Known balance observation: with greedy play the first run buys mostly hydrogen, helium and carbon, with a few neon. Oxygen and silicon matter mainly in later runs. If this should change, raise the late reactor output or slow early growth.

## 6. Presentation

### 6.1 Layout

- Header with the title and a tagline.
- Left column: mass, production per second, size, stage, the star canvas, and an "Accrete gas" button.
- Right column: fusion reactors, stellar upgrades, the core collapse panel, a footer with run info and a reset link.
- On screens narrower than 820 px everything stacks in one column.

### 6.2 The star

A canvas draws:

- A starfield background with twinkle.
- A corona and body whose radius grows with the logarithm of size.
- Colour by stage (dim brown protostar, then red, yellow, orange, pink).
- One dashed shell per owned element, rotating, as the "onion" structure of a massive star.
- A grey iron core dot from 10,000 M☉.
- Gas particles drifting in. More production means more particles. Taps add a burst and a floating "+gain" number.

### 6.3 Feedback

- Toasts for unlocks, ignition, offline gains and collapses.
- A full-screen flash on collapse: white for a supernova, pale blue for a neutron star, black for a black hole.
- Confirmation dialogs for collapse and reset.

### 6.4 Number format

Under 0.01 shows four decimals, under 1 shows three, under 100 shows two, then suffixes k, M, B, T, Qa, Qi, then exponent form.

## 7. Persistence

- Autosave to `localStorage` every 5 seconds and on page unload. Key: `stellar-forge-v1`.
- Offline progress is credited at the current production rate, capped at 8 hours.
- Loading merges saved data over a fresh state, so new fields get defaults and old saves keep working.
- Storage can be blocked or empty in some environments. The game works without it but will not remember progress.

## 8. Technical overview

- One self-contained `index.html`: markup, CSS and JavaScript. No libraries, no network calls.
- Game rules are a block of pure functions between `/*CORE_START*/` and `/*CORE_END*/`. The pacing simulator loads exactly this block.
- The Cloudflare Worker (`worker.js`) embeds the HTML as a string and serves it. It is generated from `index.html`.
- See `CLAUDE.md` for commands and conventions.

## 9. Out of scope (for now)

- Sound and music.
- Save export and import.
- Achievements.
- Multiple stars at once.
- Localisation.

## 10. Ideas backlog

- Make later elements matter more in the first run.
- Visual change per remnant (a neutron-star or black-hole screen, or a remnant badge in the header).
- Binary systems and mass transfer.
- Achievements and a stats screen.
- Save export and import.
- A sound pass: a soft hum that rises with production, a chime on unlocks.
- Reduced-motion setting for the canvas.
- A "prestige tree" for stardust, pulsars and singularities.
