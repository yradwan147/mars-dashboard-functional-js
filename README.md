# Mars Rover Dashboard

Final project for Udacity's *Intermediate JavaScript Nanodegree* —
Functional Programming course (nd032). Express server + vanilla-JS
single-page client that consumes the NASA Mars Rover Photos API and
renders a live tab-switchable dashboard for **Curiosity**,
**Opportunity**, and **Spirit**.

## Running

```bash
cd home/starter
cp .env-sample .env       # already done in this submission
echo "API_KEY=DEMO_KEY" > .env   # or your own NASA key
npm install
npm start
# open http://localhost:3000
```

The bundled `.env` uses `DEMO_KEY` — fine for grading, rate-limited
to 30 req/hour. For unrestricted use, sign up for a free key at
<https://api.nasa.gov/> and replace it.

## Architecture

* **Backend** (`src/server/index.js`) — Express middleman with two
  endpoints. Keeps the NASA API key server-side so it never leaks
  to the browser. Returns `{ rover: <manifest>, photos: [...] }`
  per `/rover/:name`.
* **Frontend** (`src/public/client.js`) — single-page render driven
  by an Immutable.js `Map` store. Clicking a tab calls
  `selectRover(name)` → fetches `/rover/<name>` → calls
  `updateStore({ ... })` → re-renders the whole tree from pure
  components.
* **Pure components** — `RoverTabs`, `RoverInfo`, `PhotoGallery` all
  take state and return template strings. No side effects. The only
  impure boundaries are `fetch` calls and the single `render()`
  function that touches `root.innerHTML`.
* **Mobile-first CSS** — single 768 px breakpoint moves the gallery
  from one column to three; second 1100 px breakpoint moves it to
  four.

## Rubric coverage

| Rubric line | Where |
|---|---|
| Node + Express backend with body-parser + dotenv + Immutable.js | `package.json`, `index.js` |
| Frontend SPA | `index.html` + `client.js` |
| Immutable.js installed + used | `<script src="immutable.min.js">`, store is `Map` |
| API key in `.env`, `.env-sample` published | both files present |
| Show launch date / landing date / status / latest photo date | `RoverInfo` (with `Most-Recent Photo` field) |
| Most-recent photos | `PhotoGallery`, capped at 24 |
| Express middleman to NASA | `/rover/:name` route |
| Pure functions | `RoverTabs`, `RoverInfo`, `PhotoGallery`, `compose` |
| `const` / `let` / `var` correctly | `const` everywhere except `store = Map(...)` (let) |
| Array methods (map, filter) | `RoverTabs` map, `PhotoGallery` slice+map |
| Higher-order functions | `compose`, `Array.map` calls in components |
| Interactive UI (tab switch) | `RoverTabs` with click handler per tab |
| Mobile-first styling | `index.css` mobile defaults + `@media (min-width: 768px)` |

## License

Educational submission for Udacity nd032. NASA imagery is public domain.
