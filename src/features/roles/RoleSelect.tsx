import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { MuteButton } from "../../components/Chrome.tsx";
import { usePrefs } from "../../store/prefs.ts";

export function RoleSelect({
  onDefuser,
  onExpert,
  onReplayIntro,
}: {
  onDefuser: () => void;
  onExpert: () => void;
  onReplayIntro: () => void;
}) {
  const played = usePrefs((state) => state.played);
  const wins = usePrefs((state) => state.wins);
  const reduced = useReducedMotion();

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#0c0e0a] text-[#f4efe6]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,176,0,0.09),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:48px_48px]" />

      <header className="relative mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-start gap-4 px-5 pt-6 md:px-8">
        <div>
          <p className="font-condensed text-xs tracking-[0.18em] text-amber md:tracking-[0.34em]">MISIÓN HQ-7 · AGENTE V Y AGENTE H</p>
          <h1 className="mt-2 font-serif text-4xl leading-none md:text-6xl">Elijan su puesto</h1>
          <p className="mt-3 max-w-xl text-lg leading-7 text-[#cfc8b8]">
            Uno se queda con el aparato. El otro, con el manual. Cada quien puede entrar sin esperar al otro.
          </p>
        </div>
        <MuteButton />
      </header>

      <main className="relative mx-auto grid w-full max-w-5xl flex-1 content-center gap-5 px-5 py-8 md:grid-cols-2 md:px-8">
        <Station
          reduced={reduced ?? false}
          onClick={onDefuser}
          kicker="Puesto 01"
          title="Desactivador"
          copy="Ves la bomba, el reloj y los módulos. Dictas lo que tienes enfrente. Las reglas no están de este lado."
          action="Tomar el aparato"
          tone="metal"
        >
          <BombPlate />
        </Station>
        <Station
          reduced={reduced ?? false}
          onClick={onExpert}
          kicker="Puesto 02"
          title="Experto"
          copy="Tienes el manual, las tablas y las excepciones. Con lo que te dicten, dices qué hacer. La bomba no se ve desde aquí."
          action="Abrir el manual"
          tone="paper"
        >
          <ManualPlate />
        </Station>
      </main>

      <footer className="relative mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 pb-8 text-sm text-[#9a9486] md:px-8">
        <button type="button" onClick={onReplayIntro} className="font-condensed tracking-[0.14em] uppercase">
          Volver a leer la nota
        </button>
        <p className="font-mono text-xs">
          {played > 0 ? `${wins} resueltas en este navegador` : "El código de la partida los mantiene en la misma bomba."}
        </p>
      </footer>
    </div>
  );
}

function Station({
  onClick,
  kicker,
  title,
  copy,
  action,
  tone,
  reduced,
  children,
}: {
  onClick: () => void;
  kicker: string;
  title: string;
  copy: string;
  action: string;
  tone: "metal" | "paper";
  reduced: boolean;
  children: ReactNode;
}) {
  const paper = tone === "paper";
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={reduced ? undefined : { y: -6 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className={
        paper
          ? "flex flex-col self-stretch overflow-hidden rounded-[22px] border border-[#c9bfae] bg-[#efe6d4] p-4 text-left text-ink shadow-[0_24px_50px_rgba(0,0,0,.35)]"
          : "device flex flex-col self-stretch overflow-hidden rounded-[22px] border border-[#5c654c] p-4 text-left shadow-[0_24px_50px_rgba(0,0,0,.45)]"
      }
    >
      <div className="flex items-center justify-between">
        <p className={paper ? "font-condensed text-xs tracking-[0.22em] text-stamp" : "font-condensed text-xs tracking-[0.22em] text-amber"}>
          {kicker}
        </p>
        <span className={paper ? "h-2.5 w-2.5 rounded-full bg-stamp" : "led-live h-2.5 w-2.5 rounded-full bg-amber shadow-[0_0_10px_#ffb000]"} />
      </div>
      <div className="mt-4">{children}</div>
      <h2 className={paper ? "mt-5 font-serif text-4xl" : "mt-5 font-serif text-4xl text-[#f6f1e6]"}>{title}</h2>
      <p className={paper ? "mt-2 flex-1 text-[15px] leading-6 text-ink-soft" : "mt-2 flex-1 text-[15px] leading-6 text-[#d5d0c4]"}>{copy}</p>
      <span
        className={
          paper
            ? "mt-5 inline-flex w-fit bg-ink px-4 py-2 font-condensed tracking-[0.14em] text-paper"
            : "mt-5 inline-flex w-fit bg-amber px-4 py-2 font-condensed tracking-[0.14em] text-[#1a1408]"
        }
      >
        {action}
      </span>
    </motion.button>
  );
}

function BombPlate() {
  return (
    <div className="rounded-2xl border border-[#6a725c] bg-[#141810] p-4">
      <div className="flex items-start justify-between">
        <span className="screw" />
        <p className="font-mono text-4xl text-amber timer-glow">15:00</p>
        <span className="screw" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <span className="flex h-16 items-end justify-center gap-1 rounded-md bg-[#0c0e0a] pb-2">
          <i className="h-8 w-1.5 rounded-full bg-[#e23d32]" />
          <i className="h-8 w-1.5 rounded-full bg-[#3b78f0]" />
          <i className="h-8 w-1.5 rounded-full bg-[#f0c430]" />
        </span>
        <span className="flex h-16 items-center justify-center rounded-md bg-[#0c0e0a]">
          <span className="h-8 w-8 rounded-full border-4 border-[#c5362c] bg-[#7a221c]" />
        </span>
        <span className="grid h-16 grid-cols-2 gap-1 rounded-md bg-[#0c0e0a] p-2">
          <i className="rounded-sm bg-[#3a4032]" />
          <i className="rounded-sm bg-[#ffb000]" />
          <i className="rounded-sm bg-[#3a4032]" />
          <i className="rounded-sm bg-[#d9d3c6]" />
        </span>
      </div>
    </div>
  );
}

function ManualPlate() {
  return (
    <div className="rounded-md border border-[#c9bfae] bg-[#f7f1e4] px-4 py-3 shadow-[inset_8px_0_0_rgba(143,50,44,0.18)]">
      <p className="font-condensed text-[11px] tracking-[0.22em] text-stamp">MANUAL DE CAMPO · REV. 1</p>
      <ul className="mt-3 space-y-1.5 font-serif text-lg leading-none">
        <li className="flex justify-between gap-4 border-b border-[#e0d6c4] pb-1"><span>01</span><span className="flex-1">Carcasa</span></li>
        <li className="flex justify-between gap-4 border-b border-[#e0d6c4] pb-1"><span>02</span><span className="flex-1">Cables</span></li>
        <li className="flex justify-between gap-4 border-b border-[#e0d6c4] pb-1"><span>03</span><span className="flex-1">Botón</span></li>
        <li className="flex justify-between gap-4"><span>04</span><span className="flex-1">Laberinto</span></li>
      </ul>
    </div>
  );
}
