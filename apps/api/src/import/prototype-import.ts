import { codeCategory } from "@tactiscope/shared";
import { defaultPitch } from "@tactiscope/tactics-core";

export interface PrototypeProject {
  id?: string;
  name?: string;
  competition?: string;
  date?: string;
  venue?: string;
  score?: string;
  team1Name?: string;
  team2Name?: string;
  duration?: number;
  preRoll?: number;
  postRoll?: number;
  codes?: Array<{ id?: string; name: string; hotkey?: string; color?: string; category?: string }>;
  players?: Array<{ id?: string; name: string; number: number; position?: string; team?: string }>;
  actions?: Array<{
    id?: string;
    type: string;
    team?: string;
    rating?: string;
    start: number;
    end: number;
    note?: string;
    generalLabels?: string[];
    actionLabels?: string[];
    players?: string[];
  }>;
  pitch?: unknown;
  reportData?: unknown;
}

export function parsePrototypeJson(raw: unknown): PrototypeProject {
  if (!raw || typeof raw !== "object") throw new Error("Prototype project JSON must be an object");
  return raw as PrototypeProject;
}

export function parsePrototypeCsv(csv: string) {
  const lines = csv.trim().split(/\r?\n/);
  const header = (lines.shift() || "").split(",").map((h) => h.replace(/^"|"$/g, "").trim());
  return lines.filter(Boolean).map((line) => {
    const cols = line.split(",").map((c) => c.replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    header.forEach((key, i) => {
      row[key] = cols[i] || "";
    });
    return {
      type: row.type || row.action || "Action",
      team: row.team || "team1",
      start: Number(row.start || 0),
      end: Number(row.end || 0),
      rating: row.rating || "",
      note: row.note || "",
    };
  });
}

export function parsePrototypeXml(xml: string) {
  const actions: PrototypeProject["actions"] = [];
  const actionRe = /<action\b([^>]*)>([\s\S]*?)<\/action>/gi;
  let match: RegExpExecArray | null;
  while ((match = actionRe.exec(xml))) {
    const attrs = match[1] || "";
    const body = match[2] || "";
    const attr = (name: string) => {
      const found = attrs.match(new RegExp(`${name}="([^"]*)"`));
      return found?.[1] || "";
    };
    const note = body.match(/<note>([\s\S]*?)<\/note>/i)?.[1] || "";
    const players = [...body.matchAll(/<player>([\s\S]*?)<\/player>/gi)].map((row) => row[1] || "");
    const labels = [...body.matchAll(/<label>([\s\S]*?)<\/label>/gi)].map((row) => row[1] || "");
    actions.push({
      type: attr("type") || "Action",
      team: attr("team") || "team1",
      start: Number(attr("start") || 0),
      end: Number(attr("end") || 0),
      rating: attr("rating") || "",
      note,
      generalLabels: labels,
      actionLabels: [],
      players,
    });
  }
  const project = xml.match(/project="([^"]*)"/)?.[1];
  const competition = xml.match(/competition="([^"]*)"/)?.[1];
  return { name: project || "Imported XML", competition: competition || "", actions };
}

export function normalizeImportedProject(source: PrototypeProject) {
  return {
    name: source.name || "Imported analysis",
    competition: source.competition || "",
    date: source.date || "",
    venue: source.venue || "",
    score: source.score || "",
    team1Name: source.team1Name || "Team 1",
    team2Name: source.team2Name || "Team 2",
    duration: source.duration || 600,
    preRoll: source.preRoll ?? 6,
    postRoll: source.postRoll ?? 8,
    pitch: source.pitch || defaultPitch(),
    reportData: source.reportData ?? null,
    codes: (source.codes || []).map((code, index) => ({
      sourceId: code.id,
      name: code.name,
      hotkey: code.hotkey || "",
      color: code.color || "#00c853",
      category: codeCategory(code),
      sortOrder: index,
    })),
    players: (source.players || []).map((player) => ({
      sourceId: player.id,
      name: player.name,
      number: player.number,
      position: player.position || "",
      side: player.team === "team2" ? "team2" : "team1",
    })),
    actions: (source.actions || []).map((action) => ({
      sourceId: action.id,
      type: action.type,
      team: action.team || "team1",
      rating: action.rating || "",
      start: action.start,
      end: action.end,
      note: action.note || "",
      generalLabels: action.generalLabels || [],
      actionLabels: action.actionLabels || [],
      playerSourceIds: action.players || [],
    })),
  };
}
