import type { ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { t } from "../i18n";
import { useUiStore } from "../store";
import styles from "./Shell.module.css";

const NAV = [
  { to: "/analyse", key: "analyse", icon: "⌕", hideOnWork: true },
  { to: "/draw", key: "draw", icon: "✎" },
  { to: "/projects", key: "projects", icon: "☰" },
  { to: "/coach", key: "coach", icon: "▤" },
  { to: "/templates", key: "templates", icon: "＋" },
  { to: "/convert", key: "convert", icon: "⇄" },
  { to: "/live", key: "live", icon: "●" },
  { to: "/unit", key: "unit", icon: "⬢", dividerBefore: true },
  { to: "/chat", key: "chat", icon: "✦" },
  { to: "/export", key: "export", icon: "⇩" },
  { to: "/settings", key: "settings", icon: "⚙" },
];

export function Shell({ children }: { children: ReactNode }) {
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const user = useUiStore((s) => s.user);
  const location = useLocation();
  const navigate = useNavigate();
  const hideRail = /^\/(analyse|draw|unit)\b/.test(location.pathname);
  const initials = (user?.name || "TS")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`${styles.layout} ${hideRail ? styles.hideRail : ""}`}>
      <header className={styles.header}>
        <button type="button" onClick={() => navigate("/")} title="Home">
          ☰
        </button>
        <div className={styles.logo}>TactiScope</div>
        <div style={{ flex: 1 }} />
        <select
          value={language}
          onChange={(event) => setLanguage(event.target.value as typeof language)}
          aria-label="Language"
        >
          <option value="en">English</option>
          <option value="am">አማርኛ</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
        </select>
        <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </header>
      <div className={styles.body}>
        <main className={styles.main}>{children}</main>
        <nav className={styles.rail} aria-label="Main menu">
          <div className={styles.profile}>
            <div className={styles.avatar}>{initials}</div>
            <div>
              <div>{user?.name || "Analyst"}</div>
              <div className={styles.plan}>
                {(user?.plan || "elite") + " plan · " + (user?.role || "admin")}
              </div>
            </div>
          </div>
          {NAV.map((item) => (
            <div key={item.to}>
              {item.dividerBefore ? <div className={styles.divider} /> : null}
              <NavLink
                to={item.to}
                className={({ isActive }) => `${styles.navBtn} ${isActive ? styles.active : ""}`}
              >
                <span>{item.icon}</span>
                {t(language, item.key)}
              </NavLink>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}
