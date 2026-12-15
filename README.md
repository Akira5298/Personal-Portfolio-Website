<h1 align="center">akirafukutomi.com</h1>

<p align="center">
  <strong>Three worlds. One person.</strong><br>
  Engineering, art and an international journey — brought together through code.
</p>

<p align="center">
  <a href="https://akirafukutomi.com"><img src="https://img.shields.io/badge/Explore-Live_Website-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Explore the live website"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/WebGL-990000?logo=webgl&logoColor=white" alt="WebGL">
  <img src="https://img.shields.io/badge/Web_Audio_API-333333" alt="Web Audio API">
  <img src="https://img.shields.io/badge/Cloudflare-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare">
  <img src="https://img.shields.io/badge/SQL-D1-4479A1" alt="Cloudflare D1">
</p>

[![Website preview](site/og-image.jpg)](https://akirafukutomi.com)

## Overview

The personal website of **Akira A. C. Fukutomi** — engineer by training, artist by instinct.

More than a conventional portfolio, this project combines software engineering, creative coding, digital storytelling and music into a single interactive web experience. It is built primarily with vanilla JavaScript and native browser APIs, from custom GPU-rendered particle systems to a browser-based music studio with a serverless backend.

## Three worlds

| World | Experience |
| --- | --- |
| **Engineer** | Software, electronics and AI projects, professional experience, research and recognition. |
| **Artist** | Original music and film under the name **Enkira**, an audio-reactive visualizer and a collaborative music studio. |
| **Crossroads** | An interactive journey across seven countries, a scroll-driven map, personal stories and a hidden terminal adventure. |

The interface supports **English, 日本語, 中文 and Italiano**, with custom navigation and transitions between the three worlds.

## Interactive experiences

### 01 — Particle introduction

A custom WebGL opening transforms thousands of particles into a circuit-inspired cube, a flowing wave and a globe tracing the international journey. The final particle rush reveals the portfolio.

- Custom GLSL vertex and fragment shaders
- Up to 8,000 GPU-rendered particles, with a lighter mobile configuration
- Procedural geometry, shape interpolation and geographic flight arcs
- Animated transitions and reduced-motion fallback

### 02 — Resonance

An interactive audiovisual experience built around the original track *From Dust, a Future* by Enkira.

- Up to **110,000 particles** rendered using native WebGL (30,000 on mobile or touch devices)
- Real-time frequency analysis through the Web Audio API
- Precomputed rhythm and energy data for synchronized musical effects
- Pointer-driven repulsion, attraction and shockwaves
- Custom playback controls, seeking and adaptive visual effects

### 03 — Make It Together

> Create a melody. Leave a light. Become part of something bigger.

A miniature digital audio workstation (DAW) that allows visitors to compose, record and share their own music. Each contribution becomes a playable light in an interactive constellation.

| Capability | Implementation |
| --- | --- |
| Composition | Eight-bar, 64-step piano roll with editable note positions and durations |
| Instruments | Violin, flute, electric piano, electric guitar, electric bass and drums |
| Backing tracks | Four moods with distinct tempos, keys and chord progressions |
| Multitrack audio | Independent instrument layers, octave and volume controls |
| Audio engine | Sample playback, synthesized fallback sounds and Web Audio scheduling |
| Voice recording | Microphone input, count-in and synchronized vocal playback |
| Shared constellation | Interactive Canvas visualization with playable submissions and play counts |
| Persistence | Cloudflare D1 for shared contributions; localStorage and IndexedDB for browser-local fallback |

The public API validates note data and audio uploads, limits submission rates and supports administrator moderation of recorded voices. The default constellation capacity is 200 visitor contributions.

### 04 — Crossroads: My Footprints

A scroll-driven geographic narrative following the places that shaped my life.

- Interactive SVG world map with animated travel routes
- Scroll-synchronized chapters, geographic zoom and country selection
- Timeline navigation, personal stories and an embedded journey film

### 05 — Parallel Minds / AKIRA OS

A fictional terminal-based interactive story set in a frozen city.

- **3 paths, 24 endings and 1 classified file**
- Custom command parser and branching narrative engine
- Discoverable commands, achievements and hidden content
- Persistent progress and ending collection using localStorage

## Technical architecture

```mermaid
flowchart LR
    V[Visitor] --> F[Cloudflare-hosted static frontend]
    F --> G[WebGL / GLSL]
    F --> A[Web Audio / MediaRecorder]
    F --> C[Canvas 2D / SVG]
    F --> L[localStorage / IndexedDB]
    F -->|/api/*| W[Cloudflare Worker]
    W --> D[(Cloudflare D1)]
```

| Layer | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Graphics | WebGL, GLSL, Canvas 2D, SVG |
| Audio | Web Audio API, MediaRecorder, instrument samples |
| Interaction | Pointer events, CSS animations, Lenis smooth scrolling |
| Browser storage | localStorage, IndexedDB |
| Backend | Cloudflare Workers, JavaScript, REST API |
| Database | Cloudflare D1, SQL |
| Hosting | Cloudflare static hosting and custom domain |

No frontend framework or build step is required. Lenis and web fonts are loaded externally; the core visual and audio engines use native browser APIs.

## Performance and accessibility

- Device-adaptive particle counts and rendering resolution
- Lazy initialization of the Resonance visualizer
- Off-screen animation suspension and page-visibility handling
- On-demand audio sample loading and lazy-loaded journey video
- Responsive layouts and touch-friendly interactions
- Reduced-motion preferences, keyboard controls and accessible labels where implemented
- Open Graph metadata and social sharing preview

## Repository structure

```text
akirafukutomi.com/
├── site/
│   ├── index.html               # Frontend: markup, styles and interactive engines
│   ├── og-image.jpg             # Social sharing preview
│   ├── age-05.jpg               # Unlockable photographs
│   ├── age-13.jpg
│   ├── age-22.jpg
│   ├── journey.mp4              # Journey film
│   ├── cc-samples/              # Instrument audio samples
│   └── playground/
│       └── resonance/          # Music and visual media
├── backend/
│   ├── worker.js                # REST API and moderation logic
│   ├── schema.sql               # D1 schema: lights and voices
│   ├── wrangler.toml            # Worker deployment configuration
│   └── README.md                # Backend setup and moderation guide
├── .gitignore
└── README.md
```

## Running locally

From the repository root, serve the `site/` directory with a local HTTP server:

```bash
cd site
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

No package installation or compilation is required for the static frontend. Without a reachable backend, the music constellation falls back to browser-local storage. Keep an internet connection available for externally hosted fonts and Lenis.

## Deployment

### Frontend

1. Prepare the contents of `site/`, with `index.html` at the root of the deployment.
2. Upload the static assets to Cloudflare.
3. Configure the custom domain `akirafukutomi.com`.

### Backend

The music-sharing service runs on Cloudflare Workers and D1. See the [backend deployment guide](backend/README.md) for database initialization, Worker bindings, routes and moderation instructions.

The Worker handles `/api/*`, using a D1 database bound as `DB`. The `ADMIN_TOKEN` must be configured as a Cloudflare secret and must never be committed to Git. Replace the database ID placeholder in `wrangler.toml` with your own ID if deploying via Wrangler.

<details>
<summary><strong>API overview</strong></summary>

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/lights` | Retrieve visible contributions |
| POST | `/api/lights` | Publish a composition, optionally with a voice recording |
| POST | `/api/lights/:id/play` | Increment its play count |
| GET | `/api/voice/:id` | Retrieve approved audio |
| GET | `/api/admin/lights` | List submissions for moderation |
| POST | `/api/admin/lights/:id/hide` or `/show` | Change contribution visibility |
| POST | `/api/admin/lights/:id/voice/approve` or `/reject` | Moderate a voice recording |

Administrative routes require bearer-token authentication. Voice recordings are moderated by default.

</details>

## License

© Akira A. C. Fukutomi. All rights reserved.

Original source code, photographs, music, films and other original content may not be reused without permission. Third-party libraries, fonts and audio samples remain subject to their respective licenses.

---

<p align="center">
  <strong>Built across borders. Driven by curiosity.</strong><br><br>
  <a href="https://akirafukutomi.com">Explore the website →</a>
</p>
