# fun-with-dev-orbit-steam-lab
Portfolio demo apps

## Orbit — STEAM Lab

Pick bubble sort, binary search, projectile motion or rose curves. Use Inputs to change the example, then play or scrub through the generated explanation.

### Development

- `src/engine.ts` generates typed lesson snapshots without using the DOM.
- `src/App.tsx` defines lessons, validates input, controls playback and renders frames on Canvas.
- `src/styles.css` defines desktop and mobile layouts.
- Run `npm ci` to install dependencies, `npm run dev` to start Vite, `npm test` to run the engine tests, and `npm run build` to type-check and build the production site.
- The production build is written to `dist/`. `npm start` serves that build; run `npm run build` first.

### Deploy to Namecheap cPanel

This project includes a small Node.js server (`server.js`) that serves the Vite production build and listens on the port assigned by cPanel. In cPanel, create a Node.js application using Node.js 20, set its application root to a directory outside `public_html`, and set its startup file to `server.js`. The workflow builds the app, uploads it to that root over FTPS, and uploads a refreshed `tmp/restart.txt` marker so Passenger restarts the app.

Create a dedicated cPanel FTP account with write access to the Node.js application's root, and use FTPS (explicit TLS) on port 21. Add these repository Actions secrets:

- `CPANEL_FTP_HOST`: the Namecheap FTP hostname covered by its TLS certificate
- `CPANEL_FTP_USER`: the dedicated FTP username
- `CPANEL_FTP_PASSWORD`: the FTP account password

Add a repository Actions variable named `CPANEL_FTP_SERVER_DIR` for the app root path from the FTP account's starting directory, including a trailing slash. The workflow tests and builds the project before uploading. Push to `main` or run **Deploy to Namecheap cPanel** manually from the Actions tab. Inputs and playback state last until the page reloads.

See [DEPLOYMENT_FLOW.md](./DEPLOYMENT_FLOW.md) for a Mermaid diagram and a step-by-step overview of the deployment.
