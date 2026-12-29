import { describe, expect, it } from "vitest";
import { FOOTBALL_TEMPLATE } from "@tactiscope/shared";
import { defaultPitch } from "@tactiscope/tactics-core";

describe("project defaults", () => {
  it("seeds the 14-code football template and FIFA pitch", () => {
    expect(FOOTBALL_TEMPLATE).toHaveLength(14);
    expect(FOOTBALL_TEMPLATE[0]?.name).toBe("Goal");
    expect(defaultPitch().length).toBe(105);
  });
});
