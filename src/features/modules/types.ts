import type { Edgework, ModuleInstance } from "../../engine/types.ts";

export interface PlayProps {
  module: ModuleInstance;
  edge: Edgework;
  strikes: number;
  solved: boolean;
  locked: boolean;
  timeText: string;
  onSolve: () => void;
  onStrike: () => void;
}
