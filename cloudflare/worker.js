// Sert le portfolio statique depuis Workers KV (fichiers envoyés par scripts/deploy-cloudflare.sh)
const TYPES = {html:"text/html; charset=utf-8",css:"text/css",js:"text/javascript",svg:"image/svg+xml",webp:"image/webp",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",mp4:"video/mp4",webm:"video/webm",woff2:"font/woff2",woff:"font/woff",ico:"image/x-icon",json:"application/json",txt:"text/plain; charset=utf-8",webmanifest:"application/manifest+json"};
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let key = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (key === "" || key.endsWith("/")) key += "index.html";
    let body = await env.SITE.get(key, "arrayBuffer");
    if (body === null && !key.includes(".")) { key += "/index.html"; body = await env.SITE.get(key, "arrayBuffer"); }
    if (body === null) return new Response("Page introuvable", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
    const ext = key.split(".").pop().toLowerCase();
    const h = new Headers({ "content-type": TYPES[ext] || "application/octet-stream", "accept-ranges": "bytes",
      "cache-control": ext === "html" ? "public, max-age=300" : "public, max-age=604800" });
    const size = body.byteLength, range = req.headers.get("range");
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      if (m) {
        let start = m[1] === "" ? size - Number(m[2]) : Number(m[1]);
        let end = m[1] !== "" && m[2] !== "" ? Number(m[2]) : size - 1;
        end = Math.min(end, size - 1);
        if (start >= 0 && start <= end) {
          h.set("content-range", `bytes ${start}-${end}/${size}`);
          return new Response(req.method === "HEAD" ? null : body.slice(start, end + 1), { status: 206, headers: h });
        }
        h.set("content-range", `bytes */${size}`);
        return new Response(null, { status: 416, headers: h });
      }
    }
    return new Response(req.method === "HEAD" ? null : body, { headers: h });
  }
};
