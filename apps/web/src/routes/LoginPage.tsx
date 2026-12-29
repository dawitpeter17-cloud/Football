import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthUser } from "@tactiscope/shared";
import { api, setTokens } from "../app/api";
import { useUiStore } from "../app/store";

export function LoginPage() {
  const navigate = useNavigate();
  const setUser = useUiStore((s) => s.setUser);
  const [email, setEmail] = useState("admin@tactiscope.local");
  const [password, setPassword] = useState("ChangeMeNow!");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const result = await api<{ accessToken: string; refreshToken: string; user: AuthUser }>(
        "/auth/login",
        { method: "POST", body: JSON.stringify({ email, password }) },
      );
      setTokens(result.accessToken, result.refreshToken);
      setUser(result.user);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: "12vh auto", padding: 24, background: "var(--panel)" }}>
      <h1 style={{ color: "var(--accent)", fontStyle: "italic" }}>TactiScope</h1>
      <p style={{ color: "var(--muted)" }}>Sign in to the production API.</p>
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%" }} />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", marginTop: 8 }}
          />
        </label>
        {error ? <p style={{ color: "#e53935" }}>{error}</p> : null}
        <button className="primary" type="submit" style={{ marginTop: 12, width: "100%" }}>
          Sign in
        </button>
      </form>
    </div>
  );
}
