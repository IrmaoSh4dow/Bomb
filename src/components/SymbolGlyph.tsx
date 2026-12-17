import type { ReactNode } from "react";
import type { SymbolId } from "../engine/types.ts";

const draw: Record<SymbolId, ReactNode> = {
  star: <polygon points="32,6 38,24 58,24 42,36 48,56 32,44 16,56 22,36 6,24 26,24" />,
  triangle: <polygon points="32,8 58,54 6,54" />,
  circle: <circle cx="32" cy="32" r="22" />,
  square: <rect x="12" y="12" width="40" height="40" />,
  diamond: <polygon points="32,6 58,32 32,58 6,32" />,
  hash: (
    <>
      <path d="M24 8 16 56M40 8 32 56M10 24h44M8 42h44" />
    </>
  ),
  hook: <path d="M42 10H24a12 12 0 0 0 0 24h12v8a8 8 0 0 1-16 0" />,
  omega: <path d="M16 50c0-18 6-34 16-34s16 16 16 34M16 50h8M40 50h8" />,
  bolt: <polygon points="36,4 16,36 30,36 26,60 50,26 34,26" />,
  target: (
    <>
      <circle cx="32" cy="32" r="20" />
      <circle cx="32" cy="32" r="8" />
      <path d="M32 6v8M32 50v8M6 32h8M50 32h8" />
    </>
  ),
  wave: <path d="M6 32c6-12 10-12 16 0s10 12 16 0 10-12 16 0" />,
  chevron: <path d="M14 16 32 32 14 48M32 16 50 32 32 48" />,
  hex: <polygon points="32,6 54,18 54,46 32,58 10,46 10,18" />,
  plus: <path d="M32 8v48M8 32h48" />,
  moon: <path d="M40 10a22 22 0 1 0 0 44 16 16 0 0 1 0-44Z" />,
  spiral: <path d="M32 32h8a8 8 0 1 0-8 8 14 14 0 1 1 14-14 20 20 0 1 1-20 20" />,
  arrow: <path d="M8 32h40M34 16l16 16-16 16" />,
  bars: <path d="M16 50V22M32 50V12M48 50V30" />,
  drop: <path d="M32 8c10 14 18 22 18 32a18 18 0 0 1-36 0c0-10 8-18 18-32Z" />,
  grid: (
    <>
      <rect x="10" y="10" width="44" height="44" />
      <path d="M10 25h44M10 39h44M25 10v44M39 10v44" />
    </>
  ),
  corner: <path d="M18 14v32h32" />,
  slash: <path d="M48 10 16 54" />,
  ring: (
    <>
      <circle cx="32" cy="32" r="20" />
      <circle cx="32" cy="32" r="8" />
    </>
  ),
  steps: <path d="M12 50h12V38h12V26h12V14h8" />,
};

export function SymbolGlyph({ id, className }: { id: SymbolId; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {draw[id]}
    </svg>
  );
}
