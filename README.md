# NeuroHabit (Next.js)

Port of the original NeuroHabit static app into Next.js (App Router).

## What I migrated ✅
- Full frontend HTML/CSS/JS copied into `public/` and rendered via an app shell to retain exact visual output (`neurohabit.html`, `neuro.js`, `Neuro.js`, `neuro-enhanced.js`, `neurostyle.css`, `manifest.json`, `service-worker.js`, `offline.html`).
- AI backend proxied to a Next.js API route: `GET /api/ai/health` and `POST /api/ai` (uses `OpenAI` package and the `OPENAI_API_KEY` env var).
- Basic PWA files present in `public/`.

## How to run
1. Install dependencies:
   ```bash
   npm install
   ```

2. Development:
   ```bash
   npm run dev
   ```
   - App will be available at http://localhost:3000

3. Production build:
   ```bash
   npm run build
   npm start
   ```

4. API usage:
- Health: GET /api/ai/health
- Ask: POST /api/ai  (JSON body: {"prompt":"..."} or {"messages":[...]})

**Note:** Set `OPENAI_API_KEY` in the environment for AI requests to work.

## Notes / Next steps
- The UI is injected from the original HTML and the original JS files are executed in the browser; this preserves the original look and behavior to a very high degree.
- PWA: static PWA assets (`manifest.json`, `service-worker.js`) are copied. For tighter production service worker integration, consider enabling `next-pwa` and configuring it for your build.
- If you want the app fully refactored into React components (for maintainability), I can progressively convert parts while preserving pixel-perfect appearance.

---

If you want, I can now proceed with visual QA (compare pages side-by-side and fix any pixel differences) or fully refactor the UI into React components.

