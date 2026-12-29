import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  normalizeImportedProject,
  parsePrototypeCsv,
  parsePrototypeJson,
  parsePrototypeXml,
} from "./prototype-import.js";

describe("prototype importer", () => {
  it("reads the demo project JSON", () => {
    const raw = JSON.parse(
      readFileSync(resolve(__dirname, "../../../../legacy/app/data/projects/3madud30al6t.json"), "utf8"),
    );
    const normalized = normalizeImportedProject(parsePrototypeJson(raw));
    expect(normalized.name).toContain("TactiScope FC");
    expect(normalized.players.length).toBeGreaterThan(10);
    expect(normalized.actions.length).toBe(9);
    expect(normalized.codes.length).toBe(14);
  });

  it("parses a tagging CSV row", () => {
    const rows = parsePrototypeCsv('type,team,start,end,rating,note\nGoal,team1,10,20,favourite,Finish');
    expect(rows[0]?.type).toBe("Goal");
    expect(rows[0]?.start).toBe(10);
  });

  it("parses prototype XML actions", () => {
    const parsed = parsePrototypeXml(`<?xml version="1.0"?>
<analysis project="Demo" competition="League">
  <action type="Goal" team="team1" start="399" end="413" rating="favourite">
    <player>D. Striker</player>
    <label>counter</label>
    <note>Finish</note>
  </action>
</analysis>`);
    expect(parsed.actions?.[0]?.type).toBe("Goal");
    expect(parsed.actions?.[0]?.start).toBe(399);
  });
});
