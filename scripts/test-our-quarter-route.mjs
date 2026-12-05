import test from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/justinandcorina/[[path]].js";

const root = "https://standardplaybook.com/justinandcorina";
const gateway = (url, init) => onRequest({ request: new Request(url, init) });

test("canonical entry and unlisted hosts", async () => {
  assert.equal(
    (await gateway(root + "?walkthrough=1")).headers.get("Location"),
    root + "/?walkthrough=1",
  );
  assert.equal(
    (
      await gateway(
        root.replace("standardplaybook.com", "www.standardplaybook.com") + "/",
      )
    ).headers.get("Location"),
    root + "/",
  );
  assert.equal(
    (await gateway("https://example.com/justinandcorina/")).status,
    404,
  );
});

test("official app requests forward only app credentials and scope session cookies", async (t) => {
  let sent;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    sent = { url, init };
    return new Response("{}", {
      headers: {
        "Set-Cookie":
          "oq_session=example; HttpOnly; SameSite=Strict; Path=/; Max-Age=0; Secure",
        "Content-Type": "application/json",
      },
    });
  });
  const res = await gateway(root + "/api/auth/logout", {
    method: "POST",
    body: "{}",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://standardplaybook.com",
      Cookie: "marketing=unrelated; oq_session=example",
      Authorization: "unused",
      "X-Our-Quarter-Member": "member",
    },
  });
  assert.equal(
    sent.url.href,
    "https://our-quarter-production.up.railway.app/api/auth/logout",
  );
  assert.equal(sent.init.headers.get("Authorization"), null);
  assert.equal(sent.init.headers.get("Cookie"), "oq_session=example");
  assert.equal(sent.init.headers.get("Origin"), "https://standardplaybook.com");
  assert.equal(sent.init.headers.get("X-Our-Quarter-Member"), "member");
  assert.equal(await new Response(sent.init.body).text(), "{}");
  assert.match(
    res.headers.get("Set-Cookie"),
    /Path=\/justinandcorina\/; Max-Age=0; Secure/,
  );
  assert.match(res.headers.get("Cache-Control"), /no-store/);
  await gateway(root + "/?token=sample", {
    headers: { Cookie: "oq_session=example" },
  });
  assert.equal(sent.url.href, "https://our-quarter-production.up.railway.app/");
  assert.equal(sent.init.headers.get("Cookie"), null);
});

test("upstream redirects stay in the app", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.redirect(
      "https://our-quarter-production.up.railway.app/brand/",
      301,
    ),
  );
  const res = await gateway(root + "/brand");
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("Location"), "/justinandcorina/brand/");
});

test("private app pages opt out of edge-injected scripts", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response("<html></html>", { headers: { "Content-Type": "text/html" } }),
  );
  const res = await gateway(root + "/");
  assert.equal(res.headers.get("Cache-Control"), "private, no-store, no-transform");
});
