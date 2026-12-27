// Tells Bing and the other IndexNow search engines (indexnow.org) which public pages a deploy added or changed.
//
// When a new version starts, the previous version is still answering on the public address. So the sitemap read now is
// the old one, and the sitemap read a few minutes later is the new one. Pages that are new, or whose date changed, are
// sent. A plain restart changes nothing, so nothing is sent. A failure is logged and never affects the site.

/** The only site that sends alerts: test copies and local runs stay silent. */
export const INDEXNOW_ORIGIN = "https://listnx.com";
/** Proves that the sender controls the site. Public by design: anyone can read it at INDEXNOW_KEY_PATH. */
export const INDEXNOW_KEY = "e54e82c6f2a6a80ce5d48e1f55402509";
export const INDEXNOW_KEY_PATH = "/indexnow-key.txt";
const ENDPOINT = "https://api.indexnow.org/indexnow";
/** Long enough for the new version to replace the old one after a deploy. */
const WAIT_MS = 5 * 60_000;

/** Page address → date, from sitemap XML. */
export function sitemapPages(xml: string): Map<string, string> {
  const pages = new Map<string, string>();
  for (const [, entry] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(entry)?.[1];
    if (loc) pages.set(loc, /<lastmod>\s*([^<\s]+)\s*<\/lastmod>/.exec(entry)?.[1] ?? "");
  }
  return pages;
}

/** Pages that are new, or whose date differs from before. */
export function changedPages(before: Map<string, string>, after: Map<string, string>): string[] {
  return [...after].filter(([url, date]) => before.get(url) !== date).map(([url]) => url);
}

type Deps = { fetch: typeof fetch; wait: () => Promise<void>; log: (message: string) => void };
const defaults: Deps = {
  fetch: (url, init) => fetch(url, init),
  wait: () => new Promise((done) => { setTimeout(done, WAIT_MS).unref(); }), // never keeps a stopping server alive
  log: (message) => console.log(message),
};

/** Runs in the background after the server starts. Never throws. Returns the addresses sent. */
export async function announceChangedPages(origin: string, deps: Partial<Deps> = {}): Promise<string[]> {
  if (origin !== INDEXNOW_ORIGIN) return [];
  const { fetch: get, wait, log } = { ...defaults, ...deps };
  const text = async (path: string) => {
    const res = await get(origin + path, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`${path} answered ${res.status}`);
    return res.text();
  };
  // The edge caches the sitemap for five minutes. A new query string each time reads the running version instead.
  let reads = 0;
  const sitemap = () => text(`/sitemap.xml?fresh=${Date.now()}-${++reads}`);
  try {
    const before = sitemapPages(await sitemap());
    if (!before.size) throw new Error("the sitemap is empty"); // otherwise every page would look new
    await wait();
    const urlList = changedPages(before, sitemapPages(await sitemap()));
    if (!urlList.length) {
      log("indexnow: no changed pages");
      return [];
    }
    if ((await text(INDEXNOW_KEY_PATH)).trim() !== INDEXNOW_KEY) throw new Error("the key file does not match");
    const res = await get(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(origin).host, key: INDEXNOW_KEY, keyLocation: origin + INDEXNOW_KEY_PATH, urlList }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`the alert was refused (${res.status})`);
    log(`indexnow: sent ${urlList.length} changed page(s)`);
    return urlList;
  } catch (err) {
    log(`indexnow: nothing sent: ${err instanceof Error ? err.message : "error"}`);
    return [];
  }
}
