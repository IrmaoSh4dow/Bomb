import { ArrowLeft, Check, Copy, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { usePrefs } from "../store/prefs.ts";
import { cn } from "../utils/cn.ts";

export function MuteButton({ tone = "dark" }: { tone?: "dark" | "paper" }) {
  const muted = usePrefs((state) => state.muted);
  const toggleMuted = usePrefs((state) => state.toggleMuted);
  const Icon = muted ? VolumeX : Volume2;
  return (
    <button
      type="button"
      onClick={toggleMuted}
      aria-pressed={muted}
      aria-label={muted ? "Activar sonido" : "Silenciar"}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-full border",
        tone === "paper" ? "border-[#c9bfae] text-ink" : "border-line text-[#d9d3c4]",
      )}
    >
      <Icon size={18} />
    </button>
  );
}

export function BackButton({ onClick, tone = "dark" }: { onClick: () => void; tone?: "dark" | "paper" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 font-condensed text-sm tracking-[0.16em] uppercase",
        tone === "paper" ? "text-ink-soft" : "text-[#c9c3b4]",
      )}
    >
      <ArrowLeft size={16} />
      Volver
    </button>
  );
}

export function CopyCode({ code, prominent = false }: { code: string; prominent?: boolean }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const field = document.createElement("textarea");
      field.value = code;
      field.setAttribute("readonly", "true");
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={cn(
        "inline-flex items-center gap-2 font-mono text-amber",
        prominent ? "text-lg md:text-xl" : "text-sm",
      )}
    >
      <span>{code}</span>
      {copied ? <Check size={16} /> : <Copy size={16} />}
      <span className="sr-only">{copied ? "Copiado" : "Copiar código"}</span>
    </button>
  );
}
