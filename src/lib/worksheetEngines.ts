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

// Sanitize child name while preserving accents, hyphens, apostrophes, and spaces
export function sanitizeChildName(raw: string): string {
  return raw
    .replace(/[<>{}[\]\\\/^~`|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 42);
}

export function applyCaseMode(text: string, mode: 'title' | 'upper' | 'lower' | 'original'): string {
  if (mode === 'upper') return text.toUpperCase();
  if (mode === 'lower') return text.toLowerCase();
  if (mode === 'title') {
    return text
      .split(' ')
      .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ''))
      .join(' ');
  }
  return text;
}

export function parseClassList(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((n) => sanitizeChildName(n))
    .filter((n) => n.length > 0)
    .slice(0, 60);
}

export function parseWordList(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((w) => w.replace(/[<>{}[\]\\\/^~`|]/g, '').trim().slice(0, 26))
    .filter((w) => w.length > 0)
    .slice(0, 8);
}

// All 12 original bloomkids.org themes
export interface ThemeMeta {
  id: string;
  label: string;
  accent: string;
  tint: string;
  border: string;
  description: string;
  badgeText: string;
  rgb: [number, number, number];
}

export const WORKSHEET_THEMES: ThemeMeta[] = [
  { id: 'animals', label: 'Animals', accent: '#2C7F65', tint: '#ECF6F2', border: '#C9E6DC', description: 'Friendly woodland and safari favourites for curious early learners.', badgeText: 'Animals', rgb: [44, 127, 101] },
  { id: 'dinosaurs', label: 'Dinosaurs', accent: '#3F7D58', tint: '#EEF6F0', border: '#C9E2D1', description: 'Gentle leafy footprints and prehistoric shapes for tracing fans.', badgeText: 'Dinosaurs', rgb: [63, 125, 88] },
  { id: 'space', label: 'Space', accent: '#4C5DA6', tint: '#EEF1FA', border: '#CFD6EE', description: 'Calm stars, crescent moons, and planets for young explorers.', badgeText: 'Space', rgb: [76, 93, 166] },
  { id: 'ocean', label: 'Ocean', accent: '#2F7DA5', tint: '#EDF5FA', border: '#CDE2EE', description: 'Soft waves, shells, and bubbles for peaceful tracing practice.', badgeText: 'Ocean', rgb: [47, 125, 165] },
  { id: 'flowers', label: 'Flowers', accent: '#B85374', tint: '#FBF0F4', border: '#EDD0DA', description: 'Delicate blossoms, petals, and soft garden borders.', badgeText: 'Flowers', rgb: [184, 83, 116] },
  { id: 'vehicles', label: 'Vehicles', accent: '#3A6EA5', tint: '#EEF4FA', border: '#CCDCEE', description: 'Simple clouds, tracks, and roads with friendly geometric vehicles.', badgeText: 'Vehicles', rgb: [58, 110, 165] },
  { id: 'farm', label: 'Farm', accent: '#B86E34', tint: '#FCF3EC', border: '#EED9C7', description: 'Warm barn fields, suns, and counting rows for everyday learning.', badgeText: 'Farm', rgb: [184, 110, 52] },
  { id: 'nature', label: 'Nature', accent: '#3E7B59', tint: '#EFF6F2', border: '#CDE3D6', description: 'Leaves, acorns, and soft botanical motifs for calm focus.', badgeText: 'Nature', rgb: [62, 123, 89] },
  { id: 'princess-fantasy', label: 'Princess & Fantasy', accent: '#6B5BD2', tint: '#F3F1FC', border: '#DCD6F7', description: 'Sparkling stars, crowns, and pastel storybook frames.', badgeText: 'Fantasy', rgb: [107, 91, 210] },
  { id: 'seasonal', label: 'Seasonal', accent: '#A87A18', tint: '#FBF6E8', border: '#EBDEC0', description: 'Raindrops, sunshine, falling leaves, and winter snowflakes.', badgeText: 'Seasonal', rgb: [168, 122, 24] },
  { id: 'christmas', label: 'Christmas', accent: '#B04A4A', tint: '#FBF1F1', border: '#EBD0D0', description: 'Gentle pine trees, stars, and festive winter outlines to colour.', badgeText: 'Christmas', rgb: [176, 74, 74] },
  { id: 'halloween', label: 'Halloween', accent: '#C26846', tint: '#FCF2ED', border: '#F0D7CB', description: 'Friendly smiling pumpkins, moons, and autumn swirls — never scary.', badgeText: 'Halloween', rgb: [194, 104, 70] },
];

export function getThemeMeta(themeId?: string): ThemeMeta {
  return WORKSHEET_THEMES.find((t) => t.id === themeId) || WORKSHEET_THEMES[4];
}

// Shape tracing catalog
export interface ShapeItem {
  id: 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart' | 'oval';
  label: string;
  sides: string;
  tip: string;
}

export const SHAPE_CATALOG: ShapeItem[] = [
  { id: 'circle', label: 'Circle', sides: 'Round · 0 corners', tip: 'Start at the top and curve smoothly all the way back.' },
  { id: 'square', label: 'Square', sides: '4 equal sides', tip: 'All four sides are the exact same length.' },
  { id: 'triangle', label: 'Triangle', sides: '3 sides · 3 corners', tip: 'Slide down both sides from the top point, then close the base.' },
  { id: 'rectangle', label: 'Rectangle', sides: '4 sides · 2 long, 2 short', tip: 'Two sides stretch long, and two sides stay short.' },
  { id: 'star', label: 'Star', sides: '5 points', tip: 'Trace slowly around each corner point.' },
  { id: 'heart', label: 'Heart', sides: 'Curved symmetry', tip: 'Two gentle bumps meet neatly at the bottom point.' },
  { id: 'oval', label: 'Oval', sides: 'Long round curve', tip: 'Like a gentle stretched circle or egg shape.' },
];

// Colour learning catalog
export interface ColourItem {
  id: string;
  label: string;
  hex: string;
  rgb: [number, number, number];
  objectHint: string;
}

export const COLOUR_CATALOG: ColourItem[] = [
  { id: 'red', label: 'Red', hex: '#D9534F', rgb: [217, 83, 79], objectHint: 'Apple' },
  { id: 'blue', label: 'Blue', hex: '#3B82B6', rgb: [59, 130, 182], objectHint: 'Sky' },
  { id: 'yellow', label: 'Yellow', hex: '#E5B22A', rgb: [229, 178, 42], objectHint: 'Sun' },
  { id: 'green', label: 'Green', hex: '#3D9970', rgb: [61, 153, 112], objectHint: 'Leaf' },
  { id: 'orange', label: 'Orange', hex: '#E07A3D', rgb: [224, 122, 61], objectHint: 'Carrot' },
  { id: 'purple', label: 'Purple', hex: '#7D63C9', rgb: [125, 99, 201], objectHint: 'Grape' },
  { id: 'pink', label: 'Pink', hex: '#D67093', rgb: [214, 112, 147], objectHint: 'Blossom' },
  { id: 'brown', label: 'Brown', hex: '#8F6B4E', rgb: [143, 107, 78], objectHint: 'Acorn' },
];

export const WORD_PRESETS: Record<string, { label: string; words: string[] }> = {
  family: { label: 'Family words', words: ['Mom', 'Dad', 'Love', 'Home', 'Kind', 'Play'] },
  sight: { label: 'First sight words', words: ['the', 'and', 'you', 'can', 'see', 'look'] },
  nature: { label: 'Garden & nature', words: ['sun', 'leaf', 'rain', 'seed', 'tree', 'bloom'] },
  animals: { label: 'Simple animals', words: ['cat', 'dog', 'fox', 'bee', 'owl', 'duck'] },
};

export const SENTENCE_PRESETS: string[] = [
  'I can try my best today.',
  'Little steps lead to big smiles.',
  'The sun shines on the garden.',
  'I love reading books with my family.',
];

// Deterministic maze with guaranteed solution path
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

  cells[0].w = false;
  cells[total - 1].e = false;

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
      probs.push({ prompt: `${a} ? ${b}`, answer: a > b ? '>' : '<', visualCountA: a, visualCountB: b, operator: 'compare' });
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
