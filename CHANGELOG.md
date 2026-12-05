# Changelog

All notable changes to Stellar Forge (`star-fusion-idler`). This log was written retroactively from the git history, so dates are commit dates. Save key is `stellar-forge-v1` throughout. Saved fields are only ever added (with defaults), never renamed or removed.

## 2026-12-05 (full screen)

### Added
- Full screen mode (header button or the F key). The star sits on the left and the shops float on a see-through panel on the right, with a Flare and an Exit button at the top. On a portrait phone the panel sits under the star. Uses the browser's real full screen where it can (not on iPhone, where it still fills the page).
- Each shop (Fusion reactions, Stellar upgrades, Core collapse) folds open and shut from its heading. The choice is kept per browser under `stellar-forge-shops`, apart from the save.
- The star canvas renders at a higher resolution when it is drawn larger, so it stays sharp in full screen.

## 2026-12-03 (core burn and stellar system)

### Added
- Core burn. From 10,000 M☉ the iron core burns the reactors out in order (hydrogen first, one layer every 3 minutes), while a stability line rises. Stay above it to keep the bigger endings open. If the fuel runs out with an unstable core, it collapses into a supernova on its own (only while playing, never offline). No new reactors or fusion upgrades can be bought during the burn.
- Hypernova remnant: 1 singularity and 1 pulsar. Needs 5,000,000 M☉ and a stable core.
- Comets. One streaks past every few minutes; tap it for free reactors worth about 90 seconds of fusion income.
- Planets. Nebulae left alone drift together and merge; about three condense into a planet that orbits and adds income for the rest of the run (up to 3).
- Precious asteroids after the first supernova: large, glittering, worth x6.
- Remnants orbit the new star: companion stars from past supernovae (binary, triple and larger systems), neutron stars and black holes. Orbiters pull on each other and taps nudge them (visual only).
- Tap mass per minute and a combo indicator.
- Solar wind, comet and body tails, and a collapse blast wave.
- A one-time parody "ad" when a star first reaches 1 M☉. It is fictional and gives nothing.

### Changed
- All meters now live on the star: mass, gain, size and tap stats in the corners, and fuel and stability rings inside the star during the burn.
- New star renderer: granulation, limb darkening, sunspots, chromosphere, prominences and corona streamers.
- Upgrades cost about a third of what they did. Accretion disc and Gravity well can be bought repeatedly.
- Stardust has diminishing returns: +25% each up to 8, then toward a ceiling of +250%.
- Black hole now needs 500,000 M☉ and a stable core (was 50,000).
- UX: a slim bar on phones once the star scrolls away, gain previews on reactor buttons, highlights on affordable items, collapsible help, larger tap targets, keyboard flare, and reduced motion support.
- Pacing: first run reaches 20,000 M☉ in about 20 minutes and ends around 37 with the burn. Stardust levels off at about 10 minutes to 20,000 M☉.

### Saves
- New saved fields, all with defaults: `burn`, `bacc`, `stab`, `planets`, `novae`, `solAd`. Upgrade levels are stored as counts; old saves load as level 1.

## 2026-12-03

### Added
- Drifting asteroids and nebulae. Mass now arrives as bodies that spawn a medium distance out and drift into the star.
- Solar flare taps. A tap fires a flare at the one body it is aimed at and hurries only that body. The button flares at a random body.
- Precision bonus. A tap near a body's centre adds to a stacking mass multiplier on it: +0.4 at dead centre, none beyond 24 px, capped at x4.
- Random body mass (0.4 to 1.6x its kind's average). Bodies are drawn bigger the more mass they carry.
- Debug mode. Open the page with `?debug` for free, unlimited purchases. It never saves, so the real save is untouched.

### Changed
- Reactor cost growth is now 1.27 (was 1.25), plus 0.012 per stardust, capped at +0.30. The reactor panel shows the current value.
- Star radius flattens toward 130 px to leave room for drifting mass.
- Pacing sim now runs the sky physics with a plausible human aim error. First run to 20,000 M☉ is about 40 minutes (44 with no taps), up from 38.
- `worker.js` regenerated. `GDD.md` and `CLAUDE.md` updated to match.

## 2026-12-01

### Added
- `GDD.md` game design document and `CLAUDE.md` contributor guidance.
- Initial release of Stellar Forge: a single-file idle game about fusion in a star, with elements, upgrades, stardust, pulsars, and collapse into a supernova, neutron star or black hole. Includes the Cloudflare Worker wrapper and `tools/pacing-sim.js`.

### Changed
- Worker name now matches the Cloudflare project (`star-fusion-idler`).
- Moved `worker.js` and `wrangler.toml` from `worker/` to the repo root.
