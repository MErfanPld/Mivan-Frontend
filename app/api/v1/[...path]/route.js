/*
 * Same-origin browser transport for the Django API. Only the known v1 API
 * paths are forwarded. The backend origin is a server-only environment
 * variable; no browser key, auth token or remote password exists here.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const SAFE = new Set(["GET", "HEAD"]);
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const endpoints = [
  ["auth/csrf", ["GET"]],
  ["auth/session", ["GET"]],
  ["auth/login", ["POST"]],
  ["auth/logout", ["POST"]],
  ["inquiries", ["POST"]],
  ["analytics/pageview", ["POST"]],
  ["admin/analytics/pageviews", ["GET"]],
  ["editorial/(news|social)", ["GET", "HEAD"]],
  ["admin/editorial/(social|settings)", ["GET", "PUT"]],
  [`admin/editorial/articles/${UUID}`, ["GET", "PUT"]],
  [`admin/editorial/articles/${UUID}/(approve|schedule)`, ["POST"]],
  ["catalog/restricted-documents", ["GET", "HEAD"]],
  ["content", ["GET", "HEAD"]],
  ["schema", ["GET", "HEAD"]],
  ["seo/(manifest|sitemap\\.xml|robots\\.txt)", ["GET", "HEAD"]],
  ["admin/entries", ["GET", "POST"]],
  [`admin/entries/${UUID}`, ["GET", "PATCH", "DELETE"]],
  [`admin/entries/${UUID}/(publish|unpublish)`, ["POST"]],
  ["admin/inquiries", ["GET", "POST"]],
  [`admin/inquiries/${UUID}`, ["GET", "PATCH", "DELETE"]],
  ["admin/uploads", ["POST"]],
  [`media/${UUID}`, ["GET", "HEAD"]],
];
const allowed = endpoints.map(([pattern, methods]) => [new RegExp(`^${pattern}$`, "i"), methods]);
const cookieNames = new Set(["sessionid", "csrftoken"]);

function response(status, detail) {
  return Response.json({ detail }, { status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}

function backendOrigin() {
  const raw = process.env.MIVAN_API_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    if (!["", "/", "/api/v1", "/api/v1/"].includes(url.pathname)) return null;
    // Do not forward credentials over plaintext on public hosts.
    if (url.protocol === "http:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return null;
    return url.origin;
  } catch { return null; }
}

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const url = new URL(request.url);
  const expected = new Set([url.origin]);
  // Next can canonicalize the internal request URL to localhost while the
  // browser uses the actual frontend Host. The Host is the request authority,
  // not a client-supplied forwarding header. Public hosts require HTTPS.
  const host = request.headers.get("host");
  if (host && !/[\s/@?#]/.test(host)) {
    try {
      const probe = new URL("https://" + host);
      const local = ["localhost","127.0.0.1","[::1]"].includes(probe.hostname);
      expected.add(new URL((local ? url.protocol : "https:") + "//" + host).origin);
    } catch { /* malformed authority */ }
  }
  for(const raw of [process.env.MIVAN_SITE_URL,process.env.NEXT_PUBLIC_SITE_URL]){
    if(!raw)continue;
    try {
      const configured = new URL(raw);
      if(["http:","https:"].includes(configured.protocol) && !configured.username && !configured.password)
        expected.add(configured.origin);
    } catch { /* ignore invalid config */ }
  }
  if (origin) return expected.has(origin);
  try { return Boolean(referer && expected.has(new URL(referer).origin)); }
  catch { return false; }
}

function allowedCookies(raw) {
  return (raw || "").split(";").map((part) => part.trim())
    .filter((part) => cookieNames.has(part.split("=", 1)[0])).join("; ");
}

async function proxy(request, context) {
  const { path } = await context.params;
  const pathname = (path || []).join("/");
  const endpoint = allowed.find(([pattern]) => pattern.test(pathname));
  if (!endpoint) return response(404, "API route not found.");
  if (!endpoint[1].includes(request.method)) return response(405, "Method not allowed.");
  const secure = SAFE.has(request.method);
  if (!secure && !sameOrigin(request)) return response(403, "Same-origin request required.");
  const upstreamOrigin = backendOrigin();
  if (!upstreamOrigin) return response(503, "MIVAN API is not configured.");

  const incoming = new URL(request.url);
  const target = new URL("/api/v1/" + pathname + "/", upstreamOrigin);
  target.search = incoming.search;
  const headers = new Headers();
  // Never forward authorization, host, user-controlled proxy headers, or
  // unrelated frontend cookies to the backend.
  for (const key of ["accept", "content-type", "x-csrftoken", "origin", "referer", "range", "if-none-match", "if-modified-since", "if-range"]) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }
  const isPageView=pathname==="analytics/pageview";
  if(isPageView)for(const key of ["user-agent","purpose","sec-purpose","sec-fetch-site","sec-fetch-mode","sec-fetch-dest"]){
    const value=request.headers.get(key);if(value)headers.set(key,value);
  }
  const cookie = allowedCookies(request.headers.get("cookie")).split("; ").filter(part=>!isPageView||part.startsWith("csrftoken=")).join("; ");
  if (cookie) headers.set("cookie", cookie);
  // Trust only the incoming server's own verified forwarding chain when
  // deployed behind a configured hosting proxy. Never copy client-supplied
  // X-Forwarded-For here; backend's default uses its network peer for throttles.
  try {
    let body;
    if (!secure && request.body) {
      // WSGI needs the body length. For multipart, stream the original request
      // with its validated length; for JSON, buffer only a small bounded body
      // so fetch can produce the correct Content-Length automatically.
      const contentType = headers.get("content-type") || "";
      const length = request.headers.get("content-length");
      const limit = 260 * 1024 * 1024;
      if (contentType.startsWith("multipart/form-data")) {
        if (!length || !/^\d+$/.test(length)) return response(411, "Upload requires a valid content length.");
        if (Number(length) > limit) return response(413, "File is too large.");
        headers.set("content-length", length);
        body = request.body;
      } else {
        const maximum = isPageView?1024:2 * 1024 * 1024;
        if (length && Number(length) > maximum) return response(413, "Request is too large.");
        const reader = request.body.getReader(), chunks=[];
        let size=0;
        for (;;) {
          const {value,done}=await reader.read();
          if(done)break;
          size+=value.byteLength;
          if(size>maximum){await reader.cancel();return response(413,"Request is too large.");}
          chunks.push(value);
        }
        body = Buffer.concat(chunks,size);
      }
    }
    const upstream = await fetch(target, {
      method: request.method, headers, cache: "no-store", redirect: "manual",
      ...(body !== undefined ? { body, duplex: "half" } : {}),
    });
    if (upstream.status >= 300 && upstream.status < 400 && upstream.status !== 304)
      return response(502, "Unexpected API redirect.");
    const outgoing = new Headers();
    for (const key of ["content-type", "content-disposition", "accept-ranges", "content-range", "etag", "last-modified", "retry-after", "x-content-type-options", "content-security-policy", "cross-origin-resource-policy", "x-robots-tag"]) {
      const value = upstream.headers.get(key);
      if (value) outgoing.set(key, value);
    }
    // Undici may transparently decode compressed responses: omit content-length
    // and content-encoding to avoid incorrect framing.
    if (!upstream.headers.get("content-encoding") && upstream.headers.has("content-length"))
      outgoing.set("content-length", upstream.headers.get("content-length"));
    // Only the backend's explicit published-media response can be stored
    // locally and must be revalidated on every use. Private drafts, session
    // data, and all mutations remain no-store; an unpublish revokes access.
    const cacheControl = upstream.headers.get("cache-control") || "";
    const publicMedia = new RegExp(`^media/${UUID}$`, "i").test(pathname)
      && /^public,\s*max-age=0,\s*must-revalidate$/i.test(cacheControl)
      && [200,206,304].includes(upstream.status);
    outgoing.set("Cache-Control", publicMedia ? "public, max-age=0, must-revalidate" : "private, no-store");
    outgoing.set("X-Content-Type-Options", "nosniff");
    // Preserve each Set-Cookie separately, never combine multiple cookies.
    for (const raw of upstream.headers.getSetCookie()) {
      if (!cookieNames.has(raw.split("=", 1)[0])) continue;
      // The frontend is the browser-facing authentication origin. Keep cookies
      // host-only; do not broaden them to a remote API or parent domain.
      outgoing.append("Set-Cookie", raw.replace(/;\s*Domain=[^;]*/ig, ""));
    }
    const empty = request.method === "HEAD" || [204, 304].includes(upstream.status);
    return new Response(empty ? null : upstream.body, { status: upstream.status, headers: outgoing });
  } catch {
    return response(502, "MIVAN API is temporarily unavailable.");
  }
}

export const GET = proxy;
export const HEAD = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const PUT = proxy;
export const DELETE = proxy;
