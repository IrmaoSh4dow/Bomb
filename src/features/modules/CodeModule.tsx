import { useEffect, useRef, useState } from "react";
import { solveCode } from "../../engine/modules/code.ts";
import { COLOR_NAMES, type CodeConfig } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import type { PlayProps } from "./types.ts";

const markClass: Record<CodeConfig["mark"], string> = {
  red: "bg-[#e23d32]",
  blue: "bg-[#3b78f0]",
  green: "bg-[#3eae55]",
  white: "bg-[#f7f4ee]",
};

export function CodeModule({ module, edge, solved, locked, onSolve, onStrike }: PlayProps) {
  const config = module.config as CodeConfig;
  const answer = solveCode(config, edge);
  const [entry, setEntry] = useState("");

  function push(digit: string) {
    if (locked || entry.length >= 4) return;
    setEntry((current) => current + digit);
  }

  function submit(value = entry) {
    if (locked || value.length !== 4) return;
    if (value === answer) onSolve();
    else {
      onStrike();
      setEntry("");
    }
  }

  const submitRef = useRef(submit);
  submitRef.current = submit;
  const pushRef = useRef(push);
  pushRef.current = push;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (/^\d$/.test(event.key)) pushRef.current(event.key);
      if (event.key === "Backspace") setEntry((current) => current.slice(0, -1));
      if (event.key === "Enter") submitRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div>
      <p className="mb-3 text-sm text-[#c9c3b4]">Dicta la lectura, la marca y el sello. Luego ingresa el código.</p>
      <div className="rounded-md bg-[#10130e] px-3 py-3">
        <p className="font-condensed text-[11px] tracking-[0.22em] text-[#9a9486]">LECTURA</p>
        <p className="font-mono text-3xl tracking-[0.28em] text-[#f4efe4]">{config.digits.join(" ")}</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className={cn("h-4 w-10 rounded-sm", markClass[config.mark])} />
            <span className="font-condensed tracking-wide text-[#efeae0]">Marca {COLOR_NAMES[config.mark].toLowerCase()}</span>
          </div>
          <p className="font-mono text-lg text-amber">SELLO {config.seal}</p>
        </div>
      </div>
      <p className="mt-3 font-mono text-2xl tracking-[0.35em] text-amber">{entry.padEnd(4, "·")}</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "←", "0", "OK"].map((key) => (
          <button
            key={key}
            type="button"
            disabled={locked}
            onClick={() => {
              if (key === "←") setEntry((current) => current.slice(0, -1));
              else if (key === "OK") submit();
              else push(key);
            }}
            className="rounded-md border border-[#3d4434] bg-[#12150f] py-2 font-mono text-[#f3efe6] disabled:opacity-50"
          >
            {key}
          </button>
        ))}
      </div>
      {solved ? <p className="mt-2 font-condensed tracking-[0.14em] text-ok">ACCESO VÁLIDO</p> : null}
    </div>
  );
}
