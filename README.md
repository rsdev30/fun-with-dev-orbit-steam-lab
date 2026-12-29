# fun-with-dev-orbit-steam-lab
Portfolio demo apps

## Orbit — STEAM Lab

Open `index.html` in a modern browser. No installation, build or network connection is required. Pick bubble sort, binary search, projectile motion or rose curves. Use Inputs to change the example, then play or scrub through the generated explanation.

### Development

- `src/engine.js` generates ordered snapshots from validated inputs without using the DOM.
- `src/app.js` defines lessons, validates input, controls playback and renders frames on Canvas.
- `src/styles.css` defines desktop and mobile layouts.
- `tests/engine.test.js` exercises all four generators. Run `npm test` with Node.js 20 or later. No dependencies are required.

To publish on a static host, serve index.html and src/ together. Inputs and playback state last until the page reloads.
