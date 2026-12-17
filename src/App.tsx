import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { generateBomb, randomSeed } from "./engine/generate.ts";
import { BombScreen } from "./features/bomb/BombScreen.tsx";
import { IntroScreen } from "./features/intro/IntroScreen.tsx";
import { ManualScreen } from "./features/manual/ManualScreen.tsx";
import { RoleSelect } from "./features/roles/RoleSelect.tsx";
import { DefuserSetup, ExpertSetup } from "./features/setup/Lobbies.tsx";
import { clearSession, loadSession } from "./store/session.ts";
import { usePrefs } from "./store/prefs.ts";
import type { Difficulty } from "./engine/types.ts";

type Screen =
  | { name: "intro" }
  | { name: "roles" }
  | { name: "defuser" }
  | { name: "expert" }
  | { name: "bomb"; code: string; resume: boolean; nonce: number }
  | { name: "manual"; code: string | null };

function initialScreen(): Screen {
  if (!usePrefs.getState().introSeen) return { name: "intro" };
  const session = loadSession();
  if (session) return { name: "bomb", code: session.code, resume: true, nonce: 1 };
  return { name: "roles" };
}

function screenKey(screen: Screen): string {
  if (screen.name === "bomb") return `bomb-${screen.nonce}`;
  if (screen.name === "manual") return `manual-${screen.code ?? "libre"}`;
  return screen.name;
}

export default function App() {
  const reduced = useReducedMotion();
  const markIntroSeen = usePrefs((state) => state.markIntroSeen);
  const rememberCode = usePrefs((state) => state.rememberCode);
  const setDifficulty = usePrefs((state) => state.setDifficulty);
  const [screen, setScreen] = useState<Screen>(initialScreen);

  function finishIntro() {
    markIntroSeen();
    setScreen({ name: "roles" });
  }

  function openBomb(code: string, resume: boolean) {
    if (!resume) clearSession();
    rememberCode(code, "defuser");
    setScreen({ name: "bomb", code, resume, nonce: Date.now() });
  }

  function newBomb(difficulty: Difficulty) {
    const bomb = generateBomb(difficulty, randomSeed());
    setDifficulty(difficulty);
    openBomb(bomb.code, false);
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={screenKey(screen)}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduced ? undefined : { opacity: 0 }}
        transition={{ duration: 0.22 }}
      >
        {screen.name === "intro" ? <IntroScreen onDone={finishIntro} /> : null}
        {screen.name === "roles" ? (
          <RoleSelect
            onDefuser={() => setScreen({ name: "defuser" })}
            onExpert={() => setScreen({ name: "expert" })}
            onReplayIntro={() => setScreen({ name: "intro" })}
          />
        ) : null}
        {screen.name === "defuser" ? (
          <DefuserSetup onBack={() => setScreen({ name: "roles" })} onStart={openBomb} />
        ) : null}
        {screen.name === "expert" ? (
          <ExpertSetup
            onBack={() => setScreen({ name: "roles" })}
            onOpen={(code) => {
              if (code) rememberCode(code, "expert");
              setScreen({ name: "manual", code });
            }}
          />
        ) : null}
        {screen.name === "bomb" ? (
          <BombScreen
            code={screen.code}
            resume={screen.resume}
            onExit={() => setScreen({ name: "defuser" })}
            onRetry={() => openBomb(screen.code, false)}
            onNew={newBomb}
          />
        ) : null}
        {screen.name === "manual" ? (
          <ManualScreen code={screen.code} onBack={() => setScreen({ name: "expert" })} />
        ) : null}
      </motion.div>
    </AnimatePresence>
  );
}
