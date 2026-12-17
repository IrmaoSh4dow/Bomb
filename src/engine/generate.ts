import { formatCode, GENERATOR_VERSION, parseCode, randomSeed } from "./codec.ts";
import { generateEdgework } from "./edgework.ts";
import { generateButton, solveButton } from "./modules/button.ts";
import { generateCode, solveCode } from "./modules/code.ts";
import { solveLights } from "./modules/lights.ts";
import { generateLights } from "./modules/lights.ts";
import { generateMaze, getMaze, pathLength } from "./modules/maze.ts";
import { generateMemory, solveMemory } from "./modules/memory.ts";
import { generateSwitches, solveSwitches } from "./modules/switches.ts";
import { generateSymbols, solveSymbols } from "./modules/symbols.ts";
import { generateWires, solveWires } from "./modules/wires.ts";
import { mulberry32 } from "./rng.ts";
import {
  DIFFICULTY_INFO,
  MODULE_TYPES,
  type Bomb,
  type Difficulty,
  type MissionBrief,
  type ModuleConfig,
  type ModuleInstance,
} from "./types.ts";
import { lastDigit } from "./edgework.ts";

export { randomSeed };

function generateModule(type: ModuleInstance["config"]["type"], rng: ReturnType<typeof mulberry32>, difficulty: Difficulty, edge: Bomb["edgework"]): ModuleConfig {
  switch (type) {
    case "wires":
      return generateWires(rng, difficulty);
    case "button":
      return generateButton(rng, difficulty);
    case "symbols":
      return generateSymbols(rng);
    case "lights":
      return generateLights(rng, difficulty);
    case "code":
      return generateCode(rng, difficulty);
    case "switches":
      return generateSwitches(rng, difficulty, edge);
    case "memory":
      return generateMemory(rng, difficulty);
    case "maze":
      return generateMaze(rng);
  }
}

export function generateBomb(difficulty: Difficulty, seed: number): Bomb {
  const rng = mulberry32(seed >>> 0);
  const edgework = generateEdgework(rng, difficulty);
  const [minCount, maxCount] =
    difficulty === "easy" ? [4, 4] : difficulty === "normal" ? [5, 6] : [7, 8];
  const count = rng.intRange(minCount, maxCount);
  const selected = rng.shuffle([...MODULE_TYPES]).slice(0, count);
  const modules = selected.map((type, index) => ({
    id: `m${index + 1}`,
    config: generateModule(type, rng, difficulty, edgework),
  }));

  return {
    version: GENERATOR_VERSION,
    seed: seed >>> 0,
    difficulty,
    code: formatCode(difficulty, seed >>> 0),
    timeLimit: DIFFICULTY_INFO[difficulty].timeLimit,
    maxStrikes: DIFFICULTY_INFO[difficulty].maxStrikes,
    edgework,
    modules,
  };
}

export function bombFromCode(input: string): { ok: true; bomb: Bomb } | { ok: false; error: string } {
  const parsed = parseCode(input);
  if (!parsed) {
    return { ok: false, error: "Ese identificador no corresponde a una partida." };
  }
  if (parsed.version !== GENERATOR_VERSION) {
    return { ok: false, error: "Ese identificador es de otra versión del manual." };
  }
  return { ok: true, bomb: generateBomb(parsed.difficulty, parsed.seed) };
}

export function missionBrief(bomb: Bomb): MissionBrief {
  return {
    code: bomb.code,
    difficulty: bomb.difficulty,
    timeLimit: bomb.timeLimit,
    maxStrikes: bomb.maxStrikes,
    modules: bomb.modules.map((module) => ({ id: module.id, type: module.config.type })),
  };
}

export function assertModuleSolvable(config: ModuleConfig, bomb: Bomb): void {
  const odd = lastDigit(bomb.edgework.serial) % 2 === 1;
  switch (config.type) {
    case "wires": {
      const index = solveWires(config.wires, odd);
      if (index < 0 || index >= config.wires.length) throw new Error("Cable inválido.");
      return;
    }
    case "button": {
      const answer = solveButton(config, bomb.edgework);
      if (answer.decision !== "tap" && answer.decision !== "hold") throw new Error("Botón inválido.");
      if (!/^\d$/.test(answer.digit)) throw new Error("Dígito de suelta inválido.");
      return;
    }
    case "symbols": {
      const order = solveSymbols(config.symbols);
      if (order.length !== config.symbols.length) throw new Error("Orden de símbolos incompleto.");
      if (order.some((symbol) => !config.symbols.includes(symbol))) throw new Error("Símbolo ajeno.");
      return;
    }
    case "lights": {
      const presses = solveLights(config.sequence, bomb.edgework, 0);
      if (presses.length !== config.sequence.length) throw new Error("Secuencia de luces incompleta.");
      return;
    }
    case "code": {
      const code = solveCode(config, bomb.edgework);
      if (!/^\d{4}$/.test(code)) throw new Error("Código inválido.");
      return;
    }
    case "switches": {
      const target = solveSwitches(config, bomb.edgework);
      if (target.length !== config.count || config.initial.length !== config.count) {
        throw new Error("Interruptores inválidos.");
      }
      if (config.initial.every((value, index) => value === target[index])) {
        throw new Error("Los interruptores ya estaban resueltos.");
      }
      return;
    }
    case "memory": {
      const presses = solveMemory(config);
      if (presses.length !== config.stages.length) throw new Error("Memoria incompleta.");
      return;
    }
    case "maze": {
      const length = pathLength(getMaze(config.mazeIndex), config.start, config.goal);
      if (length < 5) throw new Error("Laberinto demasiado corto o cerrado.");
      return;
    }
  }
}
