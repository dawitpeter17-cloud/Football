export interface StatsAction {
  type: string;
  team: string;
  rating?: string;
  start: number;
  generalLabels?: string[];
  actionLabels?: string[];
  players?: string[];
}

export interface StatsResult {
  total: number;
  byAction: Record<string, number>;
  byTeam: Record<string, number>;
  byRating: Record<string, number>;
  byLabel: Record<string, number>;
  byPlayer: Record<string, number>;
  byPeriod: Record<string, number>;
}

function countBy(actions: StatsAction[], keysOf: (action: StatsAction) => string | string[]): Record<string, number> {
  const map: Record<string, number> = {};
  actions.forEach((action) => {
    const keys = keysOf(action);
    (Array.isArray(keys) ? keys : [keys]).forEach((key) => {
      if (!key) return;
      map[key] = (map[key] || 0) + 1;
    });
  });
  return map;
}

export function computeStats(
  actions: StatsAction[],
  names: {
    teamName?: (team: string) => string;
    playerName?: (id: string) => string;
  } = {},
): StatsResult {
  const teamName = names.teamName ?? ((team: string) => team);
  const playerName = names.playerName ?? ((id: string) => id);
  return {
    total: actions.length,
    byAction: countBy(actions, (a) => a.type),
    byTeam: countBy(actions, (a) => teamName(a.team)),
    byRating: countBy(actions, (a) => a.rating || "unrated"),
    byLabel: countBy(actions, (a) => [...(a.generalLabels || []), ...(a.actionLabels || [])]),
    byPlayer: countBy(actions, (a) => (a.players || []).map(playerName)),
    byPeriod: countBy(actions, (a) => (a.start < 2700 ? "First half (0–45')" : "Second half (45'+)")),
  };
}
