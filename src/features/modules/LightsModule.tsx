import { useEffect, useState } from "react";
import { translateLight } from "../../engine/modules/lights.ts";
import { COLOR_NAMES, type LightColor, type LightsConfig } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import type { PlayProps } from "./types.ts";

const lightClass: Record<LightColor, string> = {
  red: "bg-[#e23d32] shadow-[0_0_18px_#e23d32]",
  blue: "bg-[#3b78f0] shadow-[0_0_18px_#3b78f0]",
  green: "bg-[#3eae55] shadow-[0_0_18px_#3eae55]",
  yellow: "bg-[#f0c430] shadow-[0_0_18px_#f0c430]",
};

export function LightsModule({ module, edge, strikes, solved, locked, onSolve, onStrike }: PlayProps) {
  const config = module.config as LightsConfig;
  const [stage, setStage] = useState(1);
  const [phase, setPhase] = useState<"demo" | "input">("demo");
  const [lit, setLit] = useState<LightColor | null>(null);
  const [progress, setProgress] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (locked || phase !== "demo") return;
    const shown = config.sequence.slice(0, stage);
    let cancelled = false;
    const timers: number[] = [];
    const wait = (callback: () => void, delay: number) => {
      timers.push(window.setTimeout(() => {
        if (!cancelled) callback();
      }, delay));
    };
    let cursor = 0;
    const play = () => {
      if (cursor >= shown.length) {
        setLit(null);
        setProgress(0);
        setPhase("input");
        return;
      }
      setLit(shown[cursor] ?? null);
      wait(() => {
        setLit(null);
        cursor += 1;
        wait(play, 160);
      }, 420);
    };
    wait(play, 280);
    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [config.sequence, locked, phase, run, stage]);

  function press(color: LightColor) {
    if (locked || phase !== "input") return;
    const raw = config.sequence[progress];
    if (!raw || color !== translateLight(raw, edge, strikes)) {
      onStrike();
      setProgress(0);
      setPhase("demo");
      setRun((value) => value + 1);
      return;
    }
    if (progress + 1 < stage) {
      setProgress(progress + 1);
      return;
    }
    if (stage === config.sequence.length) {
      onSolve();
      return;
    }
    setStage(stage + 1);
    setProgress(0);
    setPhase("demo");
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3 text-sm text-[#c9c3b4]">
        <p>Paso {Math.min(stage, config.sequence.length)} de {config.sequence.length}. Di los colores en orden.</p>
        <button
          type="button"
          disabled={locked || phase === "demo"}
          onClick={() => {
            setProgress(0);
            setPhase("demo");
            setRun((value) => value + 1);
          }}
          className="font-condensed tracking-[0.12em] text-amber disabled:text-[#6d675c]"
        >
          Repetir
        </button>
      </div>
      <div className="mb-4 flex justify-center">
        <div className={cn("h-16 w-16 rounded-full border border-[#3a4032] bg-[#10130e]", lit ? lightClass[lit] : "")} />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {(["red", "blue", "green", "yellow"] as const).map((color) => (
          <button
            key={color}
            type="button"
            disabled={locked || phase !== "input"}
            onClick={() => press(color)}
            className="flex flex-col items-center gap-2 rounded-md border border-[#3d4434] bg-[#12150f] px-1 py-3 disabled:opacity-60"
          >
            <span className={cn("h-8 w-8 rounded-full", lightClass[color])} />
            <span className="font-condensed text-xs tracking-wide text-[#efeae0]">{COLOR_NAMES[color]}</span>
          </button>
        ))}
      </div>
      {solved ? <p className="mt-2 font-condensed tracking-[0.14em] text-ok">SECUENCIA CERRADA</p> : null}
    </div>
  );
}
