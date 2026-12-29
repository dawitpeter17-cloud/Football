# Changelog — TactiScope Football Analyser

## UI parity refinement, pass 2 (§15)

- Navigation moved to a **right sidebar** (~230px, `#242424`) with profile
  avatar/name/plan and menu: Analyse, Only Draw, Projects,
  Tactics & Trainings, Add Actions & Players, Join / Convert Video,
  Live Analysis, Unit Lab, AI Chat, Export / Report, Settings; active item
  darker with green right-edge bar. In Analyse/Only Draw/Unit Lab the
  right working panel replaces it (← back to Home, ☰ menu overlay).
- Palette matched: `#232323` background, `#2b2b2b`/`#1e1e1e` panels,
  `#3a3a3a` dividers, `#00c853` accent, green italic TactiScope wordmark,
  language selector in the top bar.
- Home: four large boxes (Analyse New Video / Only Draw / Projects /
  Add Actions & Players) with large line icons and `?` help; Recent games
  list rows "Name (dd.mm.yyyy)" with Resume analysis / Draw / Stats /
  Delete; extras as smaller buttons.
- New **Add Actions & Players** screen: template tabs, ATTACKING (green) /
  DEFENDING (orange) / OTHER (yellow) / LABELS (orange) columns; eye
  show/hide, hotkey click-to-change, `(-x sec, +y sec)` timings, red
  recording-mode toggle, ≡ rename, × delete, ENTER NEW ACTION HERE +
  before/after seconds + green + — all wired; hidden codes disappear from
  Analyse, per-code timing/recording honoured when tagging.
- **Only Draw**: black top drawing-tool icon toolbar (back arrow first,
  tooltips, green selected tool, undo/redo/delete), video dominant,
  ~240px right sidebar with search, players, and ATTACK/DEFENCE/OTHER
  tagged actions (time ranges, rating icons, click seeks); drawing
  settings/calibration/timeline in a toggled sidebar panel.
- Analyse + Draw share a black bottom transport bar: time, green seek
  line, skip/play/speed/volume, ACTIONS / PLAYLISTS / PREVIEW / EXPORT.
- Tagging overlay restyled: player tabs on top, Attacking/Defending/Other
  columns. Category colours updated everywhere (green/orange/yellow).
- TactiScope name/wordmark/original icons kept throughout. All features
  and element IDs preserved; 1366×768 usable, stacks below ~1100px.

## UI redesign — Once-style screens (§15)

- New app shell: left icon rail (Home, Analysis, Draw, Projects, Teams,
  Live, Coach, Unit Lab, Export, AI Chat), slim top bar, full-viewport
  dark layout, Match setup slide-over.
- Home screen with large tiles + recent analyses; Projects screen with
  search and per-project open/draw/report/duplicate/delete.
- Analysis: team tiles above dominant video; large code buttons grouped
  Attacking/Defending/Other with hotkey badges and recording-mode red dot;
  rating/labels/note/player chips in the right panel.
- Recording-mode overlay (Shift/Space) with action/player search, rating,
  note, Start/Finish; black-and-red Now Recording bar; Enter finishes.
  Space now opens the overlay in Analysis/Draw (`K` = play/pause).
- Draw: actions/playlists mini-list with rating filters in the sidebar;
  action notes as subtitles over the video.
- Original TactiScope branding/icons throughout (layout/workflow parity
  only). All existing features and element IDs preserved.


## 1.0.0 — Final full-software build (2026-12-29)

Complete product built from `MASTER_PROMPT.md` (full product, not an MVP),
original branding/workflows (not a copy of Once Sport assets).

### Added in the final audit pass
- Match metadata: kickoff time, period/half, team formations; recent
  projects list.
- Player zoom/pan; presentation window for a second screen (clip list
  mirrors playlist; fullscreen fallback).
- Player photos (upload, Teams/roster PDF/report appendix); roster PDF.
- Drawing: chroma-key, wall, puddle tools; 3D-perspective guide; sequential
  drawings; drawing timeline with multi-select bulk edit; time segments
  (pause/slow/fast) with effective-duration display. Wall/puddle track
  effects.
- In-browser video converter/trimmer (resolution/fps → WebM) and an export
  queue with progress + cancel for clip/playlist/converter exports.
- True `.xlsx` export (in-browser writer, totals match Stats), XML import
  (round-trips TactiScope XML), folder-bundle export, Coach Board PDF.
- Chatbot: save any answer as a report insight (appended to the post-match
  report with player photos).
- Product shell: local workspace profile/organisation, roles
  (admin/analyst/coach/viewer), Basic/Pro/Elite plan feature flags (demo
  gating), shell language selector (English/አማርኛ/Español/Français).
- Backend: `GET /api/config`, request-size limits with safe JSON errors,
  `HOST`/`PORT` env, `.env` support, cache headers.
- Packaging: `start.sh`, `start.bat`, `.env.example`, `FEATURES.md`,
  this changelog; README feature/limitations tables updated.

### Built in earlier increments (same release)
- Projects, video import (local/URL/HLS/YouTube), frame-accurate player,
  tagging (templates/hotkeys/recording mode/labels/teams/players/filters),
  multitrack timeline, statistics, playlists.
- Full telestration toolset with keyframes, pause-at-drawing, screenshot;
  manual multi-player tracking with effects; live analysis (HLS/camera,
  recording, instant clips; RTSP via gateway).
- Coach Board with formations and animated drills.
- Downloadable FIFA-style Post-Match Summary Report (PDF/HTML) with editable
  `reportData` and one-click Brazil 1–1 Morocco sample data; missing
  metrics show "—", never invented.
- AI chatbot: pluggable OpenAI-compatible API (Settings or `CHAT_API_*`)
  with a working local analysis engine, clickable timestamps, playlist
  proposals, Unit Lab/report/pitch context.
- Unit Lab deep tactical unit analysis (back four etc.: select, move/ghost
  correct, live metre metrics, snapshots, compare, alerts, report page).
- Field/pitch-size customisation (FIFA 105×68 → futsal 40×20 + custom,
  markings, normalised metrics) and three-level calibration (two-point,
  known-marking, four-point homography with named profiles).

### Known limitations
See `FEATURES.md` — automatic AI detection/tracking awaits the owner's
API; cloud accounts/payments, RTSP gateway, FFmpeg export service and
desktop shell are production next steps.
