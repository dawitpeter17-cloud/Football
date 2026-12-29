import type { PitchMarkings, PitchSettings } from "@tactiscope/shared";

export const REG_MARKINGS: PitchMarkings = {
  penaltyDepth: 16.5,
  penaltyWidth: 40.32,
  goalAreaDepth: 5.5,
  goalAreaWidth: 18.32,
  penaltySpot: 11,
  centreRadius: 9.15,
  goalWidth: 7.32,
};

export const FUTSAL_MARKINGS: PitchMarkings = {
  penaltyDepth: 6,
  penaltyWidth: 12,
  goalAreaDepth: 0,
  goalAreaWidth: 0,
  penaltySpot: 6,
  centreRadius: 3,
  goalWidth: 3,
};

export interface PitchPreset {
  name: string;
  length: number;
  width: number;
  markingsMode: "regulation" | "scaled";
  markings?: PitchMarkings;
}

export const PITCH_PRESETS: PitchPreset[] = [
  { name: "FIFA 105×68", length: 105, width: 68, markingsMode: "regulation" },
  { name: "International 100×64", length: 100, width: 64, markingsMode: "regulation" },
  { name: "International 110×75", length: 110, width: 75, markingsMode: "regulation" },
  { name: "Senior 100×64", length: 100, width: 64, markingsMode: "regulation" },
  { name: "Youth 11v11 91×55", length: 91, width: 55, markingsMode: "scaled" },
  { name: "Youth 82×50", length: 82, width: 50, markingsMode: "scaled" },
  { name: "9v9 73×46", length: 73, width: 46, markingsMode: "scaled" },
  { name: "7v7 55×37", length: 55, width: 37, markingsMode: "scaled" },
  { name: "5v5 37×27", length: 37, width: 27, markingsMode: "scaled" },
  { name: "Futsal 40×20", length: 40, width: 20, markingsMode: "scaled", markings: FUTSAL_MARKINGS },
  { name: "Custom", length: 105, width: 68, markingsMode: "regulation" },
];

export function scaledMarkings(length: number): PitchMarkings {
  const k = (length || 105) / 105;
  const out = { ...REG_MARKINGS };
  (Object.keys(REG_MARKINGS) as Array<keyof PitchMarkings>).forEach((key) => {
    out[key] = Math.round(REG_MARKINGS[key] * k * 100) / 100;
  });
  return out;
}

export function pitchFromPreset(name: string): PitchSettings {
  const preset = PITCH_PRESETS.find((item) => item.name === name) ?? PITCH_PRESETS[0]!;
  return {
    preset: preset.name,
    length: preset.length,
    width: preset.width,
    units: "m",
    markingsMode: preset.markingsMode,
    markings: {
      ...(preset.markings ??
        (preset.markingsMode === "scaled" ? scaledMarkings(preset.length) : REG_MARKINGS)),
    },
  };
}

export function defaultPitch(): PitchSettings {
  return pitchFromPreset("FIFA 105×68");
}

export function pitchWarnings(pitch: PitchSettings): string[] {
  const warnings: string[] = [];
  if (pitch.length <= pitch.width) warnings.push("Length should be greater than width.");
  const small = /Youth|9v9|7v7|5v5|Futsal/.test(pitch.preset || "");
  if (!small && (pitch.length < 90 || pitch.length > 120 || pitch.width < 45 || pitch.width > 90)) {
    warnings.push(
      "Outside IFAB Law 1 range for 11v11 (90–120 × 45–90 m) — allowed, but check this is intended.",
    );
  }
  return warnings;
}
