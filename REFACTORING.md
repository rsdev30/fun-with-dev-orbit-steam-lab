# Refactoring to React, TypeScript, and Vite

This document describes the migration from the original browser-script application to the current React and TypeScript app, including the production-serving changes needed for the Vite build.

## Previous structure

The page markup and lesson UI were written directly in `index.html`. `src/app.js` used DOM selectors and event handlers to update the page and draw lessons on a canvas. `src/engine.js` generated lesson frames, and `tests/engine.test.js` exercised that engine with Node's built-in test runner.

## Conversion steps

1. **Added the frontend toolchain.** React and React DOM provide the UI runtime; TypeScript and its React type packages provide static typing; the Vite React plugin handles TSX; Vitest runs the migrated tests. The npm scripts now include `dev`, `build`, `preview`, `test`, and `typecheck`. The build type-checks before bundling.

2. **Changed the HTML entry point.** `index.html` now contains a React root and loads `src/main.tsx` as a module. The entry point imports the stylesheet and mounts the app with `createRoot`.

3. **Moved the interface into React.** `src/App.tsx` renders the header, lesson navigation, lesson content, playback controls, canvas, and input dialog. React state now manages the selected lesson, input values, current frame, playback state, speed, and form validation. Canvas drawing runs in an effect when the lesson frame changes.

4. **Typed the lesson engine.** The former `src/engine.js` became `src/engine.ts`. Its output is a discriminated union of bar, projectile, and rose-curve frames, while the lesson-generation algorithms and explanatory text remain separate from the UI.

5. **Migrated the engine tests.** `tests/engine.test.js` became `tests/engine.test.ts` and uses Vitest. The tests continue to cover sorting snapshots, binary-search results, projectile milestones, and rose-curve periods.

6. **Configured Vite and TypeScript.** `vite.config.mts` enables the React plugin and uses relative asset paths. `tsconfig.json` enables strict type checking for the app, tests, and Vite configuration.

7. **Updated production serving and deployment.** Vite's `dist/` output is copied into the generated `public/` directory, and `server.js` serves that directory instead of exposing source scripts. Vite's own `publicDir` input is disabled to avoid treating this generated serving directory as build input. The deployment workflow runs `npm ci`, tests, builds, and stages the output before uploading the application. For cPanel subpath deployments, extensionless URLs redirect to the matching `index.html` URL while retaining the app path and query string, allowing relative Vite assets to resolve correctly. The README and deployment guide were updated to describe this workflow.

## Verification

- `npm ci` installs successfully from the lockfile.
- `npm test` passes all four engine tests.
- `npm run build` completes TypeScript checking and creates the Vite production build.
- Production-server smoke checks confirmed extensionless app URLs redirect to `index.html`, prefixed JavaScript and CSS assets are served successfully, and source-file URLs return 404.
- A browser-based visual check was not run because Chrome was unavailable in the environment.
