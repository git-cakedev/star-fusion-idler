# CLAUDE.md

Guidance for working on this repo. Game design details are in `GDD.md`.

## What this is

Stellar Forge: an idle/incremental browser game about fusion in a star. Currency is mass. Elements unlock as the star grows. Collapse into a supernova, neutron star, black hole or hypernova for permanent bonuses. Comets give free reactors; nebulae left alone merge into planets. Repo name: `star-fusion-idler`.

## Layout

| Path | Purpose |
|---|---|
| `index.html` | The whole game: markup, CSS, JS. Source of truth. |
| `worker.js` | Cloudflare Worker that serves `index.html`. **Generated. Do not edit by hand.** |
| `wrangler.toml` | Worker config. Name must stay `star-fusion-idler` to match the Cloudflare project. |
| `tools/pacing-sim.js` | Greedy-buyer simulation of one run (with the real sky physics and one tap per second aimed at the oldest body, landing up to 14 px off-centre), for balance checks. Prints runs at 0, 2, 5 and 10 stardust, idle, 2 taps/s, and perfect/sloppy aim. |
| `GDD.md` | Game design document. |

## Commands

```sh
# Syntax-check the game script
node -e "const h=require('fs').readFileSync('index.html','utf8');new Function(h.split('<script>')[1].split('</script>')[0]);console.log('ok')"

# Balance check: prints the time to each size milestone
node tools/pacing-sim.js

# Regenerate the Worker after ANY change to index.html
node -e "const fs=require('fs');const h=fs.readFileSync('index.html','utf8');fs.writeFileSync('worker.js','// Stellar Forge: single-file Cloudflare Worker\nconst HTML = '+JSON.stringify(h)+';\n\nexport default {\n  async fetch() {\n    return new Response(HTML, { headers: { \"content-type\": \"text/html; charset=utf-8\", \"cache-control\": \"public, max-age=300\" } });\n  },\n};\n')"

# Deploy (needs a Cloudflare login)
npx wrangler deploy
```

There is no build step and no package.json. Open `index.html` in a browser to play.

## Architecture

- `index.html` has one `<script>`. Near the top is the **core block** between `/*CORE_START*/` and `/*CORE_END*/`: constants (`ELEMENTS`, `UPGRADES`, `STAGES`, thresholds) and pure functions (`mps`, `clickGain`, `unitCost`, `bulkCost`, `maxAfford`, `dustGain`, `advance`, `growth`, the sky functions `stepSky` and `tapSky`, and so on). They take the state `S` (and the `sky` object) and return values. No DOM access inside the block. Random numbers are passed in (`rnd`) so the sim can seed them.
- Below it: number formatting, state load and save, DOM construction and updates, actions (`buyEl`, `buyUp`, `flare`, `land`, `collapse`), then the canvas drawing and the `requestAnimationFrame` loop.
- UI updates run about every 100 ms, not every frame. Saving runs every 5 seconds.
- Drawing: `draw()` calls `drawBackdrop`, `drawCorona`, `drawWind` (visual-only solar wind: `wind` particles, `gust`, `windBurst` on collapse; `drawWindTail` gives bodies tails), `drawCompanions` (visual-only stellar system: companion stars from `S.novae`, neutron stars from pulsars, black holes from singularities, up to 2 each, back and front passes around the star; `compBorn` animates a new remnant after a collapse), orbits from `stepOrbits` (visual-only N-body: `ORB`, `orbiters` keyed `p<i>`/`c<kind><i>`, star gravity + mutual pulls + comet tug + a keeper spring toward home radius and circular speed, soft walls; `nudgeOrbiters` on every tap), `drawSurface` (a cached offscreen render of `renderSurface`, refreshed about 20 times a second), `drawProms` and `drawMeters` (fuel arcs, stability ring and core readout inside the star during the burn), then flares, bodies, sparks, combo and text. All meters live on the star scene: the HUD corners are HTML overlays (`.hud`, `pointer-events:none`) over the canvas, and the collapse card has no bars. On phones a pinned `#mini` bar (IntersectionObserver on `#scene`) shows mass and a Flare button.
- Full screen: `body.fs` (`setFs`, `enterFs`, `exitFs`, `toggleFs`; header `#fsBtn`, F key). CSS fixes `.left` over the page with the square `.scene` on the left and turns the right column `#shop` into a see-through panel (under the star in portrait). Native fullscreen is requested on `<html>` when available, so modals, the ad and toasts still show; `fullscreenchange` drops the class. `fit()` scales the canvas backing store to its drawn size (max ×4).
- Shop cards are `.shop[data-shop]` with a `.tog` heading button and a `.shop-body`; folded state is a UI preference in `localStorage` key `stellar-forge-shops` (not in `S`).
- The fake "ad" (`#ad`, `showSolAd`) is a one-time parody interstitial shown when a star first reaches 1 M☉. `S.solAd` is saved and kept through collapses so it never returns. It must stay fictional (no real brands) and give no reward. In debug mode it shows on every reload, since nothing is saved.
- **Debug mode:** open the page with `?debug`. All reactor and upgrade purchases are free and unlimited (Max buys 100), and `save()` does nothing, so the real save is never touched. A banner shows when it is on. Locked elements and upgrades still unlock by size.
- `tools/pacing-sim.js` reads the core block out of `index.html` and runs it in a function. That is why the markers must stay and the block must stay free of DOM code.

## Rules

1. **Keep it a single file with no dependencies and no network requests.** The page is also hosted where only inline code and a few CDNs are allowed.
2. **After editing `index.html`, regenerate and commit `worker.js` in the same commit.** They must never disagree.
3. **Saves must stay compatible.** State loads as `Object.assign(fresh(), saved)`. New fields need a default in `fresh()`. Do not rename or remove saved fields. If a breaking change is unavoidable, bump the key `stellar-forge-v1` and say so in the commit.
4. **Balance changes need a sim run.** Run `node tools/pacing-sim.js` before and after. The `goals` list in the sim is hard-coded, so update it if thresholds change. Record new pacing numbers in `GDD.md` section 5.
5. **Keep `GDD.md` in step with the code** when you change costs, unlock thresholds, upgrades, remnants or stages. The tables there mirror the code.
6. **Mobile first.** Check any UI change at about 380 px wide. Tap targets should stay comfortable.
7. **Guard storage.** All `localStorage` access is in try/catch. Keep it that way.
8. No `alert`, `confirm` or `prompt`. Use the in-page modal (`askModal`) and toasts.

## Balance quick reference

- Reactor cost: `base × growth^n`, growth 1.27 (minus 0.01 per pulsar, floor 1.15), plus 0.012 per stardust (capped at +0.30). See `growth(S)`.
- Mass comes from drifting asteroids and nebulae (`SKY` constants, `stepSky`, `tapSky`). Each has a random mass (0.4 to 1.6 × its kind's average) and is drawn bigger the more it carries. A tap fires a solar flare at the one body it is aimed at (`pickTarget`) and only that body is hurried. A tap near a body's centre adds to a stacking mass multiplier on it (`SKY.precise`, `SKY.sharp`, `SKY.multCap`: +0.4 at dead centre, none beyond 24 px, up to ×4). The button flares at a random body with no multiplier. Display-only tap stats (UI code, never saved): "tap mass / min" (rolling 60 s of mass from bodies you flared at, `tapLog`) and a combo of consecutive hits within 2 s (`combo`). The click upgrades and pulsars scale how much they carry. The sky is transient and never saved.
- Milestones at 10, 25, 50, 100, 150, 200, 300 owned each double an element's output.
- Burn: from 10,000 M☉ (iron) reactors burn out in order, `BURN` `{step:180,line0:20000,double:150,fill:60,drain:30}` (core: `burnStep`, `burnLine`, `stable`, `spent`). Stability meter fills above the line, drains below; full = stable. Unstable at the end forces a supernova online only; offline never advances the burn. During the burn no reactors can be built and only accretion upgrades bought (`canBuild`, `upOpen`); without that lock the late economy snowballs. Collapse at 20,000; black hole at 500,000 (`BH_AT`) and hypernova at 5,000,000 (`HYPER_AT`) need a stable core.
- Asteroid upgrades (`u1` Accretion disc, `u6` Gravity well) are `repeat:true`: `S.upg[id]` is a purchase count (old saves stored 1), first level `mult`, each later level adds `more` of it (additive), cost ×`grow` (20) per level (`upMult`, `upCost`, `upOpen`). Upgrade prices are about a third of the original ones.
- Precious asteroids (`GEM`, `gemChance`, `b.gem`): after the first supernova, 2% of asteroids (+0.4% per further supernova, max 4%) spawn precious, worth ×6 and drawn large (`GEM.size` 28). `drawGem` draws them. The sim sets `S.novae` from stardust.
- Comets (`COMET`, `nextComet`, `cometPrize`, `grantComet` in the core; flight and catching in UI code: `comet`, `stepComet`, `catchComet`, `drawComet`): every 110 to 250 s, tap to catch, free reactors worth 90 s of fusion income from the newest affordable tier. Transient.
- Planets (`PLANET`, `planetIncome`, merging inside `stepSky`): untouched nebulae within 140 px attract and merge; 6+ units condense into a planet (max 3 per run, saved in `S.planets`, reset on collapse), each adding 3% × units × `clickGain` per second via `perSec`. The sim counts comets caught (80% when tapping) and planets formed.
- Stardust: +25% all fusion each up to 8, then diminishing toward +250% (`dustBonus`, `DUST_KNEE`, `DUST_TOP`), 1 per 10,000 M☉ size, but pricier reactors (capped at +0.30 growth). 20,000 M☉ takes about 10.5 min at very high stardust. Pulsar: cheaper reactors, +50% mass per asteroid and nebula. Singularity: ×2 all fusion.
- First run with a plausible human aim (14 px): about 20 minutes to 20,000 M☉ and about 37 for the whole run including the burn (idle: 27 and 44). Ends in a supernova; 2 to 5 stardust reach a black hole, about 10 a hypernova.

## Git

- Branch: `main`. Small, focused commits with a clear subject line.
- Commit identity used so far: `git-cakedev <git-cakedev@users.noreply.github.com>`.
- Do not commit secrets or Cloudflare tokens.

## Hosting notes

- Live site: a Cloudflare Worker named `star-fusion-idler`.
- Cloudflare Git auto-deploy did not connect (the clone step failed), so deploys were done by pasting `worker.js` into the dashboard's Edit code box, or with `npx wrangler deploy`.
- Config is at the repo root, so Workers Builds settings should use root directory `/`, no build command, and deploy command `npx wrangler deploy`.
