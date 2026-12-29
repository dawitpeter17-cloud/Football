import { z } from "zod";

export const PointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type Point = z.infer<typeof PointSchema>;

export const DrawingSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  type: z.string(),
  points: z.array(PointSchema),
  color: z.string(),
  size: z.number(),
  text: z.string().optional(),
  time: z.number(),
  duration: z.number(),
  pause: z.number().optional(),
  animate: z.boolean().optional(),
  keyframes: z.array(z.unknown()).optional(),
  zOrder: z.number().optional(),
});
export type Drawing = z.infer<typeof DrawingSchema>;

export const TrackSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  name: z.string(),
  color: z.string(),
  playerId: z.string().nullable().optional(),
  keyframes: z.array(z.unknown()),
  effects: z.record(z.boolean()).optional(),
});
export type Track = z.infer<typeof TrackSchema>;

export const CalibrationSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  name: z.string(),
  method: z.enum(["two-point", "known-marking", "homography"]),
  points: z.unknown(),
  profileName: z.string().optional(),
});
export type Calibration = z.infer<typeof CalibrationSchema>;
