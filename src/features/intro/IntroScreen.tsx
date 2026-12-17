import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

const BEATS = [
  {
    kicker: "Luke",
    text: "Valentina.",
    large: true,
  },
  {
    kicker: "La orden",
    text: "Tenemos una misión. Han requerido a los agentes H y V. Tenemos que salvar el mundo.",
  },
  {
    kicker: "Nosotros",
    text: "Esos somos tú y yo. No van a mandar a nadie más. Si el mundo sigue en pie, es porque lo sostuvimos juntos.",
  },
  {
    kicker: "La bomba",
    text: "Hay una bomba y el reloj ya corre. Cada error nos quita tiempo. Si llega a cero, se acaba todo.",
  },
  {
    kicker: "El trato",
    text: "Uno se queda con el aparato y dice lo que ve. El otro tiene el manual y dice qué hacer. No mires mi pantalla. Yo no miro la tuya.",
  },
  {
    kicker: "Contigo",
    text: "Si nos trabamos, volvemos a leer despacio. Quiero llegar al final de esto contigo.",
  },
];

export function IntroScreen({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const beat = BEATS[step] ?? BEATS[0];
  const last = step === BEATS.length - 1;

  function next() {
    if (last) onDone();
    else setStep((current) => current + 1);
  }

  if (!beat) return null;

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#100e0c] text-[#f4ecdf]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,176,0,0.16),transparent_46%)]" />
      <div className="relative mx-auto flex min-h-dvh max-w-2xl flex-col justify-between px-6 py-8">
        <div className="flex items-center justify-between font-condensed text-xs tracking-[0.32em] text-[#b7a48c] uppercase">
          <span>De Luke, para Valentina</span>
          <span>V + H</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
          >
            <p className="font-condensed tracking-[0.28em] text-amber uppercase">{beat.kicker}</p>
            <div className="mt-4 mb-6 h-px w-16 bg-amber" />
            {beat.large ? (
              <h1 className="font-serif text-6xl leading-[1.02] md:text-8xl">{beat.text}</h1>
            ) : (
              <p className="max-w-xl font-serif text-3xl leading-snug md:text-4xl">{beat.text}</p>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="flex items-center justify-between gap-4">
          <button type="button" onClick={onDone} className="font-condensed text-sm tracking-[0.16em] text-[#b7a48c] uppercase">
            Saltar
          </button>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#8d7d68]">{step + 1}/{BEATS.length}</span>
            <button type="button" onClick={next} className="bg-amber px-5 py-3 font-condensed tracking-[0.16em] text-[#1a1408]">
              {last ? "VAMOS" : "SEGUIR"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
