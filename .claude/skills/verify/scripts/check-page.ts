#!/usr/bin/env bun
/**
 * Open pages in ego-browser and judge them the way a visitor would meet them:
 * visible text, console errors, failed requests, and a screenshot.
 *
 * Tracking and every hosted Supabase edge function are blocked by default,
 * because this site records visits to production even from localhost.
 *
 * Usage:
 *   bun check-page.ts --base http://127.0.0.1:8788 --out /abs/dir \
 *     --page "/boardroom::Core" [--page "/::RAISE"] [--absent "old text"] \
 *     [--width 390] [--self-test | --expect-fail] [--as email] [--allow-functions]
 *
 * --page "path::text"  text must be visible (case-insensitive). Repeatable.
 * --self-test          plants one fault per detector and exits 0 only when every
 *                      detector catches its fault. Run this first.
 * --expect-fail        control for your change: exits 0 only when EVERY page fails.
 * --as email           sign in as a member of the LOCAL stack first. Refuses any
 *                      base or backend that is not on this machine.
 * --allow-functions    lets hosted edge functions run. Only with Justin's OK.
 */
import { mkdirSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    base: { type: "string" },
    out: { type: "string" },
    page: { type: "string", multiple: true },
    absent: { type: "string", multiple: true },
    width: { type: "string", default: "1440" },
    "expect-fail": { type: "boolean", default: false },
    "self-test": { type: "boolean", default: false },
    as: { type: "string" },
    "allow-functions": { type: "boolean", default: false },
  },
});

if (!values.base || !values.out || !values.page?.length || !isAbsolute(values.out)) {
  console.error("Need --base, an absolute --out, and at least one --page \"/path::expected text\".");
  process.exit(2);
}
mkdirSync(values.out, { recursive: true });

const pages = values.page.map((entry) => {
  const [path, ...rest] = entry.split("::");
  const expect = rest.join("::");
  if (!path.startsWith("/") || !expect) {
    console.error(`Bad --page "${entry}". Use "/path::expected text".`);
    process.exit(2);
  }
  const slug = path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
  const prefix = values["self-test"] ? "selftest-" : values["expect-fail"] ? "control-" : "";
  const name = join(values.out!, `${prefix}${slug}-${values.width}`);
  return { path, expect: values["self-test"] ? `${expect} [verify-missing-text]` : expect, shot: name };
});

/** Mint a session from the local stack. No password is read, typed or stored. */
async function localSession(email: string): Promise<{ key: string; value: string }> {
  if (!["localhost", "127.0.0.1"].includes(new URL(values.base!).hostname)) throw new Error("--as only works on a local --base.");
  const status = Bun.spawnSync(["supabase", "status", "-o", "env"]).stdout.toString();
  const read = (name: string) => status.match(new RegExp(`^${name}="?([^"\\n]+)`, "m"))?.[1];
  const api = read("API_URL");
  const serviceKey = read("SERVICE_ROLE_KEY");
  if (!api || !serviceKey) throw new Error("The local stack is not running. Run: supabase start");
  if (new URL(api).hostname !== "127.0.0.1") throw new Error("Refusing: the backend is not local.");
  const post = async (path: string, body: unknown) => {
    const response = await fetch(`${api}/auth/v1/${path}`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`Local sign-in failed for ${email}: HTTP ${response.status}`);
    return response.json();
  };
  // generate_link creates unknown users, so make sure this one exists first.
  const known = await fetch(`${api}/rest/v1/members?select=id&email=eq.${encodeURIComponent(email)}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  }).then((r) => r.json());
  if (!Array.isArray(known) || known.length !== 1) throw new Error(`${email} is not a member of the local stack.`);
  const link = await post("admin/generate_link", { type: "magiclink", email });
  const session = await post("verify", { type: "magiclink", token_hash: link.hashed_token });
  return { key: "sb-127-auth-token", value: JSON.stringify(session) };
}

const PLANTED_FAULTS = `
  console.error("verify-planted-console-error");
  setTimeout(() => { throw new Error("verify-planted-exception"); }, 0);
  addEventListener("DOMContentLoaded", () => {
    fetch("/", { method: "POST" }).catch(() => {});
    new Image().src = "https://verify-planted-dead-host.invalid/x.png";
    const s = document.createElement("script");
    s.src = "/assets/verify-planted-missing.js";
    document.head.append(s);
  });
`;

const login = values.as
  ? await localSession(values.as).catch((error) => { console.error(error.message); process.exit(2); })
  : null;

const config = {
  login,
  space: `verify ${crypto.randomUUID().slice(0, 8)}`,
  base: values.base.replace(/\/$/, ""),
  width: Number(values.width),
  absent: values.absent ?? [],
  pages,
  plantFaults: values["self-test"] ? PLANTED_FAULTS : null,
  blocked: [
    "*connect.facebook.net*",
    "*www.facebook.com/tr*",
    "*static.cloudflareinsights.com*",
    "*/cdn-cgi/rum*",
    ...(values["allow-functions"]
      ? ["*/functions/v1/funnel-track*"]
      : ["*.supabase.co/functions/v1/*"]),
  ],
};

// Runs inside ego-browser. It inherits no environment or arguments, so the
// config is written into the script.
const browserScript = `
const cfg = ${JSON.stringify(config)};
const task = await createTaskSpace(cfg.space);
const page = task.page("p1");
await page.cdp("egoAutomated.disable");
await page.cdp("Runtime.enable");
await page.cdp("Log.enable");
await page.cdp("Network.enable");
await page.cdp("Network.setBlockedURLs", { urls: cfg.blocked });
const { writeFile } = await import("node:fs/promises");
const setSize = (zoom) => page.cdp("Emulation.setDeviceMetricsOverride", {
  width: Math.round(cfg.width * zoom), height: Math.round(900 * zoom), deviceScaleFactor: 1 / zoom, mobile: cfg.width < 768,
});
if (cfg.plantFaults) await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: cfg.plantFaults });
if (cfg.login) {
  await page.goto(cfg.base + "/robots.txt");
  await page.evaluate((l) => localStorage.setItem(l.key, l.value), cfg.login);
}
const results = [];
for (const target of cfg.pages) {
  // Leave the last page first: its videos can hold every connection the
  // browser allows to a local server, and the next page would never load.
  await page.goto("about:blank");
  await page.events();
  const problems = [];
  let events = [];
  try {
    await setSize(1);
    await page.goto(cfg.base + target.path, { timeout: 30000 });
    // The browser may hold a saved zoom for this site. Correct for it here
    // rather than changing the saved setting.
    const actual = await page.evaluate(() => window.innerWidth);
    if (Math.abs(actual - cfg.width) > 2) await setSize(cfg.width / actual);
    // Signed-in pages load their data after the page itself, so give the
    // expected text time to arrive before judging.
    await page.waitForFunction(
      (needle) => (document.body?.innerText ?? "").replace(/\\s+/g, " ").toLowerCase().includes(needle.replace(/\\s+/g, " ").toLowerCase()),
      target.expect, { timeout: 8000 },
    ).catch(() => {});
    // Scroll through so lazy images load and on-scroll sections appear.
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.documentElement.scrollHeight && y < 40000; y += step) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 600));
    });
  } catch (error) {
    problems.push("navigation: " + error.message);
  }
  events = await page.events();
  const seen = await page.evaluate(() => ({
    url: location.href, title: document.title, text: document.body?.innerText ?? "",
    h1: document.querySelector("h1")?.innerText ?? "",
    overflow: document.documentElement.scrollWidth - window.innerWidth, width: window.innerWidth,
  })).catch((error) => ({ url: "", title: "", text: "", h1: "", overflow: 0, error: error.message }));

  // Headings often break across lines, so compare with spacing collapsed.
  const flat = (text) => text.replace(/\\s+/g, " ").toLowerCase();
  const has = (needle) => flat(seen.text).includes(flat(needle));
  if (Math.abs((seen.width ?? 0) - cfg.width) > 2) problems.push("page was " + seen.width + "px wide, not " + cfg.width);
  if (seen.h1.trim() === "404") problems.push("this is the site's 404 page");
  if (!has(target.expect)) problems.push("text not visible: " + target.expect);
  for (const text of cfg.absent) if (has(text)) problems.push("text should be gone: " + text);

  const urls = new Map();
  const blocked = [];
  for (const { method, params } of events) {
    if (method === "Network.requestWillBeSent") urls.set(params.requestId, params.request.url);
    if (method === "Network.responseReceived") {
      const { status, url, mimeType } = params.response;
      if (status >= 400) problems.push("HTTP " + status + ": " + url);
      // Unknown files fall back to index.html with a 200, so check the type.
      if (["Script", "Stylesheet", "Image", "Font", "Media"].includes(params.type) && mimeType === "text/html")
        problems.push("got the HTML page instead of a file: " + url);
    }
    if (method === "Network.loadingFailed") {
      const url = urls.get(params.requestId) ?? params.requestId;
      if (params.blockedReason === "inspector") blocked.push(url.split("?")[0]);
      else if (!params.canceled) problems.push("request failed: " + url + " " + (params.blockedReason ?? params.errorText));
    }
    if (method === "Runtime.exceptionThrown")
      problems.push("uncaught: " + (params.exceptionDetails.exception?.description ?? params.exceptionDetails.text).slice(0, 300));
    if (method === "Runtime.consoleAPICalled" && params.type === "error")
      problems.push("console.error: " + params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 300));
    if (method === "Log.entryAdded" && params.entry.level === "error" && !/ERR_BLOCKED_BY_CLIENT/.test(params.entry.text))
      problems.push("browser log: " + params.entry.text.slice(0, 300) + " " + (params.entry.url ?? ""));
  }
  // Tall pages cannot be captured in one image, so take the top of the page
  // and the spot where the expected text sits.
  const shots = [];
  const shoot = async (suffix) => {
    try {
      const { data } = await page.cdp("Page.captureScreenshot", { format: "png" });
      await writeFile(target.shot + suffix + ".png", Buffer.from(data, "base64"));
      shots.push(target.shot + suffix + ".png");
    }
    catch (e) { problems.push("screenshot: " + e.message); }
  };
  await shoot("-top");
  const found = await page.evaluate(async (needle) => {
    const flat = (text) => text.replace(/\\s+/g, " ").toLowerCase();
    const holds = (el) => el.checkVisibility?.() && flat(el.innerText ?? "").includes(flat(needle));
    const el = [...document.body.querySelectorAll("*")].find((node) => holds(node) && ![...node.children].some(holds));
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise((r) => setTimeout(r, 900));
    return true;
  }, target.expect).catch(() => false);
  if (found) await shoot("-text");
  results.push({
    path: target.path, finalUrl: seen.url, title: seen.title, h1: seen.h1.replace(/\\s+/g, " "),
    expected: target.expect, viewportWidth: seen.width, sideScrollPx: Math.max(0, seen.overflow), requests: urls.size,
    blockedOnPurpose: [...new Set(blocked)], problems: [...new Set(problems)], screenshots: shots,
  });
}
if (cfg.login) await page.evaluate((l) => localStorage.removeItem(l.key), cfg.login);
console.log("@@RESULT@@" + JSON.stringify(results));
`;

async function ego(script: string): Promise<{ out: string; code: number }> {
  const proc = Bun.spawn(["ego-browser", "nodejs"], {
    stdin: new Blob([script]), stdout: "pipe", stderr: "pipe",
  });
  const [out, err, code] = await Promise.all([
    new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited,
  ]);
  return { out: out + err, code };
}

const run = await ego(browserScript);
await ego(`const t = await useTaskSpace(${JSON.stringify(config.space)}); await t.finish({ keep: [] });`);

const line = run.out.split("\n").find((l) => l.includes("@@RESULT@@"));
if (!line) {
  console.error("The browser run did not finish, so nothing was checked:\n" + run.out);
  process.exit(2);
}
const results = JSON.parse(line.slice(line.indexOf("@@RESULT@@") + 10)) as { path: string; problems: string[] }[];
console.log(JSON.stringify(results, null, 2));

if (values["self-test"]) {
  const detectors: [string, RegExp][] = [
    ["missing text", /^text not visible/],
    ["console error", /^console\.error: verify-planted-console-error/],
    ["uncaught exception", /^uncaught: .*verify-planted-exception/s],
    ["HTTP error status", /^HTTP 4\d\d/],
    ["dead request", /^request failed: .*verify-planted-dead-host/],
    ["missing file", /verify-planted-missing\.js/],
  ];
  const missed = results.flatMap((r) => detectors.filter(([, re]) => !r.problems.some((p) => re.test(p))).map(([n]) => `${r.path}: ${n}`));
  console.log(missed.length ? `SELF-TEST BROKEN, these faults went unseen: ${missed.join("; ")}` : `SELF-TEST OK: all ${detectors.length} detectors caught their planted fault.`);
  process.exit(missed.length ? 1 : 0);
}

const failed = results.filter((r) => r.problems.length > 0);
if (values["expect-fail"]) {
  const ok = failed.length === results.length;
  console.log(ok ? "CONTROL OK: every known-bad page failed. Read the reasons above." : "CONTROL BROKEN: a known-bad page passed. Do not trust this check.");
  process.exit(ok ? 0 : 1);
}
console.log(failed.length ? `FAIL: ${failed.map((r) => r.path).join(", ")}` : `PASS: ${results.length} page(s)`);
process.exit(failed.length ? 1 : 0);
