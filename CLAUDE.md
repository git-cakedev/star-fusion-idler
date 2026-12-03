# CLAUDE.md

Guidance for working on this repo. Game design details are in `GDD.md`.

## What this is

Stellar Forge: an idle/incremental browser game about fusion in a star. Currency is mass. Elements unlock as the star grows. Collapse into a supernova, neutron star or black hole for permanent bonuses. Repo name: `star-fusion-idler`.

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
- Mass comes from drifting asteroids and nebulae (`SKY` constants, `stepSky`, `tapSky`). Each has a random mass (0.4 to 1.6 × its kind's average) and is drawn bigger the more it carries. A tap fires a solar flare at the one body it is aimed at (`pickTarget`) and only that body is hurried. A tap near a body's centre adds to a stacking mass multiplier on it (`SKY.precise`, `SKY.sharp`, `SKY.multCap`: +0.4 at dead centre, none beyond 24 px, up to ×4). The button flares at a random body with no multiplier. The click upgrades and pulsars scale how much they carry. The sky is transient and never saved.
- Milestones at 10, 25, 50, 100, 150, 200, 300 owned each double an element's output.
- Collapse: iron appears at 10,000 M☉, collapse at 20,000, black hole at 50,000.
- Stardust: +25% all fusion each, 1 per 10,000 M☉ size, but pricier reactors. Pulsar: cheaper reactors, +50% mass per asteroid and nebula. Singularity: ×2 all fusion.
- Remnant Lab (`LAB`, `applyLab`, `collapseAt`, `offlineCap`): spends from `S.dust − S.spent`, so spending never lowers the stardust bonus. The sim's Lab rows pass levels to `run()`.
- First-run target with a plausible human aim (14 px): about 40 minutes to 20,000 M☉ (38 with perfect aim, 44 with no taps).

## Git

- Branch: `main`. Small, focused commits with a clear subject line.
- Commit identity used so far: `git-cakedev <git-cakedev@users.noreply.github.com>`.
- Do not commit secrets or Cloudflare tokens.

## Hosting notes

- Live site: a Cloudflare Worker named `star-fusion-idler`.
- Cloudflare Git auto-deploy did not connect (the clone step failed), so deploys were done by pasting `worker.js` into the dashboard's Edit code box, or with `npx wrangler deploy`.
- Config is at the repo root, so Workers Builds settings should use root directory `/`, no build command, and deploy command `npx wrangler deploy`.
