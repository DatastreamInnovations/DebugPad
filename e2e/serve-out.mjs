// Minimal static server for the exported site in ./out, used by the
// Playwright tests. It mirrors how the host resolves clean URLs:
// /tools/json -> out/tools/json.html, / -> out/index.html.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "out");
const PORT = Number(process.env.PORT ?? 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

async function load(pathname) {
  const safe = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  const base = join(ROOT, safe);
  if (!base.startsWith(ROOT)) return null;
  const candidates = extname(base)
    ? [base]
    : [`${base}.html`, join(base, "index.html")];
  for (const file of candidates) {
    try {
      return { body: await readFile(file), type: TYPES[extname(file)] };
    } catch {
      // try the next candidate
    }
  }
  return null;
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const found = await load(pathname === "/" ? "/index" : pathname);
  if (found) {
    res.writeHead(200, { "content-type": found.type ?? "application/octet-stream" });
    res.end(found.body);
    return;
  }
  const notFound = await load("/404");
  res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
  res.end(notFound?.body ?? "Not found");
}).listen(PORT, () => {
  console.log(`Serving ${ROOT} on http://localhost:${PORT}`);
});
