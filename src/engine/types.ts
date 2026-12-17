export const DIFFICULTIES = ["easy", "normal", "expert"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const MODULE_TYPES = [
  "wires",
  "button",
  "symbols",
  "lights",
  "code",
  "switches",
  "memory",
  "maze",
] as const;
export type ModuleType = (typeof MODULE_TYPES)[number];

export const WIRE_COLORS = ["red", "blue", "yellow", "white", "black"] as const;
export type WireColor = (typeof WIRE_COLORS)[number];

export const BUTTON_COLORS = ["red", "blue", "white", "yellow", "black"] as const;
export type ButtonColor = (typeof BUTTON_COLORS)[number];

export const BUTTON_LABELS = ["Abortar", "Detonar", "Presionar", "Sostener"] as const;
export type ButtonLabel = (typeof BUTTON_LABELS)[number];

export const STRIP_COLORS = ["blue", "white", "yellow", "red"] as const;
export type StripColor = (typeof STRIP_COLORS)[number];

export const LIGHT_COLORS = ["red", "blue", "green", "yellow"] as const;
export type LightColor = (typeof LIGHT_COLORS)[number];

export const MARK_COLORS = ["red", "blue", "green", "white"] as const;
export type MarkColor = (typeof MARK_COLORS)[number];

export const SEALS = ["A", "B", "C", "D"] as const;
export type Seal = (typeof SEALS)[number];

export const PORTS = ["RJ45", "HDMI", "USB", "SERIAL", "DVI", "RCA"] as const;
export type Port = (typeof PORTS)[number];

export const INDICATORS = ["CAR", "FRK", "SIG", "TRN", "CLR", "IND", "FRQ", "NSA"] as const;
export type IndicatorLabel = (typeof INDICATORS)[number];

export interface Indicator {
  label: IndicatorLabel;
  lit: boolean;
}

export interface Edgework {
  serial: string;
  batteries: number;
  indicators: Indicator[];
  ports: Port[];
}

export interface WiresConfig {
  type: "wires";
  wires: WireColor[];
}

export interface ButtonConfig {
  type: "button";
  color: ButtonColor;
  label: ButtonLabel;
  strip: StripColor;
  ruleset: "simple" | "standard";
}

export const SYMBOL_IDS = [
  "star",
  "triangle",
  "circle",
  "square",
  "diamond",
  "hash",
  "hook",
  "omega",
  "bolt",
  "target",
  "wave",
  "chevron",
  "hex",
  "plus",
  "moon",
  "spiral",
  "arrow",
  "bars",
  "drop",
  "grid",
  "corner",
  "slash",
  "ring",
  "steps",
] as const;
export type SymbolId = (typeof SYMBOL_IDS)[number];

export interface SymbolsConfig {
  type: "symbols";
  symbols: SymbolId[];
}

export interface LightsConfig {
  type: "lights";
  sequence: LightColor[];
}

export interface CodeConfig {
  type: "code";
  digits: [number, number, number, number];
  mark: MarkColor;
  seal: Seal;
  complexity: "simple" | "standard" | "advanced";
}

export interface SwitchesConfig {
  type: "switches";
  count: number;
  initial: boolean[];
}

export interface MemoryStage {
  display: number;
  labels: [number, number, number, number];
}

export interface MemoryConfig {
  type: "memory";
  stages: MemoryStage[];
}

export interface Cell {
  x: number;
  y: number;
}

export interface MazeConfig {
  type: "maze";
  mazeIndex: number;
  start: Cell;
  goal: Cell;
}

export type ModuleConfig =
  | WiresConfig
  | ButtonConfig
  | SymbolsConfig
  | LightsConfig
  | CodeConfig
  | SwitchesConfig
  | MemoryConfig
  | MazeConfig;

export interface ModuleInstance {
  id: string;
  config: ModuleConfig;
}

export interface Bomb {
  version: number;
  seed: number;
  difficulty: Difficulty;
  code: string;
  timeLimit: number;
  maxStrikes: number;
  edgework: Edgework;
  modules: ModuleInstance[];
}

export interface MissionBrief {
  code: string;
  difficulty: Difficulty;
  timeLimit: number;
  maxStrikes: number;
  modules: { id: string; type: ModuleType }[];
}

export const COLOR_NAMES: Record<WireColor | ButtonColor | StripColor | LightColor | MarkColor, string> = {
  red: "Rojo",
  blue: "Azul",
  yellow: "Amarillo",
  white: "Blanco",
  black: "Negro",
  green: "Verde",
};

export const MODULE_INFO: Record<
  ModuleType,
  { title: string; chapter: string; keywords: string }
> = {
  wires: { title: "Cables", chapter: "Cables", keywords: "cable cortar color rojo azul" },
  button: { title: "Botón", chapter: "Botón", keywords: "boton pulsar sostener tira" },
  symbols: { title: "Símbolos", chapter: "Símbolos", keywords: "simbolo columna orden" },
  lights: { title: "Luces", chapter: "Secuencia de luces", keywords: "luz secuencia simon color" },
  code: { title: "Código", chapter: "Código numérico", keywords: "codigo digito marca sello" },
  switches: { title: "Interruptores", chapter: "Interruptores", keywords: "interruptor palanca arriba abajo" },
  memory: { title: "Memoria", chapter: "Memoria", keywords: "memoria etapa pantalla" },
  maze: { title: "Laberinto", chapter: "Laberinto", keywords: "laberinto mapa circulo ruta" },
};

export const DIFFICULTY_INFO: Record<
  Difficulty,
  { label: string; letter: string; timeLimit: number; maxStrikes: number; summary: string }
> = {
  easy: {
    label: "Fácil",
    letter: "F",
    timeLimit: 15 * 60,
    maxStrikes: 4,
    summary: "Cuatro módulos, reglas cortas y quince minutos.",
  },
  normal: {
    label: "Normal",
    letter: "N",
    timeLimit: 10 * 60,
    maxStrikes: 3,
    summary: "Cinco o seis módulos, condiciones extra y diez minutos.",
  },
  expert: {
    label: "Experto",
    letter: "X",
    timeLimit: 5 * 60,
    maxStrikes: 2,
    summary: "Siete u ocho módulos, excepciones y cinco minutos. El segundo error detona.",
  },
};
