import { mulberry32, type Rng } from "../rng.ts";
import type { Cell, MazeConfig } from "../types.ts";

export const MAZE_SIZE = 6;
export const MAZE_COUNT = 6;

export interface Maze {
  north: boolean[][];
  west: boolean[][];
}

export const MAZE_MARKERS: readonly (readonly [Cell, Cell])[] = [
  [
    { x: 0, y: 0 },
    { x: 5, y: 4 },
  ],
  [
    { x: 1, y: 2 },
    { x: 4, y: 5 },
  ],
  [
    { x: 0, y: 5 },
    { x: 3, y: 1 },
  ],
  [
    { x: 2, y: 0 },
    { x: 5, y: 3 },
  ],
  [
    { x: 1, y: 5 },
    { x: 4, y: 1 },
  ],
  [
    { x: 0, y: 3 },
    { x: 5, y: 0 },
  ],
];

const cache = new Map<number, Maze>();

export function columnLabel(x: number): string {
  return "ABCDEF"[x] ?? "?";
}

export function cellLabel(cell: Cell): string {
  return `${columnLabel(cell.x)}${cell.y + 1}`;
}

function carve(seed: number): Maze {
  const rng = mulberry32(seed);
  const north = Array.from({ length: MAZE_SIZE + 1 }, () => Array.from({ length: MAZE_SIZE }, () => true));
  const west = Array.from({ length: MAZE_SIZE }, () => Array.from({ length: MAZE_SIZE + 1 }, () => true));
  const seen = Array.from({ length: MAZE_SIZE }, () => Array.from({ length: MAZE_SIZE }, () => false));

  const dirs = [
    { dx: 0, dy: -1, open: (x: number, y: number) => { north[y]![x] = false; } },
    { dx: 1, dy: 0, open: (x: number, y: number) => { west[y]![x + 1] = false; } },
    { dx: 0, dy: 1, open: (x: number, y: number) => { north[y + 1]![x] = false; } },
    { dx: -1, dy: 0, open: (x: number, y: number) => { west[y]![x] = false; } },
  ];

  const visit = (x: number, y: number) => {
    seen[y]![x] = true;
    for (const dir of rng.shuffle(dirs)) {
      const nextX = x + dir.dx;
      const nextY = y + dir.dy;
      if (nextX < 0 || nextY < 0 || nextX >= MAZE_SIZE || nextY >= MAZE_SIZE || seen[nextY]![nextX]) continue;
      dir.open(x, y);
      visit(nextX, nextY);
    }
  };

  visit(0, 0);
  return { north, west };
}

export function getMaze(index: number): Maze {
  const cached = cache.get(index);
  if (cached) return cached;
  const maze = carve(0x51a700 + index * 9973);
  cache.set(index, maze);
  return maze;
}

export type Direction = "up" | "down" | "left" | "right";

export function canMove(maze: Maze, x: number, y: number, direction: Direction): boolean {
  if (direction === "up") return y > 0 && maze.north[y]?.[x] === false;
  if (direction === "down") return y < MAZE_SIZE - 1 && maze.north[y + 1]?.[x] === false;
  if (direction === "left") return x > 0 && maze.west[y]?.[x] === false;
  if (direction === "right") return x < MAZE_SIZE - 1 && maze.west[y]?.[x + 1] === false;
  return false;
}

export function step(cell: Cell, direction: Direction): Cell {
  if (direction === "up") return { x: cell.x, y: cell.y - 1 };
  if (direction === "down") return { x: cell.x, y: cell.y + 1 };
  if (direction === "left") return { x: cell.x - 1, y: cell.y };
  return { x: cell.x + 1, y: cell.y };
}

function keyOf(cell: Cell): string {
  return `${cell.x},${cell.y}`;
}

export function pathLength(maze: Maze, start: Cell, goal: Cell): number {
  const queue = [start];
  const distance = new Map<string, number>([[keyOf(start), 0]]);
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    if (current.x === goal.x && current.y === goal.y) return distance.get(keyOf(current)) ?? -1;
    for (const direction of ["up", "down", "left", "right"] as const) {
      if (!canMove(maze, current.x, current.y, direction)) continue;
      const next = step(current, direction);
      const key = keyOf(next);
      if (distance.has(key)) continue;
      distance.set(key, (distance.get(keyOf(current)) ?? 0) + 1);
      queue.push(next);
    }
  }
  return -1;
}

export function reachableCount(maze: Maze): number {
  const start = { x: 0, y: 0 };
  const seen = new Set<string>([keyOf(start)]);
  const queue = [start];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    for (const direction of ["up", "down", "left", "right"] as const) {
      if (!canMove(maze, current.x, current.y, direction)) continue;
      const next = step(current, direction);
      const key = keyOf(next);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(next);
    }
  }
  return seen.size;
}

export function generateMaze(rng: Rng): MazeConfig {
  const mazeIndex = rng.int(MAZE_COUNT);
  const maze = getMaze(mazeIndex);
  const markers = new Set((MAZE_MARKERS[mazeIndex] ?? []).map((cell) => keyOf(cell)));
  const cells: Cell[] = [];
  for (let y = 0; y < MAZE_SIZE; y += 1) {
    for (let x = 0; x < MAZE_SIZE; x += 1) {
      const cell = { x, y };
      if (!markers.has(keyOf(cell))) cells.push(cell);
    }
  }

  const pairs: { start: Cell; goal: Cell; length: number }[] = [];
  for (const start of cells) {
    for (const goal of cells) {
      if (start.x === goal.x && start.y === goal.y) continue;
      const length = pathLength(maze, start, goal);
      if (length >= 5) pairs.push({ start, goal, length });
    }
  }

  if (pairs.length === 0) throw new Error("El laberinto no tiene un recorrido utilizable.");
  const chosen = rng.pick(pairs);
  return { type: "maze", mazeIndex, start: chosen.start, goal: chosen.goal };
}
