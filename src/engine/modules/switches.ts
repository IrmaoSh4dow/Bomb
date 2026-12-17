import type { Rng } from "../rng.ts";
import type { Difficulty, Edgework, SwitchesConfig } from "../types.ts";
import { hasLit, hasVowel, lastDigit } from "../edgework.ts";

export interface SwitchRule {
  text: string;
  up: (edge: Edgework, previous: readonly boolean[]) => boolean;
}

export const SWITCH_RULES: readonly SwitchRule[] = [
  {
    text: "ARRIBA si la cantidad de baterías es par. Cero cuenta como par.",
    up: (edge) => edge.batteries % 2 === 0,
  },
  {
    text: "ARRIBA si el serial contiene una vocal: A, E, I, O o U.",
    up: (edge) => hasVowel(edge.serial),
  },
  {
    text: "ARRIBA si hay al menos un indicador encendido.",
    up: (edge) => edge.indicators.some((indicator) => indicator.lit),
  },
  {
    text: "ARRIBA si el último dígito del serial es 5 o mayor.",
    up: (edge) => lastDigit(edge.serial) >= 5,
  },
  {
    text: "ARRIBA si la carcasa tiene al menos un puerto.",
    up: (edge) => edge.ports.length > 0,
  },
  {
    text: "ARRIBA si el interruptor 1 quedó ABAJO.",
    up: (_edge, previous) => previous[0] === false,
  },
  {
    text: "ARRIBA si, entre los interruptores 1 a 4, hay una cantidad impar en ARRIBA.",
    up: (_edge, previous) => previous.slice(0, 4).filter(Boolean).length % 2 === 1,
  },
  {
    text: "ARRIBA si hay un indicador FRK encendido, o si no hay baterías.",
    up: (edge) => hasLit(edge, "FRK") || edge.batteries === 0,
  },
];

export function solveSwitches(config: SwitchesConfig, edge: Edgework): boolean[] {
  const result: boolean[] = [];
  for (let index = 0; index < config.count; index += 1) {
    const rule = SWITCH_RULES[index];
    if (!rule) throw new Error("Hay un interruptor sin regla.");
    result.push(rule.up(edge, result));
  }
  return result;
}

export function generateSwitches(rng: Rng, difficulty: Difficulty, edge: Edgework): SwitchesConfig {
  const count = difficulty === "easy" ? rng.intRange(4, 5) : difficulty === "normal" ? rng.intRange(6, 7) : 8;
  const solution = solveSwitches({ type: "switches", count, initial: [] }, edge);
  const initial = Array.from({ length: count }, () => rng.chance(0.5));
  if (initial.every((value, index) => value === solution[index])) initial[0] = !initial[0];
  return { type: "switches", count, initial };
}
