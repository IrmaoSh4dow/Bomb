import type { Difficulty } from "./types.ts";

export const GENERATOR_VERSION = 1;

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const DIFFICULTY_LETTER: Record<Difficulty, string> = {
  easy: "F",
  normal: "N",
  expert: "X",
};

const LETTER_DIFFICULTY: Record<string, Difficulty> = {
  F: "easy",
  N: "normal",
  X: "expert",
};

export interface ParsedCode {
  version: number;
  difficulty: Difficulty;
  seed: number;
  code: string;
}

export function encodeSeed(seed: number): string {
  let value = seed >>> 0;
  let encoded = "";
  for (let index = 0; index < 7; index += 1) {
    encoded = ALPHABET[value % 32] + encoded;
    value = Math.floor(value / 32);
  }
  return encoded;
}

export function decodeSeed(text: string): number {
  let value = 0;
  for (const character of text) {
    const index = ALPHABET.indexOf(character);
    if (index < 0) throw new Error("Semilla ilegible.");
    value = value * 32 + index;
  }
  return value >>> 0;
}

export function formatCode(difficulty: Difficulty, seed: number): string {
  const body = encodeSeed(seed);
  return `HQR${GENERATOR_VERSION}-${DIFFICULTY_LETTER[difficulty]}-${body.slice(0, 4)}-${body.slice(4)}`;
}

export function parseCode(input: string): ParsedCode | null {
  const cleaned = input
    .toUpperCase()
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0")
    .replace(/U/g, "V")
    .replace(/[^0-9A-Z]/g, "");

  const match = cleaned.match(/^HQR(\d)([FNX])([0-9A-HJKMNP-TV-Z]{7})$/);
  if (!match) return null;

  const version = Number(match[1]);
  const difficulty = LETTER_DIFFICULTY[match[2] ?? ""];
  const seedText = match[3];
  if (!difficulty || !seedText) return null;

  const seed = decodeSeed(seedText);
  return {
    version,
    difficulty,
    seed,
    code: formatCode(difficulty, seed),
  };
}

export function randomSeed(): number {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] ?? 0;
}
