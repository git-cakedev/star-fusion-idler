# Stellar Forge

An idle/incremental game about stellar fusion. Gather mass, ignite hydrogen, and unlock heavier elements (He, C, Ne, O, Si) as your star grows. When the iron core fails, collapse into a supernova, neutron star, or black hole for permanent bonuses.

## Play

Open `index.html` in a browser. No build step, no dependencies.

## Deploy to Cloudflare Workers

`worker.js` is `index.html` embedded in a single-file Worker, configured by `wrangler.toml`.

```sh
npx wrangler deploy
```

After editing `index.html`, regenerate the worker:

```sh
node -e "const fs=require('fs');const h=fs.readFileSync('index.html','utf8');fs.writeFileSync('worker.js','// Stellar Forge: single-file Cloudflare Worker\nconst HTML = '+JSON.stringify(h)+';\n\nexport default {\n  async fetch() {\n    return new Response(HTML, { headers: { \"content-type\": \"text/html; charset=utf-8\", \"cache-control\": \"public, max-age=300\" } });\n  },\n};\n')"
```

## Pacing simulation

`node tools/pacing-sim.js` runs a greedy-buyer simulation of one run using the game's core logic (read from `index.html`) and prints when each size milestone is reached.
