// Deterministic PRNG so preview, PDF, and Book Codes always match identically
export function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Sanitize child name while preserving French accents, hyphens, apostrophes, and spaces
export function sanitizeChildName(raw: string): string {
  const cleaned = raw
    .replace(/[<>{}[\]\\\/^~`|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 28);
  return cleaned;
}

export function parseClassList(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((n) => sanitizeChildName(n))
    .filter((n) => n.length > 0)
    .slice(0, 60);
}

// Generate deterministic maze with exact guaranteed solution path via DFS
export interface MazeData {
  size: number;
  cells: Array<{ n: boolean; e: boolean; s: boolean; w: boolean }>;
  solutionPath: Array<[number, number]>;
}

export function generateMaze(size: number, seed: number): MazeData {
  const clamped = Math.max(4, Math.min(11, size));
  const rng = createRng(seed);
  const total = clamped * clamped;
  const cells = Array.from({ length: total }, () => ({ n: true, e: true, s: true, w: true }));
  const visited = new Array<boolean>(total).fill(false);

  const idx = (x: number, y: number) => y * clamped + x;
  const stack: Array<[number, number]> = [[0, 0]];
  visited[0] = true;

  while (stack.length > 0) {
    const [cx, cy] = stack[stack.length - 1];
    const neighbors: Array<[number, number, 'n' | 'e' | 's' | 'w', 'n' | 'e' | 's' | 'w']> = [];
    if (cy > 0 && !visited[idx(cx, cy - 1)]) neighbors.push([cx, cy - 1, 'n', 's']);
    if (cx < clamped - 1 && !visited[idx(cx + 1, cy)]) neighbors.push([cx + 1, cy, 'e', 'w']);
    if (cy < clamped - 1 && !visited[idx(cx, cy + 1)]) neighbors.push([cx, cy + 1, 's', 'n']);
    if (cx > 0 && !visited[idx(cx - 1, cy)]) neighbors.push([cx - 1, cy, 'w', 'e']);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(rng() * neighbors.length)];
      cells[idx(cx, cy)][pick[2]] = false;
      cells[idx(pick[0], pick[1])][pick[3]] = false;
      visited[idx(pick[0], pick[1])] = true;
      stack.push([pick[0], pick[1]]);
    }
  }

  // Open start/finish
  cells[0].w = false;
  cells[total - 1].e = false;

  // BFS shortest path from (0,0) to (clamped-1, clamped-1)
  const queue: Array<[number, number]> = [[0, 0]];
  const parent = new Map<string, string | null>();
  parent.set('0,0', null);

  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    if (x === clamped - 1 && y === clamped - 1) break;
    const c = cells[idx(x, y)];
    const moves: Array<[number, number, boolean]> = [
      [x, y - 1, !c.n],
      [x + 1, y, !c.e],
      [x, y + 1, !c.s],
      [x - 1, y, !c.w],
    ];
    for (const [nx, ny, open] of moves) {
      if (!open || nx < 0 || ny < 0 || nx >= clamped || ny >= clamped) continue;
      const key = `${nx},${ny}`;
      if (!parent.has(key)) {
        parent.set(key, `${x},${y}`);
        queue.push([nx, ny]);
      }
    }
  }

  const solutionPath: Array<[number, number]> = [];
  let cur: string | null = `${clamped - 1},${clamped - 1}`;
  while (cur) {
    const [px, py] = cur.split(',').map(Number);
    solutionPath.unshift([px, py]);
    cur = parent.get(cur) || null;
  }

  return { size: clamped, cells, solutionPath };
}

// Valid Kid Sudoku 4x4 or 6x6 with guaranteed unique-ready base & solution
export interface SudokuData {
  size: 4 | 6;
  puzzle: number[][];
  solution: number[][];
}

export function generateKidSudoku(size: 4 | 6, seed: number): SudokuData {
  const rng = createRng(seed);
  const base4 = [
    [1, 2, 3, 4],
    [3, 4, 1, 2],
    [2, 1, 4, 3],
    [4, 3, 2, 1],
  ];
  const base6 = [
    [1, 2, 3, 4, 5, 6],
    [4, 5, 6, 1, 2, 3],
    [2, 3, 1, 5, 6, 4],
    [5, 6, 4, 2, 3, 1],
    [3, 1, 2, 6, 4, 5],
    [6, 4, 5, 3, 1, 2],
  ];

  const base = (size === 4 ? base4 : base6).map((row) => [...row]);
  const map = Array.from({ length: size }, (_, i) => i + 1);
  for (let i = map.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [map[i], map[j]] = [map[j], map[i]];
  }
  const solution = base.map((r) => r.map((v) => map[v - 1]));
  const puzzle = solution.map((r) => [...r]);

  const blanks = size === 4 ? 6 : 14;
  let removed = 0;
  let guard = 0;
  while (removed < blanks && guard < 200) {
    guard++;
    const r = Math.floor(rng() * size);
    const c = Math.floor(rng() * size);
    if (puzzle[r][c] !== 0) {
      puzzle[r][c] = 0;
      removed++;
    }
  }

  return { size, puzzle, solution };
}

// Generate G3 Maths problems by school level
export interface MathProblem {
  prompt: string;
  answer: string;
  visualCountA?: number;
  visualCountB?: number;
  operator?: '+' | '-' | '×' | 'compare';
}

export function generateMathProblems(
  mode: 'counting' | 'comparing' | 'add10' | 'sub10' | 'complements10' | 'add20' | 'ce1-ops' | 'tables',
  seed: number,
  tableOf = 2,
  count = 8,
  numberMax = 6
): MathProblem[] {
  const rng = createRng(seed);
  const probs: MathProblem[] = [];

  for (let i = 0; i < count; i++) {
    if (mode === 'counting') {
      const a = 1 + Math.floor(rng() * Math.min(10, Math.max(3, numberMax)));
      probs.push({ prompt: 'How many?', answer: String(a), visualCountA: a });
    } else if (mode === 'comparing') {
      const a = 1 + Math.floor(rng() * Math.min(8, Math.max(3, numberMax)));
      let b = 1 + Math.floor(rng() * Math.min(8, Math.max(3, numberMax)));
      if (a === b) b = Math.min(9, b + 1);
      probs.push({
        prompt: `${a} ? ${b}`,
        answer: a > b ? '>' : '<',
        visualCountA: a,
        visualCountB: b,
        operator: 'compare',
      });
    } else if (mode === 'add10') {
      const a = 1 + Math.floor(rng() * 5);
      const b = 1 + Math.floor(rng() * (10 - a));
      probs.push({ prompt: `${a} + ${b} = ___`, answer: String(a + b), visualCountA: a, visualCountB: b, operator: '+' });
    } else if (mode === 'sub10') {
      const a = 3 + Math.floor(rng() * 8);
      const b = 1 + Math.floor(rng() * (a - 1));
      probs.push({ prompt: `${a} − ${b} = ___`, answer: String(a - b), visualCountA: a, visualCountB: b, operator: '-' });
    } else if (mode === 'complements10') {
      const a = 1 + Math.floor(rng() * 9);
      probs.push({ prompt: `${a} + ___ = 10`, answer: String(10 - a), visualCountA: a });
    } else if (mode === 'add20') {
      const isSub = i % 3 === 2;
      if (isSub) {
        const a = 10 + Math.floor(rng() * 11);
        const b = 1 + Math.floor(rng() * 9);
        probs.push({ prompt: `${a} − ${b} = ___`, answer: String(a - b) });
      } else {
        const a = 3 + Math.floor(rng() * 12);
        const b = 2 + Math.floor(rng() * (20 - a));
        probs.push({ prompt: `${a} + ${b} = ___`, answer: String(a + b) });
      }
    } else if (mode === 'ce1-ops') {
      const isSub = i % 2 === 1;
      if (isSub) {
        const a = 25 + Math.floor(rng() * 70);
        const b = 5 + Math.floor(rng() * Math.min(40, a - 10));
        probs.push({ prompt: `${a} − ${b} = ___`, answer: String(a - b) });
      } else {
        const a = 12 + Math.floor(rng() * 55);
        const b = 8 + Math.floor(rng() * (99 - a));
        probs.push({ prompt: `${a} + ${b} = ___`, answer: String(a + b) });
      }
    } else {
      const mult = i < 10 ? i + 1 : 1 + Math.floor(rng() * 10);
      probs.push({ prompt: `${tableOf} × ${mult} = ___`, answer: String(tableOf * mult) });
    }
  }
  return probs;
}

// Generate unplugged coding arrow sequence
export interface CodingChallenge {
  gridSize: number;
  start: [number, number];
  goal: [number, number];
  arrows: Array<'R' | 'D' | 'L' | 'U'>;
  obstacles: Array<[number, number]>;
}

export function generateCodingChallenge(gridSize: number, seed: number): CodingChallenge {
  const size = Math.max(4, Math.min(6, gridSize));
  const rng = createRng(seed);
  const start: [number, number] = [0, 0];
  let cx = 0;
  let cy = 0;
  const visited = new Set<string>(['0,0']);
  const arrows: Array<'R' | 'D' | 'L' | 'U'> = [];
  const steps = size + 1;

  for (let i = 0; i < steps; i++) {
    const opts: Array<['R' | 'D' | 'L' | 'U', number, number]> = [];
    if (cx < size - 1) opts.push(['R', cx + 1, cy]);
    if (cy < size - 1) opts.push(['D', cx, cy + 1]);
    if (cx > 0 && rng() > 0.72) opts.push(['L', cx - 1, cy]);
    if (opts.length === 0) break;
    const pick = opts[Math.floor(rng() * opts.length)];
    arrows.push(pick[0]);
    cx = pick[1];
    cy = pick[2];
    visited.add(`${cx},${cy}`);
  }

  const obstacles: Array<[number, number]> = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!visited.has(`${x},${y}`) && rng() > 0.72 && obstacles.length < 4) {
        obstacles.push([x, y]);
      }
    }
  }

  return { gridSize: size, start, goal: [cx, cy], arrows, obstacles };
}

// Book code encoder/decoder so families can regenerate exact Personalized Name Book
export function encodeBookCode(name: string, theme: string, age: number, cursive: boolean): string {
  const seed = hashString(`${name.toLowerCase()}|${theme}|${age}|${cursive ? 'C' : 'S'}`);
  return `BT-${theme.slice(0, 2).toUpperCase()}${age}${cursive ? 'C' : 'S'}-${seed.toString(36).slice(0, 5).toUpperCase()}`;
}

export const ALPHABET_WORDS: Record<string, { fr: string; en: string }> = {
  A: { fr: 'Abeille', en: 'Apple' },
  B: { fr: 'Bateau', en: 'Bear' },
  C: { fr: 'Chat', en: 'Cat' },
  D: { fr: 'Dauphin', en: 'Duck' },
  E: { fr: 'Étoile', en: 'Elephant' },
  F: { fr: 'Fleur', en: 'Fox' },
  G: { fr: 'Girafe', en: 'Grapes' },
  H: { fr: 'Hibou', en: 'House' },
  I: { fr: 'Île', en: 'Igloo' },
  J: { fr: 'Jardin', en: 'Juice' },
  K: { fr: 'Koala', en: 'Kite' },
  L: { fr: 'Lune', en: 'Lion' },
  M: { fr: 'Maison', en: 'Moon' },
  N: { fr: 'Nuage', en: 'Nest' },
  O: { fr: 'Oiseau', en: 'Owl' },
  P: { fr: 'Pomme', en: 'Pear' },
  Q: { fr: 'Quille', en: 'Queen' },
  R: { fr: 'Renard', en: 'Rabbit' },
  S: { fr: 'Soleil', en: 'Sun' },
  T: { fr: 'Tortue', en: 'Tree' },
  U: { fr: 'Usine', en: 'Umbrella' },
  V: { fr: 'Vélo', en: 'Violin' },
  W: { fr: 'Wagon', en: 'Whale' },
  X: { fr: 'Xylophone', en: 'Xylophone' },
  Y: { fr: 'Yo-yo', en: 'Yarn' },
  Z: { fr: 'Zèbre', en: 'Zebra' },
};
