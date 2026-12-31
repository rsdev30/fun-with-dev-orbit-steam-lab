import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { createServer } = require("../server.js");

describe("production HTTP server", () => {
  let tempDirectory;
  let publicDirectory;
  let server;
  let baseUrl;

  beforeEach(async () => {
    tempDirectory = await mkdtemp(path.join(os.tmpdir(), "orbit-server-test-"));
    publicDirectory = path.join(tempDirectory, "public");
    await mkdir(path.join(publicDirectory, "assets"), { recursive: true });
    await writeFile(
      path.join(publicDirectory, "index.html"),
      '<!doctype html><script src="./assets/app.js"></script>',
    );
    await writeFile(path.join(publicDirectory, "assets", "app.js"), "window.ready = true;");
    await writeFile(path.join(tempDirectory, "secret.txt"), "not public");

    server = createServer(publicDirectory);
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("The test server did not bind to a TCP port.");
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(async () => {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    if (tempDirectory) {
      await rm(tempDirectory, { recursive: true, force: true });
    }
  });

  it("serves the app at root and directly at a slash-terminated app path", async () => {
    const rootResponse = await fetch(`${baseUrl}/`);
    const appResponse = await fetch(`${baseUrl}/orbit/`, { redirect: "manual" });

    expect(rootResponse.status).toBe(200);
    expect(await rootResponse.text()).toContain("<!doctype html>");
    expect(appResponse.status).toBe(200);
    expect(await appResponse.text()).toContain("<!doctype html>");
  });

  it("redirects an extensionless app URL to index.html and preserves its query", async () => {
    const response = await fetch(`${baseUrl}/orbit?lesson=sort`, { redirect: "manual" });

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("/orbit/index.html?lesson=sort");
  });

  it("serves index.html and Vite assets under the app path prefix", async () => {
    const indexResponse = await fetch(`${baseUrl}/orbit/index.html`);
    const assetResponse = await fetch(`${baseUrl}/orbit/assets/app.js`);

    expect(indexResponse.status).toBe(200);
    expect(await indexResponse.text()).toContain("./assets/app.js");
    expect(assetResponse.status).toBe(200);
    expect(assetResponse.headers.get("content-type")).toMatch(/^text\/javascript/);
    expect(await assetResponse.text()).toContain("window.ready = true");
  });

  it("supports HEAD, rejects other methods, and returns 404 for missing assets", async () => {
    const headResponse = await fetch(`${baseUrl}/`, { method: "HEAD" });
    const postResponse = await fetch(`${baseUrl}/`, { method: "POST" });
    const missingResponse = await fetch(`${baseUrl}/orbit/assets/missing.js`);

    expect(headResponse.status).toBe(200);
    expect(await headResponse.text()).toBe("");
    expect(postResponse.status).toBe(405);
    expect(postResponse.headers.get("allow")).toBe("GET, HEAD");
    expect(missingResponse.status).toBe(404);
  });

  it("rejects malformed URL encoding and paths that escape the public directory", async () => {
    const malformedResponse = await fetch(`${baseUrl}/%E0%A4%A`);
    const traversalResponse = await fetch(`${baseUrl}/%2e%2e%2fsecret.txt`);

    expect(malformedResponse.status).toBe(400);
    expect(traversalResponse.status).toBe(404);
    expect(await traversalResponse.text()).toBe("Not found");
  });
});
