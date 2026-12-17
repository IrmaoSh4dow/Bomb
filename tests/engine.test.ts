import { describe, expect, it } from "vitest";
import { decodeSeed, encodeSeed, formatCode, parseCode } from "../src/engine/codec.ts";
import { hasVowel, lastDigit } from "../src/engine/edgework.ts";
import { assertModuleSolvable, bombFromCode, generateBomb } from "../src/engine/generate.ts";
import { solveButton } from "../src/engine/modules/button.ts";
import { solveCode } from "../src/engine/modules/code.ts";
import { solveWires } from "../src/engine/modules/wires.ts";
import { MAZE_COUNT, MAZE_MARKERS, getMaze, reachableCount } from "../src/engine/modules/maze.ts";
import { DIFFICULTIES } from "../src/engine/types.ts";

describe("identificador", () => {
  it("conserva cualquier semilla de 32 bits", () => {
    for (const seed of [0, 1, 42, 0x7fffffff, 0xffffffff]) {
      expect(decodeSeed(encodeSeed(seed))).toBe(seed >>> 0);
    }
  });

  it("acepta el código con espacios, minúsculas y caracteres ambiguos", () => {
    const bomb = generateBomb("normal", 0x1a70c0de);
    const noisy = bomb.code.toLowerCase().replaceAll("-", " ").replaceAll("1", "l").replaceAll("0", "o");
    const parsed = parseCode(noisy);
    expect(parsed?.code).toBe(bomb.code);
    expect(parsed?.seed).toBe(bomb.seed);
  });

  it("rechaza texto que no es una partida y versiones futuras", () => {
    expect(parseCode("hola")).toBeNull();
    const bomb = generateBomb("easy", 9);
    expect(parseCode(bomb.code.replace("HQR1", "HQR2"))?.version).toBe(2);
    expect(bombFromCode(bomb.code.replace("HQR1", "HQR2")).ok).toBe(false);
  });

  it("formatea la dificultad dentro del código", () => {
    expect(formatCode("easy", 1).startsWith("HQR1-F-")).toBe(true);
    expect(formatCode("normal", 1).startsWith("HQR1-N-")).toBe(true);
    expect(formatCode("expert", 1).startsWith("HQR1-X-")).toBe(true);
  });
});

describe("partidas", () => {
  it("reconstruye la misma bomba desde el identificador", () => {
    for (const difficulty of DIFFICULTIES) {
      for (let seed = 0; seed < 40; seed += 1) {
        const bomb = generateBomb(difficulty, seed * 97 + 13);
        const again = generateBomb(difficulty, bomb.seed);
        const loaded = bombFromCode(bomb.code);
        expect(again).toEqual(bomb);
        expect(loaded.ok).toBe(true);
        if (loaded.ok) expect(loaded.bomb).toEqual(bomb);
      }
    }
  });

  it("cambia la configuración cuando cambia la semilla", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 30; seed += 1) {
      seen.add(JSON.stringify(generateBomb("normal", seed).modules));
    }
    expect(seen.size).toBeGreaterThan(25);
  });

  it("respeta la cantidad de módulos y deja cada uno resuelto por el manual", () => {
    const counts = { easy: new Set<number>(), normal: new Set<number>(), expert: new Set<number>() };
    for (const difficulty of DIFFICULTIES) {
      for (let seed = 0; seed < 60; seed += 1) {
        const bomb = generateBomb(difficulty, 1000 + seed * 17);
        counts[difficulty].add(bomb.modules.length);
        const types = bomb.modules.map((module) => module.config.type);
        expect(new Set(types).size).toBe(types.length);
        expect(bomb.edgework.serial).toMatch(/^[A-Z]{2}\d[A-Z]\d{2}$/);
        for (const module of bomb.modules) assertModuleSolvable(module.config, bomb);
      }
    }
    expect([...counts.easy]).toEqual([4]);
    expect(counts.normal.has(5)).toBe(true);
    expect(counts.normal.has(6)).toBe(true);
    expect(counts.expert.has(7)).toBe(true);
    expect(counts.expert.has(8)).toBe(true);
  });
});

describe("reglas", () => {
  it("corta el cable que dice el manual", () => {
    expect(solveWires(["blue", "blue", "black"], false)).toBe(1);
    expect(solveWires(["red", "red", "black"], false)).toBe(2);
    expect(solveWires(["red", "red", "blue", "yellow"], true)).toBe(1);
    expect(solveWires(["red", "red", "blue", "yellow"], false)).toBe(0);
  });

  it("decide el botón según el conjunto de reglas de la dificultad", () => {
    const edge = {
      serial: "AB1C20",
      batteries: 0,
      indicators: [],
      ports: [],
    };
    expect(
      solveButton({ type: "button", color: "red", label: "Presionar", strip: "blue", ruleset: "simple" }, edge).decision,
    ).toBe("hold");
    expect(
      solveButton({ type: "button", color: "red", label: "Presionar", strip: "blue", ruleset: "standard" }, edge).decision,
    ).toBe("tap");
    expect(
      solveButton({ type: "button", color: "blue", label: "Abortar", strip: "yellow", ruleset: "standard" }, edge),
    ).toEqual({ decision: "hold", digit: "5" });
  });

  it("aplica marca, sello, baterías e inversión en ese orden", () => {
    const easy = solveCode(
      { type: "code", digits: [1, 2, 3, 4], mark: "red", seal: "A", complexity: "simple" },
      { serial: "BC1D11", batteries: 0, indicators: [], ports: [] },
    );
    expect(easy).toBe("2244");

    const expert = solveCode(
      { type: "code", digits: [1, 2, 3, 4], mark: "red", seal: "A", complexity: "advanced" },
      { serial: "AE1B35", batteries: 5, indicators: [], ports: [] },
    );
    expect(hasVowel("AE1B35")).toBe(true);
    expect(lastDigit("AE1B35")).toBe(5);
    expect(expert).toBe("5533");
  });
});

describe("laberintos", () => {
  it("publica seis mapas conectados y distinguibles", () => {
    expect(MAZE_MARKERS).toHaveLength(MAZE_COUNT);
    const signatures = MAZE_MARKERS.map((pair) =>
      pair
        .map((cell) => `${cell.x},${cell.y}`)
        .sort()
        .join("|"),
    );
    expect(new Set(signatures).size).toBe(MAZE_COUNT);
    for (let index = 0; index < MAZE_COUNT; index += 1) {
      expect(reachableCount(getMaze(index))).toBe(36);
    }
  });
});
