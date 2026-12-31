import { access, cp, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDirectory = path.join(projectRoot, "dist");
const publicDirectory = path.join(projectRoot, "public");

await access(path.join(distDirectory, "index.html"));
await rm(publicDirectory, { recursive: true, force: true });
await cp(distDirectory, publicDirectory, { recursive: true });
