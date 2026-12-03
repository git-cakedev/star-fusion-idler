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

1. Gather mass from asteroids and nebulae drifting into the star (tap to hurry them) and from passive production.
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

Below 0.08 M☉ the star is a protostar. Only drifting mass and a tiny passive trickle (0.0005 M☉/s) work. At 0.08 M☉, hydrogen fusion ignites and reactors start producing.

### 4.3 Accretion (drifting mass and solar flares)

Mass is gathered by asteroids and nebulae that fall into the star. They are not tapped for mass directly. Tapping fires a **solar flare** that hurries them along.

Base mass unit = `(0.002 + 0.05 × production per second) × click multipliers × (1 + 0.5 × pulsars)`. The "click" upgrades and pulsars scale this unit.

| Body | Average mass | Share of spawns |
|---|---|---|
| Asteroid | 0.6 × base unit | 80% |
| Nebula | 2.4 × base unit | 20% |

Each body's mass is its kind's average times a random 0.4 to 1.6 (so an asteroid is 0.24 to 0.96 units, a nebula 0.96 to 3.84). **The more mass a body has, the bigger it is drawn** (radius grows with the square root of mass), so a big asteroid can be worth more than a small nebula and you can see which is which. A body's mass is also scaled by its **precision multiplier** (below), which starts at ×1. Mass is worked out when the body lands, so upgrades bought while it is in flight count. The button shows what a typical asteroid and nebula are worth, before any multiplier.

- **Spawning:** a new body appears every 1.2 s at a random angle, 140 to 176 px from the star's centre on the 380 px canvas ("a medium distance away"; it moves out a little as the star grows). At most 5 are in flight, so a free slot refills at once.
- **Drifting:** inward speed starts at 4 px/s and rises to 2.5× as the body nears the star (gravity pull). Unhurried, a body takes about 10 to 17 s to arrive.
- **Solar flare:** a tap shoots a flare from the star's edge at **the one body it is aimed at**, and only that body gets a speed boost (70 px/s, decaying at 1.6/s, capped at 140 px/s). Bigger bodies are easier to hit.
  - A tap off the star hits the nearest body within 56 px of that body's edge.
  - A tap on the star itself points a ray from the centre and hits the body closest to that direction, however far away.
  - A tap with nothing aimed at fizzles: a short, dim flare and no boost.
  - The "Fire solar flare" button flares at a **random** body in flight (or fizzles if there are none).
- **Precision multiplier:** a tap that lands near the centre of the body it hits adds to a multiplier on that body's mass. The reward is +0.4 at dead centre, falling in a straight line to nothing 24 px from the centre, and it stacks on the same body up to ×4 (so about 8 perfect taps). It is shown as a gold ring and a "×N" label on the body (the ring brightens as the multiplier grows), a "×N" pop-up where you hit (with "Bullseye!" for a near-perfect tap), and in the landing number. Taps on the star itself, the button and fizzled flares earn no precision, because none of them aim at a point on the body.
- **Idle play works:** with no taps income is lower but not zero. Tapping about once a second with human aim is roughly 9% faster over a first run, and more so in the first few minutes. More than about 1 tap/s adds little because spawning is the limit. Precision is worth a few minutes on top, because incoming mass is a minority of income once reactors scale.

Nothing here is saved. The sky is empty at load and after a collapse.

### 4.4 Fusion reactors

Each element is a reactor type that can be bought repeatedly. Cost of the n-th unit = `base × growth^n`.

Cost growth = `max(1.15, 1.27 − 0.01 × pulsars) + min(0.30, 0.012 × stardust)`. The base is 1.27. Each pulsar lowers it (never below 1.15 before stardust). Each stardust adds 0.012, up to +0.30. Stardust is the price of its +25% fusion: the more you hold, the faster each extra reactor gets expensive. The reactor panel shows the current value.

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
| Accretion disc | Asteroid and nebula mass ×3 | 0.3 | 0.06 |
| Proton chain boost | Hydrogen ×2 | 1.5 | 0.08 |
| Helium flash | Helium ×2 | 40 | 1 |
| Convective mixing | All fusion ×1.5 | 150 | 3 |
| Carbon detonation | Carbon ×2 | 400 | 10 |
| Gravity well | Asteroid and nebula mass ×5 | 1,500 | 30 |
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
| **Supernova** | 20,000 | Stardust: 1 per 10,000 M☉ of size. Each stardust gives +25% to all fusion (additive). | Fast and steady. Rewards growing bigger before collapsing. Each stardust also adds +0.012 to reactor cost growth (up to +0.30). |
| **Neutron star** | 20,000 | 1 pulsar: reactor cost growth −0.01 (floor 1.15) and asteroid and nebula mass +50%. | Cheaper scaling and richer incoming mass, but no stardust. |
| **Black hole** | 50,000 | 1 singularity: ×2 to all fusion (multiplicative). | Strongest, but needs a 2.5× bigger star, and gives no stardust. |

All remnant bonuses are permanent and stack across runs. A collapse resets mass, size, reactors and upgrades.

### 4.9 Remnant Lab

A panel that appears once the player has any stardust. It sells permanent, levelled improvements paid with stardust. Spending does **not** lower the stardust count used for the +25% fusion bonus or the reactor-cost penalty: the Lab spends from a separate pool, `stardust earned − stardust spent` (`S.spent`). Each purchase asks for confirmation.

| Item | Levels and cost (✦) | Effect per level | Takes effect |
|---|---|---|---|
| Seed reactors | 1, 2, 3 | Each new star starts with 5 more hydrogen reactors (5, 10, 15). | Next star |
| Fossil physics | 1, 2, 4 | Each new star starts with the next stellar upgrade already bought (Accretion disc, then Proton chain boost, then Helium flash). | Next star |
| Long night | 1, 2 | Offline cap 8 h → 12 h → 24 h. | Now |
| Brittle core | 2, 3 | Collapse threshold 20,000 → 18,000 → 16,000 M☉. Stardust is still 1 per 10,000 M☉, so collapsing at the lower threshold gives less. | Now |

Maxing the Lab costs 19 stardust, a few supernovae's worth.

### 4.10 Records and achievements

A Records card shows this star's age, stars collapsed (by remnant), fastest collapse, biggest star and mass gathered across all stars. Ten achievements are listed beneath it and toast when earned: First light, Giant (100 M☉), Full ladder (a reactor of every element), Centurion (100 of one element), Fully upgraded, Bullseye (land a body at ×4), Core collapse, Remnant collector (one of each remnant), Quick burn (collapse within 20 minutes), Hypergiant (100,000 M☉). They are cosmetic. Saves from before records began have no known birth time, so their current star cannot set a fastest-collapse record.

## 5. Progression and pacing

Targets measured with the greedy-buyer simulation in `tools/pacing-sim.js` (perfect play, one tap per second aimed at the oldest drifting body, using the real sky physics from the core block):

| Run | Reaches 20,000 M☉ | Before drifting mass and the cost change |
|---|---|---|
| First run | about 40 minutes | 38 |
| First run, no taps at all | about 44 minutes | n/a |
| With 2 stardust | about 29 minutes | 25 |
| With 5 stardust | about 21 minutes | 17 |
| With 10 stardust | about 15 minutes | 11 |
| With 1 singularity | about 21 minutes | 19 |

Remnant Lab runs (0 stardust held, 1 tap/s, 14 px aim), from the sim's Lab rows:

| Lab levels | Reaches the collapse threshold |
|---|---|
| Seed reactors 3 | about 32 minutes |
| Fossil physics 3 | about 31 minutes |
| Both 3 | about 27 minutes |
| Both 3, Brittle core 2 (16,000 M☉) | about 26 minutes |

The Lab mostly speeds the opening (size 10 in about 1 minute with both maxed, against 8) and does not change runs without it.

Stardust now carries a cost: the more you hold, the less each one speeds up a run (about 8% slower than before at 0 to 2 stardust, about 34% slower at 10). Real players are less efficient, so expect longer. A black hole at 50,000 M☉ adds a few minutes over a supernova.

The sim taps the oldest body in flight once a second, landing a random distance (up to 14 px) from its centre, a plausible human. Aim quality for a first run: perfect aim about 38 minutes, 14 px about 40, 28 px (sloppy) about 41, no taps about 44. The table's stardust rows use the 14 px aim.

Milestones for a first run (14 px aim): size 1 at 3 min, 10 at 8 min, 100 at 15 min, 1,000 at 25 min, 3,000 at 31 min, 10,000 at 36 min.

Known balance observation: with greedy play the first run buys mostly hydrogen, helium and carbon, with a few neon. Oxygen and silicon matter mainly in later runs. If this should change, raise the late reactor output or slow early growth.

## 6. Presentation

### 6.1 Layout

- Header with the title and a tagline.
- Left column: mass, production per second, size, stage, the star canvas, and a "Fire solar flare" button that shows what an asteroid and a nebula are worth right now.
- Right column: fusion reactors, stellar upgrades, the core collapse panel, a footer with run info and a reset link.
- On screens narrower than 820 px everything stacks in one column.

### 6.2 The star

A canvas draws:

- A starfield background with twinkle.
- A corona and body whose radius grows with the logarithm of size, flattening toward a maximum of 130 px so there is always room around the star for drifting mass.
- Colour by stage (dim brown protostar, then red, yellow, orange, pink).
- One dashed shell per owned element, rotating, as the "onion" structure of a massive star.
- A grey iron core dot from 10,000 M☉.
- Ambient gas particles drifting in. More production means more particles.
- Asteroids (grey-brown, tumbling) and nebulae (soft purple and teal clouds) drifting in, each drawn at a size that follows its mass. They shrink slightly as they reach the surface, and trail an orange streak while hurried.
- Solar flares: a glowing orange-white loop that leaps from the star's edge to the body it is aimed at and fades in about half a second. A flare with nothing aimed at is shorter and dimmer.
- Landing: a few sparks and a floating "+mass" number where the body hits the star.

### 6.3 Feedback

- Toasts for unlocks, ignition, offline gains, collapses, Lab purchases and achievements. Toasts queue, so two at once are both shown.
- A full-screen flash on collapse: white for a supernova, pale blue for a neutron star, black for a black hole.
- Confirmation dialogs for collapse and reset.

### 6.4 Number format

Under 0.01 shows four decimals, under 1 shows three, under 100 shows two, then suffixes k, M, B, T, Qa, Qi, then exponent form.

## 7. Persistence

- Autosave to `localStorage` every 5 seconds and on page unload. Key: `stellar-forge-v1`.
- Offline progress is credited at the current production rate, capped at 8 hours (12 or 24 with the Long night Lab item).
- Time a tab spends in the background is measured on the wall clock and credited the same way when the tab returns. Browsers pause animation frames in hidden tabs, so without this the time was lost. The sky does not run while away.
- Saves also happen when the tab is hidden and on `pagehide`, since mobile browsers often skip `beforeunload`.
- Loading merges saved data over a fresh state, so new fields get defaults and old saves keep working.
- Storage can be blocked or empty in some environments. The game works without it but will not remember progress.
- Debug mode (`?debug` in the URL) makes purchases free and unlimited for testing. It never writes to storage, so a debug session cannot overwrite a real save.

## 8. Technical overview

- One self-contained `index.html`: markup, CSS and JavaScript. No libraries, no network calls.
- Game rules are a block of pure functions between `/*CORE_START*/` and `/*CORE_END*/`. The pacing simulator loads exactly this block.
- The Cloudflare Worker (`worker.js`) embeds the HTML as a string and serves it. It is generated from `index.html`.
- See `CLAUDE.md` for commands and conventions.

## 9. Out of scope (for now)

- Sound and music.
- Save export and import.
- Multiple stars at once.
- Localisation.

## 10. Ideas backlog

- Make later elements matter more in the first run.
- Visual change per remnant (a neutron-star or black-hole screen, or a remnant badge in the header).
- Binary systems and mass transfer.
- Save export and import.
- A sound pass: a soft hum that rises with production, a chime on unlocks.
- Reduced-motion setting for the canvas.
- Extend the Remnant Lab with items bought by pulsars or singularities.
