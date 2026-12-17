import { useEffect, useMemo, useRef, useState } from "react";
import { bombFromCode } from "../../engine/generate.ts";
import { DIFFICULTY_INFO, type Bomb } from "../../engine/types.ts";
import { BackButton, CopyCode, MuteButton } from "../../components/Chrome.tsx";
import { ModuleView } from "../modules/ModuleView.tsx";
import { useSfx } from "../../hooks/useSfx.ts";
import { loadSession, saveSession, type LiveSession } from "../../store/session.ts";
import { usePrefs } from "../../store/prefs.ts";
import { cn } from "../../utils/cn.ts";
import { formatClock, formatElapsed } from "../../utils/time.ts";

interface BombScreenProps {
  code: string;
  resume: boolean;
  onExit: () => void;
  onRetry: () => void;
  onNew: (difficulty: Bomb["difficulty"]) => void;
}

function initialSession(bomb: Bomb, resume: boolean): LiveSession {
  if (resume) {
    const saved = loadSession();
    if (saved?.code === bomb.code) {
      if (saved.status === "playing" && saved.deadline <= Date.now()) {
        return { ...saved, status: "lost", lossReason: "time" };
      }
      return saved;
    }
  }
  return {
    code: bomb.code,
    strikes: 0,
    solved: [],
    deadline: Date.now() + bomb.timeLimit * 1000,
    status: "playing",
    lossReason: null,
  };
}

export function BombScreen(props: BombScreenProps) {
  const loaded = useMemo(() => bombFromCode(props.code), [props.code]);
  if (!loaded.ok) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16">
        <p className="text-lg">{loaded.error}</p>
        <button type="button" onClick={props.onExit} className="mt-6 font-condensed tracking-[0.16em] text-amber uppercase">
          Volver
        </button>
      </div>
    );
  }
  return <LiveBomb bomb={loaded.bomb} {...props} />;
}

function LiveBomb({ bomb, resume, onExit, onRetry, onNew }: BombScreenProps & { bomb: Bomb }) {
  const recordResult = usePrefs((state) => state.recordResult);
  const sfx = useSfx();
  const [progress, setProgress] = useState(() => initialSession(bomb, resume));
  const [now, setNow] = useState(() => Date.now());
  const [frozen, setFrozen] = useState<string | null>(() =>
    progress.status === "playing" ? null : formatClock(progress.deadline - Date.now()),
  );
  const [shaking, setShaking] = useState(false);
  const [detonated, setDetonated] = useState(false);
  const progressRef = useRef(progress);
  const recorded = useRef(progress.status !== "playing");
  const recordRef = useRef(recordResult);
  const sfxRef = useRef(sfx);
  progressRef.current = progress;
  recordRef.current = recordResult;
  sfxRef.current = sfx;

  function commit(next: LiveSession) {
    const started = next.deadline - bomb.timeLimit * 1000;
    const withElapsed =
      next.status === "playing"
        ? next
        : { ...next, elapsed: Math.max(0, Math.min(bomb.timeLimit, Math.round((Date.now() - started) / 1000))) };
    progressRef.current = withElapsed;
    setProgress(withElapsed);
    saveSession(withElapsed);
    if (withElapsed.status === "playing" || recorded.current) return;
    recorded.current = true;
    setFrozen(formatClock(withElapsed.deadline - Date.now()));
    recordRef.current({
      code: bomb.code,
      result: withElapsed.status === "won" ? "win" : "loss",
      elapsed: withElapsed.elapsed ?? 0,
      difficulty: bomb.difficulty,
    });
    if (next.status === "won") sfxRef.current.win();
    else {
      setDetonated(true);
      sfxRef.current.lose();
    }
  }

  const commitRef = useRef(commit);
  commitRef.current = commit;

  useEffect(() => {
    saveSession(progressRef.current);
    const timer = window.setInterval(() => {
      const current = progressRef.current;
      if (current.status !== "playing") return;
      setNow(Date.now());
      if (current.deadline - Date.now() <= 0) {
        commitRef.current({ ...current, status: "lost", lossReason: "time" });
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = progress.deadline - now;
  const second = Math.ceil(Math.max(remaining, 0) / 1000);
  const lastSecond = useRef(second);
  useEffect(() => {
    if (progress.status !== "playing") return;
    if (lastSecond.current === second) return;
    lastSecond.current = second;
    if (second <= 0 || second > 30) return;
    sfxRef.current.beep(second);
    const timers: number[] = [];
    if (second <= 10) timers.push(window.setTimeout(() => sfxRef.current.beep(second), second <= 5 ? 180 : 420));
    if (second <= 5) timers.push(window.setTimeout(() => sfxRef.current.beep(second), 360));
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [progress.status, second]);

  function onSolve(id: string) {
    const current = progressRef.current;
    if (current.status !== "playing" || current.solved.includes(id)) return;
    const solved = [...current.solved, id];
    if (solved.length === bomb.modules.length) commit({ ...current, solved, status: "won", lossReason: null });
    else {
      sfxRef.current.solve();
      commit({ ...current, solved });
    }
  }

  function onStrike() {
    const current = progressRef.current;
    if (current.status !== "playing") return;
    setShaking(true);
    const strikes = current.strikes + 1;
    if (strikes >= bomb.maxStrikes) commit({ ...current, strikes, status: "lost", lossReason: "strikes" });
    else {
      sfxRef.current.strike();
      commit({ ...current, strikes });
    }
  }

  const timeText = frozen ?? formatClock(remaining);
  const urgent = progress.status === "playing" && remaining <= 30_000;
  const critical = progress.status === "playing" && remaining <= 10_000;
  const profile = DIFFICULTY_INFO[bomb.difficulty];
  const elapsed = progress.elapsed ?? 0;

  return (
    <div className="min-h-dvh bg-bench-deep pb-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <BackButton onClick={onExit} />
        <MuteButton />
      </div>
      <div
        className={cn(
          "device relative mx-3 max-w-6xl rounded-[28px] border border-line px-3 py-4 md:mx-auto md:p-5",
          shaking && "device-shake",
          detonated && "device-blast",
        )}
        onAnimationEnd={() => setShaking(false)}
      >
        <span className="screw absolute top-3 left-3" />
        <span className="screw absolute top-3 right-3" />
        <span className="screw absolute bottom-3 left-3" />
        <span className="screw absolute right-3 bottom-3" />

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="sticky top-2 z-10 rounded-2xl bg-[#120f0c] px-4 py-4 text-center shadow-[0_12px_24px_rgba(0,0,0,.35)] lg:static lg:shadow-none">
            <p className="font-condensed text-xs tracking-[0.42em] text-[#8d8474]">TIEMPO</p>
            <p className={cn("font-mono text-6xl leading-none md:text-8xl", urgent ? "timer-danger timer-beep" : "timer-glow text-amber", critical && "timer-beep-fast")}>{timeText}</p>
            <div className="mt-4 flex items-center justify-center gap-2" aria-label={`${progress.strikes} errores de ${bomb.maxStrikes}`}>
              {Array.from({ length: bomb.maxStrikes }, (_, index) => (
                <span
                  key={index}
                  className={cn(
                    "h-3.5 w-3.5 rounded-full border border-[#5a3028]",
                    index < progress.strikes ? "bg-danger shadow-[0_0_10px_#ff4d3a]" : "bg-[#2a1816]",
                  )}
                />
              ))}
            </div>
            <p className="mt-2 font-condensed text-xs tracking-[0.18em] text-[#9a9486]">
              ERRORES {progress.strikes}/{bomb.maxStrikes}
            </p>
          </div>
          <Edgework bomb={bomb} />
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="font-condensed text-xs tracking-[0.22em] text-[#c8c2b2]">
              HQ-7 · {profile.label.toUpperCase()} · {progress.solved.length}/{bomb.modules.length} LISTOS
            </p>
            <p className="mt-1 max-w-xl text-sm text-[#c9c3b4]">Pásale este código a quien tiene el manual. Después dicta lo que ves. No enseñes esta pantalla.</p>
          </div>
          <CopyCode code={bomb.code} prominent />
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {bomb.modules.map((module) => (
            <ModuleView
              key={module.id}
              module={module}
              edge={bomb.edgework}
              strikes={progress.strikes}
              solved={progress.solved.includes(module.id)}
              locked={progress.status !== "playing" || progress.solved.includes(module.id)}
              timeText={timeText}
              onSolve={() => onSolve(module.id)}
              onStrike={onStrike}
            />
          ))}
        </div>

        {progress.status !== "playing" ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-[28px] bg-[#0c0e0a]/78 p-4">
            {progress.status === "lost" && detonated ? <Detonation /> : null}
            <div className={cn("relative z-10 w-full max-w-md rounded-2xl border border-line bg-[#1d2218] p-6 text-center", progress.status === "lost" && detonated && "result-after-blast")}>
              <p className="font-condensed tracking-[0.28em] text-amber">{progress.status === "won" ? "DESACTIVADA" : "DETONÓ"}</p>
              <h2 className="mt-2 font-serif text-4xl text-[#f6f1e6]">
                {progress.status === "won" ? "Lo lograron juntos." : progress.lossReason === "time" ? "Se acabó el tiempo." : "Demasiados errores."}
              </h2>
              <p className="mt-3 text-[#d5d0c4]">
                {progress.status === "won"
                  ? `Tardaron ${formatElapsed(elapsed)}. Quedaban ${timeText}. Errores: ${progress.strikes}.`
                  : "Pueden volver a entrar con el mismo código. La bomba queda igual."}
              </p>
              <p className="mt-3 font-mono text-amber">{bomb.code}</p>
              <div className="mt-6 flex flex-col gap-2">
                <button type="button" onClick={onRetry} className="rounded-md bg-amber py-3 font-condensed tracking-[0.14em] text-[#1a1408]">
                  REINTENTAR ESTE CÓDIGO
                </button>
                <button type="button" onClick={() => onNew(bomb.difficulty)} className="rounded-md border border-line py-3 font-condensed tracking-[0.14em]">
                  OTRA PARTIDA
                </button>
                <button type="button" onClick={onExit} className="py-2 font-condensed tracking-[0.14em] text-[#c9c3b4]">
                  SALIR
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const SPARKS = [
  { x: "-120px", y: "-90px" },
  { x: "140px", y: "-70px" },
  { x: "-160px", y: "40px" },
  { x: "150px", y: "60px" },
  { x: "-40px", y: "-140px" },
  { x: "30px", y: "130px" },
  { x: "90px", y: "-130px" },
  { x: "-90px", y: "120px" },
];

function Detonation() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="blast-flash" />
      <div className="blast-core" />
      <div className="blast-ring" />
      <div className="blast-ring blast-ring-late" />
      {SPARKS.map((spark) => (
        <span key={`${spark.x}${spark.y}`} className="blast-spark" style={{ ["--sx" as string]: spark.x, ["--sy" as string]: spark.y }} />
      ))}
    </div>
  );
}

function Edgework({ bomb }: { bomb: Bomb }) {
  const edge = bomb.edgework;
  return (
    <aside className="rounded-2xl bg-[#161a12] p-4">
      <p className="font-condensed text-[11px] tracking-[0.28em] text-[#9a9486]">CARCASA</p>
      <div className="mt-3 flex items-end justify-between">
        <span className="text-sm text-[#c9c3b4]">Serial</span>
        <span className="font-mono text-2xl text-amber">{edge.serial}</span>
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[#c9c3b4]">Baterías</span>
          <span className="font-mono text-xl text-[#f4efe4]">{edge.batteries}</span>
        </div>
        <div className="mt-2 flex min-h-6 gap-1">
          {Array.from({ length: edge.batteries }, (_, index) => (
            <span key={index} className="h-6 w-3 rounded-sm border border-[#8d9384] bg-[#d7de6a]" />
          ))}
        </div>
      </div>
      <div className="mt-3">
        <p className="text-sm text-[#c9c3b4]">Indicadores</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {edge.indicators.length === 0 ? <span className="font-mono text-sm text-[#9a9486]">Ninguno</span> : null}
          {edge.indicators.map((indicator) => (
            <span key={indicator.label} className="inline-flex items-center gap-1.5 rounded-sm bg-[#10140e] px-2 py-1 font-mono text-sm">
              <span className={cn("h-2 w-2 rounded-full", indicator.lit ? "bg-amber shadow-[0_0_8px_#ffb000]" : "bg-[#3a3228]")} />
              {indicator.label} {indicator.lit ? "ON" : "OFF"}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3">
        <p className="text-sm text-[#c9c3b4]">Puertos</p>
        <p className="mt-1 font-mono text-sm text-[#f4efe4]">{edge.ports.length === 0 ? "Ninguno" : edge.ports.join(" · ")}</p>
      </div>
    </aside>
  );
}
