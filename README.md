# Fun with Dev — Orbit STEAM Lab

## Orbit — STEAM Lab

Orbit is an interactive learning app for exploring computer science, science, engineering, art, and mathematics together. It turns concepts into animated, step-by-step lessons that learners can customize, play, pause, and scrub through.

The lessons connect disciplines in concrete ways:

- **Computer science:** bubble sort and binary search make comparisons, ordering, search intervals, and algorithm behavior visible.
- **Physics and mathematics:** projectile motion connects trigonometry, velocity, and gravity to a changing trajectory.
- **Mathematics and art:** rose curves turn polar coordinates and trigonometric periodicity into symmetric drawings.

The app is also a hands-on software engineering lab. Its interactive lessons are built with React, TypeScript, Canvas, and Vite; the project exercises input validation, state management, automated tests, production builds, and deployment automation in one small application.

## Practice software delivery

The repository demonstrates more than one way to package or host the same frontend:

- **Namecheap cPanel:** the configured GitHub Actions workflow builds the Vite app, stages its static files, and uploads the Node.js/Passenger app root over FTPS. `server.js` serves the staged site using the port assigned by cPanel.
- **Static hosting:** Vite also produces a self-contained static build in `dist/`, which can be published to a static web host. This repository currently automates deployment to Namecheap cPanel; other hosting providers would need their own deployment configuration.

Comparing these options helps practice how build output, URL paths, server entry points, runtime ports, secrets, and deployment steps vary between hosting services.

### Development

- `src/engine.ts` generates typed lesson snapshots without using the DOM.
- `src/App.tsx` defines lessons, validates input, controls playback and renders frames on Canvas.
- `src/styles.css` defines desktop and mobile layouts.
- Run `npm ci` to install dependencies, `npm run dev` to start Vite, `npm test` to run the engine tests, and `npm run build` to type-check and build the production site.
- Vite writes the build to `dist/`. `npm run stage:public` copies the built files to the generated `public/` serving directory. `npm start` stages the build and serves `public/`; run `npm run build` first.

### Deploy to Namecheap cPanel

This project includes a small Node.js server (`server.js`) that serves the staged Vite production build from `public/` and listens on the port assigned by cPanel. In cPanel, create a Node.js application using Node.js 20, set its application root to a directory outside `public_html`, and set its startup file to `server.js`. The workflow builds the app, copies `dist/` into `public/`, uploads the app root over FTPS, and uploads a refreshed `tmp/restart.txt` marker so Passenger restarts the app.

The application URL can be opened with or without a trailing slash. For example, `/orbit` redirects to `/orbit/index.html`; the app path is retained so Vite assets continue to load from the cPanel application URL.

Create a dedicated cPanel FTP account with write access to the Node.js application's root, and use FTPS (explicit TLS) on port 21. Add these repository Actions secrets:

- `CPANEL_FTP_HOST`: the Namecheap FTP hostname covered by its TLS certificate
- `CPANEL_FTP_USER`: the dedicated FTP username
- `CPANEL_FTP_PASSWORD`: the FTP account password

Add a repository Actions variable named `CPANEL_FTP_SERVER_DIR` for the app root path from the FTP account's starting directory, including a trailing slash. The workflow tests and builds the project before uploading. Push to `main` or run **Deploy to Namecheap cPanel** manually from the Actions tab. Inputs and playback state last until the page reloads.

See [DEPLOYMENT_FLOW.md](./DEPLOYMENT_FLOW.md) for a Mermaid diagram and a step-by-step overview of the deployment.

See [REFACTORING.md](./REFACTORING.md) for the TypeScript/React/Vite migration and [SKILLS_DEMONSTRATED.md](./SKILLS_DEMONSTRATED.md) for a project-based skills inventory.
