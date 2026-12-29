import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../app/api";

interface ProjectRow {
  id: string;
  name: string;
  date: string;
  competition: string;
  team1Name: string;
  team2Name: string;
  score: string;
}

export function ProjectsPage() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => api<ProjectRow[]>("/projects"),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api(`/projects/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });
  const duplicate = useMutation({
    mutationFn: (id: string) => api(`/projects/${id}/duplicate`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });
  const list = (projects.data || []).filter((project) =>
    JSON.stringify(project).toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <section style={{ padding: "22px 26px" }}>
      <h2>Projects</h2>
      <input
        placeholder="Search projects"
        value={q}
        onChange={(event) => setQ(event.target.value)}
        style={{ width: "100%", maxWidth: 420, marginBottom: 16 }}
      />
      {list.map((project) => (
        <div
          key={project.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 0",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div>
            <b>{project.name}</b>
            <div style={{ color: "var(--muted)" }}>
              {project.team1Name} {project.score} {project.team2Name} · {project.competition} · {project.date}
            </div>
          </div>
          <div>
            <button type="button" onClick={() => navigate(`/analyse/${project.id}`)}>
              Open
            </button>{" "}
            <button type="button" onClick={() => duplicate.mutate(project.id)}>
              Duplicate
            </button>{" "}
            <button type="button" onClick={() => remove.mutate(project.id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
