# Namecheap cPanel deployment flow

This diagram summarizes how `.github/workflows/deploy-namecheap-cpanel.yml` moves the application from the GitHub repository to a configured Node.js application in Namecheap cPanel.

```mermaid
flowchart TD
    A[Push commit to main] --> C
    B[Manually run workflow_dispatch] --> C
    C[GitHub Actions starts deployment job<br/>Ubuntu runner] --> D[Checkout repository]
    D --> E[Set up Node.js 20]
    E --> F{npm test passes?}
    F -- No --> G[Stop job<br/>No upload or restart]
    F -- Yes --> H[Load SSH private key<br/>and known-hosts secret]
    H --> I[Check CPANEL_APP_PATH is absolute]
    I --> J[Create compressed source archive<br/>Exclude .git, .github, tests, node_modules]
    J --> K[Stream archive over SSH<br/>to Namecheap cPanel]
    K --> L[Extract into configured app root]
    L --> M[Touch app-root/tmp/restart.txt]
    M --> N[Passenger restarts configured Node.js app]
    N --> O[server.js serves index.html and src assets]
    O --> P[Visitor opens the cPanel app URL]
```

## What happens at each stage

1. A push to `main` or a manual workflow run starts the job. The workflow's concurrency group prevents simultaneous deployments to this target.
2. The Ubuntu runner checks out the repository, sets up Node.js 20, and runs `npm test`. A test failure ends the job before SSH or upload.
3. If tests pass, GitHub Actions provides the configured SSH key and trusted host-key entry to the runner. These values come from repository Actions secrets and are not part of the uploaded archive.
4. The workflow checks that `CPANEL_APP_PATH` is an absolute path, packages the repository, and streams it to the server over SSH. It omits `.git`, `.github`, `tests`, and `node_modules`.
5. On the cPanel account, the archive is extracted into `CPANEL_APP_PATH`. The workflow creates `tmp/restart.txt` there; Passenger watches that marker and restarts the Node.js application configured for that app root.
6. cPanel runs the app's `server.js`. It serves the site's `index.html` and files under `src/` at the application's configured URL.

## cPanel and GitHub configuration

The target must already have a cPanel Node.js application configured with Node.js 20, `server.js` as its startup file, and an application root matching `CPANEL_APP_PATH`. SSH access must be enabled and the matching public key authorized for the cPanel account.

The workflow expects these repository Actions secrets:

| Secret | Purpose |
| --- | --- |
| `CPANEL_HOST` | Namecheap server hostname |
| `CPANEL_SSH_PORT` | SSH port; defaults to `22` if unset |
| `CPANEL_USER` | cPanel/SSH username |
| `CPANEL_SSH_PRIVATE_KEY` | Private SSH key used by the runner |
| `CPANEL_KNOWN_HOSTS` | Verified SSH host-key entry |
| `CPANEL_APP_PATH` | Absolute server path to the configured app root |

After adding the secrets, deployments run on pushes to `main`; they can also be started manually from the repository's **Actions** tab.
