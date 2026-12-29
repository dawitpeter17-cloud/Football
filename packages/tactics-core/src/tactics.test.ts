import { describe, expect, it } from "vitest";
import { applyHomography, computeHomography } from "./homography.js";
import { defaultPitch, pitchFromPreset, scaledMarkings } from "./pitch.js";
import { computeStats } from "./stats.js";
import { deriveReportRows } from "./report.js";
import { computeUnitMetrics, type UnitPlayer } from "./unitMetrics.js";

describe("unit metrics — flat back four on 105x68", () => {
  const backFour: UnitPlayer[] = [
    { id: "lb", name: "LB", position: "LB", team: "team1", x: 22, y: 12 },
    { id: "cb1", name: "CB1", position: "CB", team: "team1", x: 22, y: 25 },
    { id: "cb2", name: "CB2", position: "CB", team: "team1", x: 22, y: 43 },
    { id: "rb", name: "RB", position: "RB", team: "team1", x: 22, y: 56 },
  ];

  it("matches the prototype expectations", () => {
    const metrics = computeUnitMetrics(backFour, {
      team: "team1",
      pitch: { length: 105, width: 68 },
      threshold: 12,
    });
    expect(metrics.width).toBe(44);
    expect(metrics.lineHeight).toBe(22);
    expect(metrics.biggestGap?.distance).toBe(18);
    expect(metrics.straightness).toBe(100);
  });
});

describe("homography", () => {
  it("recovers pitch points within 0.01 m", () => {
    const src = [
      { x: 100, y: 80 },
      { x: 540, y: 90 },
      { x: 560, y: 400 },
      { x: 80, y: 390 },
    ];
    const dst = [
      { x: 0, y: 0 },
      { x: 105, y: 0 },
      { x: 105, y: 68 },
      { x: 0, y: 68 },
    ];
    const H = computeHomography(src, dst);
    expect(H).not.toBeNull();
    src.forEach((pt, i) => {
      const mapped = applyHomography(H, pt);
      expect(mapped).not.toBeNull();
      expect(Math.abs(mapped!.x - dst[i]!.x)).toBeLessThan(0.01);
      expect(Math.abs(mapped!.y - dst[i]!.y)).toBeLessThan(0.01);
    });
    const mid = applyHomography(H, { x: 320, y: 240 });
    expect(mid).not.toBeNull();
    const back = computeHomography(dst, src);
    const recovered = applyHomography(back, mid!);
    expect(recovered).not.toBeNull();
    expect(Math.hypot(recovered!.x - 320, recovered!.y - 240)).toBeLessThan(0.01);
  });
});

describe("pitch presets", () => {
  it("defaults to FIFA 105x68 regulation markings", () => {
    const pitch = defaultPitch();
    expect(pitch.length).toBe(105);
    expect(pitch.width).toBe(68);
    expect(pitch.markings.penaltyWidth).toBe(40.32);
  });

  it("scales youth markings from length/105", () => {
    const youth = pitchFromPreset("Youth 11v11 91×55");
    expect(youth.markingsMode).toBe("scaled");
    expect(youth.markings.goalWidth).toBe(scaledMarkings(91).goalWidth);
  });
});

describe("stats and report derivation", () => {
  it("aggregates tags without inventing report numbers", () => {
    const actions = [
      { type: "Goal", team: "team1", rating: "favourite", start: 400, players: ["p1"], generalLabels: ["counter"] },
      { type: "Shot", team: "team1", rating: "", start: 120, players: ["p1"] },
      { type: "Pressing", team: "team2", rating: "good", start: 2800, players: [] },
    ];
    const stats = computeStats(actions, {
      teamName: (team) => (team === "team1" ? "Home" : "Away"),
      playerName: (id) => id,
    });
    expect(stats.total).toBe(3);
    expect(stats.byAction.Goal).toBe(1);
    expect(stats.byTeam.Home).toBe(2);
    expect(stats.byPeriod["Second half (45'+)"]).toBe(1);

    const derived = deriveReportRows({ actions, reportData: null });
    expect(derived.goals).toEqual([1, 0]);
    expect(derived.xg).toEqual(["—", "—"]);
  });
});
