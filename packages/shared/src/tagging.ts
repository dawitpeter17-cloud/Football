import { z } from "zod";
import { TeamSideSchema } from "./project.js";

export const CodeCategorySchema = z.enum(["attacking", "defending", "other"]);
export type CodeCategory = z.infer<typeof CodeCategorySchema>;

export const RatingSchema = z.enum(["", "good", "bad", "favourite"]);
export type Rating = z.infer<typeof RatingSchema>;

export const CodeButtonSchema = z.object({
  id: z.string(),
  name: z.string(),
  hotkey: z.string(),
  color: z.string(),
  category: CodeCategorySchema.optional(),
  preRoll: z.number().optional(),
  postRoll: z.number().optional(),
  recordingMode: z.boolean().optional(),
  visible: z.boolean().optional(),
  sortOrder: z.number().optional(),
});
export type CodeButton = z.infer<typeof CodeButtonSchema>;

export const PlayerSchema = z.object({
  id: z.string(),
  teamId: z.string().optional(),
  team: TeamSideSchema.optional(),
  name: z.string(),
  number: z.number().int(),
  position: z.string(),
  photoKey: z.string().nullable().optional(),
});
export type Player = z.infer<typeof PlayerSchema>;

export const TeamSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  side: z.enum(["team1", "team2"]),
  name: z.string(),
  formation: z.string().optional(),
});
export type Team = z.infer<typeof TeamSchema>;

export const TagSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  type: z.string(),
  codeButtonId: z.string().nullable().optional(),
  team: TeamSideSchema,
  rating: RatingSchema,
  start: z.number(),
  end: z.number(),
  note: z.string(),
  generalLabels: z.array(z.string()),
  actionLabels: z.array(z.string()),
  playerIds: z.array(z.string()),
});
export type Tag = z.infer<typeof TagSchema>;

export const CreateTagSchema = z.object({
  type: z.string().min(1),
  team: TeamSideSchema.default("team1"),
  rating: RatingSchema.default(""),
  start: z.number(),
  end: z.number(),
  note: z.string().optional().default(""),
  generalLabels: z.array(z.string()).optional().default([]),
  actionLabels: z.array(z.string()).optional().default([]),
  playerIds: z.array(z.string()).optional().default([]),
  codeButtonId: z.string().optional(),
});
export type CreateTagInput = z.infer<typeof CreateTagSchema>;

export const TemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  codes: z.array(CodeButtonSchema),
});
export type Template = z.infer<typeof TemplateSchema>;
