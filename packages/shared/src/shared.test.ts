import { describe, expect, it } from "vitest";
import { CreateProjectSchema, LoginSchema, codeCategory } from "./index.js";

describe("shared contracts", () => {
  it("validates login and project payloads", () => {
    expect(LoginSchema.parse({ email: "a@b.co", password: "12345678" }).email).toBe("a@b.co");
    expect(CreateProjectSchema.parse({ name: "Match" }).name).toBe("Match");
  });

  it("keeps prototype code categories", () => {
    expect(codeCategory({ name: "Goal" })).toBe("attacking");
    expect(codeCategory({ name: "Pressing" })).toBe("defending");
    expect(codeCategory({ name: "Transition" })).toBe("other");
  });
});
