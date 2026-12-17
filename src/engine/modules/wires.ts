import type { Rng } from "../rng.ts";
import type { Difficulty, WireColor, WiresConfig } from "../types.ts";
import { WIRE_COLORS } from "../types.ts";

export interface WireRule {
  text: string;
  when: (wires: readonly WireColor[], oddSerial: boolean) => boolean;
  cut: (wires: readonly WireColor[]) => number;
}

function count(wires: readonly WireColor[], color: WireColor): number {
  return wires.filter((wire) => wire === color).length;
}

function lastIndex(wires: readonly WireColor[], color: WireColor): number {
  for (let index = wires.length - 1; index >= 0; index -= 1) {
    if (wires[index] === color) return index;
  }
  return -1;
}

export const WIRE_RULES: Record<3 | 4 | 5 | 6, readonly WireRule[]> = {
  3: [
    {
      text: "Si no hay cables rojos, corta el segundo.",
      when: (wires) => count(wires, "red") === 0,
      cut: () => 1,
    },
    {
      text: "Si el último cable es blanco, corta el último.",
      when: (wires) => wires[wires.length - 1] === "white",
      cut: (wires) => wires.length - 1,
    },
    {
      text: "Si hay más de un cable azul, corta el último azul.",
      when: (wires) => count(wires, "blue") > 1,
      cut: (wires) => lastIndex(wires, "blue"),
    },
    {
      text: "Corta el último cable.",
      when: () => true,
      cut: (wires) => wires.length - 1,
    },
  ],
  4: [
    {
      text: "Si hay más de un cable rojo y el último dígito del serial es impar, corta el último rojo.",
      when: (wires, oddSerial) => count(wires, "red") > 1 && oddSerial,
      cut: (wires) => lastIndex(wires, "red"),
    },
    {
      text: "Si el último cable es amarillo y no hay cables rojos, corta el primero.",
      when: (wires) => wires[wires.length - 1] === "yellow" && count(wires, "red") === 0,
      cut: () => 0,
    },
    {
      text: "Si hay exactamente un cable azul, corta el primero.",
      when: (wires) => count(wires, "blue") === 1,
      cut: () => 0,
    },
    {
      text: "Si hay más de un cable amarillo, corta el último amarillo.",
      when: (wires) => count(wires, "yellow") > 1,
      cut: (wires) => lastIndex(wires, "yellow"),
    },
    {
      text: "Corta el segundo cable.",
      when: () => true,
      cut: () => 1,
    },
  ],
  5: [
    {
      text: "Si el último cable es negro y el último dígito del serial es impar, corta el cuarto.",
      when: (wires, oddSerial) => wires[wires.length - 1] === "black" && oddSerial,
      cut: () => 3,
    },
    {
      text: "Si hay exactamente un cable rojo y más de un cable amarillo, corta el primero.",
      when: (wires) => count(wires, "red") === 1 && count(wires, "yellow") > 1,
      cut: () => 0,
    },
    {
      text: "Si no hay cables negros, corta el segundo.",
      when: (wires) => count(wires, "black") === 0,
      cut: () => 1,
    },
    {
      text: "Corta el primer cable.",
      when: () => true,
      cut: () => 0,
    },
  ],
  6: [
    {
      text: "Si no hay cables amarillos y el último dígito del serial es impar, corta el tercero.",
      when: (wires, oddSerial) => count(wires, "yellow") === 0 && oddSerial,
      cut: () => 2,
    },
    {
      text: "Si hay exactamente un cable amarillo y más de un cable blanco, corta el cuarto.",
      when: (wires) => count(wires, "yellow") === 1 && count(wires, "white") > 1,
      cut: () => 3,
    },
    {
      text: "Si no hay cables rojos, corta el último.",
      when: (wires) => count(wires, "red") === 0,
      cut: (wires) => wires.length - 1,
    },
    {
      text: "Corta el cuarto cable.",
      when: () => true,
      cut: () => 3,
    },
  ],
};

export function generateWires(rng: Rng, difficulty: Difficulty): WiresConfig {
  const count =
    difficulty === "easy" ? rng.intRange(3, 4) : difficulty === "normal" ? rng.intRange(3, 5) : rng.intRange(4, 6);
  return {
    type: "wires",
    wires: Array.from({ length: count }, () => rng.pick(WIRE_COLORS)),
  };
}

export function solveWires(wires: readonly WireColor[], oddSerial: boolean): number {
  const rules = WIRE_RULES[wires.length as 3 | 4 | 5 | 6];
  if (!rules) throw new Error("Cantidad de cables no cubierta por el manual.");
  for (const rule of rules) {
    if (!rule.when(wires, oddSerial)) continue;
    const index = rule.cut(wires);
    if (index < 0 || index >= wires.length) throw new Error("La regla de cables no señala un cable.");
    return index;
  }
  throw new Error("Ninguna regla de cables aplicó.");
}
