# akirafukutomi.com

Personal portfolio of **Akira A. C. Fukutomi**: engineer by training, artist by instinct.

🌐 **Live:** https://akirafukutomi.com

## What's in this repository

```
akirafukutomi.com/
├── site/                     ← the website (what visitors download)
│   ├── index.html            the whole site: all pages, styles, scripts and most images
│   ├── og-image.jpg          preview picture shown when the link is shared
│   ├── age-05.jpg            photos unlocked by the achievements
│   ├── age-13.jpg
│   ├── age-22.jpg
│   ├── journey.mp4           Journey section video (loads when you scroll to it)
│   ├── cc-samples/           instrument sounds for "Let's Make Music Together"
│   └── playground/resonance/ song and loop used by the music section
├── backend/                  ← the shared co-create sky (Cloudflare Worker + D1)
│   ├── worker.js             the API at /api/*
│   ├── schema.sql            the database table
│   ├── wrangler.toml         config for the command-line deploy
│   └── README.md             setup and moderation guide
├── .gitignore
└── README.md
```

## Features

- **4 languages:** English, 日本語, 中文 and Italiano.
- **Three sides:** Engineer, Artist and Journey, opened by a WebGL particle intro (cube → wave → globe).
- **Projects, music, film, writing, journey timeline and contact.**
- **Let's Make Music Together:** visitors write an 8-bar melody and release it as a light in a shared sky.
- **Achievements** that unlock hidden photos.
- No framework, no build step and no dependencies.

## Deploying the website (`site/`)

The site runs on Cloudflare at `akirafukutomi.com`.

1. Zip **the contents** of `site/` (index.html at the top level of the zip, not inside a folder).
2. Upload it to the Cloudflare static assets as usual.

To preview locally, open `site/index.html` in a browser. The co-create sky works offline too; lights are then kept only in your browser.

## Deploying the backend (`backend/`)

See [`backend/README.md`](backend/README.md). It runs entirely on Cloudflare's free plan.
The admin password (`ADMIN_TOKEN`) is a Cloudflare **secret** and is never stored in this repository.
`wrangler.toml` keeps the placeholder `PASTE-DATABASE-ID-HERE` on purpose.

## License

© Akira A. C. Fukutomi. All rights reserved. The code, photos, music and video may not be reused without permission.
