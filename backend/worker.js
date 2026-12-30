// Let's Make Music Together: Cloudflare Worker + D1 (voices stored in D1 too: free plan only)
//
// Public
//   GET  /api/lights                          -> { lights: [...] }
//   POST /api/lights                          -> { light }   JSON, or multipart (data + voice) when a voice is attached
//                                                (past MAX_LIGHTS, the oldest lights are removed to make room)
//   POST /api/lights/:id/play                 -> { ok }
//   GET  /api/voice/:id                       -> audio (approved voices only)
//   GET  /api/github                          -> { repos, stars, followers, latest:{name,url,at} }  (cached 15 min)
// Admin (Authorization: Bearer ADMIN_TOKEN)
//   GET  /api/admin/lights[?voice=pending]    -> every light
//   GET  /api/voice/:id                       -> audio of any voice, pending included
//   POST /api/admin/lights/:id/hide | show
//   POST /api/admin/lights/:id/voice/approve | reject   (reject deletes the audio)

const INSTS = ["violin", "flute", "epiano", "eguitar", "ebass", "drums"];
const BACKINGS = ["night", "neon", "desert", "lofi"];
const STEPS = 64, ROWS = 15, DRUM_ROWS = 7, MAX_NOTES = 96, MAX_TOTAL = 240;

// One layer's notes: [[step,row,len], ...], no two notes starting on the same cell.
function checkNotes(list, drums) {
  if (!Array.isArray(list) || list.length > MAX_NOTES) return null;
  const seen = new Set();
  for (const n of list) {
    if (!Array.isArray(n) || n.length !== 3) return null;
    const [s, r, l] = n.map(Number);
    if (![s, r, l].every(Number.isInteger)) return null;
    if (s < 0 || s >= STEPS || r < 0 || r >= (drums ? DRUM_ROWS : ROWS)) return null;
    if (l < 1 || s + l > STEPS) return null;
    const k = s + ":" + r;
    if (seen.has(k)) return null;
    seen.add(k);
  }
  return list.map((n) => n.map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
const MAX_VOICE = 200 * 1024; // the site records at most ~27s (count-in + 8 bars at 82 BPM) at 32 kbps, ~110 KB
const RATE_PER_HOUR = 5, RATE_PER_DAY = 20;
// The sky keeps at most this many lights. When a new one arrives past the limit, the oldest ones
// (and their recorded voices) are deleted, so the page never gets crowded and storage stays small.
// Change it with a MAX_LIGHTS variable on the Worker; 200 if not set.
const DEFAULT_MAX_LIGHTS = 200;

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  });

const clean = (s, max) =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);

async function ipHash(req, env) {
  const ip = req.headers.get("cf-connecting-ip") || "0";
  const day = new Date().toISOString().slice(0, 10);
  const data = new TextEncoder().encode(ip + "|" + day + "|" + (env.ADMIN_TOKEN || "salt"));
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function validate(body, hasVoice) {
  if (!body || typeof body !== "object") return "bad";
  if (body.hp) return "bad"; // honeypot
  const bk = body.bk == null ? "night" : String(body.bk);
  if (!BACKINGS.includes(bk)) return "bad";
  const inst = String(body.inst);
  if (!INSTS.includes(inst)) return "bad";
  const drums = inst === "drums";
  const oct = Number(body.oct);
  if (![-1, 0, 1].includes(oct)) return "bad";
  const vol = Number(body.vol);
  if (!(vol >= 0.2 && vol <= 1)) return "bad";
  const notes = checkNotes(body.notes, drums);
  if (!notes) return "bad";
  // layers: several instruments playing together (optional)
  let tracks = null;
  if (body.tracks != null) {
    if (!Array.isArray(body.tracks) || body.tracks.length > INSTS.length) return "bad";
    tracks = [];
    const used = new Set();
    let total = 0;
    for (const t of body.tracks) {
      if (!t || typeof t !== "object") return "bad";
      const ti = String(t.inst);
      if (!INSTS.includes(ti) || used.has(ti)) return "bad";
      used.add(ti);
      const to = Number(t.oct), tv = Number(t.vol);
      if (![-1, 0, 1].includes(to) || !(tv >= 0.2 && tv <= 1)) return "bad";
      const tn = checkNotes(t.notes, ti === "drums");
      if (!tn || !tn.length) return "bad";
      total += tn.length;
      tracks.push({ inst: ti, oct: to, vol: Math.round(tv * 100) / 100, notes: tn });
    }
    if (total > MAX_TOTAL) return "bad";
    if (!tracks.length) tracks = null;
  }
  const count = tracks ? tracks.reduce((a, t) => a + t.notes.length, 0) : notes.length;
  if (count < (hasVoice ? 0 : 3)) return "bad";
  const name = clean(body.name, 40);
  if (!name) return "bad";
  let voiceOff = null;
  if (hasVoice) {
    voiceOff = Number(body.voice && body.voice.off);
    if (!(voiceOff >= 0 && voiceOff <= 6)) return "bad";
    voiceOff = Math.round(voiceOff * 1000) / 1000;
  }
  return {
    name, nick: clean(body.nick, 24), bk, inst, oct,
    vol: Math.round(vol * 100) / 100,
    notes, tracks,
    voiceOff,
  };
}

const pub = (r) => {
  const o = {
    id: r.id, name: r.name, nick: r.nick, bk: r.bk || "night", inst: r.inst, oct: r.oct, vol: r.vol,
    notes: JSON.parse(r.notes), created: r.created, plays: r.plays,
  };
  if (r.tracks) o.tracks = JSON.parse(r.tracks);
  if (r.voice_status === "ok") o.voice = { off: r.voice_off };
  return o;
};

const isAdmin = (req, env) => {
  const h = req.headers.get("authorization") || "";
  return !!env.ADMIN_TOKEN && h === "Bearer " + env.ADMIN_TOKEN;
};


// ---------- live bit for the site: GitHub activity ----------
// The answer is cached at Cloudflare, so visitors never hit GitHub directly
// and the free plan's limits are never close. Keys stay here as Worker secrets, never in the page.
async function cached(key, ttl, make) {
  const cache = caches.default, ck = new Request("https://cache.local/" + key);
  const hit = await cache.match(ck);
  if (hit) return hit;
  const data = await make();
  const res = json(data, 200, { "cache-control": "public, max-age=" + ttl });
  await cache.put(ck, res.clone());
  return res;
}

async function github(env) {
  const user = env.GITHUB_USER || "Akira5298";
  const h = { "user-agent": "akirafukutomi.com", accept: "application/vnd.github+json" };
  if (env.GITHUB_TOKEN) h.authorization = "Bearer " + env.GITHUB_TOKEN;
  const [u, r] = await Promise.all([
    fetch(`https://api.github.com/users/${user}`, { headers: h }),
    fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed&type=owner`, { headers: h }),
  ]);
  if (!u.ok || !r.ok) throw new Error("github " + u.status + "/" + r.status);
  const me = await u.json(), repos = (await r.json()).filter((x) => !x.fork);
  // newest push across every repo you own (the list is already sorted by push time)
  const top = repos.reduce((a, x) => (!a || Date.parse(x.pushed_at) > Date.parse(a.pushed_at) ? x : a), null);
  return {
    user,
    repos: me.public_repos,
    followers: me.followers,
    stars: repos.reduce((n, x) => n + (x.stargazers_count || 0), 0),
    latest: top ? { name: top.name, url: top.html_url, at: top.pushed_at } : null,
  };
}

async function saveGh(env, d) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)").run();
  await env.DB.prepare("INSERT OR REPLACE INTO kv (k,v) VALUES ('github',?1)").bind(JSON.stringify(d)).run();
}
async function lastGh(env) {
  const r = await env.DB.prepare("SELECT v FROM kv WHERE k='github'").first();
  return r ? JSON.parse(r.v) : null;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, "");
    const m = req.method;

    if (m === "POST") {
      const origin = req.headers.get("origin");
      if (origin && new URL(origin).host !== url.host) return json({ error: "origin" }, 403);
    }

    try {
      if (p === "/api/github" && m === "GET") {
        // GitHub limits shared Cloudflare addresses, so a request can fail now and then.
        // The last good answer is kept in D1 and shown instead, so the line never disappears.
        try {
          return await cached("github-v2", 900, async () => {
            const d = await github(env);
            await saveGh(env, d).catch(() => {});
            return d;
          });
        } catch (e) {
          const last = await lastGh(env).catch(() => null);
          if (last) return json(last, 200, { "cache-control": "public, max-age=60" });
          return json({ error: "github" }, 502);
        }
      }
      if (p === "/api/lights" && m === "GET") {
        // Voice-only lights stay out of the sky until their voice is approved.
        const { results } = await env.DB.prepare(
          "SELECT * FROM lights WHERE hidden=0 AND (notes!='[]' OR tracks IS NOT NULL OR voice_status='ok') ORDER BY ts DESC LIMIT 500"
        ).all();
        return json({ lights: results.map(pub) }, 200, { "cache-control": "public, max-age=20" });
      }

      if (p === "/api/lights" && m === "POST") {
        const len = Number(req.headers.get("content-length") || 0);
        if (len > MAX_VOICE + 16000) return json({ error: "bad" }, 413);
        const ct = req.headers.get("content-type") || "";
        let body, voice = null;
        try {
          if (ct.startsWith("multipart/form-data")) {
            const fd = await req.formData();
            body = JSON.parse(String(fd.get("data") || ""));
            voice = fd.get("voice");
            if (!voice || typeof voice === "string") return json({ error: "bad" }, 400);
            if (voice.size < 2000 || voice.size > MAX_VOICE) return json({ error: "bad" }, 400);
            if (!/^audio\/(webm|mp4|ogg|mpeg|aac|x-m4a)/.test(voice.type || "")) return json({ error: "bad" }, 400);
          } else {
            body = await req.json();
          }
        } catch { return json({ error: "bad" }, 400); }

        const v = validate(body, !!voice);
        if (v === "bad") return json({ error: "bad" }, 400);

        const ih = await ipHash(req, env);
        const now = Date.now();
        const c = await env.DB.prepare(
          "SELECT SUM(ts>?1) AS h, COUNT(*) AS d FROM lights WHERE ip_hash=?2 AND ts>?3"
        ).bind(now - 3600e3, ih, now - 86400e3).first();
        if ((c?.h || 0) >= RATE_PER_HOUR || (c?.d || 0) >= RATE_PER_DAY) return json({ error: "rate" }, 429);

        const id = "l" + now.toString(36) + crypto.randomUUID().replace(/-/g, "").slice(0, 6);
        const created = new Date(now).toISOString().slice(0, 10);
        let vstatus = "none", vtype = null;
        if (voice) {
          vtype = voice.type.split(";")[0];
          await env.DB.prepare("INSERT INTO voices (id,type,data) VALUES (?1,?2,?3)").bind(id, voice.type, await voice.arrayBuffer()).run();
          vstatus = env.VOICE_REVIEW === "0" ? "ok" : "pending";
        }
        await env.DB.prepare(
          "INSERT INTO lights (id,name,nick,bk,inst,oct,vol,notes,tracks,created,plays,hidden,voice_status,voice_off,voice_type,ip_hash,ts) VALUES (?1,?2,?3,?14,?4,?5,?6,?7,?15,?8,0,0,?9,?10,?11,?12,?13)"
        ).bind(id, v.name, v.nick, v.inst, v.oct, v.vol, JSON.stringify(v.notes), created, vstatus, v.voiceOff, vtype, ih, now, v.bk, v.tracks ? JSON.stringify(v.tracks) : null).run();

        // keep only the newest MAX_LIGHTS lights: the oldest make room for the new one
        const cap = Math.max(10, parseInt(env.MAX_LIGHTS, 10) || DEFAULT_MAX_LIGHTS);
        const old = "SELECT id FROM lights ORDER BY ts DESC LIMIT -1 OFFSET ?1";
        await env.DB.batch([
          env.DB.prepare(`DELETE FROM voices WHERE id IN (${old})`).bind(cap),
          env.DB.prepare(`DELETE FROM lights WHERE id IN (${old})`).bind(cap),
        ]);

        const light = { id, name: v.name, nick: v.nick, bk: v.bk, inst: v.inst, oct: v.oct, vol: v.vol, notes: v.notes, created, plays: 0 };
        if (v.tracks) light.tracks = v.tracks;
        if (voice) light.voice = { off: v.voiceOff, ...(vstatus === "pending" ? { pending: true } : {}) };
        return json({ light }, 201);
      }

      let mm = p.match(/^\/api\/lights\/([\w-]{1,40})\/play$/);
      if (mm && m === "POST") {
        await env.DB.prepare("UPDATE lights SET plays=plays+1 WHERE id=?1 AND hidden=0").bind(mm[1]).run();
        return json({ ok: true });
      }

      mm = p.match(/^\/api\/voice\/([\w-]{1,40})$/);
      if (mm && m === "GET") {
        const admin = isAdmin(req, env);
        const r = await env.DB.prepare("SELECT voice_status,hidden FROM lights WHERE id=?1").bind(mm[1]).first();
        if (!r || r.voice_status === "none" || r.voice_status === "rejected") return json({ error: "not found" }, 404);
        if (!admin && (r.voice_status !== "ok" || r.hidden)) return json({ error: "not found" }, 404);
        const obj = await env.DB.prepare("SELECT type,data FROM voices WHERE id=?1").bind(mm[1]).first();
        if (!obj || !obj.data) return json({ error: "not found" }, 404);
        return new Response(new Uint8Array(obj.data), {
          headers: {
            "content-type": obj.type || "audio/webm",
            "cache-control": admin ? "no-store" : "public, max-age=86400",
          },
        });
      }

      if (p.startsWith("/api/admin/")) {
        if (!isAdmin(req, env)) return json({ error: "auth" }, 401);
        if (p === "/api/admin/lights" && m === "GET") {
          const only = url.searchParams.get("voice");
          const q = only
            ? env.DB.prepare("SELECT id,name,nick,inst,created,plays,hidden,voice_status FROM lights WHERE voice_status=?1 ORDER BY ts DESC LIMIT 2000").bind(only)
            : env.DB.prepare("SELECT id,name,nick,inst,created,plays,hidden,voice_status FROM lights ORDER BY ts DESC LIMIT 2000");
          const { results } = await q.all();
          return json({ lights: results });
        }
        mm = p.match(/^\/api\/admin\/lights\/([\w-]{1,40})\/(hide|show)$/);
        if (mm && m === "POST") {
          await env.DB.prepare("UPDATE lights SET hidden=?1 WHERE id=?2").bind(mm[2] === "hide" ? 1 : 0, mm[1]).run();
          return json({ ok: true });
        }
        mm = p.match(/^\/api\/admin\/lights\/([\w-]{1,40})\/voice\/(approve|reject)$/);
        if (mm && m === "POST") {
          if (mm[2] === "reject") await env.DB.prepare("DELETE FROM voices WHERE id=?1").bind(mm[1]).run();
          await env.DB.prepare("UPDATE lights SET voice_status=?1 WHERE id=?2 AND voice_status!='none'")
            .bind(mm[2] === "approve" ? "ok" : "rejected", mm[1]).run();
          return json({ ok: true });
        }
      }
      return json({ error: "not found" }, 404);
    } catch (e) {
      return json({ error: "server" }, 500);
    }
  },
};
