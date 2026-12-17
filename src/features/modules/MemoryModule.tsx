import { useState } from "react";
import { solveMemory } from "../../engine/modules/memory.ts";
import type { MemoryConfig } from "../../engine/types.ts";
import type { PlayProps } from "./types.ts";

interface LogLine {
  display: number;
  labels: number[];
  label: number;
  position: number;
}

export function MemoryModule({ module, solved, locked, onSolve, onStrike }: PlayProps) {
  const config = module.config as MemoryConfig;
  const answer = solveMemory(config);
  const [step, setStep] = useState(0);
  const [log, setLog] = useState<LogLine[]>([]);
  const stage = config.stages[Math.min(step, config.stages.length - 1)];

  function choose(position: number) {
    if (locked || !stage) return;
    const expected = answer[step];
    if (!expected || position !== expected.position) {
      onStrike();
      setStep(0);
      setLog([]);
      return;
    }
    const line = { display: stage.display, labels: [...stage.labels], label: expected.label, position: expected.position };
    if (step + 1 >= config.stages.length) {
      setLog((current) => [...current, line]);
      onSolve();
      return;
    }
    setLog((current) => [...current, line]);
    setStep(step + 1);
  }

  if (!stage) return null;

  return (
    <div>
      <p className="mb-3 text-sm text-[#c9c3b4]">
        Etapa {Math.min(step + 1, config.stages.length)} de {config.stages.length}. Las posiciones se cuentan de izquierda a derecha.
      </p>
      <div className="rounded-md bg-[#10130e] py-4 text-center">
        <p className="font-condensed text-[11px] tracking-[0.22em] text-[#9a9486]">PANTALLA</p>
        <p className="font-mono text-6xl text-amber">{solved ? "—" : stage.display}</p>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {stage.labels.map((label, index) => (
          <button
            key={`${step}-${index}`}
            type="button"
            disabled={locked}
            onClick={() => choose(index)}
            className="rounded-md border border-[#3d4434] bg-[#12150f] py-4 font-mono text-2xl text-[#f4efe4] disabled:opacity-60"
            aria-label={`Posición ${index + 1}, etiqueta ${label}`}
          >
            {label}
          </button>
        ))}
      </div>
      {log.length > 0 ? (
        <ul className="mt-3 space-y-1 font-mono text-[11px] text-[#b7b1a2]">
          {log.map((line, index) => (
            <li key={index}>
              E{index + 1} pantalla {line.display} botones {line.labels.join(" ")} → pos {line.position + 1} ({line.label})
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
