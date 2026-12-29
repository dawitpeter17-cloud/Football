import { z } from "zod";

export const RoleSchema = z.enum(["admin", "analyst", "coach", "viewer"]);
export type Role = z.infer<typeof RoleSchema>;

export const PlanSchema = z.enum(["basic", "pro", "elite"]);
export type Plan = z.infer<typeof PlanSchema>;

export const PLAN_FEATURES = {
  basic: ["tagging", "drawing", "export-csv"],
  pro: ["tagging", "drawing", "export-csv", "playlists", "unit-lab", "reports"],
  elite: [
    "tagging",
    "drawing",
    "export-csv",
    "playlists",
    "unit-lab",
    "reports",
    "live",
    "ai-jobs",
    "chat",
  ],
} as const;
