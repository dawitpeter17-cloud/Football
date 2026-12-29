import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../app/api";
import { t } from "../app/i18n";
import { useUiStore } from "../app/store";
import styles from "./HomePage.module.css";

interface ProjectRow {
  id: string;
  name: string;
  date: string;
  team1Name: string;
  team2Name: string;
  score: string;
}

export function HomePage() {
  const navigate = useNavigate();
  const language = useUiStore((s) => s.language);
  const queryClient = useQueryClient();
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => api<ProjectRow[]>("/projects"),
  });
  const create = useMutation({
    mutationFn: () =>
      api<{ id: string }>("/projects", {
        method: "POST",
        body: JSON.stringify({ name: "New analysis", team1Name: "Team 1", team2Name: "Team 2" }),
      }),
    onSuccess: (project) => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      navigate(`/analyse/${project.id}`);
    },
  });

  const boxes = [
    {
      title: "Analyse New Video",
      help: "Create a new match analysis: load a video, tag actions with code buttons and hotkeys.",
      onClick: () => create.mutate(),
    },
    {
      title: "Only Draw",
      help: "Open the telestrator. Drawing engine lands in Phase 2.",
      onClick: () => navigate("/draw"),
    },
    {
      title: "Projects",
      help: "All your analyses: resume, duplicate or delete.",
      onClick: () => navigate("/projects"),
    },
    {
      title: "Add Actions & Players",
      help: "Build tagging templates and rosters.",
      onClick: () => navigate("/templates"),
    },
  ];

  return (
    <section className={styles.screen}>
      <div className={styles.grid}>
        {boxes.map((box) => (
          <button key={box.title} className={styles.tile} type="button" onClick={box.onClick}>
            <span
              className={styles.help}
              onClick={(event) => {
                event.stopPropagation();
                alert(`${box.title}\n\n${box.help}`);
              }}
            >
              ?
            </span>
            <b>{box.title}</b>
          </button>
        ))}
      </div>
      <h3>{t(language, "recent")}</h3>
      {(projects.data || []).slice(0, 8).map((project) => (
        <div key={project.id} className={styles.row}>
          <div>
            <b>
              {project.name} ({project.date || "—"})
            </b>
            <div style={{ color: "var(--muted)" }}>
              {project.team1Name} {project.score} {project.team2Name}
            </div>
          </div>
          <div>
            <button type="button" onClick={() => navigate(`/analyse/${project.id}`)}>
              Resume analysis
            </button>{" "}
            <button type="button" onClick={() => navigate("/draw")}>
              Draw
            </button>
          </div>
        </div>
      ))}
      {!projects.data?.length ? <p style={{ color: "var(--muted)" }}>No games yet — start with Analyse New Video.</p> : null}
      <div className={styles.footer}>
        TactiScope Football Analyser · production shell · analyses stored on the API
      </div>
    </section>
  );
}
