import { useRef, useState } from "react";
import { solveButton } from "../../engine/modules/button.ts";
import { COLOR_NAMES, type ButtonColor, type ButtonConfig, type StripColor } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import type { PlayProps } from "./types.ts";

const face: Record<ButtonColor, string> = {
  red: "bg-[#c5362c] text-white",
  blue: "bg-[#2457c5] text-white",
  white: "bg-[#f4f1ea] text-ink",
  yellow: "bg-[#e2b423] text-ink",
  black: "bg-[#161814] text-white",
};

const strip: Record<StripColor, string> = {
  blue: "bg-[#3b78f0]",
  white: "bg-[#f7f4ee]",
  yellow: "bg-[#f0c430]",
  red: "bg-[#e23d32]",
};

export function ButtonModule({ module, edge, solved, locked, timeText, onSolve, onStrike }: PlayProps) {
  const config = module.config as ButtonConfig;
  const downAt = useRef<number | null>(null);
  const [holding, setHolding] = useState(false);

  function release(elapsed: number) {
    if (locked) return;
    const answer = solveButton(config, edge);
    if (elapsed < 280) {
      if (answer.decision === "tap") onSolve();
      else onStrike();
      return;
    }
    if (answer.decision === "hold" && timeText.includes(answer.digit)) onSolve();
    else onStrike();
  }

  function start() {
    if (locked) return;
    downAt.current = performance.now();
    setHolding(true);
  }

  function finish() {
    if (downAt.current == null) return;
    const elapsed = performance.now() - downAt.current;
    downAt.current = null;
    setHolding(false);
    release(elapsed);
  }

  return (
    <div className="flex flex-col items-center py-2">
      <p className="mb-3 text-sm text-[#c9c3b4]">Toque corto, o mantén y suelta mirando el reloj.</p>
      <div className="mb-4 flex h-12 w-40 items-center justify-center rounded-sm bg-[#10130e]">
        <div className={cn("h-3 w-28 rounded-sm", holding ? strip[config.strip] : "bg-[#2a261c]")} />
      </div>
      <button
        type="button"
        disabled={locked}
        aria-label={`Botón ${COLOR_NAMES[config.color]}, ${config.label}`}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          start();
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
          finish();
        }}
        onPointerCancel={finish}
        onKeyDown={(event) => {
          if (event.repeat || (event.key !== " " && event.key !== "Enter")) return;
          event.preventDefault();
          start();
        }}
        onKeyUp={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          finish();
        }}
        onContextMenu={(event) => event.preventDefault()}
        className={cn(
          "flex h-28 w-28 items-center justify-center rounded-full border-4 border-[#0c0e0a] font-condensed text-lg tracking-wide shadow-[inset_0_-8px_0_rgba(0,0,0,.25)] select-none",
          face[config.color],
          holding && "translate-y-0.5",
          solved && "opacity-70",
        )}
      >
        {config.label}
      </button>
      <p className="mt-3 font-condensed tracking-[0.14em] text-[#d5d0c4]">{COLOR_NAMES[config.color].toUpperCase()}</p>
    </div>
  );
}
