import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { codeCategory } from "@tactiscope/shared";
import { api } from "../app/api";
import { useTaggingHotkeys } from "../features/tagging/useTaggingHotkeys";
import styles from "./AnalysePage.module.css";

interface CodeButton {
  id: string;
  name: string;
  hotkey: string;
  category: string;
  preRoll: number | null;
  postRoll: number | null;
}

interface Player {
  id: string;
  name: string;
  number: number;
  teamId: string | null;
}

interface TagRow {
  id: string;
  type: string;
  team: string;
  start: number;
  end: number;
  note: string;
}

interface ProjectDetail {
  id: string;
  name: string;
  team1Name: string;
  team2Name: string;
  score: string;
  preRoll: number;
  postRoll: number;
  codeButtons: CodeButton[];
  players: Player[];
  tags: TagRow[];
}

export function AnalysePage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [team, setTeam] = useState<"team1" | "team2">("team1");
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [overlay, setOverlay] = useState(false);
  const [recording, setRecording] = useState<{ code: CodeButton; time: number } | null>(null);
  const project = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => api<ProjectDetail>(`/projects/${projectId}`),
    enabled: Boolean(projectId),
  });
  const createTag = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      api(`/projects/${projectId}/tags`, { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["project", projectId] }),
  });

  const now = () => videoRef.current?.currentTime || 0;

  function tagCode(code: CodeButton, start?: number, end?: number) {
    const data = project.data;
    if (!data) return;
    const t = now();
    const pre = code.preRoll ?? data.preRoll;
    const post = code.postRoll ?? data.postRoll;
    createTag.mutate({
      type: code.name,
      team,
      start: Math.max(0, start ?? t - pre),
      end: end ?? t + post,
      playerIds: selectedPlayers,
      codeButtonId: code.id,
    });
  }

  const handlers = useMemo(
    () => ({
      onShiftOrSpace: () => setOverlay(true),
      onEnter: () => {
        if (recording) {
          tagCode(recording.code, Math.max(0, recording.time - (project.data?.preRoll || 6)), now() + (project.data?.postRoll || 8));
          setRecording(null);
          setOverlay(false);
        }
      },
      onPlayPause: () => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) void video.play();
        else video.pause();
      },
      onCode: (hotkey: string) => {
        const code = project.data?.codeButtons.find((item) => item.hotkey === hotkey);
        if (!code) return;
        if (recording) return;
        tagCode(code);
      },
    }),
    [project.data, recording, selectedPlayers, team],
  );
  useTaggingHotkeys(handlers);

  if (!project.data) return <p style={{ padding: 24 }}>Loading analysis…</p>;
  const data = project.data;
  const grouped = {
    attacking: data.codeButtons.filter((code) => codeCategory(code) === "attacking"),
    defending: data.codeButtons.filter((code) => codeCategory(code) === "defending"),
    other: data.codeButtons.filter((code) => codeCategory(code) === "other"),
  };

  return (
    <div className={styles.layout}>
      <div className={styles.stage}>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <button type="button" onClick={() => navigate("/")}>
            ←
          </button>
          <b>{data.name}</b>
        </div>
        <div className={styles.tiles}>
          <button
            type="button"
            className={`${styles.tile} ${team === "team1" ? styles.tileOn : ""}`}
            onClick={() => setTeam("team1")}
          >
            <b>{data.team1Name}</b>
            <div>click = tag this team</div>
          </button>
          <div style={{ alignSelf: "center", fontWeight: 800 }}>{data.score || "vs"}</div>
          <button
            type="button"
            className={`${styles.tile} ${team === "team2" ? styles.tileOn : ""}`}
            onClick={() => setTeam("team2")}
          >
            <b>{data.team2Name}</b>
            <div>click = tag this team</div>
          </button>
        </div>
        <video
          ref={videoRef}
          className={styles.video}
          controls
          onChange={() => undefined}
        />
        <p style={{ color: "var(--muted)" }}>
          Phase 1 plays a local file in the browser. Presigned upload and transcode land in Phase 2.
          Choose a match video:
        </p>
        <input
          type="file"
          accept="video/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file && videoRef.current) videoRef.current.src = URL.createObjectURL(file);
          }}
        />
        {recording ? (
          <div className={styles.recording}>
            Now recording “{recording.code.name}” · Enter to finish
          </div>
        ) : null}
        <div className={styles.chips} style={{ marginTop: 8 }}>
          {data.players.map((player) => (
            <span
              key={player.id}
              className={selectedPlayers.includes(player.id) ? styles.chipOn : ""}
              onClick={() =>
                setSelectedPlayers((current) =>
                  current.includes(player.id)
                    ? current.filter((id) => id !== player.id)
                    : [...current, player.id],
                )
              }
            >
              #{player.number} {player.name}
            </span>
          ))}
        </div>
      </div>
      <aside className={styles.right}>
        {(["attacking", "defending", "other"] as const).map((category) => (
          <div key={category}>
            <h4
              style={{
                color:
                  category === "attacking"
                    ? "var(--cat-attack)"
                    : category === "defending"
                      ? "var(--cat-defend)"
                      : "var(--cat-other)",
              }}
            >
              {category.toUpperCase()}
            </h4>
            <div className={styles.grid}>
              {grouped[category].map((code) => (
                <button
                  key={code.id}
                  type="button"
                  className={`${styles.code} ${styles[category]}`}
                  onClick={() => tagCode(code)}
                >
                  {code.name} <kbd>{code.hotkey}</kbd>
                </button>
              ))}
            </div>
          </div>
        ))}
        <h4>Actions</h4>
        {data.tags.map((tag) => (
          <div key={tag.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
            {tag.start.toFixed(1)}s · {tag.type} · {tag.team}
          </div>
        ))}
      </aside>
      {overlay ? (
        <div className={styles.overlay} onClick={() => setOverlay(false)}>
          <div className={styles.panel} onClick={(event) => event.stopPropagation()}>
            <h3>Recording</h3>
            <p>Pick an action, then Start. Enter finishes.</p>
            {data.codeButtons.map((code) => (
              <button
                key={code.id}
                type="button"
                style={{ display: "block", width: "100%", marginBottom: 6, textAlign: "left" }}
                onClick={() => {
                  setRecording({ code, time: now() });
                  setOverlay(false);
                }}
              >
                {code.name}
              </button>
            ))}
            <button type="button" onClick={() => setOverlay(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
