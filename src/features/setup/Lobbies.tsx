import { generateBomb, randomSeed } from "../../engine/generate.ts";
import { BackButton, MuteButton } from "../../components/Chrome.tsx";
import { loadSession } from "../../store/session.ts";
import { usePrefs } from "../../store/prefs.ts";
import { CodeForm, DifficultyPicker, HistoryList, StatsLine } from "./Panels.tsx";

export function DefuserSetup({
  onBack,
  onStart,
}: {
  onBack: () => void;
  onStart: (code: string, resume: boolean) => void;
}) {
  const difficulty = usePrefs((state) => state.difficulty);
  const rememberCode = usePrefs((state) => state.rememberCode);

  function startNew() {
    const bomb = generateBomb(difficulty, randomSeed());
    rememberCode(bomb.code, "defuser");
    onStart(bomb.code, false);
  }

  function open(code: string) {
    const session = loadSession();
    rememberCode(code, "defuser");
    onStart(code, session?.code === code);
  }

  return (
    <div className="min-h-dvh bg-bench-deep">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
        <BackButton onClick={onBack} />
        <MuteButton />
      </div>
      <main className="mx-auto max-w-3xl space-y-8 px-5 pb-16">
        <div>
          <p className="font-condensed tracking-[0.24em] text-amber">DESACTIVADOR</p>
          <h1 className="mt-2 font-serif text-5xl text-[#f6f1e6]">Preparar el aparato</h1>
          <p className="mt-3 max-w-2xl text-lg leading-7 text-[#d5d0c4]">
            Arma la partida y pásale el código a quien tenga el manual. No hace falta que esté en la misma página, ni que confirme nada.
          </p>
        </div>
        <DifficultyPicker />
        <button type="button" onClick={startNew} className="w-full bg-amber py-4 font-condensed text-xl tracking-[0.16em] text-[#1a1408] md:w-auto md:px-10">
          ARMAR PARTIDA
        </button>
        <StatsLine />
        <CodeForm label="YA TENGO UN CÓDIGO" action="ABRIR" onValid={open} />
        <HistoryList onPick={open} />
      </main>
    </div>
  );
}

export function ExpertSetup({
  onBack,
  onOpen,
}: {
  onBack: () => void;
  onOpen: (code: string | null) => void;
}) {
  const rememberCode = usePrefs((state) => state.rememberCode);

  function open(code: string) {
    rememberCode(code, "expert");
    onOpen(code);
  }

  return (
    <div className="paper-sheet min-h-dvh text-ink">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
        <BackButton onClick={onBack} tone="paper" />
        <MuteButton tone="paper" />
      </div>
      <main className="mx-auto max-w-3xl space-y-8 px-5 pb-16">
        <div>
          <p className="font-condensed tracking-[0.24em] text-stamp">EXPERTO</p>
          <h1 className="mt-2 font-serif text-5xl">Abrir el manual</h1>
          <p className="mt-3 max-w-2xl text-lg leading-7 text-ink-soft">
            Con el código ves qué módulos tiene esta partida y qué dificultad usar. Sin el código, el manual igual sirve: pregunta si están en fácil, normal o experto.
          </p>
        </div>
        <div className="[&_label]:text-ink-soft [&_input]:border-[#c9bfae] [&_input]:bg-[#f6f1e6] [&_input]:text-ink [&_button]:bg-ink [&_button]:text-paper">
          <CodeForm label="CÓDIGO DE LA PARTIDA" action="ABRIR PARTIDA" onValid={open} />
        </div>
        <button type="button" onClick={() => onOpen(null)} className="font-condensed tracking-[0.14em] text-stamp uppercase">
          Ver el manual sin partida
        </button>
        <HistoryList onPick={open} />
      </main>
    </div>
  );
}
