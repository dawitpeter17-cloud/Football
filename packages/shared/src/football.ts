import type { CodeButton, CodeCategory } from "./tagging.js";

export const FOOTBALL_TEMPLATE: Array<Pick<CodeButton, "name" | "hotkey" | "color"> & { category: CodeCategory }> = [
  { name: "Goal", hotkey: "g", color: "#22c55e", category: "attacking" },
  { name: "Chance", hotkey: "c", color: "#38bdf8", category: "attacking" },
  { name: "Shot", hotkey: "s", color: "#f59e0b", category: "attacking" },
  { name: "Set Piece", hotkey: "e", color: "#ef4444", category: "attacking" },
  { name: "Pressing", hotkey: "p", color: "#a78bfa", category: "defending" },
  { name: "Build-up", hotkey: "b", color: "#f472b6", category: "attacking" },
  { name: "Transition", hotkey: "t", color: "#facc15", category: "other" },
  { name: "Defensive Action", hotkey: "d", color: "#34d399", category: "defending" },
  { name: "Foul", hotkey: "f", color: "#fb923c", category: "defending" },
  { name: "Card", hotkey: "k", color: "#60a5fa", category: "defending" },
  { name: "Cross", hotkey: "x", color: "#22c55e", category: "attacking" },
  { name: "Through Ball", hotkey: "u", color: "#38bdf8", category: "attacking" },
  { name: "Counter Attack", hotkey: "a", color: "#f59e0b", category: "attacking" },
  { name: "Mistake", hotkey: "m", color: "#ef4444", category: "defending" },
];

export function codeCategory(code: { name?: string; category?: string }): CodeCategory {
  if (code.category === "attacking" || code.category === "defending" || code.category === "other") {
    return code.category;
  }
  const n = (code.name || "").toLowerCase();
  if (/goal|chance|shot|cross|through|counter|build|set piece|attack/.test(n)) return "attacking";
  if (/press|defen|foul|card|mistake|tackle|block/.test(n)) return "defending";
  return "other";
}
