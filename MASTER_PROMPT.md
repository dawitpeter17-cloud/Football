# Master Prompt — Football Video Analysis Platform

> Status: FULL PRODUCT specification — not an MVP. The owner explicitly
> rejected an MVP-only build: deliver the complete product covering functional
> parity with the current football feature set of Once Sport Analyser
> (researched 2026-12-29), built as an original product, PLUS the owner's
> additional feature: an AI chatbot that analyses the video. The owner will
> provide the chatbot/video-analysis API later, so build the chatbot now with
> a pluggable API configuration (endpoint, key, model) and a working local
> fallback that analyses the project's tags, drawings, and statistics until
> the real API is connected. Further owner features may follow.
>
> Do not copy Once Sport's name, branding, UI assets, icons, text, or code.
> Build an original product with equivalent football workflows.

---

## The prompt

You are the lead engineer building a complete, production-quality football
(soccer) video analysis platform for coaches, analysts, scouts, and academies.
It must let a user import or stream a match, tag events and players, draw
TV-style animated telestrations that track players and stay pinned to the
pitch, build playlists, present to a team, and export/share the analysis —
live during a match or after it, online or offline.

Build it in working, tested increments. After each increment: run the tests,
show what works, and state what remains. Never claim a feature is done unless
it works end-to-end on a real sample video. Prefer a small number of
well-tested modules over a large amount of stub code. Ask the owner only when
a choice is irreversible, costs money, or genuinely changes the product;
otherwise decide, document the decision, and keep moving.

### Recommended architecture (adjust only with a documented reason)

- **Client:** Desktop-first app (Windows/macOS/Linux) that also runs in the
  browser. Offline-first: local projects, local video, autosave, crash
  recovery; cloud sync is additive, never required.
- **Video engine:** FFmpeg for import/convert/merge/export; frame-accurate
  playback, scrubbing, variable speed, and clip extraction.
- **Telestration:** GPU-accelerated canvas/WebGL overlay rendered identically
  in preview, presentation mode, and export (WYSIWYG is a hard requirement).
- **AI tracking service:** Player/ball detection + multi-object tracking
  (e.g. a YOLO-class detector with ByteTrack-style association), producing
  editable keyframes. Every AI result must be manually correctable.
- **Field mapping:** Pitch calibration via homography so drawings can be
  pinned to the pitch, laid flat on the grass, and distances/speeds measured
  in metres.
- **Data:** Local database for projects; optional cloud backend for accounts,
  teams, sharing, and sync. Analysis data must import/export as XML and CSV
  for interoperability with other analysis tools.
- **Extensibility:** Feature-flagged modules and a plugin-friendly data model,
  because the owner will add differentiating features after parity is reached.

### Core data model

User, Organisation, Team, Player (number, position, photo), Match/Project,
VideoSource, Template, CodeButton, Action/Event (start, end, team, players,
labels, rating, note), Label (general and action-specific), Playlist,
Drawing (type, geometry, style, keyframes, tracking target, effects),
Track (player/ball trajectory with keyframes), FieldCalibration, ExportJob,
ShareLink. Every entity: stable ID, created/updated timestamps, soft delete,
and an audit-friendly change history where practical.

---

## Functional requirements — parity scope

### 1. Projects and video import
- Create/open/save/duplicate/delete analysis projects; recent projects list.
- Import video from local disk (mp4/mov/mkv/avi and common codecs) without
  uploading; work fully offline.
- Create an analysis from a YouTube or other web video link.
- Video converter: convert/merge/fix files; change format, resolution, fps.
- Match metadata: teams, competition, date, venue, score, halves/periods.

### 2. Video player
- Frame-accurate play/pause, scrub, step frame forward/back, playback speeds
  (including slow motion), loop a clip, go-to-time, zoom/pan on the picture.
- Timeline with markers for every tagged action; click a marker to jump.
- Presentation mode: mirror to a second screen/window for the dressing room.

### 3. Tagging (coding) and analysis
- Football template out of the box (e.g. goals, chances, shots, set pieces,
  pressing, build-up, transitions, defensive actions, fouls, cards) plus
  unlimited custom templates with custom code buttons, colours, and hotkeys.
- Tag with one click or keyboard shortcut; recording mode (hold a key to open
  the tagging panel, start/stop recording an action); configurable pre-roll
  and post-roll around each tag; create new tags during analysis.
- General labels (match-wide) and action-specific labels.
- Teams and players: create squads with numbers, positions, photos; pick
  Team 1 / Team 2 per analysis; tag one or more players on an action in one
  click; export a roster or single player as PDF.
- Rate/filter actions: good / bad / favourite; add notes to any action;
  full-text and faceted filtering (team, player, action, label, rating,
  period, has-drawing).
- Action timeline: multitrack view of all tagged actions; drag to move, trim
  edges, zoom, snap to playhead/markers.
- Statistics from tags: counts and breakdowns by action/team/player/label,
  exportable (see Export). Note: parity scope does not auto-generate match
  reports; stats derive from the user's own tags.

### 4. Playlists
- Create multiple playlists per project; add/remove/reorder actions by drag
  and drop; present or export a single playlist; playlists accessible from
  both tagging and drawing screens.

### 5. Drawing / telestration
Tools: highlight player, spotlight, X and O markers, line/arrow (straight,
dashed, curved), terrain/offside line, area (highlight a zone), free-form,
text, overlay text, import image (static or overlay, resizable/movable,
optionally laid flat on the pitch), stopwatch, magnifier/zoom,
player-formation line, player-formation area, player vision cone,
move-a-player (reposition a player to show an alternative), chroma key,
and 3D/perspective camera settings so graphics sit naturally on the pitch.
- Animated, TV-style intro/outro animation per drawing.
- Pause the video at a drawing for a configurable duration; introduce
  drawings one after another during a pause.
- Keyframe animation: change a drawing's position, size, shape, or colour
  over time; auto-keyframing; a drawing timeline with one row per drawing
  showing keyframes and animations; multi-select drawings to move/edit
  together; one sidebar for all drawing settings.
- Time segments inside a clip: pauses, slow motion, fast-forward; displayed
  clip duration must include these.
- Screenshot/still capture of any moment including drawings.
- Undo/redo for every drawing and tagging operation.

### 6. Automatic tracking and effects
- Automatic player detection: identify players on the pitch; supported
  drawings auto-size to the player.
- One-click tracking of one or many players (and the ball) with automatic
  keyframing; drawings follow tracked players; track several drawings at
  once; manual keyframe correction when tracking drifts.
- Field tracking: drawings/images/text stay pinned to a pitch location while
  the camera moves.
- Effects attachable to tracked drawings: distance, speed, trail, wall,
  puddle, dim, shine, and text label above a player. Effects that need
  field mapping must say so in the UI when calibration is missing.

### 7. Field mapping and measurement
- Calibrate the pitch in a frame; measure distance between players, pass
  length, and space covered, directly on the video, in metres.
- Use calibration for positioning analysis, passing-option evaluation, and
  the speed/distance/trail effects above.

### 8. Live analysis
- Analyse in real time from an m3u8 stream, RTSP stream, or a camera via
  capture card; automatic recording of the whole match.
- Real-time tagging with the same templates/hotkeys; instant clip playback
  for half-time/dressing-room feedback; resilient to stream drops
  (reconnect without losing tags or the recording).

### 9. Coach Board (tactics and training)
- Tactical board: formations, player tokens, drawing tools, animate drills
  and tactical movements, training-session design; fully offline;
  quick export/share as image, video, or PDF.

### 10. Export and sharing
- Export analysis as one video or as separate clip files, organised in
  configurable folder structures; choose actions or playlists; include or
  exclude drawings/tracking, notes, and action numbers; animated export must
  match the preview exactly.
- Export tagged actions to Excel (XLSX) for graphs/statistics; HTML report
  (summary, timeline, tags, playlists) that opens in a browser.
- **Post-Match Summary Report (downloadable, client-requested format):**
  FIFA-style structure with original branding, landscape slide-style pages,
  downloadable as PDF (print-ready) and standalone HTML. Pages: cover
  (competition, score, date/venue/kickoff); Match Summary – Teams (squads,
  formation pitch diagrams, goalscorers); Key Statistics (possession split
  incl. contested %, stat rows: goals, xG, attempts (on target), passes
  (complete), pass %, completed/defensive line breaks, final-third
  receptions, crosses, ball progressions, pressures (direct), forced
  turnovers, second balls, total distance, Zone 4 sprinting); Phases of Play
  (in/out of possession %); IN POSSESSION section (attempts + shot map,
  crosses & set pieces, offering/movement to receive, line breaks/
  progression); OUT OF POSSESSION (defensive actions/pressing); Goalkeeping;
  Set Plays; Individual Data per player; Physical Data (distance/speed
  zones/top speed); Appendix (action timeline, playlists, key notes, chatbot
  insights). Values come from an editable `reportData` JSON object on the
  project (meta, possession, stats pairs, phases %, goalkeeping, setPlays,
  minutes, physical rows — schema in app README) which the owner's
  video/tracking API will fill later; empty reportData derives what it can
  from tags and shows "—" for the rest — never invent numbers. Include a
  one-click sample dataset (Brazil 1–1 Morocco key stats) so clients see the
  exact expected format.
- Import/export analysis data as XML; import CSV tagging/breakdown data from
  other tools.
- Cloud: upload, process, and access analyses remotely; share links;
  teams shared between desktop and web dashboard.

### 11. Product shell
- Accounts, organisations, roles (admin/analyst/coach/viewer), and
  subscription tiers (Basic/Pro/Elite-style feature gating) behind feature
  flags; free-trial flow. (Confirm with the owner before wiring real payments.)
- Multi-language UI, customisable keyboard shortcuts, settings for tagging
  behaviour, export defaults, and drawing defaults.
- Performance: smooth playback and drawing on a 90-minute 1080p match on a
  mid-range laptop; background export queue with progress and cancellation;
  autosave and crash recovery with no tag loss.

## Build order (internal only — deliver the FULL product, not an MVP)

1. **Core:** Project + local import, player, football template tagging with
   hotkeys/labels/notes/filters, action timeline, playlists, core drawing
   tools (highlight, spotlight, arrows, area, text, offside line), video +
   screenshot export. Tested on a real match clip.
2. **V1:** Teams/players, custom templates, full drawing toolset, keyframe
   animation + drawing timeline, pause/time segments, XLSX/HTML/XML/CSV
   export-import, presentation mode, Coach Board.
3. **V2 (parity-plus):** AI player detection and multi-player tracking with
   effects, field mapping and measurement, live analysis
   (m3u8/RTSP/capture card), cloud sync and sharing, accounts/tiers.
4. **Chatbot:** AI video-analysis chatbot with pluggable API + local fallback (section 12), then the owner's further features.

Each phase ships with: automated tests for tagging/timeline/export logic, a
sample project, a short user guide, and a changelog. Data migrations must
never destroy an existing project.

## Acceptance criteria (examples — expand per module)

- Tagging a goal with a hotkey creates a clip with correct pre/post-roll,
  appears on the timeline and in filters, and exports as its own file.
- A spotlight tracked to a player stays on that player for the full clip in
  both preview and exported video; manual keyframe fixes persist.
- An offside line pinned with field tracking stays fixed to the pitch while
  the camera pans.
- A live RTSP session records continuously, tags in real time, and a tagged
  clip is playable within seconds.
- Exported XLSX totals match the in-app statistics exactly.

### 12. AI chatbot that analyses the video (owner's additional feature)
- A chat panel inside the analysis screen: ask questions about the match,
  a selected clip/action, a player, or a time range ("Why did we concede
  from the left?", "Summarise our pressing in the first half", "Create a
  playlist of all chances we created").
- The chatbot receives structured context: project metadata, tagged actions
  with timestamps/labels/players/notes, drawings, playlists, and statistics,
  plus the current video time / selected clip. It can answer with timestamps
  the user can click to jump to that moment, and can propose actions,
  labels, notes, and playlists the user can accept into the project.
- Pluggable API: the owner will provide the video-analysis API. Build a
  provider adapter with configurable endpoint, API key, and model (settings
  UI + server-side environment variables; never hard-code a key). Support an
  OpenAI-compatible chat-completions shape by default so most providers work
  by changing the base URL.
- Working fallback until the API is connected: a local analysis engine that
  answers from the project's own data (counts, breakdowns, patterns,
  summaries, clip/playlist suggestions) so the chatbot is useful immediately
  and never shows a dead "not connected" screen.
- Chat history per project, suggested questions, and clear labelling of
  whether an answer came from the connected API or the local engine.

## Reserved: owner's further additional features

<!-- The owner may list more extra features here. Design the data model,
     module boundaries, and feature flags so these can be added without a
     rewrite. -->

- [x] AI chatbot that analyses the video (API to be provided by the owner)
- [ ] (further features to be provided by the owner)

### 13. Unit Lab — deep tactical unit analysis (owner-requested)

Analysts think in units, not single players: the back four, double pivot,
midfield three, front three, rest defence. Build a Unit Lab where the
analyst can select a unit, move it, and analyse it deeply:

- **Select a unit:** presets (Back 4, Back 3/5, Double Pivot, Midfield 3,
  Front 3, Full Team, Rest Defence) and custom selection — click players on
  the video or pitch board, box/lasso select, shift-click to add/remove.
  Each selected player gets a marker with number/name; the unit is drawn as
  a formation line (connecting players in order) and formation area
  (polygon), with centroid and bounding box.
- **Move and correct:** drag any player to a "should-be" ghost position
  (original stays faded, arrow shows the correction), drag the whole unit,
  shift the line up/down (raise/drop), squeeze/expand width, rotate the
  line; animate original → corrected for presentations; keyframe the unit
  over a clip so it follows tracked players; before/after comparison.
- **Analyse live, in metres (using field calibration):** line height,
  unit width and depth, compactness (area), distances between adjacent
  players with gaps over a threshold highlighted red, stagger (depth
  differences between neighbours), line straightness score, offside line
  (second-last defender), distance between units (e.g. back four to
  midfield), space behind the line, nearest-opponent distance per player,
  cover shadows / blocked passing lanes, numerical superiority in a zone,
  rest-defence count behind the ball, weak-side space.
- **Over time:** metrics graph during a clip (line height, width, biggest
  gap), threshold alerts ("gap between CB and LB > 12 m"), auto freeze
  frames at trigger moments, average unit shape, compare two moments or
  two matches.
- **Chatbot integration:** "Analyse our back four at 32:10", "Why is the
  left side exposed?", "Show me every time the line was too deep" — the
  chatbot reads unit metrics/snapshots, explains, recommends corrections,
  and can create clips/playlists and a report page from the analysis.
- **Save and share:** unit snapshots saved to the project with timestamp,
  metrics, notes and ghost corrections; included in the downloadable
  post-match report; export annotated screenshot, animated clip, and CSV
  of unit metrics.
- **Scenarios:** low block, high line, build-up (back four + GK + pivot),
  pressing front three with cover shadows, set-piece unit.
- Automatic player detection/tracking for units plugs into the owner's API
  later; manual placement and correction must work fully without it, and
  every AI-placed marker must be draggable to correct.

### 14. Field size customisation and deep pitch calibration (owner-requested)

Not every match is on a 105×68 m pitch. IFAB Law 1 allows 90–120 m ×
45–90 m (international 100–110 × 64–75; FIFA-recommended 105×68), and
youth/small-sided/futsal pitches are far smaller — while full-size
markings stay fixed (penalty area 40.32×16.5 m, goal area 18.32×5.5 m,
penalty spot 11 m, centre circle radius 9.15 m, goal 7.32 m). Every metre
the product reports depends on getting this right.

- **Project pitch settings:** length and width in metres (yards display
  toggle), saved per project, with presets — FIFA 105×68, International
  100×64 / 110×75, Senior 100×64, Youth 11v11 91×55 and 82×50, 9v9
  73×46, 7v7 55×37, 5v5 37×27, Futsal 40×20, Custom. Show area and
  diagonal; warn (never block) outside Law 1 ranges or length ≤ width.
- **Markings:** regulation-fixed markings by default; scaled markings for
  youth/futsal presets; editable penalty-box depth/width, goal-area
  depth/width, penalty spot, centre-circle radius, goal width.
- **Apply everywhere consistently:** Unit Lab board + all unit metrics,
  Coach Board, report pitch diagrams and report header (state pitch size),
  chatbot context, CSV exports. Changing pitch size rescales existing
  token/snapshot positions proportionally so shapes are preserved and
  metrics recompute in the new metres. Normalised metrics for fair
  comparison across pitch sizes: line height as % of pitch length, unit
  width as % of pitch width, compactness m² per player, space per player.
- **Video calibration, three levels:**
  1. Two-point known distance (existing): click two points, enter metres.
  2. Known-marking calibration: pick a marking (penalty box width 40.32 m,
     penalty depth 16.5 m, goal width 7.32 m, penalty spot 11 m, centre
     circle diameter 18.3 m, goal area 18.32×5.5 m, halfway line = pitch
     width, touchline = pitch length), click its endpoints, metres are
     filled automatically from the pitch settings.
  3. Four-point homography (field mapping): click four known pitch points
     (e.g. penalty-box corners or pitch corners) and assign their pitch
     coordinates; compute the image→pitch homography so any clicked point
     converts to pitch metres with perspective correction. Measure tool,
     tracking distance/speed, and drawing distance effects use the
     homography when present. Save named calibration profiles per camera
     angle/half; show which calibration is active and its source; warn
     that homography is valid for points on the pitch plane (feet), and
     that a moving camera needs recalibration / the owner's API tracking.
- **Honesty:** always label whether a metre value came from pitch-board
  scale, two-point calibration, known marking, or homography; never
  silently mix scales. Automatic pitch-line detection plugs into the
  owner's API later; manual calibration must work fully without it.

### 15. UI parity — screens, layout and workflow (owner-requested)

Match the established professional video-analysis workflow and screen
layout as closely as possible so an analyst coming from Once Sport
Analyser feels at home immediately — while keeping TactiScope's own name,
logo, icons and assets (do not copy Once branding, artwork or text).

- **App shell:** full-viewport dark professional UI (near-black background,
  dark grey panels, thin dividers, compact 12–13px labels), slim top bar
  with product name, current project/match title, mode navigation and
  save status; no page scrolling in Analysis/Draw modes — panels scroll
  internally. Left icon rail or top mode tabs: Home, Analysis, Draw,
  Projects, Teams & Templates, Live, Coach Board, Unit Lab, Export,
  AI Chat, Settings.
- **Home screen:** large clickable boxes/tiles — New Analysis, Live
  Analysis, Projects, Teams & Templates (Add Actions & Players), Drawing,
  Coach Board, Unit Lab, AI Chat — plus recent analyses as tiles with
  match title, score, date and quick actions (open, drawing window,
  export report/statistics, duplicate, delete).
- **Analysis screen:** video dominates (~70% width) with team tiles above
  the video (Team A / Team B, score, formation), transport controls and
  a clean timeline with action markers directly under the video, action
  timeline tracks below that; right-hand code-button panel with large
  colour-coded buttons grouped Attacking / Defending / Other, hotkey
  badges, recording-mode buttons marked with a red dot; player tagging
  chips/panel for one-click player selection; recording-mode overlay
  panel (Shift/Space) with action + player search/create columns,
  good/bad/favourite filters and notes; black-and-red "Now recording"
  bar with action name and start time, Enter to finish.
- **Draw screen:** video dominates, drawing-tool toolbar (icon + label
  grid) and all drawing settings in one right sidebar, actions/playlists
  list in the sidebar with good/bad/favourite/note filters, notes shown
  as subtitles over the video during preview, drawing timeline docked at
  the bottom with one row per drawing, export/preview actions reachable
  without leaving Draw mode.
- **Projects screen:** analyses as tiles/table with search, multi-select,
  open in Analysis or Draw, export, duplicate, delete.
- **Teams & Templates screen:** split view — teams/players (numbers,
  positions, photos, formations) and tagging templates/code buttons
  (categories, colours, hotkeys, recording-mode toggle, show/hide in
  analysis).
- **Live / Coach Board / Unit Lab / Export / AI Chat:** same shell, video
  or pitch dominant, controls in right sidebar, timeline/transport at
  the bottom where relevant.
- **Feel:** dense, fast, keyboard-first; large click targets for code
  buttons; colour is functional (category/rating/team), not decorative;
  works at 1366×768 laptop size without horizontal scrolling.

#### UI parity refinement (from public Once screenshots, owner-requested)
Owner states non-commercial use and wants the UI as close to Once as
possible. Match functional layout/proportions/colours/labels of screens;
keep TactiScope name/logo and original icons (no Once logo/artwork).
- Navigation is a RIGHT sidebar (~230px, dark #242424): avatar/profile at
  top, plan/licence line, menu items with icon+label (Analyse, Only Draw /
  Telestrator, Projects, Tactics & Trainings, Add Actions & Players,
  Join/Convert Video, Live Analysis, then TactiScope extras: Unit Lab,
  AI Chat, Export, Report), active item dark with green right-edge bar.
  Language selector top-right of main area; green italic wordmark top-left.
- Home/main: four large boxes in a row (Analyse New Video, Only Draw,
  Projects, Add Actions & Players) with large line icons and help '?',
  "Recent games" list below (clock icon, name (date), red/green action
  links Resume analysis / Draw / Stats / Delete).
- Add Actions & Players / templates: four columns ATTACKING (green bar),
  DEFENDING (orange bar), OTHER (yellow bar), LABELS/PLAYERS (orange bar);
  rows: eye toggle, hotkey letter, action name, (-x sec, +y sec) timing,
  recording toggle dot, menu, ×; bottom of each column "ENTER NEW ACTION
  HERE" with timing and green + button. Template tabs at top.
- Draw/Telestrator: black top toolbar row of small drawing-tool icons
  (back arrow first), video ~83% width, narrow right sidebar (~230px)
  with search, players list, tagged actions grouped ATTACK/DEFENCE/OTHER
  with timestamps and rating icons; black bottom transport bar: time,
  green progress line, skip/play/speed/volume icons, right-side
  ACTIONS / PLAYLISTS / PREVIEW / EXPORT icon buttons.
- Analysis/tagging: video dominant, code buttons right colour-coded by
  category, tagging panel overlay with player tabs on top and
  Attacking/Defending/Other columns, timeline/transport bottom bar.
- Palette: background #232323, panels #2b2b2b/#1e1e1e, dividers #3a3a3a,
  text #f2f2f2, muted #9a9a9a, accent green #00c853, category colours
  green/orange/yellow, red for recording/delete links.
