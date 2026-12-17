import type { Rng } from "../rng.ts";
import type { ButtonConfig, Difficulty, Edgework, StripColor } from "../types.ts";
import { BUTTON_COLORS, BUTTON_LABELS, STRIP_COLORS } from "../types.ts";
import { hasLit } from "../edgework.ts";

export type ButtonDecision = "tap" | "hold";

export interface ButtonRule {
  text: string;
  apply: (button: ButtonConfig, edge: Edgework) => ButtonDecision | null;
}

export const BUTTON_RULES_SIMPLE: readonly ButtonRule[] = [
  {
    text: "Si el botón es azul y la etiqueta dice Abortar, mantenlo presionado.",
    apply: (button) => (button.color === "blue" && button.label === "Abortar" ? "hold" : null),
  },
  {
    text: "Si hay más de una batería y la etiqueta dice Detonar, púlsalo y suéltalo enseguida.",
    apply: (button, edge) => (edge.batteries > 1 && button.label === "Detonar" ? "tap" : null),
  },
  {
    text: "Si ninguna regla anterior aplica, mantenlo presionado.",
    apply: () => "hold",
  },
];

export const BUTTON_RULES_STANDARD: readonly ButtonRule[] = [
  {
    text: "Si el botón es azul y la etiqueta dice Abortar, mantenlo presionado.",
    apply: (button) => (button.color === "blue" && button.label === "Abortar" ? "hold" : null),
  },
  {
    text: "Si hay más de una batería y la etiqueta dice Detonar, púlsalo y suéltalo enseguida.",
    apply: (button, edge) => (edge.batteries > 1 && button.label === "Detonar" ? "tap" : null),
  },
  {
    text: "Si el botón es blanco y hay un indicador CAR encendido, mantenlo presionado.",
    apply: (button, edge) => (button.color === "white" && hasLit(edge, "CAR") ? "hold" : null),
  },
  {
    text: "Si hay más de dos baterías y hay un indicador FRK encendido, púlsalo y suéltalo enseguida.",
    apply: (_button, edge) => (edge.batteries > 2 && hasLit(edge, "FRK") ? "tap" : null),
  },
  {
    text: "Si el botón es amarillo, mantenlo presionado.",
    apply: (button) => (button.color === "yellow" ? "hold" : null),
  },
  {
    text: "Si el botón es rojo y la etiqueta dice Presionar, púlsalo y suéltalo enseguida.",
    apply: (button) => (button.color === "red" && button.label === "Presionar" ? "tap" : null),
  },
  {
    text: "Si ninguna regla anterior aplica, mantenlo presionado.",
    apply: () => "hold",
  },
];

export const STRIP_DIGITS: Record<StripColor, string> = {
  blue: "4",
  yellow: "5",
  white: "1",
  red: "1",
};

export function rulesForButton(ruleset: ButtonConfig["ruleset"]): readonly ButtonRule[] {
  return ruleset === "simple" ? BUTTON_RULES_SIMPLE : BUTTON_RULES_STANDARD;
}

export function solveButton(config: ButtonConfig, edge: Edgework): { decision: ButtonDecision; digit: string } {
  for (const rule of rulesForButton(config.ruleset)) {
    const decision = rule.apply(config, edge);
    if (!decision) continue;
    return { decision, digit: STRIP_DIGITS[config.strip] };
  }
  return { decision: "hold", digit: STRIP_DIGITS[config.strip] };
}

export function generateButton(rng: Rng, difficulty: Difficulty): ButtonConfig {
  return {
    type: "button",
    color: rng.pick(BUTTON_COLORS),
    label: rng.pick(BUTTON_LABELS),
    strip: rng.pick(STRIP_COLORS),
    ruleset: difficulty === "easy" ? "simple" : "standard",
  };
}
