import type { Rng } from "./rng.ts";
import { INDICATORS, PORTS, type Difficulty, type Edgework, type IndicatorLabel, type Port } from "./types.ts";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function lastDigit(serial: string): number {
  const digits = serial.replace(/\D/g, "");
  return Number(digits[digits.length - 1] ?? "0");
}

export function hasVowel(serial: string): boolean {
  return /[AEIOU]/.test(serial);
}

export function hasLit(edge: Edgework, label: IndicatorLabel): boolean {
  return edge.indicators.some((indicator) => indicator.lit && indicator.label === label);
}

export function generateEdgework(rng: Rng, difficulty: Difficulty): Edgework {
  const serial = [
    rng.pick(LETTERS.split("")),
    rng.pick(LETTERS.split("")),
    String(rng.int(10)),
    rng.pick(LETTERS.split("")),
    String(rng.int(10)),
    String(rng.int(10)),
  ].join("");

  const batteries =
    difficulty === "easy" ? rng.intRange(0, 2) : difficulty === "normal" ? rng.intRange(1, 4) : rng.intRange(2, 6);

  const indicatorCount =
    difficulty === "easy" ? rng.intRange(0, 1) : difficulty === "normal" ? rng.intRange(1, 2) : rng.intRange(2, 3);

  const indicators = rng
    .shuffle([...INDICATORS])
    .slice(0, indicatorCount)
    .map((label) => ({ label, lit: rng.chance(0.55) }));

  const portCount =
    difficulty === "easy" ? rng.intRange(0, 1) : difficulty === "normal" ? rng.intRange(0, 2) : rng.intRange(1, 3);

  const ports = rng.shuffle([...PORTS]).slice(0, portCount) as Port[];

  return { serial, batteries, indicators, ports };
}
