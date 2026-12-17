import { useState } from "react";
import { solveSwitches } from "../../engine/modules/switches.ts";
import type { SwitchesConfig } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import type { PlayProps } from "./types.ts";

export function SwitchesModule({ module, edge, solved, locked, onSolve, onStrike }: PlayProps) {
  const config = module.config as SwitchesConfig;
  const target = solveSwitches(config, edge);
  const [positions, setPositions] = useState<boolean[]>(config.initial);

  function toggle(index: number) {
    if (locked) return;
    setPositions((current) => current.map((value, item) => (item === index ? !value : value)));
  }

  function confirm() {
    if (locked) return;
    if (positions.every((value, index) => value === target[index])) onSolve();
    else onStrike();
  }

  return (
    <div>
      <p className="mb-3 text-sm text-[#c9c3b4]">Pon cada interruptor arriba o abajo y confirma. El 1 es el de la izquierda.</p>
      <div className="flex flex-wrap justify-center gap-3 rounded-md bg-[#10130e] px-2 py-4">
        {positions.map((up, index) => (
          <button
            key={index}
            type="button"
            disabled={locked}
            onClick={() => toggle(index)}
            aria-label={`Interruptor ${index + 1}, ${up ? "arriba" : "abajo"}`}
            className="flex w-12 flex-col items-center gap-1"
          >
            <span className="font-mono text-[10px] text-[#9a9486]">{index + 1}</span>
            <span className="flex h-20 w-8 flex-col justify-between rounded-full bg-[#070806] p-1">
              <span className={cn("h-7 rounded-full", up ? "bg-amber" : "bg-transparent")} />
              <span className={cn("h-7 rounded-full", up ? "bg-transparent" : "bg-[#d9d3c6]")} />
            </span>
            <span className="font-condensed text-[10px] tracking-wide text-[#d5d0c4]">{up ? "ARRIBA" : "ABAJO"}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={locked}
        onClick={confirm}
        className="mt-3 w-full rounded-md bg-amber py-2 font-condensed tracking-[0.16em] text-[#1a1408] disabled:opacity-50"
      >
        {solved ? "CONFIGURACIÓN LISTA" : "CONFIRMAR"}
      </button>
    </div>
  );
}
