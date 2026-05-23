const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 8004;
const DIST = path.join(__dirname, "dist");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

http
  .createServer((req, res) => {
    const urlPath = req.url.split("?")[0];
    const filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);

    fs.readFile(filePath, (err, data) => {
      if (err) {
        // SPA fallback: serve index.html for any missing path
        fs.readFile(path.join(DIST, "index.html"), (err2, fallback) => {
          if (err2) {
            res.writeHead(404);
            res.end("Not found");
            return;
          }
          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
          res.end(fallback);
        });
        return;
      }
      const ext = path.extname(filePath);
      const mime = mimeTypes[ext] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": mime });
      res.end(data);
    });
  })
  .listen(PORT, "0.0.0.0", () => {
    console.log(`Chess frontend on http://localhost:${PORT}`);
  });
