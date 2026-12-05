// Vercel serverless forwarder: browser (web build) -> api.aniraku.tech.
// api.aniraku.tech blocks browser CORS for unknown origins, so the web build
// calls this same-origin route instead. Native Android still calls the API directly.
// Narrow allow-list so this cannot be used as an open proxy.

import { Readable } from "node:stream";

const BACKEND = (process.env.EXPO_PUBLIC_API_BASE_URL || "https://api.aniraku.tech").trim().replace(/\/$/, "");

const ALLOWED =
  /^\/api\/v1\/(?:health|anime\/\d+(?:\/episodes)?|servers|stream|proxy|download|sync|import\/[^/]+|export\/[^/]+)$/;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export default async function handler(req: any, res: any) {
  const incoming = new URL(req.url || "/", "http://localhost");
  // vercel.json mengirim sisa path lewat query ?path=api/v1/servers (rewrite /api/aniraku/:path*).
  const fromQuery = incoming.searchParams.get("path");
  incoming.searchParams.delete("path");
  const rawPath = fromQuery !== null ? decodeURIComponent(fromQuery) : incoming.pathname.replace(/^\/api\/aniraku/, "");
  const upstreamPath = "/" + rawPath.replace(/^\/+/, "");

  if (!ALLOWED.test(upstreamPath)) {
    res.status(404).json({ error: "Unsupported Aniraku route." });
    return;
  }

  const target = new URL(BACKEND + upstreamPath);
  incoming.searchParams.forEach((value, key) => target.searchParams.set(key, value));

  try {
    const method = String(req.method || "GET").toUpperCase();
    const headers: Record<string, string> = {
      "User-Agent": UA,
      Referer: "https://aniraku.tech/",
      Accept: "application/json, text/plain, */*",
    };
    if (req.headers.range) headers.Range = String(req.headers.range);
    if (req.headers["content-type"]) headers["Content-Type"] = String(req.headers["content-type"]);
    if (req.headers.authorization) headers.Authorization = String(req.headers.authorization);

    let body: string | undefined;
    if (method !== "GET" && method !== "HEAD") {
      body = typeof req.body === "string" ? req.body : JSON.stringify(req.body ?? {});
    }

    // Batalkan request ke upstream kalau pemutar menutup koneksi (seek/ganti episode).
    const abort = new AbortController();
    res.on("close", () => abort.abort());

    const upstream = await fetch(target, { method, headers, body, signal: abort.signal });

    // Sync butuh login Aniraku (beda dengan Supabase Animeplay): balas status kosong yang valid.
    if (upstreamPath === "/api/v1/sync" && upstream.status === 401) {
      res.status(200).json({
        mal: { configured: false, connected: false },
        anilist: { configured: false, connected: false },
      });
      return;
    }

    const contentType = upstream.headers.get("content-type") || "";
    if (contentType) res.setHeader("Content-Type", contentType);
    const contentRange = upstream.headers.get("content-range");
    if (contentRange) res.setHeader("Content-Range", contentRange);
    const acceptRanges = upstream.headers.get("accept-ranges");
    if (acceptRanges) res.setHeader("Accept-Ranges", acceptRanges);

    const isTextual = /mpegurl|text\/|json|dash\+xml|xml/i.test(contentType);

    // Video / segmen: STREAM langsung (jangan ditampung di memori, batas respons biasa Vercel ~4,5 MB).
    if (!isTextual && upstream.body && method !== "HEAD") {
      const length = upstream.headers.get("content-length");
      if (length) res.setHeader("Content-Length", length);
      res.status(upstream.status);
      const stream = Readable.fromWeb(upstream.body as any);
      stream.on("error", () => res.destroy());
      stream.pipe(res);
      return;
    }

    let buffer = Buffer.from(await upstream.arrayBuffer());

    // Tulis ulang URL absolut backend agar playlist/JSON ikut lewat proxy (hindari CORS).
    if (isTextual && buffer.includes(BACKEND)) {
      const host = req.headers["x-forwarded-host"] || req.headers.host;
      const proto = req.headers["x-forwarded-proto"] || "https";
      buffer = Buffer.from(buffer.toString("utf8").split(BACKEND).join(`${proto}://${host}/api/aniraku`), "utf8");
    }

    res.status(upstream.status).send(buffer);
  } catch {
    res.status(502).json({ error: "Server Aniraku tidak dapat dihubungi dari proxy web." });
  }
}
