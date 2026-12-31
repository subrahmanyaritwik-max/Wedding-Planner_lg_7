const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.FRONTEND_PORT) || 3000;
const API_URL = new URL(
  process.env.API_URL ||
  (process.env.RENDER
    ? "https://wedding-planner-lg-7.onrender.com"
    : `http://${process.env.API_HOST || "127.0.0.1"}:${process.env.API_PORT || 5000}`)
);
const INDEX_FILE = path.join(__dirname, "index.html");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function proxyToBackend(req, res, targetPath) {
  const headers = { ...req.headers };
  headers.host = API_URL.host;

  const client = API_URL.protocol === "https:" ? https : http;
  const proxyReq = client.request(
    {
      protocol: API_URL.protocol,
      hostname: API_URL.hostname,
      port: API_URL.port || (API_URL.protocol === "https:" ? 443 : 80),
      path: `${API_URL.pathname.replace(/\/+$/, "")}${targetPath}`,
      method: req.method,
      headers
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on("error", (err) => {
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        message: `Cannot reach backend at ${API_URL.origin} (${err.code || err.message}). Make sure the backend is running.`
      })
    );
  });

  req.pipe(proxyReq, { end: true });
}

const server = http.createServer((req, res) => {
  const reqUrl = req.url || "/";

  if (reqUrl === "/health") {
    return proxyToBackend(req, res, "/");
  }

  if (reqUrl.startsWith("/api/") || reqUrl === "/api") {
    return proxyToBackend(req, res, reqUrl);
  }

  const safePath = reqUrl.split("?")[0];
  const filePath = safePath === "/" ? INDEX_FILE : path.join(__dirname, path.normalize(safePath));

  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      fs.readFile(INDEX_FILE, (indexErr, indexData) => {
        if (indexErr) {
          res.writeHead(404);
          res.end("Frontend index.html not found");
          return;
        }
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(indexData);
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Frontend UI running at http://localhost:${PORT}`);
  console.log(`Proxying /api/* -> ${API_URL.origin}/api/*`);
});
