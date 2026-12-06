# akirafukutomi.com

Personal portfolio of **Akira A. C. Fukutomi**: engineer by training, artist by instinct.

🌐 **Live:** https://akirafukutomi.com

## Features

- **4 languages:** English, 日本語, 中文 and Italiano, switchable from the header.
- **Sections:** About, Engineering projects, Music, Film, Writing, Journey and Contact.
- **Journey:** a short film of the route from Durham to Malaysia, plus an 18-entry timeline that you can expand.
- **Short summary pop-up:** the essay "The Petal of a Flower" on simulation theory, translated into all 4 languages.
- **Animated water-wave background:** drawn with plain WebGL, paused when the tab is hidden, and still for anyone with Reduce Motion turned on.
- **Liquid image hover effect:** works on desktop and on touch screens.
- **Responsive:** separate layouts for phone and desktop.

## Tech

- One static `index.html`, with all CSS, JavaScript and images embedded.
- `journey.mp4` holds the Journey video, which loads only when you scroll to it.
- No framework, no build step and no dependencies.

## Files

| File | What it is |
|------|------------|
| `index.html` | The whole website |
| `journey.mp4` | Journey section video (no audio) |

## Hosting

The site is hosted on **Cloudflare Workers** (static assets) at `akirafukutomi.com`.

## Updating the site

1. Edit `index.html` (or replace `journey.mp4`).
2. To preview, open `index.html` in a browser. Nothing needs to be installed.
3. Upload both files to Cloudflare. For example, zip `index.html` and `journey.mp4` and upload the zip in the Worker's static assets.
4. Commit the same files here, so the repo stays in sync with the live site.

## License

© Akira A. C. Fukutomi. All rights reserved.
