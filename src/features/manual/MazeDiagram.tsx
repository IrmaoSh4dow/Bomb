import { cellLabel, columnLabel, getMaze, MAZE_MARKERS, MAZE_SIZE } from "../../engine/modules/maze.ts";

export function MazeDiagram({ index }: { index: number }) {
  const maze = getMaze(index);
  const markers = MAZE_MARKERS[index] ?? [];
  return (
    <figure className="border border-[#c9bfae] bg-[#f6f1e6] p-3">
      <figcaption className="font-condensed tracking-[0.14em] text-stamp">MAPA {index + 1}</figcaption>
      <div className="mt-2 inline-grid grid-cols-[16px_repeat(6,28px)]">
        <span />
        {Array.from({ length: MAZE_SIZE }, (_, x) => (
          <span key={x} className="text-center font-mono text-[10px]">{columnLabel(x)}</span>
        ))}
        {Array.from({ length: MAZE_SIZE }, (_, y) => (
          <div key={y} className="contents">
            <span className="font-mono text-[10px] leading-7">{y + 1}</span>
            {Array.from({ length: MAZE_SIZE }, (_, x) => {
              const marker = markers.some((cell) => cell.x === x && cell.y === y);
              return (
                <span
                  key={`${x}-${y}`}
                  className="relative box-border h-7 w-7 bg-[#f3ecdf]"
                  style={{
                    borderTop: maze.north[y]?.[x] ? "2px solid #241f18" : "2px solid transparent",
                    borderLeft: maze.west[y]?.[x] ? "2px solid #241f18" : "2px solid transparent",
                    borderRight: x === MAZE_SIZE - 1 && maze.west[y]?.[MAZE_SIZE] ? "2px solid #241f18" : undefined,
                    borderBottom: y === MAZE_SIZE - 1 && maze.north[MAZE_SIZE]?.[x] ? "2px solid #241f18" : undefined,
                  }}
                >
                  {marker ? <span className="absolute inset-1 rounded-full border-2 border-[#2f7a45]" /> : null}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-xs">Círculos en {markers.map(cellLabel).join(" y ")}.</p>
    </figure>
  );
}
