import type { Rng } from "../rng.ts";
import type { SymbolId, SymbolsConfig } from "../types.ts";

export const SYMBOL_NAMES: Record<SymbolId, string> = {
  star: "Estrella",
  triangle: "Triángulo",
  circle: "Círculo",
  square: "Cuadrado",
  diamond: "Rombo",
  hash: "Reja",
  hook: "Gancho",
  omega: "Omega",
  bolt: "Rayo",
  target: "Blanco",
  wave: "Onda",
  chevron: "Chevrón",
  hex: "Hexágono",
  plus: "Cruz",
  moon: "Luna",
  spiral: "Espiral",
  arrow: "Flecha",
  bars: "Barras",
  drop: "Gota",
  grid: "Grilla",
  corner: "Escuadra",
  slash: "Diagonal",
  ring: "Anillo",
  steps: "Escalera",
};

export const SYMBOL_COLUMNS: readonly (readonly SymbolId[])[] = [
  ["star", "triangle", "hook", "omega", "circle", "hash", "drop"],
  ["square", "star", "bolt", "wave", "target", "moon", "slash"],
  ["diamond", "chevron", "triangle", "spiral", "bars", "ring", "omega"],
  ["hex", "plus", "arrow", "circle", "steps", "bolt", "corner"],
  ["grid", "hash", "moon", "drop", "square", "spiral", "target"],
  ["hook", "wave", "plus", "ring", "slash", "arrow", "diamond"],
];

export function solveSymbols(symbols: readonly SymbolId[]): SymbolId[] {
  const present = new Set(symbols);
  for (const column of SYMBOL_COLUMNS) {
    if (symbols.every((symbol) => column.includes(symbol))) {
      return column.filter((symbol) => present.has(symbol));
    }
  }
  throw new Error("Esos cuatro símbolos no aparecen juntos en ninguna columna.");
}

export function generateSymbols(rng: Rng): SymbolsConfig {
  const column = rng.pick(SYMBOL_COLUMNS);
  const symbols = rng.shuffle(column).slice(0, 4);
  if (solveSymbols(symbols).length !== 4) throw new Error("Columna de símbolos incompleta.");
  return { type: "symbols", symbols };
}
