import { MODULE_INFO } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import { ButtonModule } from "./ButtonModule.tsx";
import { CodeModule } from "./CodeModule.tsx";
import { LightsModule } from "./LightsModule.tsx";
import { MazeModule } from "./MazeModule.tsx";
import { MemoryModule } from "./MemoryModule.tsx";
import { SwitchesModule } from "./SwitchesModule.tsx";
import { SymbolsModule } from "./SymbolsModule.tsx";
import type { PlayProps } from "./types.ts";
import { WiresModule } from "./WiresModule.tsx";

export function ModuleView(props: PlayProps) {
  const type = props.module.config.type;
  const body = {
    wires: <WiresModule {...props} />,
    button: <ButtonModule {...props} />,
    symbols: <SymbolsModule {...props} />,
    lights: <LightsModule {...props} />,
    code: <CodeModule {...props} />,
    switches: <SwitchesModule {...props} />,
    memory: <MemoryModule {...props} />,
    maze: <MazeModule {...props} />,
  }[type];

  return (
    <section className={cn("rounded-xl border bg-plate p-3 shadow-[inset_0_1px_0_rgba(255,255,255,.04)]", props.solved ? "border-ok/70" : "border-[#3c4432]")}>
      <header className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="font-condensed text-[10px] tracking-[0.22em] text-[#9aa08c]">MÓDULO {props.module.id.slice(1)}</p>
          <h3 className="font-condensed text-2xl leading-none tracking-wide text-[#f6f1e6]">{MODULE_INFO[type].title}</h3>
        </div>
        <span className={cn("h-3 w-3 rounded-full", props.solved ? "bg-ok shadow-[0_0_10px_#b6e07a]" : "bg-[#3a3228]")} aria-hidden="true" />
      </header>
      {body}
    </section>
  );
}
