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
    F -- Yes --> H[Create a fresh tmp/restart.txt marker]
    H --> I[FTP Deploy Action connects over FTPS<br/>using repository secrets]
    I --> J[Sync application files to configured FTP directory]
    J --> K[Upload refreshed app-root/tmp/restart.txt]
    K --> L[Passenger restarts configured Node.js app]
    L --> M[server.js serves index.html and src assets]
    M --> N[Visitor opens the cPanel app URL]
```

## What happens at each stage

1. A push to `main` or a manual workflow run starts the job. The workflow's concurrency group prevents simultaneous deployments to this target.
2. The Ubuntu runner checks out the repository, sets up Node.js 20, and runs `npm test`. A test failure ends the job before any upload.
3. If tests pass, the runner creates a new `tmp/restart.txt` marker. Its changing contents ensure the file is uploaded on each deployment.
4. The FTP Deploy Action connects to the configured Namecheap host over explicit FTPS. Credentials are read from GitHub Actions secrets, and strict TLS certificate validation is enabled. The action syncs the repository to the configured FTP directory, excluding `.git`, `.github`, `tests`, and `node_modules`.
5. Uploading the refreshed marker at the app root's `tmp/restart.txt` prompts Passenger to restart the configured Node.js application.
6. cPanel runs the app's `server.js`. It serves the site's `index.html` and files under `src/` at the application's configured URL.

## cPanel and GitHub configuration

The target must already have a cPanel Node.js application configured with Node.js 20 and `server.js` as its startup file. Create a dedicated FTP account with write access to that application root, and confirm the server supports explicit FTPS on port 21.

The workflow expects these repository Actions secrets and variable:

| Name | Type | Purpose |
| --- | --- | --- |
| `CPANEL_FTP_HOST` | Secret | Namecheap FTP hostname matching the FTPS certificate |
| `CPANEL_FTP_USER` | Secret | Dedicated FTP username |
| `CPANEL_FTP_PASSWORD` | Secret | FTP password |
| `CPANEL_FTP_SERVER_DIR` | Repository variable | App root path relative to the FTP account's starting directory; include a trailing slash |

After adding the secrets, deployments run on pushes to `main`; they can also be started manually from the repository's **Actions** tab.
