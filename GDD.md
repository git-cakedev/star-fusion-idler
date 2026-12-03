# Stellar Forge: Game Design Document

Working title: **Stellar Forge** (repo: `star-fusion-idler`)
Platform: any modern browser, desktop or mobile. Single HTML file, no dependencies.
Genre: idle / incremental.

## 1. Pitch

You are a star. Gather gas, ignite hydrogen, and climb the periodic table as your core grows hotter and heavier, from hydrogen to helium, carbon, neon, oxygen and silicon, until the iron core begins burning your fuel away. Keep the star growing faster than the core decays and you unlock bigger endings: a black hole or a hypernova. Fail and the core collapses in a supernova. Each one makes the next star stronger.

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
- **Tap mass per minute:** a stat showing the mass banked over the last 60 seconds from bodies you flared at (a body counts once it has been flared at even once, and it counts its whole mass, not just the part the flare added). Bodies nobody flared at are not included. Short sessions are averaged over at least 10 seconds so the number doesn't spike. Display only; it is not saved.
- **Combo:** each flare that hits a body extends a combo, as long as it comes within 2 seconds of the last hit. A fizzled flare or a 2-second pause ends it. The star taps and the button count as hits. It is drawn at the top left of the canvas as "COMBO ×N" with a bar that drains over the 2 seconds, growing larger and hotter in colour at 5 and 10. The best combo is shown in the stats. It is an indicator only and gives no bonus.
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

Purchases that appear when size reaches their requirement. At most six one-time upgrades are shown at once. Prices were cut to roughly a third (the old prices left most upgrades greyed out for 10 to 20 minutes after they appeared). The two asteroid upgrades (Accretion disc and Gravity well) are **repeatable** and always stay on offer once unlocked: the first purchase gives the listed multiplier, each later purchase adds half of it again (additive: Accretion disc is ×3, ×4.5, ×6 and so on), and every purchase costs 20× the one before. The card shows its level.

During the burn (4.8) only the asteroid upgrades can be bought; fusion upgrades are closed.

| Upgrade | Effect | Cost | Appears at (M☉) |
|---|---|---|---|
| Accretion disc (repeatable) | Asteroid and nebula mass ×3, then +×1.5 per extra level | 0.23, then ×20 each | 0.06 |
| Proton chain boost | Hydrogen ×2 | 0.7 | 0.08 |
| Helium flash | Helium ×2 | 9.3 | 1 |
| Convective mixing | All fusion ×1.5 | 30 | 3 |
| Carbon detonation | Carbon ×2 | 87 | 10 |
| Gravity well (repeatable) | Asteroid and nebula mass ×5, then +×2.5 per extra level | 300, then ×20 each | 30 |
| Neutrino cooling | Neon ×2 | 800 | 100 |
| Shell burning | All fusion ×2 | 2,700 | 300 |
| Oxygen ignition | Oxygen ×2 | 8,600 | 1,000 |
| Silicon flash | Silicon ×2 | 33,000 | 3,000 |
| Radiative zone | All fusion ×2 | 130,000 | 8,000 |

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

### 4.8 Core collapse, the burn and remnants

**The burn.** At 10,000 M☉ the core turns to iron and the fuel starts to run out. Reactors burn out in order (hydrogen first, then helium, carbon, neon, oxygen, silicon), one layer every 180 s (18 minutes in all, only while the game is open). The burning layer drains its owned reactors steadily, then the layer is spent: its card shows "Fuel exhausted" and cannot be bought. A spent layer's reactors produce nothing.

**No new fusion.** Once the core is iron, no reactors can be built and no fusion upgrades bought: the star has to sustain itself on what it built before, plus asteroid upgrades, taps, planets and comets (the only source of new reactors during the burn). Without this, the late upgrades bought during the 18-minute burn made growth explode by many orders of magnitude.

**Stability.** A line starts at 20,000 M☉ and doubles every 150 s of burn (about 2.9M at the end). While the star is at or above the line a stability meter fills (60 s from empty); below it, it drains (30 s). The core counts as stable only while the meter is full.

**Failure.** When the last layer burns out, an unstable core collapses into a supernova by itself (online only; no choice, stardust as normal, with the size-based amount). A stable core instead lets the player choose. After the burn ends a supernova is always available, so a failed core never gets stuck. Time away never advances the burn and never forces a collapse: offline, failing stays optional.

| Remnant | Needs | Reward | Trade-off |
|---|---|---|---|
| **Supernova** | 20,000 M☉ (or once the fuel is spent) | Stardust: 1 per 10,000 M☉ of size. Each stardust gives +25% to all fusion up to 8 stardust (+200%), then less each, approaching a ceiling of +400% (×5 in all). | Fast and steady. Each stardust also adds +0.012 to reactor cost growth (up to +0.30). |
| **Neutron star** | 20,000 M☉ | 1 pulsar: reactor cost growth −0.01 (floor 1.15) and asteroid and nebula mass +50%. | Cheaper scaling and richer incoming mass, but no stardust. |
| **Black hole** | 500,000 M☉ and a stable core | 1 singularity: ×2 to all fusion (multiplicative). | Strongest of the single rewards; no stardust. |
| **Hypernova** | 5,000,000 M☉ and a stable core | 1 singularity and 1 pulsar. | The best ending, only reachable with several stardust or a singularity. |

All remnant bonuses are permanent and stack across runs. A collapse resets mass, size, reactors, upgrades and the burn.

### 4.8b Precious asteroids

Once a star has gone supernova at least once (`S.novae` > 0), each asteroid has a chance to spawn precious: 2%, plus 0.4% per supernova after the first, up to 4%. A precious asteroid carries ×6 mass and is drawn large (about 4× the area of a normal one) as a faceted gold-and-crystal rock with a warm glow, twinkling glints and a "PRECIOUS ×6" label. Landing it bursts into gold sparks with "💎 Precious!". The first one in a session gets a toast. Constants: `GEM`, `gemChance`. At ×8 the sim pushed 5 stardust into a hypernova, so it was set to ×6.

### 4.9 Comets

About every 3 minutes (110 to 250 s) once ignited, a comet streaks across the scene on a path bent by the star's gravity, taking about 8 s, with an ion tail blown straight out by the solar wind and a curved dust tail. A toast announces it. Tap within 30 px of its head (or press Space or Enter with the star focused) to catch it: you get free reactors worth 90 s of fusion income, as many as that budget would buy, from the newest open, unspent tier it can afford (so a comet never hands out a tier you could not buy yet). Missed comets are gone. Comets never come while you are away. Debug mode sends one every 20 s. Constants: `COMET`, `nextComet`, `cometPrize`, `grantComet`.

### 4.10 Planets

Nebulae left alone attract each other when within 140 px, drifting together at 9 px/s, unless a flare is hurrying them. Touching nebulae merge (mass added, best multiplier kept). A clump of 6 or more mass units (about three average nebulae) condenses into a planet, up to 3 per run. Planets orbit the star on tilted orbits for the rest of the run (they are saved, and reset on collapse) and pull in 3% × their units × the current asteroid value per second, so they scale with the accretion upgrades and pulsars, keep working offline, and help sustain the star during the burn. Constants: `PLANET`, `planetIncome`. The badge row shows the planet count and their income.

## 5. Progression and pacing

Targets measured with the greedy-buyer simulation in `tools/pacing-sim.js` (one tap per second aimed at the oldest drifting body, landing up to 14 px from its centre; runs with stardust assume a supernova per 3 stardust, which turns on precious asteroids; it catches 80% of comets when tapping and none when idle; planets form from the real sky physics):

| Run | 20,000 M☉ | Burn ends | Size then | Best event | Comets / planets |
|---|---|---|---|---|---|
| First run | 20 min | 37 min | 500k | Supernova (core fails) | 10 / 3 |
| First run, idle | 27 min | 44 min | 76k | Supernova | 0 / 3 |
| 2 stardust | 15 min | 33 min | 1.5M | Black hole (open about 6.5 min) | 9 / 3 |
| 5 stardust | 11.5 min | 29 min | about 4M | Black hole, stable at end | 8 / 2 |
| 10 stardust | 8.5 min | 26 min | about 17M | Hypernova (about 8 min) | 7 / 1 |
| 25 stardust | 10.5 min | 28 min | 5.4M | Hypernova | 6 / 2 |
| 100 stardust | 10.3 min | 28 min | 8.3M | Hypernova | 5 / 3 |
| 1 singularity | 11 min | 29 min | 1.3M | Black hole (about 7.5 min) | 8 / 2 |

Stardust has diminishing returns: +25% each up to 8, then a slow climb toward +250% (`dustBonus`, `DUST_KNEE`, `DUST_TOP`). It also makes reactors pricier (capped at +0.30 growth at 25). With the cheaper upgrades, 20,000 M☉ levels off at about 10.5 minutes however much stardust you hold. Pulsars and singularities stack on top. Every run also includes the 18-minute burn, so a run is never shorter than about 27 minutes. Real players are less efficient, so expect longer.

Aim quality for a first run (time to 20,000 M☉): perfect aim 21.5 min, 14 px 20, 28 px 24, idle 27. Time to 20,000 M☉ ignoring the burn: 19.9 min.

Milestones for a first run (14 px aim): size 1 at 2.7 min, 100 at 11 min, 10,000 at 19 min.

Balance notes: the economy grows very fast once the late upgrades are owned, which is why reactors and fusion upgrades lock during the burn. Cheaper early upgrades push every run toward the hypernova, so `BH_AT`, `HYPER_AT` and the line's `double` are tuned to the new sizes. If runs feel too quick, raise upgrade prices or `GROWTH` and rerun the sim.

## 6. Presentation

### 6.1 Layout

- Header with the title (the tagline hides on narrow phones).
- Left column: the star scene with every meter on it. Corners: mass and gain per second (top left), star size and stage (top right), tap mass per minute (bottom left), best combo (bottom right). The live combo shows at the bottom centre. During the burn, the fuel and stability meters are drawn inside the star (6.2). Under the scene: badges for stardust, pulsars and singularities, the "Fire solar flare" button (shows what an asteroid and a nebula are worth right now), and a collapsible "How it works", open for new players only.
- Right column: fusion reactors, stellar upgrades, the core collapse panel (text and choices only, no bars), a footer with run info and a reset link.
- Reactor buttons show the cost and the gain per second the purchase adds. Reactors and upgrades you can afford get a highlighted border.
- On screens narrower than 820 px everything stacks in one column, and once the star scrolls out of view a slim bar pinned to the top shows mass, gain per second and a Flare button.
- Tap targets are at least 40 px tall. Keyboard: focus the star and press Space or Enter to flare. Toasts are announced to screen readers. With reduced motion set, the surface moves slowly and the star doesn't pulse.

### 6.2 The star

A canvas draws:

- A starfield with twinkle and a faint glow tinted by the star's colour.
- A soft corona and slowly turning, breathing streamers; the protostar only gets a dim glow.
- A body whose radius grows with the logarithm of size, flattening toward a maximum of 130 px so there is always room around the star for drifting mass. Colour by stage (dim brown protostar, then red, yellow, orange, pink).
- A realistic surface: a hotter, whiter centre with limb darkening toward a redder edge; boiling granulation (procedural convection cells, two layers cross-fading over a coarse supergranulation layer); sunspots that rotate with the star and foreshorten toward the limb; a thin pink chromosphere rim; and prominences, low arches of plasma that rise from the limb and fall back. The surface is rendered offscreen about 20 times a second and scaled each frame, to keep phones at 60 fps.
- From 10,000 M☉ (the burn), inside the star: six fuel arcs, one per element in its colour, that drain clockwise from the top in the order they burn out (the burning one pulses, spent ones go grey); a stability ring that fills blue to gold above the line, orange-red below it, and glows when stable; and a core readout with time until the core fails, the status (stable, stabilising, below line) and the current line. When the fuel is spent it shows "FUEL SPENT" and stable or failed. While below the line the star throbs and takes a red tint.
- Solar wind (visual only, from ignition): faint streaks of plasma stream out from the limb along a gently curved Parker spiral and speed up as they go. It gets stronger as the star grows and blows 1.6× harder while the core is below the stability line. Every 7 to 16 s a gust throws a dense cone of plasma in one direction. Drifting asteroids and nebulae grow tails that point away from the star, longer the closer they are (nebulae blue, asteroids dusty). A collapse sends a blast wave out on the wind. With reduced motion it is about a third as dense.
- Comets (4.9): a bright nucleus and coma, a blue ion tail pointing away from the star, a curved warm dust tail, and a dashed pulsing ring that marks it as tappable. Catching one fires a flare at it with a burst of sparks.
- Planets (4.10): small shaded spheres lit from the star's side, some ringed, on faint tilted orbit guides; they pass behind the star and in front of it. A ring pulse and "A planet forms!" mark the moment one condenses.
- The stellar system (visual only): remnants of past runs orbit the new star on tilted, faintly drawn orbits, passing behind and in front of it. Past supernovae coalesce into up to 2 companion stars (one nova makes a binary; more novae are shared between the companions and make them bigger); a companion that swings close feeds a ribbon of gas onto your star. Each pulsar is a neutron star (a tiny bright core with two sweeping lighthouse beams), each singularity a black hole (a black horizon with a photon ring, a Doppler-bright accretion disc and lensed light arching over the top), up to 2 of each; a black hole that passes close strips a stream of gas off your star. After a collapse the new remnant spirals out from the centre to its orbit over 3 s. The badge row names the system (binary, triple … septuple).
- Orbital dynamics (visual only): planets and remnants are simulated as point masses. The star holds them in orbit, each pulls on the others in proportion to its mass (black holes hardest, then companion stars, neutron stars, planets), and a passing comet tugs them too, so orbits visibly wobble and bodies swing each other around when they pass close. A tap gives orbiters within 110 px a light push away from the tap point (a planet next to a tap swings out about 10 to 20 px). A gentle restoring force eases every orbit back to its home radius and circular speed over about 6 s, and soft walls keep them out of the star and on screen. It never changes planet income or any other number.
- Ambient gas particles drifting in. More production means more particles.
- Asteroids (grey-brown, tumbling) and nebulae (soft purple and teal clouds) drifting in, each drawn at a size that follows its mass. They shrink slightly as they reach the surface, and trail an orange streak while hurried.
- Solar flares: a glowing orange-white loop that leaps from the star's edge to the body it is aimed at and fades in about half a second. A flare with nothing aimed at is shorter and dimmer.
- Landing: a few sparks and a floating "+mass" number where the body hits the star.

### 6.3 Feedback

- Toasts for unlocks, ignition, offline gains and collapses.
- A full-screen flash on collapse: white for a supernova, pale blue for a neutron star, black for a black hole.
- Confirmation dialogs for collapse and reset.
- A one-time joke: the first time a star reaches 1 M☉ ever, a fake mobile-game "ad" pops up ("Sponsored · Sol Industries™", a fictional company): CONGRATULATIONS, you are exactly as massive as the Sun, ★★★★★ from 8 billion reviews, a pulsing CLAIM MY SUNSHINE button that only shakes and insists it was always free, a "watch another ad to double your mass?" link that declines, fine print that admits it isn't a real ad, and a 5-second countdown before the ✕ appears. It gives and changes nothing. `S.solAd` (saved, kept through collapses) makes sure it shows only once.

### 6.4 Number format

Under 0.01 shows four decimals, under 1 shows three, under 100 shows two, then suffixes k, M, B, T, Qa, Qi, then exponent form.

## 7. Persistence

- Autosave to `localStorage` every 5 seconds and on page unload. Key: `stellar-forge-v1`.
- Offline progress is credited at the current production rate, capped at 8 hours.
- Loading merges saved data over a fresh state, so new fields get defaults and old saves keep working. Planets (`S.planets`), the one-time ad flag (`S.solAd`) and the supernova count (`S.novae`, for the companion stars; older saves estimate it as runs − pulsars − singularities when they hold stardust) are saved; comets and the drifting sky are not.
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
