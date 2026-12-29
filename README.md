# CUTROOM — Idea Machine

A cinematic AI film and music studio web application that turns any **song** or **short film** concept into **five YouTube-friendly titles**, a **compelling description**, and **10–15 relevant hashtags** using the **Google Gemini API**.

Built for **The MoonDevs** technical hiring assessment with a deep charcoal studio interface, vibrant orange accents, custom cinematic imagery, smooth Framer Motion choreography, and local generation history.

---

## Key Features

### Studio Dashboard (Runway × Krea × Linear)
- **Collapsible Left Rail**: Switch between **Studio Canvas**, **Reel Gallery**, and **History**, jump directly into Starter Reels, export results, and monitor live Gemini status.
- **Command Palette (`⌘K` / `Ctrl+K`)**: Keyboard-navigable launcher for generating, switching formats/views, toggling Sample Mode, loading starter reels, copying, and downloading.
- **Dedicated Reel Gallery**: Full-width cinematic reference gallery with one-click **Open in Studio**.

### Creative Workspace
- **Format selector**: Switch seamlessly between **Song** and **Short Film** (dynamically updates genres).
- **Concept input**: Validated textarea with live character count (`5–800` chars) and `⌘↵` / `Ctrl+Enter` generate shortcut.
- **Genre, Tone & Language controls**:
  - Genres tailored per format (e.g. Synthwave, Indie Folk, Sci-Fi, Neo-Noir, Thriller)
  - Tones: `Cinematic`, `Emotional`, `Professional`, `Bold`, `Minimal`
  - Languages: `English`, `Telugu`, `Hindi`
- **Sample Mode toggle**: Clearly labeled preview mode so reviewers can test the entire workflow even without configuring a live Gemini API key.

### Structured AI Results
- Displayed in three focused studio cards: **YouTube Titles (5)**, **YouTube Description**, and **Hashtags (10–15)**.
- **Copy individual titles**, **copy title list**, **copy description**, **copy individual hashtags**, **copy all hashtags**, or **Copy All**.
- **Inline Edit Mode**: Edit any title, refine the description, add/remove hashtags, and **Reset** manual edits back to the generated output.
- **Regenerate** and **Download as `.txt`** export.

### Creative Inspiration
Three clickable studio reels with custom 16:9 cinematic artwork:
- **Midnight Drive** — Synthwave music
- **The Last Signal** — Sci-fi short film
- **Wildflower** — Emotional indie music

Clicking any card automatically populates the workspace inputs.

### Generation History (`localStorage`)
- Automatically persists every completed run locally in the browser (up to 50 records).
- Slide-over **History Drawer** with real-time **search**, **favorites filter/toggle**, **one-click reopen**, **delete**, and **clear all**.

---

## Screenshots

| Desktop Studio View | Workspace & Sample Output |
| --- | --- |
| ![CUTROOM Hero & Inspiration](docs/screenshots/desktop-hero.png) | ![CUTROOM Results](docs/screenshots/desktop-results.png) |

| Mobile Responsive View | Generation History |
| --- | --- |
| ![CUTROOM Mobile](docs/screenshots/mobile-view.png) | ![CUTROOM History Drawer](docs/screenshots/history-drawer.png) |

---

## Architecture Overview

```text
Browser (Next.js App Router + React 19 + TypeScript)
  ├── HeroBanner / InspirationGallery (custom 16:9 studio WebP assets)
  ├── CreativeWorkspace (format, topic, genre, tone, language, sample toggle)
  ├── ResultsPanel (titles, description, hashtags, copy, edit, export)
  ├── HistoryDrawer (localStorage persistence, search, favorites, delete)
  │
  ├── GET  /api/status     ──▶ Reports whether GEMINI_API_KEY is configured (never exposes key)
  └── POST /api/generate   ──▶ Zod input validation
                                 └─▶ @google/genai (gemini-3.5-flash-lite, JSON responseSchema)
                                       └─▶ Hashtag normalization + Zod output validation
                                             └─▶ Structured JSON / typed HTTP error codes
```

### Security & Error Handling
- The Gemini API key is read exclusively on the server via `process.env.GEMINI_API_KEY`.
- `.env*` files are gitignored; only `.env.example` is committed.
- Explicit error mapping for:
  - Missing API key (`503 API_KEY_MISSING`)
  - Invalid API key (`401 INVALID_API_KEY`)
  - Rate limit / quota exhaustion (`429 RATE_LIMITED`)
  - Network failures (`502 NETWORK_ERROR`)
  - Malformed AI output (`502 INVALID_AI_OUTPUT`)
- Sample Mode is always explicitly labeled `SAMPLE MODE — DEMO OUTPUT` so live AI generation is never misrepresented.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5
- **UI & Styling**: React 19, Tailwind CSS v4
- **AI**: Google Gemini API (`@google/genai`, default `gemini-3.5-flash-lite`)
- **Validation**: Zod
- **Motion & Icons**: Framer Motion, Lucide React
- **Persistence**: Browser `localStorage`
- **Deployment**: Vercel

---

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Mani1122831/cutroom-idea-machine.git
   cd cutroom-idea-machine
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Open `.env.local` and set your Gemini API key (free from [Google AI Studio](https://aistudio.google.com/apikey)):
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Production build**
   ```bash
   npm run build
   npm start
   ```

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── generate/route.ts   # Server-side Gemini integration & validation
│   │   └── status/route.ts     # Safe API configuration check
│   ├── globals.css             # Studio charcoal/orange design tokens & utilities
│   ├── layout.tsx              # Fonts (Space Grotesk, Inter, JetBrains Mono) & metadata
│   └── page.tsx                # Main client orchestration & state
├── components/
│   ├── CreativeWorkspace.tsx
│   ├── Header.tsx
│   ├── HeroBanner.tsx
│   ├── HistoryDrawer.tsx
│   ├── InspirationGallery.tsx
│   ├── ResultsPanel.tsx
│   └── Toast.tsx
└── lib/
    ├── constants.ts            # Genres, tones, languages, inspiration reels
    ├── export.ts               # Plain-text formatter & download helper
    ├── sample-data.ts          # Clearly labeled demo fallback responses
    ├── storage.ts              # Safe localStorage helpers
    └── types.ts                # Shared TypeScript types & Zod schemas
public/images/                  # Custom 16:9 studio WebP imagery
```

---

## License

MIT
