# Namecheap cPanel deployment flow

This diagram summarizes how `.github/workflows/deploy-namecheap-cpanel.yml` moves the application from the GitHub repository to a configured Node.js application in Namecheap cPanel.

```mermaid
flowchart TD
    A[Push commit to main] --> C
    B[Manually run workflow_dispatch] --> C
    C[GitHub Actions starts deployment job<br/>Ubuntu runner] --> D[Initialize SHA-256 Git workspace]
    D --> E[Fetch workflow commit from GitHub]
    E --> F[Set up Node.js 22.24.0]
    F --> G{npm test passes?}
    G -- No --> H[Stop job<br/>No upload or restart]
    G -- Yes --> I[Build Vite site into dist]
    I --> J[Copy dist contents to public]
    J --> K[Create a fresh tmp/restart.txt marker]
    K --> L[FTP Deploy Action connects over FTPS<br/>using repository secrets]
    L --> M[Sync application files to configured FTP directory]
    M --> N[Upload refreshed app-root/tmp/restart.txt]
    N --> O[Passenger restarts configured Node.js app]
    O --> P[server.js redirects app URL to public/index.html and serves assets]
    P --> Q[Visitor opens the cPanel app URL]
```

## What happens at each stage

1. A push to `main` or a manual workflow run starts the job. The workflow's concurrency group prevents simultaneous deployments to this target.
2. The runner initializes its Git workspace in SHA-256 mode to match this repository, fetches the workflow's exact commit using the read-only GitHub token, sets up Node.js 22.24.0, installs locked dependencies, and runs `npm test` and `npm run build`. A test or build failure ends the job before any upload.
3. If tests and build pass, the workflow stages the generated `dist/` files in `public/`.
4. The runner creates a new `tmp/restart.txt` marker. Its changing contents ensure the file is uploaded on each deployment. The FTP Deploy Action connects to the configured Namecheap host over explicit FTPS. Credentials are read from GitHub Actions secrets, and strict TLS certificate validation is enabled. The action syncs the repository to the configured FTP directory, excluding `.git`, `.github`, `tests`, and `node_modules`.
5. Uploading the refreshed marker at the app root's `tmp/restart.txt` prompts Passenger to restart the configured Node.js application.
6. cPanel runs the app's `server.js`. An extensionless application URL such as `/orbit` redirects to `/orbit/index.html`, preserving its query string and application path. The server serves `public/index.html` and resolves the Vite assets under that same path.

## cPanel and GitHub configuration

The target must already have a cPanel Node.js application configured with Node.js 20 and `server.js` as its startup file. Create a dedicated FTP account with write access to that application root, and confirm the server supports explicit FTPS on port 21.

The workflow expects these repository Actions secrets and variable:

| Name | Type | Purpose |
| --- | --- | --- |
| `CPANEL_FTP_HOST` | Secret | Namecheap FTP hostname matching the FTPS certificate |
| `CPANEL_FTP_USER` | Secret | Dedicated FTP username |
| `CPANEL_FTP_PASSWORD` | Secret | FTP password |
| `CPANEL_FTP_SERVER_DIR` | Repository variable | App root path relative to the FTP account's starting directory; include a trailing slash |

The application URL works with or without a trailing slash. The server redirects extensionless app paths to their `index.html` URL, so visitors can use the configured URL directly.

After adding the secrets, deployments run on pushes to `main`; they can also be started manually from the repository's **Actions** tab.

## Official deployment references

- [Namecheap: How to host a Node.js app on Shared Hosting (cPanel)](https://www.namecheap.com/support/knowledgebase/article/10853/27/how-to-host-a-nodejs-app-on-shared-hosting-cpanel/) — end-to-end Namecheap setup, file upload, startup configuration, and troubleshooting.
- [Namecheap: How to work with the Setup Node.js App plugin](https://www.namecheap.com/support/knowledgebase/article/10047/2182/how-to-work-with-the-setup-nodejs-app-plugin/) — creating and managing the cPanel Node.js application.
- [cPanel: Using Passenger Applications](https://docs.cpanel.net/knowledge-base/web-services/using-passenger-applications/) — background on how cPanel runs Passenger applications.
