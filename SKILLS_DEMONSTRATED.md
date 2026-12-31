# Skills Demonstrated in This Repository

This project demonstrates practical skills through an interactive STEAM lesson app and its deployment workflow.

## Frontend development

- **React and component-based UI:** lesson navigation, playback controls, input dialog, and lesson content are rendered as React UI in [src/App.tsx](./src/App.tsx).
- **React state and effects:** lesson selection, form values, playback, frame progression, and Canvas redraws are managed with React hooks.
- **TypeScript:** strict type checking is configured in [tsconfig.json](./tsconfig.json). The lesson engine uses typed modes and a discriminated union for its different frame shapes in [src/engine.ts](./src/engine.ts).
- **Canvas graphics:** the app draws and animates bars, projectile trajectories, and rose curves using the Canvas 2D API.
- **Accessible, responsive interfaces:** the app uses semantic controls, labels, live announcements, and responsive layouts in [src/styles.css](./src/styles.css).
- **Input validation:** lesson-specific limits are checked before new animations are generated.

## Algorithms, mathematics, and science

- **Bubble sort:** neighbor comparisons, swaps, early termination, and step-by-step snapshots.
- **Binary search:** sorted input, interval narrowing, found and absent results.
- **Projectile motion:** velocity components, flight duration, trajectory, and gravity-based height.
- **Rose curves:** polar-coordinate plotting, angle stepping, and odd/even frequency periods.
- **Educational explanations:** each generated frame pairs a visualization state with a description of the action and its reasoning.

## Testing and build tooling

- **Automated tests:** [tests/engine.test.ts](./tests/engine.test.ts) uses Vitest to verify sorting snapshots, search outcomes, projectile milestones, and rose-curve periods.
- **Type-checking and bundling:** [vite.config.mts](./vite.config.mts) configures the React plugin and production asset paths; `npm run build` type-checks before producing the Vite build.
- **Dependency reproducibility:** `npm ci` installs the locked dependency set.

## Node.js and deployment

- **HTTP server fundamentals:** [server.js](./server.js) serves the generated `public/` files, handles GET and HEAD requests, sets content types, and rejects paths outside the serving directory.
- **URL routing for a cPanel subpath:** extensionless application URLs redirect to their `index.html` URL, retaining the app path and query string; prefixed Vite asset requests are mapped to the staged assets.
- **Hosting integration:** the server listens on cPanel's assigned `PORT`, while Vite output is staged from `dist/` into `public/` before deployment.
- **CI/CD:** [.github/workflows/deploy-namecheap-cpanel.yml](./.github/workflows/deploy-namecheap-cpanel.yml) installs dependencies, runs tests and a production build, stages the public files, and deploys over FTPS with GitHub Actions secrets.
- **Passenger restart workflow:** deployment refreshes the app-root restart marker so cPanel Passenger can restart the application.

## Technical documentation

- [README.md](./README.md) covers local development and deployment setup.
- [DEPLOYMENT_FLOW.md](./DEPLOYMENT_FLOW.md) documents the deployment sequence and links to official Namecheap and cPanel guidance.
- [REFACTORING.md](./REFACTORING.md) records the migration from browser scripts to React, TypeScript, and Vite.
