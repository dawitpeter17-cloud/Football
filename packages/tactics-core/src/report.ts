export interface ReportProject {
  team1Name?: string;
  team2Name?: string;
  score?: string;
  competition?: string;
  date?: string;
  venue?: string;
  kickoff?: string;
  actions?: Array<{ type: string; team: string }>;
  reportData?: {
    meta?: Record<string, string>;
    possession?: { team1?: number; contested?: number; team2?: number };
    stats?: Record<string, unknown>;
  } | null;
}

export type ReportPair = [string | number, string | number];

const DASH = "—";

function count(actions: Array<{ type: string; team: string }>, team: string, types: string[]): number {
  return actions.filter((a) => a.team === team && types.includes(a.type)).length;
}

function pair(
  stats: Record<string, unknown>,
  key: string,
  derived: ReportPair | null,
): ReportPair {
  const value = stats[key];
  if (Array.isArray(value)) return [value[0] ?? DASH, value[1] ?? DASH] as ReportPair;
  if (value && typeof value === "object") {
    const obj = value as { team1?: string | number; team2?: string | number };
    return [obj.team1 ?? DASH, obj.team2 ?? DASH];
  }
  if (derived) return derived;
  return [DASH, DASH];
}

/** Derive report rows from reportData, falling back to tags. Never invents numbers. */
export function deriveReportRows(project: ReportProject) {
  const actions = project.actions || [];
  const stats = (project.reportData?.stats || {}) as Record<string, unknown>;
  const anyTags = actions.length > 0;
  const derivedGoals: ReportPair = [count(actions, "team1", ["Goal"]), count(actions, "team2", ["Goal"])];
  return {
    goals: pair(stats, "goals", anyTags ? derivedGoals : null),
    xg: pair(stats, "xg", null),
    attempts: pair(
      stats,
      "attempts",
      anyTags
        ? [count(actions, "team1", ["Shot", "Chance"]), count(actions, "team2", ["Shot", "Chance"])]
        : null,
    ),
    crosses: pair(
      stats,
      "crosses",
      anyTags ? [count(actions, "team1", ["Cross"]), count(actions, "team2", ["Cross"])] : null,
    ),
    pressures: pair(
      stats,
      "pressures",
      anyTags ? [count(actions, "team1", ["Pressing"]), count(actions, "team2", ["Pressing"])] : null,
    ),
    possession: project.reportData?.possession ?? null,
  };
}

export const SAMPLE_REPORT_DATA = {
  meta: {
    team1Name: "Brazil",
    team2Name: "Morocco",
    score: "1 - 1",
    competition: "Group C · Match 7",
    date: "13 June 2026",
    venue: "New York/New Jersey Stadium",
    kickoff: "",
  },
  possession: { team1: 46.7, contested: 8.1, team2: 45.2 },
  stats: {
    goals: [1, 1],
    xg: [0.99, 1.33],
    attempts: { team1: "12 (5)", team2: "14 (3)" },
    passes: { team1: "514 (457)", team2: "503 (431)" },
    passCompletion: [89, 86],
    lineBreaksCompleted: [89, 81],
    lineBreaksDefensive: [11, 5],
    finalThirdReceptions: [100, 149],
    crosses: [19, 14],
    ballProgressions: [30, 49],
    pressures: { team1: "315 (54)", team2: "285 (41)" },
    forcedTurnovers: [41, 50],
    secondBalls: [56, 79],
    distanceKm: [113.7, 114.9],
    zone4Km: [6.8, 6.5],
  },
};
