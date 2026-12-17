import type { Rng } from "../rng.ts";
import type { Difficulty, MemoryConfig, MemoryStage } from "../types.ts";

export type MemoryAction =
  | { kind: "position"; index: number }
  | { kind: "label"; label: number }
  | { kind: "positionOfStage"; stage: number }
  | { kind: "labelOfStage"; stage: number };

export const MEMORY_RULES: readonly (readonly MemoryAction[])[] = [
  [
    { kind: "position", index: 1 },
    { kind: "position", index: 1 },
    { kind: "position", index: 2 },
    { kind: "position", index: 3 },
  ],
  [
    { kind: "label", label: 4 },
    { kind: "positionOfStage", stage: 0 },
    { kind: "position", index: 0 },
    { kind: "positionOfStage", stage: 0 },
  ],
  [
    { kind: "labelOfStage", stage: 1 },
    { kind: "labelOfStage", stage: 0 },
    { kind: "position", index: 2 },
    { kind: "label", label: 4 },
  ],
  [
    { kind: "positionOfStage", stage: 0 },
    { kind: "position", index: 0 },
    { kind: "positionOfStage", stage: 1 },
    { kind: "positionOfStage", stage: 1 },
  ],
  [
    { kind: "labelOfStage", stage: 0 },
    { kind: "labelOfStage", stage: 1 },
    { kind: "labelOfStage", stage: 3 },
    { kind: "labelOfStage", stage: 2 },
  ],
];

export interface MemoryPress {
  position: number;
  label: number;
}

export function describeMemoryAction(action: MemoryAction): string {
  switch (action.kind) {
    case "position":
      return `pulsa el botón de la posición ${action.index + 1}`;
    case "label":
      return `pulsa el botón con la etiqueta ${action.label}`;
    case "positionOfStage":
      return `pulsa la misma posición que en la etapa ${action.stage + 1}`;
    case "labelOfStage":
      return `pulsa la misma etiqueta que en la etapa ${action.stage + 1}`;
  }
}

export function solveMemory(config: MemoryConfig): MemoryPress[] {
  const presses: MemoryPress[] = [];
  config.stages.forEach((stage, stageIndex) => {
    const action = MEMORY_RULES[stageIndex]?.[stage.display - 1];
    if (!action) throw new Error("Etapa de memoria fuera del manual.");
    let position = -1;
    if (action.kind === "position") position = action.index;
    if (action.kind === "label") position = stage.labels.indexOf(action.label);
    if (action.kind === "positionOfStage") position = presses[action.stage]?.position ?? -1;
    if (action.kind === "labelOfStage") {
      const label = presses[action.stage]?.label;
      position = label === undefined ? -1 : stage.labels.indexOf(label);
    }
    const label = stage.labels[position];
    if (position < 0 || label === undefined) throw new Error("La etapa de memoria no tiene un botón válido.");
    presses.push({ position, label });
  });
  return presses;
}

function makeStage(rng: Rng): MemoryStage {
  const labels = rng.shuffle([1, 2, 3, 4]) as [number, number, number, number];
  return { display: rng.intRange(1, 4), labels };
}

export function generateMemory(rng: Rng, difficulty: Difficulty): MemoryConfig {
  const count = difficulty === "easy" ? 3 : difficulty === "normal" ? 4 : 5;
  const stages = Array.from({ length: count }, () => makeStage(rng));
  solveMemory({ type: "memory", stages });
  return { type: "memory", stages };
}
