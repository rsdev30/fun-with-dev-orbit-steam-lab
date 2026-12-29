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

This project includes a small Node.js server (`server.js`) that serves the site and listens on the port assigned by cPanel. In cPanel, create a Node.js application using Node.js 20, set its application root to a directory outside `public_html`, and set its startup file to `server.js`. The workflow uploads the app to that root and restarts it through Passenger.

Enable SSH access in Namecheap/cPanel, add the GitHub Actions public key to the cPanel account's `~/.ssh/authorized_keys`, and add these repository Actions secrets:

- `CPANEL_HOST`: your Namecheap server hostname
- `CPANEL_SSH_PORT`: SSH port (usually `22`)
- `CPANEL_USER`: your cPanel/SSH username
- `CPANEL_SSH_PRIVATE_KEY`: private key corresponding to the authorized public key
- `CPANEL_KNOWN_HOSTS`: verified SSH host-key entry for the server
- `CPANEL_APP_PATH`: absolute path to the Node.js application's root

Push to `main` or run **Deploy to Namecheap cPanel** manually from the Actions tab. The workflow tests the project before upload. Inputs and playback state last until the page reloads.

See [DEPLOYMENT_FLOW.md](./DEPLOYMENT_FLOW.md) for a Mermaid diagram and a step-by-step overview of the deployment.
