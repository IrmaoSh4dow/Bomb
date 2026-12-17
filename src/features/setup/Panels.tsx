import { useState, type FormEvent } from "react";
import { bombFromCode } from "../../engine/generate.ts";
import { DIFFICULTIES, DIFFICULTY_INFO } from "../../engine/types.ts";
import { usePrefs } from "../../store/prefs.ts";
import { cn } from "../../utils/cn.ts";
import { formatElapsed } from "../../utils/time.ts";

export function DifficultyPicker() {
  const difficulty = usePrefs((state) => state.difficulty);
  const setDifficulty = usePrefs((state) => state.setDifficulty);
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {DIFFICULTIES.map((id) => {
        const info = DIFFICULTY_INFO[id];
        const active = id === difficulty;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => setDifficulty(id)}
            className={cn(
              "border px-3 py-3 text-left",
              active ? "border-amber bg-[#3a341c]" : "border-[#46503c] bg-[#1b2017]",
            )}
          >
            <span className="font-mono text-sm text-amber">{info.letter}</span>
            <span className="mt-1 block font-condensed text-2xl tracking-wide">{info.label}</span>
            <span className="mt-1 block text-sm leading-5 text-[#c9c3b4]">{info.summary}</span>
          </button>
        );
      })}
    </div>
  );
}

export function StatsLine() {
  const played = usePrefs((state) => state.played);
  const wins = usePrefs((state) => state.wins);
  const losses = usePrefs((state) => state.losses);
  const streak = usePrefs((state) => state.currentStreak);
  const best = usePrefs((state) => state.bestElapsed);
  const difficulty = usePrefs((state) => state.difficulty);
  if (played === 0) return null;
  const record = best[difficulty];
  return (
    <p className="font-mono text-xs text-[#b7b1a2]">
      {wins} resueltas · {losses} detonadas · racha {streak}
      {record !== undefined ? ` · mejor en ${DIFFICULTY_INFO[difficulty].label.toLowerCase()} ${formatElapsed(record)}` : ""}
    </p>
  );
}

export function CodeForm({
  label,
  action,
  onValid,
}: {
  label: string;
  action: string;
  onValid: (code: string) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const loaded = bombFromCode(value);
    if (!loaded.ok) {
      setError(loaded.error);
      return;
    }
    setError("");
    onValid(loaded.bomb.code);
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <label className="block font-condensed tracking-[0.16em] text-[#c9c3b4]" htmlFor="mission-code">
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="mission-code"
          value={value}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          placeholder="HQR1-N-XXXX-XXX"
          className="min-w-0 flex-1 border border-[#46503c] bg-[#10140e] px-3 py-3 font-mono text-amber outline-none"
        />
        <button type="submit" className="bg-amber px-4 py-3 font-condensed tracking-[0.14em] text-[#1a1408]">
          {action}
        </button>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </form>
  );
}

export function HistoryList({ onPick }: { onPick: (code: string) => void }) {
  const history = usePrefs((state) => state.history);
  if (history.length === 0) return null;
  return (
    <div>
      <p className="font-condensed text-xs tracking-[0.2em] text-[#9a9486]">CÓDIGOS RECIENTES</p>
      <ul className="mt-2 space-y-1">
        {history.map((item) => (
          <li key={item.code}>
            <button type="button" onClick={() => onPick(item.code)} className="font-mono text-sm text-amber">
              {item.code}
              {item.result === "win" ? " · resuelta" : item.result === "loss" ? " · detonó" : ""}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
