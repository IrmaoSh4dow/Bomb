export interface Rng {
  next: () => number;
  int: (max: number) => number;
  intRange: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
  shuffle: <T>(items: readonly T[]) => T[];
  chance: (probability: number) => boolean;
}

/** Mulberry32. The same seed yields the same sequence in any browser. */
export function mulberry32(seed: number): Rng {
  let state = seed >>> 0;

  const next = () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (max: number) => {
    if (max <= 0) throw new Error("El rango del generador tiene que ser positivo.");
    return Math.floor(next() * max);
  };

  const api: Rng = {
    next,
    int,
    intRange: (min, max) => min + int(max - min + 1),
    pick: (items) => {
      if (items.length === 0) throw new Error("No hay elementos para elegir.");
      return items[int(items.length)] as (typeof items)[number];
    },
    shuffle: (items) => {
      const copy = items.slice();
      for (let index = copy.length - 1; index > 0; index -= 1) {
        const swap = int(index + 1);
        const current = copy[index] as (typeof copy)[number];
        copy[index] = copy[swap] as (typeof copy)[number];
        copy[swap] = current;
      }
      return copy;
    },
    chance: (probability) => next() < probability,
  };

  return api;
}
