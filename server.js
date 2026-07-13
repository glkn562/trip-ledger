import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml" };

http.createServer((request, response) => {
  const requested = decodeURIComponent((request.url || "/").split("?")[0]);
  const file = path.resolve(root, `.${requested === "/" ? "/index.html" : requested}`);
  if (file !== root && !file.startsWith(`${root}${path.sep}`)) { response.writeHead(403); return response.end("Forbidden"); }
  fs.stat(file, (error, stats) => {
    if (error || !stats.isFile()) { response.writeHead(404); return response.end("Not found"); }
    response.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    fs.createReadStream(file).pipe(response);
  });
}).listen(port, "127.0.0.1", () => console.log(`Trip Ledger running at http://localhost:${port}`));
