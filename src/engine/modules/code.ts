import { hasVowel, lastDigit } from "../edgework.ts";
import type { Rng } from "../rng.ts";
import type { CodeConfig, Difficulty, Edgework, MarkColor, Seal } from "../types.ts";
import { MARK_COLORS, SEALS } from "../types.ts";

export interface CodeStep {
  text: string;
  applies: (config: CodeConfig, edge: Edgework) => boolean;
  apply: (digits: number[], config: CodeConfig, edge: Edgework) => void;
}

function mod10(value: number): number {
  return ((value % 10) + 10) % 10;
}

const MARK_AND_SEAL: readonly CodeStep[] = [
  {
    text: "Si la marca es roja, suma 1 al primer dígito. Si pasa de 9, vuelve a 0.",
    applies: (config) => config.mark === "red",
    apply: (digits) => {
      digits[0] = mod10((digits[0] ?? 0) + 1);
    },
  },
  {
    text: "Si la marca es azul, suma la cantidad de baterías al segundo dígito y quédate con el último dígito de esa suma.",
    applies: (config) => config.mark === "blue",
    apply: (digits, _config, edge) => {
      digits[1] = mod10((digits[1] ?? 0) + edge.batteries);
    },
  },
  {
    text: "Si la marca es verde, intercambia el primer dígito con el último.",
    applies: (config) => config.mark === "green",
    apply: (digits) => {
      const first = digits[0] ?? 0;
      digits[0] = digits[3] ?? 0;
      digits[3] = first;
    },
  },
  {
    text: "Si la marca es blanca, no cambies nada en este paso.",
    applies: (config) => config.mark === "white",
    apply: () => undefined,
  },
  {
    text: "Si el sello es A y el último dígito del serial es impar, suma 1 al tercer dígito. Si pasa de 9, vuelve a 0.",
    applies: (config, edge) => config.seal === "A" && lastDigit(edge.serial) % 2 === 1,
    apply: (digits) => {
      digits[2] = mod10((digits[2] ?? 0) + 1);
    },
  },
  {
    text: "Si el sello es B y hay al menos un indicador encendido, resta 1 al cuarto dígito. Si es 0, queda en 9.",
    applies: (config, edge) => config.seal === "B" && edge.indicators.some((indicator) => indicator.lit),
    apply: (digits) => {
      digits[3] = mod10((digits[3] ?? 0) - 1);
    },
  },
  {
    text: "Si el sello es C y la carcasa tiene un puerto RJ45, intercambia el segundo dígito con el tercero.",
    applies: (config, edge) => config.seal === "C" && edge.ports.includes("RJ45"),
    apply: (digits) => {
      const second = digits[1] ?? 0;
      digits[1] = digits[2] ?? 0;
      digits[2] = second;
    },
  },
  {
    text: "Si el sello es D, reemplaza el primer dígito por el último dígito del serial.",
    applies: (config) => config.seal === "D",
    apply: (digits, _config, edge) => {
      digits[0] = lastDigit(edge.serial);
    },
  },
];

const BATTERY_STEP: CodeStep = {
  text: "Si hay más de 3 baterías, suma 1 a cada uno de los cuatro dígitos. Si alguno pasa de 9, vuelve a 0.",
  applies: (_config, edge) => edge.batteries > 3,
  apply: (digits) => {
    for (let index = 0; index < digits.length; index += 1) {
      digits[index] = mod10((digits[index] ?? 0) + 1);
    }
  },
};

const REVERSE_STEP: CodeStep = {
  text: "Si el serial contiene una vocal y la marca no es blanca, invierte el orden de los cuatro dígitos.",
  applies: (config, edge) => hasVowel(edge.serial) && config.mark !== "white",
  apply: (digits) => {
    digits.reverse();
  },
};

export function codeSteps(complexity: CodeConfig["complexity"]): readonly CodeStep[] {
  if (complexity === "simple") return MARK_AND_SEAL;
  if (complexity === "standard") return [...MARK_AND_SEAL, BATTERY_STEP];
  return [...MARK_AND_SEAL, BATTERY_STEP, REVERSE_STEP];
}

export function solveCode(config: CodeConfig, edge: Edgework): string {
  const digits = [...config.digits];
  for (const step of codeSteps(config.complexity)) {
    if (step.applies(config, edge)) step.apply(digits, config, edge);
  }
  return digits.join("");
}

export function generateCode(rng: Rng, difficulty: Difficulty): CodeConfig {
  const complexity = difficulty === "easy" ? "simple" : difficulty === "normal" ? "standard" : "advanced";
  const seals: readonly Seal[] = difficulty === "easy" ? ["A", "B"] : SEALS;
  const digits: [number, number, number, number] = [rng.int(10), rng.int(10), rng.int(10), rng.int(10)];
  return {
    type: "code",
    digits,
    mark: rng.pick(MARK_COLORS) as MarkColor,
    seal: rng.pick(seals),
    complexity,
  };
}
