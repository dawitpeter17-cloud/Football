import { z } from "zod";
import { PitchSettingsSchema } from "./pitch.js";

export const TeamSideSchema = z.enum(["team1", "team2", "neutral"]);
export type TeamSide = z.infer<typeof TeamSideSchema>;

export const ProjectSchema = z.object({
  id: z.string(),
  organisationId: z.string(),
  name: z.string(),
  competition: z.string().optional().default(""),
  date: z.string().optional().default(""),
  venue: z.string().optional().default(""),
  score: z.string().optional().default(""),
  kickoff: z.string().optional().default(""),
  period: z.string().optional().default("Full match"),
  team1Name: z.string().optional().default("Team 1"),
  team2Name: z.string().optional().default("Team 2"),
  formation1: z.string().optional().default(""),
  formation2: z.string().optional().default(""),
  duration: z.number().nonnegative().default(600),
  preRoll: z.number().nonnegative().default(6),
  postRoll: z.number().nonnegative().default(8),
  pitch: PitchSettingsSchema,
  reportData: z.unknown().nullable().optional(),
  reportNotes: z.string().optional().default(""),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type Project = z.infer<typeof ProjectSchema>;

export const CreateProjectSchema = z.object({
  name: z.string().min(1),
  team1Name: z.string().optional(),
  team2Name: z.string().optional(),
  competition: z.string().optional(),
  date: z.string().optional(),
});
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
