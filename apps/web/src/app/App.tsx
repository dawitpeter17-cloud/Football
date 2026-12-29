import { useQuery } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import type { AuthUser } from "@tactiscope/shared";
import { api, getAccessToken } from "./api";
import { Shell } from "./shell/Shell";
import { useUiStore } from "./store";
import { AnalysePage } from "../routes/AnalysePage";
import { HomePage } from "../routes/HomePage";
import { LoginPage } from "../routes/LoginPage";
import { PlaceholderPage } from "../routes/PlaceholderPage";
import { ProjectsPage } from "../routes/ProjectsPage";
import { TemplatesPage } from "../routes/TemplatesPage";

function RequireAuth({ children }: { children: ReactNode }) {
  const user = useUiStore((s) => s.user);
  const setUser = useUiStore((s) => s.setUser);
  const token = getAccessToken();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api<AuthUser>("/auth/me"),
    enabled: Boolean(token) && !user,
    retry: false,
  });

  useEffect(() => {
    if (me.data) setUser(me.data);
  }, [me.data, setUser]);

  if (!token) return <Navigate to="/login" replace />;
  if (!user && me.isLoading) return <p style={{ padding: 24 }}>Loading session…</p>;
  if (!user && me.isError) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <Shell>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/analyse/:projectId" element={<AnalysePage />} />
                <Route path="/templates/:projectId?" element={<TemplatesPage />} />
                <Route
                  path="/draw/:projectId?"
                  element={<PlaceholderPage title="Only Draw" phase="Phase 2" />}
                />
                <Route
                  path="/coach"
                  element={<PlaceholderPage title="Tactics & Trainings" phase="Phase 2" />}
                />
                <Route
                  path="/convert"
                  element={<PlaceholderPage title="Join / Convert Video" phase="Phase 3" />}
                />
                <Route path="/live" element={<PlaceholderPage title="Live Analysis" phase="Phase 3" />} />
                <Route path="/unit/:projectId?" element={<PlaceholderPage title="Unit Lab" phase="Phase 2" />} />
                <Route path="/chat/:projectId?" element={<PlaceholderPage title="AI Chat" phase="Phase 4" />} />
                <Route path="/export/:projectId?" element={<PlaceholderPage title="Export / Report" phase="Phase 3" />} />
                <Route path="/settings" element={<PlaceholderPage title="Settings" phase="Phase 1 shell" />} />
              </Routes>
            </Shell>
          </RequireAuth>
        }
      />
    </Routes>
  );
}
