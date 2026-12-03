# Changelog

All notable changes to Stellar Forge (`star-fusion-idler`). This log was written retroactively from the git history, so dates are commit dates. Save key is `stellar-forge-v1` throughout, and no saved fields have changed.

## 2026-12-03 (later)

### Added
- Remnant Lab. Spend stardust on Seed reactors, Fossil physics (start with early upgrades), Long night (offline cap 12 h, 24 h) and Brittle core (collapse at 18,000 or 16,000 M☉). Spending keeps the stardust's fusion bonus.
- Records card: this star's age, collapses by remnant, fastest collapse, biggest star, lifetime mass. Ten achievements.
- Pacing sim rows for Lab levels.

### Fixed
- Progress in a background tab. Hidden-tab time is now credited on return instead of being lost.
- Unlock toasts showed only on the first star. They now show every run.
- Ignition showed two toasts at once and only the second was seen. Toasts now queue.
- Saves on `pagehide` and when the tab is hidden, for mobile browsers.

### Saves
New fields with defaults: `lab`, `spent`, `ach`, `total`, `best`, `novae`, `started`. Key unchanged (`stellar-forge-v1`); old saves load as before.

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
