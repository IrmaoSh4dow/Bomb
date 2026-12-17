import { useState } from "react";
import { SymbolGlyph } from "../../components/SymbolGlyph.tsx";
import { solveSymbols, SYMBOL_NAMES } from "../../engine/modules/symbols.ts";
import type { SymbolId, SymbolsConfig } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import type { PlayProps } from "./types.ts";

export function SymbolsModule({ module, solved, locked, onSolve, onStrike }: PlayProps) {
  const config = module.config as SymbolsConfig;
  const order = solveSymbols(config.symbols);
  const [step, setStep] = useState(0);

  function press(id: SymbolId) {
    if (locked) return;
    if (id !== order[step]) {
      onStrike();
      setStep(0);
      return;
    }
    if (step + 1 === order.length) onSolve();
    else setStep(step + 1);
  }

  return (
    <div>
      <p className="mb-3 text-sm text-[#c9c3b4]">Pulsa los cuatro símbolos en el orden que te indiquen.</p>
      <div className="grid grid-cols-2 gap-2">
        {config.symbols.map((id) => {
          const place = order.indexOf(id);
          const marked = place > -1 && place < step;
          return (
            <button
              key={id}
              type="button"
              disabled={locked}
              onClick={() => press(id)}
              className={cn(
                "flex flex-col items-center rounded-md border px-2 py-3 text-[#f3efe6]",
                marked ? "border-amber bg-[#322c18]" : "border-[#3d4434] bg-[#12150f]",
              )}
            >
              <SymbolGlyph id={id} className="h-12 w-12" />
              <span className="mt-2 font-condensed text-sm tracking-wide">{SYMBOL_NAMES[id]}</span>
              <span className="mt-1 h-4 font-mono text-xs text-amber">{marked ? place + 1 : ""}</span>
            </button>
          );
        })}
      </div>
      {solved ? <p className="mt-2 font-condensed tracking-[0.14em] text-ok">ORDEN CONFIRMADO</p> : null}
    </div>
  );
}
