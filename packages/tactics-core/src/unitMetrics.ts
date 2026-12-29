export interface UnitPlayer {
  id: string;
  name?: string;
  number?: number;
  position?: string;
  team?: string;
  x: number;
  y: number;
}

export interface UnitMetricsOptions {
  team?: string;
  opponents?: UnitPlayer[];
  ball?: { x: number; y: number } | null;
  threshold?: number;
  allTeam?: UnitPlayer[];
  pitch?: { length: number; width: number };
}

export interface GapMetric {
  from: UnitPlayer;
  to: UnitPlayer;
  distance: number;
  over: boolean;
  stagger: number;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function convexHull(pts: UnitPlayer[]): UnitPlayer[] {
  const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const cross = (o: UnitPlayer, a: UnitPlayer, b: UnitPlayer) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: UnitPlayer[] = [];
  const upper: UnitPlayer[] = [];
  for (const pt of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, pt) <= 0) {
      lower.pop();
    }
    lower.push(pt);
  }
  for (let i = p.length - 1; i >= 0; i--) {
    const pt = p[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, pt) <= 0) {
      upper.pop();
    }
    upper.push(pt);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

export function polygonArea(pts: Array<{ x: number; y: number }>): number {
  if (!pts || pts.length < 3) return 0;
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a / 2);
}

export function computeUnitMetrics(pts: UnitPlayer[], opts: UnitMetricsOptions = {}) {
  const team = opts.team || pts[0]?.team || "team1";
  const threshold = opts.threshold != null ? opts.threshold : 12;
  const PL = opts.pitch?.length || 105;
  const PW = opts.pitch?.width || 68;
  const depthOf = (p: UnitPlayer) => (team === "team1" ? p.x : PL - p.x);
  const sorted = pts.slice().sort((a, b) => a.y - b.y);
  const n = sorted.length;
  const centroid = n
    ? {
        x: sorted.reduce((s, p) => s + p.x, 0) / n,
        y: sorted.reduce((s, p) => s + p.y, 0) / n,
      }
    : { x: 0, y: 0 };
  const lineHeight = n ? sorted.reduce((s, p) => s + depthOf(p), 0) / n : 0;
  const width = n ? Math.max(...sorted.map((p) => p.y)) - Math.min(...sorted.map((p) => p.y)) : 0;
  const depth = n ? Math.max(...sorted.map((p) => p.x)) - Math.min(...sorted.map((p) => p.x)) : 0;
  const hull = convexHull(sorted);
  const area = polygonArea(hull);
  const gaps: GapMetric[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = sorted[i]!;
    const b = sorted[i + 1]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    gaps.push({
      from: a,
      to: b,
      distance: d,
      over: d > threshold,
      stagger: Math.abs(depthOf(b) - depthOf(a)),
    });
  }
  const biggestGap = gaps.length
    ? gaps.reduce((m, g) => (g.distance > m.distance ? g : m))
    : null;
  const stagger = gaps.length ? Math.max(...gaps.map((g) => g.stagger)) : 0;
  const depths = sorted.map(depthOf);
  const meanD = n ? depths.reduce((s, v) => s + v, 0) / n : 0;
  const stdD = n ? Math.sqrt(depths.reduce((s, v) => s + (v - meanD) * (v - meanD), 0) / n) : 0;
  const straightness = Math.round(clamp(100 - stdD * 8, 0, 100));
  const defs = (opts.allTeam || pts).filter((p) => /(CB|LB|RB|DF|WB)/i.test(p.position || ""));
  const offPool =
    sorted.some((p) => /(CB|LB|RB|DF|WB)/i.test(p.position || "")) && sorted.length >= 2
      ? sorted
      : defs.length
        ? defs
        : sorted;
  const byDepth = offPool.slice().sort((a, b) => depthOf(a) - depthOf(b));
  const offsidePlayer = byDepth.length >= 2 ? byDepth[1]! : (byDepth[0] ?? null);
  const offside = offsidePlayer
    ? { player: offsidePlayer, fromOwnGoal: depthOf(offsidePlayer), x: offsidePlayer.x }
    : null;
  let nearestLine: {
    name: string;
    distance: number;
    verticalGap: number;
    centroid: { x: number; y: number };
  } | null = null;
  const selIds = new Set(sorted.map((p) => p.id));
  const groups: Array<[string, RegExp]> = [
    ["Defensive line", /(CB|LB|RB|DF|WB)/i],
    ["Midfield line", /(DM|CM|AM|MF)/i],
    ["Forward line", /(ST|FW|LW|RW|CF)/i],
  ];
  groups.forEach(([name, re]) => {
    const members = (opts.allTeam || []).filter((p) => re.test(p.position || "") && !selIds.has(p.id));
    if (!members.length) return;
    const c = {
      x: members.reduce((s, p) => s + p.x, 0) / members.length,
      y: members.reduce((s, p) => s + p.y, 0) / members.length,
    };
    const d = Math.hypot(c.x - centroid.x, c.y - centroid.y);
    if (!nearestLine || d < nearestLine.distance) {
      nearestLine = { name, distance: d, verticalGap: Math.abs(c.x - centroid.x), centroid: c };
    }
  });
  const opps = opts.opponents || [];
  const nearestOpp: Array<{ player: UnitPlayer; opponent: UnitPlayer; distance: number }> = [];
  for (const p of sorted) {
    let best: { player: UnitPlayer; opponent: UnitPlayer; distance: number } | null = null;
    for (const o of opps) {
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (!best || d < best.distance) best = { player: p, opponent: o, distance: d };
    }
    if (best) nearestOpp.push(best);
  }
  const mostIsolated = nearestOpp.length
    ? nearestOpp.reduce((m, r) => (r.distance > m.distance ? r : m))
    : null;
  const closestOpp = nearestOpp.length
    ? nearestOpp.reduce((m, r) => (r.distance < m.distance ? r : m))
    : null;
  const ball = opts.ball || null;
  const restDefence = ball
    ? (opts.allTeam || pts).filter((p) => (team === "team1" ? p.x < ball.x : p.x > ball.x)).length
    : null;
  const blockLabel =
    lineHeight < (25 * PL) / 105 ? "Low block" : lineHeight <= (40 * PL) / 105 ? "Mid block" : "High line";
  const weakSideSpace = ball ? (ball.y < PW / 2 ? PW - centroid.y : centroid.y) : null;
  return {
    team,
    threshold,
    count: n,
    sorted,
    centroid,
    lineHeight,
    width,
    depth,
    area,
    hull,
    gaps,
    biggestGap,
    pitchLength: PL,
    pitchWidth: PW,
    lineHeightPct: PL ? (lineHeight / PL) * 100 : 0,
    widthPct: PW ? (width / PW) * 100 : 0,
    areaPerPlayer: n ? area / n : 0,
    spacePerPlayer: n ? (PL * PW) / n : 0,
    stagger,
    straightness,
    depthStd: stdD,
    offside,
    nearestLine,
    nearestOpp,
    mostIsolated,
    closestOpp,
    spaceBehind: lineHeight,
    blockLabel,
    restDefence,
    weakSideSpace,
    bbox: n
      ? {
          minX: Math.min(...sorted.map((p) => p.x)),
          maxX: Math.max(...sorted.map((p) => p.x)),
          minY: Math.min(...sorted.map((p) => p.y)),
          maxY: Math.max(...sorted.map((p) => p.y)),
        }
      : null,
  };
}
