import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { codeCategory } from "@tactiscope/shared";
import { api } from "../app/api";

interface ProjectDetail {
  id: string;
  name: string;
  codeButtons: Array<{ id: string; name: string; hotkey: string; category: string; color: string }>;
  players: Array<{ id: string; name: string; number: number; position: string }>;
}

export function TemplatesPage() {
  const { projectId } = useParams();
  const queryClient = useQueryClient();
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => api<Array<{ id: string; name: string }>>("/projects"),
  });
  const id = projectId || projects.data?.[0]?.id;
  const project = useQuery({
    queryKey: ["project", id],
    queryFn: () => api<ProjectDetail>(`/projects/${id}`),
    enabled: Boolean(id),
  });
  const [playerName, setPlayerName] = useState("");
  const [playerNumber, setPlayerNumber] = useState(1);
  const addPlayer = useMutation({
    mutationFn: () =>
      api(`/projects/${id}/players`, {
        method: "POST",
        body: JSON.stringify({ name: playerName, number: playerNumber, position: "", side: "team1" }),
      }),
    onSuccess: () => {
      setPlayerName("");
      void queryClient.invalidateQueries({ queryKey: ["project", id] });
    },
  });

  if (!id) return <p style={{ padding: 24 }}>Create a project first.</p>;
  const codes = project.data?.codeButtons || [];
  const groups = {
    attacking: codes.filter((code) => codeCategory(code) === "attacking"),
    defending: codes.filter((code) => codeCategory(code) === "defending"),
    other: codes.filter((code) => codeCategory(code) === "other"),
  };

  return (
    <section style={{ padding: "22px 26px" }}>
      <h2>Add Actions & Players</h2>
      <p style={{ color: "var(--muted)" }}>{project.data?.name}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
        {(["attacking", "defending", "other"] as const).map((category) => (
          <div key={category} style={{ background: "var(--panel)", padding: 12 }}>
            <h3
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
            </h3>
            {groups[category].map((code) => (
              <div key={code.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
                {code.name} <kbd>{code.hotkey}</kbd>
              </div>
            ))}
          </div>
        ))}
      </div>
      <h3>Players</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="Name" />
        <input
          type="number"
          value={playerNumber}
          onChange={(e) => setPlayerNumber(Number(e.target.value))}
          style={{ width: 80 }}
        />
        <button type="button" className="primary" onClick={() => addPlayer.mutate()}>
          Add player
        </button>
      </div>
      {(project.data?.players || []).map((player) => (
        <div key={player.id}>
          #{player.number} {player.name} {player.position}
        </div>
      ))}
    </section>
  );
}
