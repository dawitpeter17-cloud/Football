# TactiScope Football Analyser — Feature Checklist

Audited against `MASTER_PROMPT.md` (sections 1–14) in the final
full-software pass. Status key: ✅ implemented · 🟡 implemented with stated
limits · 🔌 API-pending (owner's video/chat API) · 🏭 production next step.

| Master-prompt section | Status | Notes |
|---|---|---|
| 1. Projects & video import | ✅ | Create/open/duplicate/delete, recent list, local file, URL/HLS, YouTube embed, metadata incl. kickoff/period/formations/field size. Converter/trimmer in-browser (WebM, resolution/fps, real-time); merge = playlist export; batch FFmpeg conversion 🏭 |
| 2. Video player | ✅ | Frame step, 0.1–4× speeds, loop clip, go-to-time, zoom/pan, timeline markers, multitrack action timeline, presentation window + fullscreen |
| 3. Tagging & analysis | ✅ | 14-code football template + hotkeys, custom buttons/templates, recording mode, pre/post-roll, general/action labels, teams/players with photos, rating/filters/search, edit clips, stats dashboard, roster PDF |
| 4. Playlists | ✅ | Multiple, reorder, sequential play, CSV + video export, accessible from Actions/Chat proposals |
| 5. Drawing / telestration | ✅ | Full tool list incl. chroma key, wall, puddle, formation line/area, vision, move-a-player, stopwatch, magnifier, image overlay; intro animation, pause-at-drawing, sequential drawings, keyframes, drawing timeline + multi-select, time segments (pause/slow/fast), 3D-perspective guide, undo/redo, screenshot |
| 6. Tracking & effects | 🟡🔌 | Manual multi-track keyframes + trail/label/speed/distance/dim/shine/wall/puddle. Automatic AI detection/tracking is API-pending, never faked |
| 7. Field mapping & measurement | ✅ | See §14: three calibration levels incl. homography; measure/distance/speed labelled by method |
| 8. Live analysis | 🟡 | HLS + camera/capture card, live tagging, recording, instant clips. RTSP needs a gateway (documented) 🏭 |
| 9. Coach Board | ✅ | Formations, draggable tokens, arrows, drill-frame animation, PNG + PDF export, offline |
| 10. Export & sharing | ✅ | JSON, XML export+import, CSV, true .xlsx, HTML report, FIFA-style post-match report PDF/HTML (Brazil–Morocco sample), screenshot, clip/playlist WebM via export queue (progress/cancel), share link, folder bundle. Cloud sharing 🏭 |
| 11. Product shell | 🟡 | Settings, shortcuts help, autosave/crash recovery (localStorage + server), export queue. Local profiles/roles/plans with feature flags (demo gating, no payments); shell i18n EN/AM/ES/FR (partial). Real accounts/cloud/billing 🏭 |
| 12. AI chatbot | ✅🔌 | Pluggable OpenAI-compatible API (Settings UI or `CHAT_API_*` env / `.env`) + local engine fallback; clickable timestamps, playlist proposals, save-insight-to-report-notes, unit/report/pitch context. Full video-aware answers await owner's API |
| 13. Unit Lab | ✅ | Back 4/3, double pivot, midfield/front 3, rest defence, full team, custom; formation line/area, ghost corrections + animation, raise/drop/squeeze, cover shadows, live metre metrics (line height, width/depth, compactness, gaps, stagger, straightness, offside, nearest line/opponent, rest defence, weak side), snapshots, A/B compare, metrics-over-time + alerts, stamp on video, CSV/PNG, chatbot + report page |
| 14. Field size & calibration | ✅ | Presets FIFA→futsal + custom length/width, m/yd, regulation/scaled/editable markings, applied across Unit Lab/Coach Board/report/chatbot/CSV, proportional rescale, normalised metrics; calibration: two-point, known-marking, four-point homography with named profiles |

## Honest remaining limitations

- Automatic AI player/ball detection, auto-tagging and camera-motion
  compensation: **owner's API** (hooks and data model ready).
- True cloud accounts/organisations, permissions, payments, team sync:
  production backend (local profiles/flags demonstrate the UX).
- RTSP ingest: needs an HLS/WebRTC gateway (MediaMTX/go2rtc/FFmpeg).
- Video export/conversion: real-time WebM canvas capture in-browser;
  production path is an FFmpeg export service. YouTube embeds cannot be
  frame-captured/exported.
- Homography is exact only on the pitch plane (feet); recalibrate when the
  camera moves. Local video files must be re-selected after reload.
- Desktop shell (Tauri/Electron) and server-side PDF rendering: production
  packaging steps; the web app + print-to-PDF work today.

## UI screens (§15 — layout/proportions/colours/labels matched, TactiScope branding)

- ✅ Right navigation sidebar ~230px `#242424`: avatar + name/plan,
  Analyse / Only Draw / Projects / Tactics & Trainings /
  Add Actions & Players / Join-Convert Video / Live Analysis / Unit Lab /
  AI Chat / Export-Report / Settings; active = darker + green right-edge
  bar. Hidden in Analyse/Draw/Unit Lab where the right working panel takes
  its place (← back, ☰ menu overlay in the black toolbar).
- ✅ Palette `#232323` bg, `#2b2b2b`/`#1e1e1e` panels, `#3a3a3a` dividers,
  `#00c853` accent, green italic TactiScope wordmark, language selector.
- ✅ Home: four large boxes (Analyse New Video / Only Draw / Projects /
  Add Actions & Players) with line icons + `?` help, Recent games list
  rows "Name (dd.mm.yyyy)" with Resume analysis / Draw / Stats / Delete.
- ✅ Add Actions & Players: template tabs + ATTACKING (green) /
  DEFENDING (orange) / OTHER (yellow) / LABELS (orange) columns; eye
  show/hide, hotkey (click to change), `(-x sec, +y sec)` timing,
  recording toggle dot, ≡ rename, × delete, ENTER NEW ACTION HERE +
  timing + green + (wired; per-code timing/recording honoured in tagging).
- ✅ Only Draw: black top icon toolbar (back first, tooltips, green
  selected), video ~full width, ~240px right sidebar (search, players,
  ATTACK/DEFENCE/OTHER actions with time ranges + rating icons, click
  seeks), settings/calibration/timeline in a toggled panel, black bottom
  transport bar with ACTIONS / PLAYLISTS / PREVIEW / EXPORT.
- ✅ Analyse: team tiles/score, code buttons Attacking green / Defending
  orange / Other yellow, same bottom bar; tagging overlay with player
  tabs + three category columns; Now Recording bar.
- ✅ Projects list rows; Join/Convert routes to converter; Tactics &
  Trainings = Coach Board; all prior features/IDs preserved.
- Boundary: functional layout/labels/colours matched; TactiScope name,
  wordmark and original icons kept — no third-party logo/artwork.
