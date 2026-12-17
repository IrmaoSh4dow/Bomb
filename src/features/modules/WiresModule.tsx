import { useState } from "react";
import { lastDigit } from "../../engine/edgework.ts";
import { solveWires } from "../../engine/modules/wires.ts";
import { COLOR_NAMES, type WireColor, type WiresConfig } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import type { PlayProps } from "./types.ts";

const wireClass: Record<WireColor, string> = {
  red: "bg-[#e23d32]",
  blue: "bg-[#3b78f0]",
  yellow: "bg-[#f0c430]",
  white: "bg-[#f7f4ee]",
  black: "bg-[#141414] shadow-[inset_0_0_0_1px_#d9d3c4]",
};

export function WiresModule({ module, edge, solved, locked, onSolve, onStrike }: PlayProps) {
  const config = module.config as WiresConfig;
  const answer = solveWires(config.wires, lastDigit(edge.serial) % 2 === 1);
  const [cut, setCut] = useState<number[]>([]);

  function choose(index: number) {
    if (locked || cut.includes(index)) return;
    setCut((current) => [...current, index]);
    if (index === answer) onSolve();
    else onStrike();
  }

  return (
    <div>
      <p className="mb-3 text-sm text-[#c9c3b4]">Corta un cable. Van de izquierda a derecha.</p>
      <div className="flex h-44 items-stretch justify-around rounded-md bg-[#0d0f0b] px-2 py-3">
        {config.wires.map((color, index) => {
          const opened = cut.includes(index);
          return (
            <button
              key={`${color}-${index}`}
              type="button"
              disabled={locked || opened}
              onClick={() => choose(index)}
              className="flex w-12 flex-col items-center disabled:opacity-100"
              aria-label={`Cable ${index + 1}, ${COLOR_NAMES[color]}${opened ? ", cortado" : ""}`}
            >
              <span className="h-3 w-6 rounded-sm bg-[#8d9384]" />
              <span className="relative my-1 w-2.5 flex-1">
                <span className={cn("absolute inset-x-0 top-0 rounded-full", wireClass[color], opened ? "h-[38%]" : "h-full")} />
                {opened ? <span className={cn("absolute inset-x-0 bottom-0 h-[38%] rounded-full", wireClass[color])} /> : null}
              </span>
              <span className="h-3 w-6 rounded-sm bg-[#8d9384]" />
              <span className="mt-1 font-condensed text-[11px] tracking-wide text-[#d5d0c4]">{COLOR_NAMES[color]}</span>
            </button>
          );
        })}
      </div>
      {solved ? <p className="mt-2 font-condensed tracking-[0.14em] text-ok">CIRCUITO ABIERTO</p> : null}
    </div>
  );
}
