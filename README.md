<div align="center">

# Akira A. C. Fukutomi — Personal Portfolio

**A cinematic, multilingual portfolio combining creative design and frontend engineering.**

[**Live Website**](https://akirafukutomi.com) · [**LinkedIn**](https://www.linkedin.com/in/akira-fukutomi/)

</div>

## Overview

A custom-built personal website showcasing my work across **engineering, music, film, and writing**. Designed as an interactive visual experience, it combines editorial typography, motion-driven storytelling, and shader-based effects with a lightweight, responsive frontend.

Built primarily with **vanilla HTML, CSS, JavaScript, and WebGL**, without a frontend framework or build pipeline.

## Highlights

- **Custom WebGL background** — An animated water-like surface rendered with GLSL shaders, with reduced-motion support and visibility-aware rendering.
- **Interactive visual design** — Liquid-style image interactions, animated typography, section reveals, smooth scrolling, and a cinematic loading sequence.
- **Multilingual interface** — Full UI translations in English, Japanese, Mandarin Chinese, and Italian, with language selection persisted locally.
- **Responsive layout** — Adaptive navigation, typography, grids, and media layouts for mobile and desktop screens.
- **Personal journey visualization** — A short journey film with viewport-triggered video loading/playback and an expandable timeline.
- **Curated content** — Dedicated sections for engineering projects, music, film, writing, personal background, and contact information.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript (ES modules) |
| Graphics | WebGL, GLSL shaders |
| Motion & interaction | CSS animations, Intersection Observer, pointer/touch events, Lenis |
| Localization | Custom JavaScript translation dictionaries, `localStorage` |
| Deployment | Cloudflare Workers (static assets) |

The site is largely self-contained in a single `index.html`. It uses externally hosted fonts and the Lenis smooth-scrolling module, but **does not require npm installation, compilation, or a build step**.

## Project Structure

```text
.
├── index.html       # Site layout, styles, scripts, translations, and embedded images
├── journey.mp4      # Video used in the Journey section
├── .gitignore       # Local files and deployment artifacts to exclude
└── README.md
```

## Run Locally

1. Clone the repository.
2. Keep `index.html` and `journey.mp4` in the same directory.
3. Open `index.html` in a modern browser.

No build commands are needed. An internet connection is required to load the hosted fonts and optional smooth-scrolling library. For the most consistent local preview, you can serve the folder using a static HTTP server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment

The live website is deployed as static assets using **Cloudflare Workers** and is available at **[akirafukutomi.com](https://akirafukutomi.com)**.

Updates are made by editing the website assets and redeploying them to Cloudflare. The repository contains the corresponding source files.

## Design Approach

The visual direction is inspired by cinematic title sequences and editorial portfolios: oversized typography, a restrained dark palette with electric-blue accents, immersive transitions, and a strong emphasis on movement.

The implementation balances expressive motion with practical considerations such as responsive layouts, lazy-loaded media, keyboard focus states, and reduced-motion preferences.

## License

© Akira A. C. Fukutomi. All rights reserved.

Source code and creative assets are not licensed for reuse without permission.
