# Let's Make Music Together: shared constellation backend

The website already works without this. Until it's deployed, each visitor's
lights (and recorded voices) are saved only in their own browser. Once it's
deployed, everyone sees everyone's lights. The site finds it on its own at `/api/lights`.

## What it is
- `worker.js`: a Cloudflare Worker.
- `schema.sql`: the D1 database table.
- `wrangler.toml`: config, only needed if you use the command line.

**Everything runs on Cloudflare's free plan, with no payment method needed.** It uses
only Workers (free: 100,000 requests a day) and D1 (free: 5 GB). Melodies and
recorded voices are both stored in D1. A voice (8 bars, up to about 25 seconds) is at most about 100 KB, so
5 GB holds tens of thousands of them. If a free limit is ever reached, Cloudflare
pauses the feature for the day; it never charges you.

Built-in protection:
- **Notes:** at most 96, checked against the A minor grid and the 8 bars.
- **Names:** cleaned before saving.
- **Voices:** audio only, 200 KB at most.
- **Bots:** a hidden honeypot field catches simple ones.
- **Rate limit:** each visitor can release 5 lights an hour and 20 a day. Visitors are told apart by a hashed IP, and the raw IP is never stored.

**Voices are moderated.** A recorded voice stays private until you approve it.
- Melody-only lights appear at once.
- A light with a melody and a voice appears at once, but without its voice until you approve it.
- A voice-only light appears once you approve it.
- To let voices go live without review, set `VOICE_REVIEW` to `0`.

**The sky is capped at 200 lights.** When light number 201 arrives, the oldest light (and its voice, if any) is deleted to make room, so the page never gets crowded and storage stays tiny. To change the limit, add a `MAX_LIGHTS` variable (type **Text**) to the Worker, e.g. `300`.

## Set up in the Cloudflare dashboard (about 10 minutes)
1. **Storage & Databases → D1 → Create database**, name it `akira-cocreate`.
   Open it, go to **Console**, paste everything in `schema.sql`, and run it.
2. **Workers & Pages → Create → Worker**, name it `akira-cocreate`, and click Deploy.
   Then click **Edit code**, replace everything with `worker.js`, and Deploy again.
3. In the Worker, go to **Settings → Bindings → Add → D1 database**:
   variable name `DB`, database `akira-cocreate`.
4. In the Worker, go to **Settings → Variables and Secrets** and add:
   - `ADMIN_TOKEN`, type **Secret**: a long random password you keep private.
   - `VOICE_REVIEW`, type **Text**, value `1`.
5. In the Worker, go to **Settings → Domains & Routes → Add → Route** and add
   `akirafukutomi.com/api/*` (zone akirafukutomi.com). If you use www, also add
   `www.akirafukutomi.com/api/*`.
6. Open `https://akirafukutomi.com/api/lights`. It should show `{"lights":[]}`.

## Moderating (replace TOKEN with your ADMIN_TOKEN)
```
# voices waiting for review
curl -H "Authorization: Bearer TOKEN" "https://akirafukutomi.com/api/admin/lights?voice=pending"
# listen to one
curl -H "Authorization: Bearer TOKEN" https://akirafukutomi.com/api/voice/<id> -o voice.webm
# approve or reject it (rejecting deletes the audio)
curl -X POST -H "Authorization: Bearer TOKEN" https://akirafukutomi.com/api/admin/lights/<id>/voice/approve
curl -X POST -H "Authorization: Bearer TOKEN" https://akirafukutomi.com/api/admin/lights/<id>/voice/reject
# hide or show a whole light
curl -X POST -H "Authorization: Bearer TOKEN" https://akirafukutomi.com/api/admin/lights/<id>/hide
```

## Command-line alternative
```
npx wrangler d1 create akira-cocreate            # paste the id into wrangler.toml
npx wrangler d1 execute akira-cocreate --remote --file=schema.sql
npx wrangler secret put ADMIN_TOKEN
npx wrangler deploy
```

## Live bit: GitHub activity
The same Worker also answers `/api/github` (Engineer page: "Live from GitHub · last push 4h ago").
The answer is cached at Cloudflare for 15 minutes, and the last good answer is kept in D1 in case GitHub
refuses a request, so it stays free. If it has never worked yet, the line simply doesn't show.

- It uses `GITHUB_USER` (already `Akira5298` in wrangler.toml; in the dashboard add it
  under Settings → Variables if you paste worker.js there). Optional secret `GITHUB_TOKEN` (a free fine-grained
  token with public-repo read access) stops GitHub from limiting requests.
