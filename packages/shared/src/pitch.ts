import { z } from "zod";

export const PitchMarkingsSchema = z.object({
  penaltyDepth: z.number().nonnegative(),
  penaltyWidth: z.number().nonnegative(),
  goalAreaDepth: z.number().nonnegative(),
  goalAreaWidth: z.number().nonnegative(),
  penaltySpot: z.number().nonnegative(),
  centreRadius: z.number().nonnegative(),
  goalWidth: z.number().nonnegative(),
});
export type PitchMarkings = z.infer<typeof PitchMarkingsSchema>;

export const PitchSettingsSchema = z.object({
  preset: z.string(),
  length: z.number().positive(),
  width: z.number().positive(),
  units: z.enum(["m", "yd"]),
  markingsMode: z.enum(["regulation", "scaled"]),
  markings: PitchMarkingsSchema,
});
export type PitchSettings = z.infer<typeof PitchSettingsSchema>;
