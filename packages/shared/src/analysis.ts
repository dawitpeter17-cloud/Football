import { z } from "zod";

export const PlaylistSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  name: z.string(),
  itemIds: z.array(z.string()),
});
export type Playlist = z.infer<typeof PlaylistSchema>;

export const UnitSnapshotSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  timestamp: z.number(),
  note: z.string().optional(),
  positions: z.unknown(),
  ghosts: z.unknown().optional(),
  ball: z.unknown().optional(),
  metrics: z.unknown().optional(),
});
export type UnitSnapshot = z.infer<typeof UnitSnapshotSchema>;

export const ReportDataSchema = z.record(z.unknown());
export type ReportData = z.infer<typeof ReportDataSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  citedTimestamps: z.array(z.number()).optional(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const AiJobSchema = z.object({
  id: z.string(),
  type: z.enum(["detect-players", "track", "auto-tag", "calibrate", "chat"]),
  status: z.enum(["queued", "running", "succeeded", "failed", "not_configured"]),
  progress: z.number().min(0).max(100),
  input: z.unknown(),
  output: z.unknown().optional(),
  error: z.string().nullable().optional(),
});
export type AiJob = z.infer<typeof AiJobSchema>;
