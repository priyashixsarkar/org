/* ORG India - tiny Node.js dev server (no dependencies).
   Usage:  npm start          (http://localhost:3000)
           PORT=8080 npm start */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
  ".woff": "font/woff", ".woff2": "font/woff2", ".pdf": "application/pdf"
};
/* only these are served, so server.js, package.json, .env and .git are never exposed */
const PUBLIC = /^(\/|\/[\w-]+\.html|\/assets\/.+)$/;

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch (e) { res.writeHead(400).end("Bad request"); return; }
  if (pathname === "/") pathname = "/index.html";
  const file = path.join(ROOT, path.normalize(pathname));
  if (!file.startsWith(ROOT + path.sep) || !PUBLIC.test(pathname.replace(/\\/g, "/"))) { res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : data);
  });
});

server.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? "Port " + PORT + " is busy. Try: PORT=" + (PORT + 1) + " npm start" : e.message);
  process.exit(1);
});
server.listen(PORT, HOST, () => console.log("ORG India site running at http://" + (HOST === "127.0.0.1" ? "localhost" : HOST) + ":" + PORT));
