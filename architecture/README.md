# jgb.solutions architecture

![How jgb.solutions works](jgb-solutions-architecture.png)

A one-page, comic-style map of how jgb.solutions runs: who uses it, the front door, where it runs and its
data stores, where its content comes from, shipping a change, its daily scheduled check, and a few key
numbers. Drawn on 2026-12-07 from this repo's `main` branch (the sources are in the picture's footer).
When the setup changes, update the SVG, then render the PNG again. This repo is public, so the picture
stays public-safe: no internal hostnames or IPs, limits or budgets, sign-in details, secret names or
server names.

- `jgb-solutions-architecture.svg`: the source (hand-written SVG, edit this one).
- `jgb-solutions-architecture.png`: the picture, rendered from the SVG (2400 px wide).

## Render the PNG (macOS)

Quick Look renders an SVG as a square, so render a centred square copy, then crop it:

```bash
T=$(mktemp -d)
sed 's/viewBox="0 0 1600 1240" width="1600" height="1240"/viewBox="0 -180 1600 1600" width="1600" height="1600"/' architecture/jgb-solutions-architecture.svg > $T/render.svg
qlmanage -t -s 3200 -o $T $T/render.svg >/dev/null
cp $T/render.svg.png architecture/jgb-solutions-architecture.png
sips -c 2480 3200 architecture/jgb-solutions-architecture.png >/dev/null && sips -Z 2400 architecture/jgb-solutions-architecture.png >/dev/null
```

Then open the PNG and check that no text overflows its box and nothing is cut off. The fonts are
Chalkboard SE (macOS), with Comic Sans MS as the fallback.
