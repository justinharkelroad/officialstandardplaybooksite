const MOUNT = "/justinandcorina";
const PUBLIC_HOST = "standardplaybook.com";
const UPSTREAM = "https://our-quarter-production.up.railway.app";
const requestHeaders = [
  "accept",
  "content-type",
  "range",
  "if-range",
  "origin",
  "x-our-quarter-member",
];

// Keep the marketing site's credentials off Railway. The session cookie is
// re-scoped to this path when the app sets or revokes it.
export async function onRequest({ request }) {
  const publicUrl = new URL(request.url);
  if (
    publicUrl.hostname !== PUBLIC_HOST &&
    publicUrl.hostname !== "www." + PUBLIC_HOST
  )
    return new Response("Unavailable on this host", { status: 404 });

  if (publicUrl.pathname === MOUNT || publicUrl.hostname !== PUBLIC_HOST) {
    publicUrl.hostname = PUBLIC_HOST;
    publicUrl.protocol = "https:";
    if (publicUrl.pathname === MOUNT) publicUrl.pathname += "/";
    return new Response(null, {
      status: 308,
      headers: {
        Location: publicUrl.href,
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  }

  const upstream = new URL(UPSTREAM);
  upstream.pathname = publicUrl.pathname.slice(MOUNT.length);
  // At the app entry, display and sign-in parameters are consumed by the
  // browser. Railway only needs a request for the HTML shell.
  if (upstream.pathname !== "/") upstream.search = publicUrl.search;

  const headers = new Headers();
  for (const name of requestHeaders) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  if (upstream.pathname.startsWith("/api/")) {
    const session = (request.headers.get("cookie") || "")
      .split(";")
      .map((value) => value.trim())
      .find((value) => value.startsWith("oq_session="));
    if (session) headers.set("Cookie", session);
  }

  const response = await fetch(upstream, {
    method: request.method,
    headers,
    body: request.body,
    redirect: "manual",
    cf: { cacheEverything: false, cacheTtl: 0 },
  });
  const out = new Headers(response.headers);
  out.set("Cache-Control", "private, no-store");
  out.set("X-Robots-Tag", "noindex, nofollow");
  out.set("Referrer-Policy", "no-referrer");
  out.set("X-Content-Type-Options", "nosniff");
  out.set("X-Frame-Options", "DENY");

  const cookie = out.get("Set-Cookie");
  out.delete("Set-Cookie");
  if (cookie?.startsWith("oq_session=")) {
    // The upstream only issues one first-party, host-only cookie.
    out.set(
      "Set-Cookie",
      cookie.replace(/;\s*Path=\/(?=;|$)/i, "; Path=" + MOUNT + "/"),
    );
  }

  const location = out.get("Location");
  if (location) {
    const next = new URL(location, upstream);
    if (next.origin !== UPSTREAM)
      return new Response("Unexpected application redirect", {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      });
    out.set("Location", MOUNT + next.pathname + next.search + next.hash);
  }
  if (out.get("Content-Type")?.startsWith("text/html")) {
    out.set("Cache-Control", "private, no-store, no-transform");
    out.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    );
  }
  return new Response(response.body, { status: response.status, headers: out });
}
