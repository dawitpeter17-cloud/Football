# TactiScope — Football Video Analyser

A full football video-analysis product (original implementation, functionally
comparable to Once Sport Analyser) plus an AI analysis chatbot with a pluggable
API. No build step, no dependencies: Python 3 standard library backend +
single-page frontend.

## Run it

```bash
cd ~/workspace/football-video-analyser/app
python3 server.py
# open http://localhost:8765
```

Optional: `PORT=9000 python3 server.py`.

A seeded demo project (teams, players, tagged actions, a playlist, a drawing,
a player track) loads immediately on a virtual clock, so every feature is
explorable before you load a real match video.

## Files

| File | Purpose |
|---|---|
| `server.py` | Stdlib HTTP server: static app, project CRUD API, chat proxy |
| `index.html` | The whole frontend (UI + tagging + drawing + tracking + coach board + live + export + chat) |
| `data/projects/*.json` | One JSON file per project (created at runtime) |
| `README.md` | This file |

## Feature map (vs `../MASTER_PROMPT.md`)

- **Projects** — create/open/duplicate/delete, match metadata, autosave to the
  backend JSON store + localStorage fallback, share link (project encoded in
  URL hash), project JSON import/export.
- **Video** — local file, direct mp4/webm URL, HLS `.m3u8` where the browser
  supports it natively (Safari), YouTube embed mode, play/pause, scrub,
  frame-step (1/25s), speeds 0.1×–4×, loop clip, go-to-time, presentation
  (fullscreen) mode, clickable timeline markers, multitrack action timeline.
- **Tagging** — 14-button football template with hotkeys, custom code buttons,
  save/load templates, pre/post-roll, recording mode, general + action labels,
  teams/players (number/position, Team 1/Team 2, multi-select players per tag),
  good/bad/favourite, notes, search + team/rating filters, edit start/end/note,
  statistics dashboard (by action/team/rating/period/player/label, bar charts).
- **Playlists** — multiple playlists, add/remove/reorder, play sequentially,
  export CSV or video.
- **Drawing/telestration** — canvas overlay: highlight, spotlight, X/O, arrow
  (straight/dashed/curved), offside line, area, free-form, text, overlay text,
  formation line/area, vision cone, move-a-player, stopwatch, magnifier zoom,
  image import overlay, colour/size, show-duration, pause-at-drawing, intro
  animation, undo/redo, drawing list, keyframes with position interpolation,
  screenshot PNG (video frame + drawings composited).
- **Tracking** — manual multi-player keyframe tracking (click the player at
  successive times; spotlight/label interpolates), effects: trail, label,
  speed estimate, distance between tracks, dim, shine. Automatic AI detection
  is **not faked** — it plugs into the owner's video API (below).
- **Field mapping** — three calibration levels (two-point, known-marking,
  four-point homography field mapping with named profiles), measure tool,
  distance/speed effects in metres. See *Field size & calibration* below.
- **Live** — HLS stream URL, camera/capture card via `getUserMedia`, live
  tagging with the same code buttons, MediaRecorder recording + download,
  instant clip list. **RTSP** cannot play in a browser: republish it as HLS
  with a gateway (MediaMTX, go2rtc, or FFmpeg `-f hls`) and paste the
  `.m3u8` URL.
- **Coach Board** — pitch, 5 formation presets, draggable tokens for both
  teams + ball, arrow drawing, drill animation (record token frames, play
  back interpolated), PNG export.
- **Export/share** — project JSON, XML (export + import), CSV, true `.xlsx`
  workbook written in-browser, HTML report, roster PDF (print window, with
  player photos), folder-bundle downloads,
  screenshot PNG, clip/playlist video export to WebM via canvas capture +
  MediaRecorder where browser/CORS allow, share link.
- **Post-Match Summary Report (downloadable)** — FIFA-style landscape report
  (original TactiScope design) generated from the Export tab: cover, teams +
  formations, key statistics with possession bar, phases of play, IN/OUT OF
  POSSESSION sections (attempts/shot map, crosses & set pieces, movement to
  receive, line breaks, defensive actions), goalkeeping, set plays, individual
  data, physical data, appendix (timeline/playlists/insights). See below.
- **AI chatbot** — chat panel with suggested questions, clickable `[mm:ss]`
  timestamps that seek the video, playlist proposals with an Accept button,
  per-project chat history, answers labelled *Local engine* vs *Connected API*.
  Also answers Unit Lab questions ("Analyse our back four — why is the left
  side exposed?") from current unit metrics / latest snapshot.
- **Unit Lab** — deep tactical unit analysis (back four, double pivot, front
  three, rest defence…): select/move/correct a unit on a 105×68m pitch board
  with live spacing metrics, ghost corrections, snapshots, comparison,
  metrics-over-time, CSV/PNG export, and a report page. See below.

## Unit Lab — deep tactical unit analysis

Open the **Unit Lab** tab (right panel). The pitch board appears in the centre;
controls and live metrics are in the tab. Team 1 defends the left goal,
Team 2 the right; coordinates are metres on a standard 105×68 pitch
(if the project has a video calibration saved, the board still uses the
standard pitch scale — calibration applies to video measurements).

**Back-four workflow**

1. Pick the team, click **Back 4** (presets: Back 4, Back 3, Double Pivot,
   Midfield 3, Front 3, Full Team, Rest Defence, Custom). Players are seeded
   by position; click any token to add/remove it from the unit (Custom).
2. Drag players to where they actually were at the video moment you are
   analysing. The yellow line connects the unit touchline-to-touchline, the
   shaded polygon is its compactness area, the dashed box its bounding box,
   the cross its centroid, and any adjacent gap over the threshold
   (default 12m, adjustable) is drawn red with its distance.
3. Read **Live metrics**: line height, space behind, width, depth,
   compactness area, biggest gap (who → who), stagger, straightness,
   offside line, distance to the nearest other line, nearest opponent per
   player / most isolated, rest-defence count behind the (draggable) ball,
   weak-side space. Metrics recompute on every drag.
4. Correct shape: **Raise/Drop** the whole line (±1m/±5m), squeeze/expand
   width with the slider, toggle **Cover shadows** (cone from each selected
   player toward their own goal — the passing lane they screen).
5. **Ghost correction ON**, then drag a selected player to where they
   *should* be: the original stays faded, a dashed arrow shows the
   correction, **Animate correction** plays original → ghost → back.
6. **Save snapshot** at the current video time (with a note). Snapshots are
   stored on the project (`P.unitSnapshots`), can be loaded/deleted, compared
   A vs B with metric deltas, charted over time (line height / width /
   biggest gap) with gap-threshold alerts, exported as **metrics CSV**, and
   the board exported as **PNG**.
7. **Stamp unit on video** writes the formation line/area, a metrics label,
   and ghost "move here" arrows onto the video overlay at the current
   timestamp as normal drawings (pitch-board positions mapped onto the
   frame — nudge the drawing points to match the broadcast angle).
8. Ask the **AI chat**: "Analyse our back four — why is the left side
   exposed?" The local engine answers from the current unit / latest
   snapshot with metrics, the biggest gap, and a recommendation.
9. If snapshots exist, the downloadable post-match report gains a
   **Unit Analysis** page (snapshot table + latest snapshot metrics);
   without snapshots the report is unchanged (17 pages).

**Metric definitions**

- *Line height* — mean distance of selected players from their own goal
  line. *Space behind* = line height. Block label: <25m Low, 25–40m Mid,
  >40m High line.
- *Width / depth* — touchline-to-touchline span / goal-to-goal span.
- *Compactness area* — convex-hull polygon area of the unit (m²).
- *Adjacent gaps* — distances between neighbours sorted touchline to
  touchline; *stagger* is the largest neighbour difference in depth.
- *Straightness* — `100 − 8 × σ(depth of selected players)`, clamped 0–100:
  a perfectly flat line scores 100; one defender 12m out of line drops it
  sharply.
- *Offside line* — second-last selected defender (or second-last defender
  of the team) measured from the own goal line.
- *Rest defence* — own-team players (incl. GK) behind the ball token.
- *Weak-side space* — centroid distance to the far touchline from the ball.

**Honest limits:** placement is manual today — you drag tokens to match the
freeze frame. Automatic player detection/tracking to populate the board (and
keyframing a unit through a clip) plugs into the owner's video API later;
every AI-placed marker will remain draggable to correct. "Stamp on video"
maps pitch coordinates linearly onto the frame, so under a broadcast angle
it is a starting point to adjust, not a homography-accurate overlay.


## Post-Match Summary Report (PDF / HTML download)

In the **Export** tab → *Post-Match Summary Report*:

- **Download report (PDF)** — opens the print-ready landscape report in a new
  tab and starts the print dialog; choose **Save as PDF**. (Dependency-free:
  the browser's own PDF engine does the rendering, so it prints identically
  everywhere.)
- **Download report (HTML)** — a standalone `.html` file (named like
  `Brazil_1_-_1_Morocco_report.html`) that opens/prints the same report
  offline.
- **Load Brazil–Morocco sample data** — fills the exact key statistics from
  the client's sample report (possession 46.7/8.1/45.2, xG 0.99/1.33,
  attempts 12 (5)/14 (3), passes 514 (457)/503 (431), …) so you can see the
  report exactly as clients expect it, then replace with your match's numbers.
- **Report data (JSON)** — editable, saved on the project (`P.reportData`).
  Leave it empty for *derived-from-tags mode*: goals, attempts, crosses and
  pressures are counted from your tags, and metrics with no source show "—"
  rather than invented numbers. Invalid JSON shows a clear error and nothing
  is downloaded until it is fixed or cleared.

### Report data schema

All fields optional. Stat values are `[team1, team2]` pairs or
`{"team1": …, "team2": …}`; strings like `"12 (5)"` are shown as-is.

```json
{
  "meta": {"team1Name": "Brazil", "team2Name": "Morocco", "score": "1 - 1",
           "competition": "Group C · Match 7", "date": "13 June 2026",
           "venue": "New York/New Jersey Stadium", "kickoff": "19:00",
           "formation1": "4-3-3", "formation2": "4-2-3-1"},
  "possession": {"team1": 46.7, "contested": 8.1, "team2": 45.2},
  "stats": {
    "goals": [1, 1], "xg": [0.99, 1.33],
    "attempts": {"team1": "12 (5)", "team2": "14 (3)"},
    "passes": {"team1": "514 (457)", "team2": "503 (431)"},
    "passCompletion": [89, 86],
    "lineBreaksCompleted": [89, 81], "lineBreaksDefensive": [11, 5],
    "finalThirdReceptions": [100, 149], "crosses": [19, 14],
    "ballProgressions": [30, 49],
    "pressures": {"team1": "315 (54)", "team2": "285 (41)"},
    "forcedTurnovers": [41, 50], "secondBalls": [56, 79],
    "distanceKm": [113.7, 114.9], "zone4Km": [6.8, 6.5]
  },
  "phases": {
    "inPossession":    {"team1": {"buildUp": 32, "progression": 28, "finalThird": 22, "counterAttack": 10, "setPiece": 8},
                        "team2": {"buildUp": 30, "progression": 26, "finalThird": 26, "counterAttack": 9, "setPiece": 9}},
    "outOfPossession": {"team1": {"highPress": 24, "midLowBlock": 48, "defensiveTransition": 16, "counterPress": 12},
                        "team2": {"highPress": 20, "midLowBlock": 52, "defensiveTransition": 15, "counterPress": 13}}
  },
  "goalkeeping": {"team1": {"saves": 2, "claims": 3, "distribution": "28 (24)", "conceded": 1},
                  "team2": {"saves": 4, "claims": 2, "distribution": "31 (25)", "conceded": 1}},
  "setPlays": {"team1": {"corners": 6, "freeKicks": 11, "penalties": 0, "throwIns": 18, "delivery": "Inswinging 4 · Outswinging 2"},
               "team2": {"corners": 4, "freeKicks": 13, "penalties": 0, "throwIns": 21, "delivery": "Inswinging 3 · Outswinging 1"}},
  "minutes": {"Endrick": 78, "En-Nesyri": 90},
  "physical": {"team1": [{"player": "Vini Jr", "distanceKm": 10.4, "topSpeed": 34.1, "zone4Km": 0.9, "zone5Km": 0.3, "sprints": 18}],
               "team2": [{"player": "Hakimi", "distanceKm": 11.1, "topSpeed": 35.0, "zone4Km": 1.0, "zone5Km": 0.4, "sprints": 21}]}
}
```

`meta` fields override the project header for the report only (the project
itself is not renamed). When the owner's video/tracking API is connected, it
should write this same `reportData` object (possession, xG, line breaks,
physical rows, GK/set-play counts) and the report fills itself; shot-map dots
appear automatically for tagged actions carrying pitch `x`/`y` coordinates.
Physical data is never fabricated — without `physical` rows the page explains
that GPS/tracking data is required.

## Connecting the chatbot / video-analysis API

Two ways (settings UI wins over env vars):

1. **Settings UI** — click *Settings / API*, enter base URL, key, model.
   Stored only in browser localStorage, sent to your own server proxy.
2. **Environment variables** on the server:

```bash
CHAT_API_BASE_URL=https://api.openai.com/v1 \
CHAT_API_KEY=sk-... \
CHAT_MODEL=gpt-4o-mini \
python3 server.py
```

The backend calls `POST {base}/chat/completions` (OpenAI-compatible shape)
with a system prompt containing structured project context: metadata, players,
tagged actions (timestamps, labels, players, notes), playlists, and statistics,
plus the conversation. It asks the model to cite moments as `[mm:ss]` so the UI
renders them as seek buttons. Any provider exposing that shape works by
changing the base URL/model; for a bespoke video API, adapt `call_chat_api()`
in `server.py` — that one function is the provider adapter. Never hard-code a
key in source.

**Until an API is connected**, a local analysis engine answers from project
data: match summaries, pressing/chance breakdowns, per-player involvement,
good/bad patterns, time distribution, and playlist suggestions it can create
for you. If an API call fails, the chat falls back to the local engine and
says so.

## API endpoints

| Endpoint | Description |
|---|---|
| `GET /api/health` | Liveness + whether a chat API is configured via env |
| `GET /api/config` | Version, chat configured/model, pitch defaults, body limit |
| `GET /api/projects` | List project summaries |
| `POST /api/projects` | Create project (JSON body) |
| `GET /api/projects/<id>` | Fetch project |
| `PUT /api/projects/<id>` | Save project (autosave) |
| `DELETE /api/projects/<id>` | Delete project |
| `POST /api/chat` | `{messages, context, config?}` → `{mode: "api"\|"local", reply}` or error JSON |

## Honest limitations

- **RTSP**: no native browser support — needs an HLS/WebRTC gateway (above).
- **Automatic AI player detection/tracking**: not included and not faked;
  manual keyframe tracking works today, detection plugs into the owner's API.
- **Video export** is real-time WebM via canvas capture; it needs a local file
  or CORS-enabled video, and the tab must stay visible. Production export
  should be an FFmpeg service (below). YouTube embeds cannot be frame-captured
  or exported (browser/YouTube restriction); tagging/drawing/chat still work
  and timestamps seek the embed.
- **Local video files** must be re-selected after a page reload (browsers do
  not persist file handles in JSON). Project data, tags and drawings persist.
- **Excel export** is a true `.xlsx` (stored-zip + inline strings, written
  in-browser); CSV remains available too.
- **Field mapping** homography is exact only on the pitch plane (feet);
  a moving camera needs recalibration per angle.
- **Unit Lab** placement is manual (drag tokens to match the freeze frame);
  automatic detection to populate/keyframe units awaits the owner's API.
  The board uses the project pitch size (see *Field size & calibration*).
- **Accounts** are local workspace profiles with role/plan feature flags
  (demo gating, no payments); no cloud auth/sync yet.

## Next steps for production

1. **Auth & cloud** — user accounts, organisations/roles, Postgres + object
   storage for video, share links with permissions, real-time collaboration.
2. **FFmpeg export service** — server-side clip/playlist rendering with
   drawings burned in, format/resolution conversion, merge/fix, job queue.
3. **AI tracking service** — detector + multi-object tracker (e.g. YOLO-class
   + ByteTrack) writing editable keyframes into the existing track model;
   automatic event detection feeding the tagging model; homography-based
   pitch mapping for accurate speed/distance and pitch-pinned graphics.
4. **Live gateway** — bundled RTSP→HLS/WebRTC relay for capture cards and IP
   cameras, server-side match recording.
5. **Desktop shell** — Tauri/Electron wrapper for offline use, local file
   persistence, and capture-card access; server-side PDF rendering.
6. **Billing/tiers** — feature flags already map cleanly to Basic/Pro/Elite
   style gating; wire a payment provider when ready.

## Field size & calibration

Every metre TactiScope reports depends on the actual pitch. Field size is a
per-project setting (`P.pitch`), defaulting to FIFA 105×68 m with regulation
markings for old projects.

### Presets

| Preset | Length × Width | Markings |
|---|---|---|
| FIFA | 105×68 m | Regulation |
| International | 100×64 m / 110×75 m | Regulation |
| Senior | 100×64 m | Regulation |
| Youth 11v11 | 91×55 m / 82×50 m | Scaled |
| 9v9 | 73×46 m | Scaled |
| 7v7 | 55×37 m | Scaled |
| 5v5 | 37×27 m | Scaled |
| Futsal | 40×20 m | Futsal (penalty 6 m, spot 6 m, centre radius 3 m, goal 3 m) |
| Custom | any positive length/width | Regulation or scaled |

Change it in **Unit Lab → Field / Pitch size** (preset, length, width,
metres/yards display toggle, markings mode, editable markings), or via the
length/width fields in the project panel. Area and diagonal are shown;
warnings appear (never blocking) outside IFAB Law 1 (90–120×45–90 m for
11v11), when length ≤ width, or when markings don't fit the pitch.

Regulation markings stay fixed at any pitch size: penalty area 16.5×40.32 m,
goal area 5.5×18.32 m, penalty spot 11 m, centre-circle radius 9.15 m,
goal 7.32 m. **Scaled** mode scales markings proportionally by length/105.
All markings are editable in metres.

Changing field size **rescales existing Unit Lab token positions, ghosts,
the ball, and saved snapshot positions proportionally**
(x × newLength/oldLength, y × newWidth/oldWidth), then recomputes snapshot
metrics — shapes are preserved, metres change. The Unit Lab board, Coach
Board (letterboxed to the real aspect ratio), report pitch diagrams/header/
footer, chatbot context, and unit CSV all use the project pitch. Normalised
metrics (line height % of pitch length, unit width % of pitch width,
compactness m²/player) let you compare shapes fairly across pitch sizes.
Block thresholds scale with pitch length (low < 25 m, mid ≤ 40 m at 105 m).

### Video calibration — three levels

1. **Two-point:** Draw tab → *Calibrate pitch* tool, marking = "Custom",
   click two points a known distance apart, enter metres.
2. **Known marking:** Draw tab → choose a marking (penalty width 40.32 m,
   penalty depth 16.5 m, goal 7.32 m, penalty spot 11 m, centre-circle
   diameter 18.30 m, goal area, halfway line = pitch width, touchline =
   pitch length — all from your field settings), then click its two
   endpoints with *Calibrate pitch*. Metres are filled automatically.
3. **Four-point field mapping (homography):** Draw tab → pick a reference
   rectangle (penalty box left/right, half pitch, full pitch) → *Field
   mapping (4-point)* tool → click its 4 corners in order
   **top-left → top-right → bottom-right → bottom-left** as the rectangle
   lies on the pitch. TactiScope computes the image→pitch homography
   (DLT) and saves it as a named profile.

Calibration profiles are listed in the Draw tab — set active or delete.
The Measure tool, tracking distance/speed, and drawing distance effects use
the active profile and label the method (homography / known marking /
two-point). Save one profile per camera angle or half.

**Homography limits:** it is exact only for points on the pitch plane —
click players' feet, not heads. A moving/panning camera invalidates it;
recalibrate per angle, or connect the owner's tracking API for automatic
pitch-line detection and camera-motion compensation (manual calibration
works fully without it).


## Final full-software pass (master-prompt audit)

The final pass audited the app against every section of
`../MASTER_PROMPT.md` (see `../FEATURES.md` for the section-by-section
checklist and `../CHANGELOG.md`) and implemented the remaining feasible
gaps in this dependency-free stack:

- **Metadata** — kickoff time, period/half, Team 1/Team 2 formations, recent
  projects list (in addition to competition/date/venue/score/field size).
- **Player** — zoom in/out/reset + drag pan (in addition to frame step,
  speeds, loop, go-to-time, timeline markers); **Presentation** opens a
  presentation window (drag to a second screen; clip list mirrors the
  playlist, direct mp4/webm plays there; popup-blocked falls back to
  fullscreen stage).
- **Teams** — player photo upload (data URL, shown in Teams, roster PDF and
  report appendix); roster/player **PDF** via print window.
- **Drawing** — chroma-key, wall and puddle tools; 3D/perspective pitch-plane
  guide toggle; sequential drawings (introduced one after another, +0.9 s
  each); drawing timeline with multi-select bulk colour/shift/delete;
  **time segments** (pause / slow / fast ranges inside playback, effective
  duration shown). Wall/puddle also added as track effects.
- **Converter/trimmer + export queue** — Export tab: trim start/end,
  resolution (1080p–360p) and fps, re-encode to WebM in-browser (real-time,
  local/CORS video only; merging = playlist export). Clip/playlist/converter
  exports run through a queue with progress bar and Cancel. Batch/format
  conversion at scale remains the FFmpeg service production path.
- **Export/import** — true **.xlsx** (valid workbook, totals match Stats),
  **XML import** (round-trips TactiScope XML), folder-bundle download
  (project-prefixed JSON+CSV+XML+report files), Coach Board **PDF**.
- **Chatbot** — "Save insight to report notes" on any answer; saved insights
  and player photos are appended to the post-match report.
- **Product shell** — local workspace profile (name, organisation), role
  (admin/analyst/coach/viewer; viewer is read-only for tagging/drawing),
  plan flags (Basic/Pro/Elite; Unit Lab, field mapping and the sample report
  data are Pro-gated with an upgrade prompt — demo gating only, switch plan
  in Settings, no payments), shell language selector
  (English / አማርኛ / Español / Français for tabs and header; deeper UI text
  remains English — honest partial i18n).
- **Backend** — `GET /api/config`, request-size limit + safe 400 JSON errors,
  `HOST`/`PORT` env, `.env` file support (see `.env.example`), sensible
  cache headers (`no-store` API, `no-cache` static).
- **Start scripts** — `./start.sh` (macOS/Linux) or `start.bat` (Windows);
  both just run `python3 server.py` (no dependencies, no build step).
  Open http://localhost:8765.

### Sample report data

Export tab → **Load Brazil–Morocco sample data** fills the exact key
statistics from the client's Brazil 1–1 Morocco Post Match Summary Report
(possession 46.7/8.1/45.2, xG 0.99/1.33, attempts 12(5)/14(3), passes
514(457)/503(431), …) so **Download report (PDF/HTML)** reproduces that
format. It is sample data only — your own projects derive from tags or your
entered/API-filled `reportData`, and missing metrics show "—", never
invented numbers.

## Screens (professional analyser layout, TactiScope branding)

Layout, proportions, colours and labels follow the established
video-analysis workflow (owner-requested, non-commercial); TactiScope keeps
its own name, green italic wordmark and original icons — no third-party
logo, screenshots or artwork are used. Palette: background `#232323`,
panels `#2b2b2b`/`#1e1e1e`, dividers `#3a3a3a`, accent green `#00c853`,
category colours Attacking green / Defending orange / Other yellow.

- **Right navigation sidebar** (~230px, `#242424`): profile avatar +
  name/plan at the top, then Analyse, Only Draw, Projects,
  Tactics & Trainings, Add Actions & Players, Join / Convert Video,
  Live Analysis, Unit Lab, AI Chat, Export / Report, Settings. The active
  item is darker with a green bar on its right edge. The sidebar shows on
  Home / Projects / Add Actions & Players / Live / Coach / Export / AI
  Chat; in **Analyse**, **Only Draw** and **Unit Lab** the right side
  becomes the working panel (code buttons, or search/players/actions), and
  the black toolbar's **←** returns Home while **☰** opens the menu as an
  overlay. Top bar: green italic TactiScope wordmark, project title,
  language selector, save status, Match setup / Presentation / Settings.
- **Home**: four large boxes — **ANALYSE NEW VIDEO**, **ONLY DRAW**,
  **PROJECTS**, **ADD ACTIONS & PLAYERS** — each with a large line icon
  and a `?` help circle, then **◷ Recent games** as list rows
  "Name (dd.mm.yyyy)" with Resume analysis / Draw / Stats / Delete links.
  Unit Lab, AI Chat, Export/Report, Live, Coach and Convert are smaller
  buttons under the boxes and in the sidebar.
- **Analyse**: team tiles/score above the dominant video, right panel of
  large code buttons grouped Attacking (green) / Defending (orange) /
  Other (yellow) with hotkeys and red recording dots, rating/labels/note/
  player chips, black bottom transport bar (time, green seek line,
  skip/play/speed/volume, ACTIONS / PLAYLISTS / PREVIEW / EXPORT).
  **Shift/Space** opens the tagging panel: player tabs on top
  (All / Team 1 / Team 2), Attacking/Defending/Other action columns,
  rating + note, Start; black-and-red Now Recording bar; **Enter**
  finishes. `K` is play/pause.
- **Only Draw**: black top toolbar (←, ☰, then small drawing-tool icons
  with tooltips; selected tool is green; undo/redo/delete at the end),
  video fills the width, narrow (~240px) right sidebar with search,
  players list and tagged actions grouped ATTACK / DEFENCE / OTHER with
  time ranges and rating icons (click seeks). Drawing settings,
  calibration and the drawing timeline live in the sidebar's
  "⚙ Drawing settings…" panel (toolbar ⚙ toggles it) so the sidebar
  stays clean. Same black bottom transport bar as Analyse. Action notes
  show as subtitles over the video.
- **Add Actions & Players**: template tabs on top (Football, your saved
  templates, + New template) and four columns — ATTACKING (green bar),
  DEFENDING (orange), OTHER (yellow), LABELS (orange). Each action row:
  eye show/hide in Analyse, hotkey letter (click to change), name with
  `(-x sec, +y sec)` timing, red recording-mode toggle dot, ≡ rename,
  × delete. Bottom of each column: ENTER NEW ACTION HERE + before/after
  seconds + green **+** adds a real code button (per-code timing and
  recording mode are honoured when tagging). Labels column lists labels
  in use and players, with × to remove and a box to add a label for the
  next tags; full squad editing is under "Manage players / teams".
- **Projects**: search + list rows (Resume analysis / Draw / Stats /
  Delete). **Join / Convert Video** opens the converter/trimmer (joining
  clips = Playlists → Export video). **Tactics & Trainings** is the Coach
  Board; **Live Analysis**, **Unit Lab**, **AI Chat** and
  **Export / Report** keep all previous features in the same shell;
  Actions/Track/Playlists/Stats remain right-panel sub-tabs.

Works at 1366×768 without horizontal scrolling; below ~1100px the
navigation collapses to a top bar and panels stack.
