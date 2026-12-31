// One visit, written down. The page calls this; this asks Vercel where the request came from
// (country, state, city) and passes the row to the database. The IP address goes in the private table
// with the rest of the row. The public numbers are read through a function that never returns it.
const DB = "https://qgyxffmvtnjgwdnrpvaz.supabase.co/rest/v1/rpc/maki_site_hit";
const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXhmZm12dG5qZ3dkbnJwdmF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NTgyMzYsImV4cCI6MjA3MzAzNDIzNn0.2qfHYdLZq-MfgcMEZD7bJLuF8ofMvCue3loAVvXFS4U";
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|scrapy|facebookexternalhit|whatsapp|embedly/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const head = (req, name) => {
  const value = req.headers[name];
  return (Array.isArray(value) ? value[0] : value) || "";
};
const place = (req, name) => {
  try { return decodeURIComponent(head(req, name)); } catch { return ""; }
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  // The page posts one small JSON note. A plain link with ?d={...} works too, for checking by hand.
  let sent = {};
  try {
    const raw = req.method === "POST" ? req.body : new URL(req.url, "https://x").searchParams.get("d");
    sent = typeof raw === "string" ? JSON.parse(raw || "{}") : raw || {};
  } catch { sent = {}; }
  const text = (key, max) => (typeof sent[key] === "string" ? sent[key].slice(0, max) : "");
  const visitor = text("v", 36);
  const agent = head(req, "user-agent");
  if (BOT.test(agent)) return res.status(204).end();
  // A tap on the share bar: which platform, which page. No address, no agent, nothing else.
  if (sent.k === "share") {
    const tap = { host: (head(req, "x-forwarded-host") || head(req, "host")).split(":")[0], visitor: UUID.test(visitor) ? visitor : "", path: text("p", 200) || "/", platform: text("pl", 12), scope: text("sc", 4) };
    try {
      const saved = await fetch(DB.replace(/maki_site_hit$/, "maki_site_share"), { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p: tap }) });
      return res.status(saved.ok ? 204 : 502).end();
    } catch { return res.status(502).end(); }
  }
  if (!UUID.test(visitor)) return res.status(204).end();
  const row = {
    host: (head(req, "x-forwarded-host") || head(req, "host")).split(":")[0],
    visitor,
    new: sent.n === 1,
    path: text("p", 200) || "/",
    query: text("q", 600),
    tag: text("f", 60),
    ref: text("r", 600),
    ref_host: text("rh", 120),
    screen: text("s", 20),
    tz: text("z", 60),
    lang: head(req, "accept-language").slice(0, 40),
    ua: agent.slice(0, 300),
    // Kept in the private table only. No page can read it back.
    ip: (head(req, "x-real-ip") || head(req, "x-forwarded-for")).split(",")[0].trim(),
    country: head(req, "x-vercel-ip-country"),
    region: head(req, "x-vercel-ip-country-region"),
    city: place(req, "x-vercel-ip-city"),
  };
  try {
    const saved = await fetch(DB, {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p: row }),
    });
    return res.status(saved.ok ? 204 : 502).end();
  } catch {
    return res.status(502).end();
  }
}
