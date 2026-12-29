# fun-with-dev-orbit-steam-lab
Portfolio demo apps

## Orbit — STEAM Lab

Open `index.html` in a modern browser. No installation, build or network connection is required. Pick bubble sort, binary search, projectile motion or rose curves. Use Inputs to change the example, then play or scrub through the generated explanation.

### Development

- `src/engine.js` generates ordered snapshots from validated inputs without using the DOM.
- `src/app.js` defines lessons, validates input, controls playback and renders frames on Canvas.
- `src/styles.css` defines desktop and mobile layouts.
- `tests/engine.test.js` exercises all four generators. Run `npm test` with Node.js 20 or later. No dependencies are required.

### Deploy to Namecheap cPanel

This project includes a small Node.js server (`server.js`) that serves the site and listens on the port assigned by cPanel. In cPanel, create a Node.js application using Node.js 20, set its application root to a directory outside `public_html`, and set its startup file to `server.js`. The workflow uploads the app to that root over FTPS and uploads a refreshed `tmp/restart.txt` marker so Passenger restarts the app.

Create a dedicated cPanel FTP account with write access to the Node.js application's root, and use FTPS (explicit TLS) on port 21. Add these repository Actions secrets:

- `CPANEL_FTP_HOST`: the Namecheap FTP hostname covered by its TLS certificate
- `CPANEL_FTP_USER`: the dedicated FTP username
- `CPANEL_FTP_PASSWORD`: the FTP account password

Add a repository Actions variable named `CPANEL_FTP_SERVER_DIR` for the app root path from the FTP account's starting directory, including a trailing slash. The workflow tests the project before uploading. Push to `main` or run **Deploy to Namecheap cPanel** manually from the Actions tab. Inputs and playback state last until the page reloads.

See [DEPLOYMENT_FLOW.md](./DEPLOYMENT_FLOW.md) for a Mermaid diagram and a step-by-step overview of the deployment.
