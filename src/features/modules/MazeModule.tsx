import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import {
  canMove,
  cellLabel,
  columnLabel,
  getMaze,
  MAZE_MARKERS,
  MAZE_SIZE,
  step,
  type Direction,
} from "../../engine/modules/maze.ts";
import type { Cell, MazeConfig } from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import type { PlayProps } from "./types.ts";

function same(a: Cell, b: Cell): boolean {
  return a.x === b.x && a.y === b.y;
}

export function MazeModule({ module, solved, locked, onSolve, onStrike }: PlayProps) {
  const config = module.config as MazeConfig;
  const maze = getMaze(config.mazeIndex);
  const markers = MAZE_MARKERS[config.mazeIndex] ?? [];
  const [position, setPosition] = useState<Cell>(config.start);
  const moveRef = useRef<(direction: Direction) => void>(() => undefined);

  function move(direction: Direction) {
    if (locked) return;
    if (!canMove(maze, position.x, position.y, direction)) {
      onStrike();
      return;
    }
    const next = step(position, direction);
    setPosition(next);
    if (same(next, config.goal)) onSolve();
  }

  moveRef.current = move;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const direction =
        event.key === "ArrowUp" ? "up" : event.key === "ArrowDown" ? "down" : event.key === "ArrowLeft" ? "left" : event.key === "ArrowRight" ? "right" : null;
      if (!direction) return;
      event.preventDefault();
      moveRef.current(direction);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div>
      <p className="mb-2 text-sm text-[#c9c3b4]">
        Estás en {cellLabel(position)}. Meta en {cellLabel(config.goal)}. Círculos en {markers.map(cellLabel).join(" y ")}.
      </p>
      <div className="overflow-x-auto">
        <div className="inline-grid grid-cols-[18px_repeat(6,32px)] gap-0">
          <span />
          {Array.from({ length: MAZE_SIZE }, (_, x) => (
            <span key={x} className="text-center font-mono text-[10px] text-[#9a9486]">{columnLabel(x)}</span>
          ))}
          {Array.from({ length: MAZE_SIZE }, (_, y) => (
            <div key={y} className="contents">
              <span className="font-mono text-[10px] leading-8 text-[#9a9486]">{y + 1}</span>
              {Array.from({ length: MAZE_SIZE }, (_, x) => {
                const cell = { x, y };
                const here = same(cell, position);
                const goal = same(cell, config.goal);
                const marker = markers.some((item) => same(item, cell));
                return (
                  <span
                    key={`${x}-${y}`}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center border border-[#2c3326] bg-[#10130e]",
                      here && "bg-amber text-[#1a1408]",
                      goal && !here && "text-danger",
                    )}
                  >
                    {here ? <span className="h-2.5 w-2.5 bg-[#1a1408]" /> : null}
                    {goal && !here ? (
                      <svg viewBox="0 0 12 12" className="h-3 w-3 fill-danger" aria-hidden="true">
                        <polygon points="6,1 11,11 1,11" />
                      </svg>
                    ) : null}
                    {marker && !here && !goal ? <span className="h-3 w-3 rounded-full border border-ok" /> : null}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 grid w-36 grid-cols-3 gap-1">
        <span />
        <Pad label="Arriba" onClick={() => move("up")} disabled={locked} icon={<ArrowUp size={16} />} />
        <span />
        <Pad label="Izquierda" onClick={() => move("left")} disabled={locked} icon={<ArrowLeft size={16} />} />
        <Pad label="Abajo" onClick={() => move("down")} disabled={locked} icon={<ArrowDown size={16} />} />
        <Pad label="Derecha" onClick={() => move("right")} disabled={locked} icon={<ArrowRight size={16} />} />
      </div>
      {solved ? <p className="mt-2 font-condensed tracking-[0.14em] text-ok">RUTA COMPLETA</p> : null}
    </div>
  );
}

function Pad({ label, onClick, disabled, icon }: { label: string; onClick: () => void; disabled: boolean; icon: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-10 items-center justify-center rounded-md border border-[#3d4434] bg-[#12150f] text-[#efeae0] disabled:opacity-40"
    >
      {icon}
    </button>
  );
}
