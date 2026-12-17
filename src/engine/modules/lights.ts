import { hasVowel } from "../edgework.ts";
import type { Rng } from "../rng.ts";
import type { Difficulty, Edgework, LightColor, LightsConfig } from "../types.ts";
import { LIGHT_COLORS } from "../types.ts";

export type LightRow = Record<LightColor, LightColor>;

export const LIGHT_TABLE: { vowel: readonly LightRow[]; consonant: readonly LightRow[] } = {
  vowel: [
    { red: "blue", blue: "red", green: "yellow", yellow: "green" },
    { red: "yellow", blue: "green", green: "blue", yellow: "red" },
    { red: "green", blue: "red", green: "yellow", yellow: "blue" },
  ],
  consonant: [
    { red: "blue", blue: "yellow", green: "green", yellow: "red" },
    { red: "red", blue: "blue", green: "yellow", yellow: "green" },
    { red: "yellow", blue: "green", green: "blue", yellow: "red" },
  ],
};

export function strikeBand(strikes: number): 0 | 1 | 2 {
  if (strikes <= 0) return 0;
  if (strikes === 1) return 1;
  return 2;
}

export function translateLight(color: LightColor, edge: Edgework, strikes: number): LightColor {
  const table = hasVowel(edge.serial) ? LIGHT_TABLE.vowel : LIGHT_TABLE.consonant;
  return table[strikeBand(strikes)][color];
}

export function solveLights(sequence: readonly LightColor[], edge: Edgework, strikes: number): LightColor[] {
  return sequence.map((color) => translateLight(color, edge, strikes));
}

export function generateLights(rng: Rng, difficulty: Difficulty): LightsConfig {
  const length = difficulty === "easy" ? 3 : difficulty === "normal" ? 4 : 5;
  return {
    type: "lights",
    sequence: Array.from({ length }, () => rng.pick(LIGHT_COLORS)),
  };
}
