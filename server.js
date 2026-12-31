const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const root = path.join(__dirname, "public");
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function createServer(staticRoot = root) {
  return http.createServer((req, res) => handleRequest(req, res, staticRoot));
}

function handleRequest(req, res, staticRoot) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    res.end("Method not allowed");
    return;
  }

  let requestUrl;
  let pathname;
  try {
    requestUrl = new URL(req.url || "/", "http://localhost");
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  if (pathname !== "/" && !pathname.endsWith("/") && !path.extname(pathname)) {
    const appPath = pathname + "/";
    res.writeHead(308, {
      Location: appPath === "/" ? "/index.html" : appPath + "index.html" + requestUrl.search,
    });
    res.end();
    return;
  }

  const assetPathIndex = pathname.indexOf("/assets/");
  const indexPathIndex = pathname.lastIndexOf("/index.html");
  const publicPath =
    assetPathIndex >= 0
      ? pathname.slice(assetPathIndex)
      : indexPathIndex >= 0
        ? pathname.slice(indexPathIndex)
        : pathname;
  const requestedPath =
    publicPath === "/" || publicPath.endsWith("/") ? "/index.html" : publicPath;
  const filePath = path.resolve(staticRoot, `.${requestedPath}`);
  const relativePath = path.relative(staticRoot, filePath);
  if (
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      if (statError && !["ENOENT", "ENOTDIR"].includes(statError.code)) {
        console.error("Unable to inspect requested file:", statError);
        res.writeHead(500);
        res.end("Internal server error");
        return;
      }
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    res.writeHead(200, {
      "Content-Length": stats.size,
      "Content-Type":
        contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }

    fs.createReadStream(filePath)
      .on("error", (readError) => {
        console.error("Unable to read requested file:", readError);
        if (res.headersSent) {
          res.destroy(readError);
        } else {
          res.writeHead(500);
          res.end("Internal server error");
        }
      })
      .pipe(res);
  });
}

if (require.main === module) {
  createServer().listen(Number(process.env.PORT) || 3000);
}

module.exports = { createServer };
