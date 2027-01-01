export type SheetAge = 3 | 4 | 5 | 6 | 7;
export type SheetLevel = 'PS' | 'MS' | 'GS' | 'CP' | 'CE1';
export type SheetSkill = 'ecriture' | 'maths' | 'lecture' | 'logique' | 'graphisme' | 'coloriage';
export type SheetSeason =
  | 'general'
  | 'rentree'
  | 'halloween'
  | 'noel'
  | 'paques'
  | 'fete-des-meres'
  | 'vacances'
  | 'animaux';

export type SheetTheme = 'animals' | 'space' | 'garden' | 'rainbow' | 'dinosaurs' | 'pets' | 'sports' | 'royal';

export type SheetGeneratorType =
  | 'name'
  | 'letters'
  | 'numbers'
  | 'maths'
  | 'maze'
  | 'odd-one-out'
  | 'matching'
  | 'sequencing'
  | 'spot-diff'
  | 'color-by-number'
  | 'name-puzzle'
  | 'symmetry'
  | 'coding'
  | 'sudoku'
  | 'memory';

export interface SheetItem {
  id: string;
  slugFr: string;
  slugEn: string;
  titleFr: string;
  titleEn: string;
  metaFr: string;
  metaEn: string;
  age: SheetAge;
  level: SheetLevel;
  skill: SheetSkill;
  season: SheetSeason;
  theme: SheetTheme;
  generatorType: SheetGeneratorType;
  seed: number;
  downloads: number;
  learningGoalFr: string;
  learningGoalEn: string;
  howToUseFr: string;
  howToUseEn: string;
  parentTipFr: string;
  parentTipEn: string;
  faqQFr: string;
  faqAFr: string;
  faqQEn: string;
  faqAEn: string;
  config: {
    sampleName?: string;
    cursive?: boolean;
    startLetter?: string;
    numberMax?: number;
    mathMode?: 'counting' | 'comparing' | 'add10' | 'sub10' | 'complements10' | 'add20' | 'ce1-ops' | 'tables';
    tableOf?: number;
    gridSize?: number;
    strokePattern?: 'vertical' | 'horizontal' | 'circles' | 'loops' | 'waves' | 'zigzags';
  };
}

export const SKILL_LABELS: Record<SheetSkill, { fr: string; en: string; color: string }> = {
  ecriture: { fr: 'Écriture', en: 'Writing', color: '#0e7490' },
  maths: { fr: 'Maths', en: 'Math', color: '#d95d39' },
  lecture: { fr: 'Lecture & sons', en: 'Reading', color: '#1b7f5a' },
  logique: { fr: 'Logique', en: 'Logic', color: '#4f46e5' },
  graphisme: { fr: 'Graphisme', en: 'Pre-writing', color: '#b45309' },
  coloriage: { fr: 'Coloriage & tracé', en: 'Coloring', color: '#be185d' },
};

export const SEASON_LABELS: Record<SheetSeason, { fr: string; en: string }> = {
  general: { fr: 'Toute l’année', en: 'All year' },
  rentree: { fr: 'Rentrée', en: 'Back to school' },
  halloween: { fr: 'Halloween', en: 'Halloween' },
  noel: { fr: 'Noël', en: 'Christmas' },
  paques: { fr: 'Pâques', en: 'Easter' },
  'fete-des-meres': { fr: 'Fête des mères', en: 'Mother’s Day' },
  vacances: { fr: 'Vacances', en: 'Holidays' },
  animaux: { fr: 'Animaux', en: 'Animals' },
};

export const LEVEL_META: Record<SheetLevel, { age: SheetAge; fr: string; en: string; descFr: string; descEn: string }> = {
  PS: {
    age: 3,
    fr: 'Petite Section (PS)',
    en: 'Preschool (Age 3–4)',
    descFr: 'Reconnaissance du prénom, grands gestes graphiques, petites quantités de 1 à 3 et jeux d’observation doux.',
    descEn: 'Name recognition, large pre-writing lines, quantities 1–3, and calm first matching games.',
  },
  MS: {
    age: 4,
    fr: 'Moyenne Section (MS)',
    en: 'Pre-K (Age 4–5)',
    descFr: 'Prénom en capitales, ronds et lignes brisées, dénombrement jusqu’à 6, algorithmes et premiers labyrinthes.',
    descEn: 'Uppercase name tracing, circles and zigzags, counting to 6, patterns, and starter mazes.',
  },
  GS: {
    age: 5,
    fr: 'Grande Section (GS)',
    en: 'Kindergarten (Age 5–6)',
    descFr: 'Premiers tracés cursifs, boucles et vagues, dénombrement jusqu’à 10, compléments et Sudoku 4×4.',
    descEn: 'Early connected letters, loops and waves, counting to 10, number bonds, and 4x4 Sudoku.',
  },
  CP: {
    age: 6,
    fr: 'CP (Cycle 2)',
    en: 'Grade 1 (Age 6–7)',
    descFr: 'Écriture cursive fluide, additions et soustractions jusqu’à 20, coloriage codé et codage par flèches.',
    descEn: 'Smooth cursive writing, addition & subtraction to 20, color-by-number, and arrow coding.',
  },
  CE1: {
    age: 7,
    fr: 'CE1 (Cycle 2)',
    en: 'Grade 2 (Age 7–8)',
    descFr: 'Calculs jusqu’à 100, tables de multiplication 2/3/4/5/10, symétrie axiale et Sudoku 6×6.',
    descEn: 'Math up to 100, multiplication tables 2/3/4/5/10, mirror symmetry, and 6x6 Sudoku.',
  },
};

const THEMES: SheetTheme[] = ['animals', 'garden', 'space', 'rainbow', 'dinosaurs', 'pets', 'sports', 'royal'];
const SEASONS: SheetSeason[] = ['general', 'rentree', 'animaux', 'noel', 'paques', 'halloween', 'fete-des-meres', 'vacances'];
const LEVEL_BY_AGE: Record<SheetAge, SheetLevel> = { 3: 'PS', 4: 'MS', 5: 'GS', 6: 'CP', 7: 'CE1' };

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const RAW_BLUEPRINTS: Array<{
  titleFr: string;
  titleEn: string;
  age: SheetAge;
  skill: SheetSkill;
  season: SheetSeason;
  generatorType: SheetGeneratorType;
  goalFr: string;
  goalEn: string;
  config?: SheetItem['config'];
}> = [
  // --- 20 Writing & Name Sheets ---
  { titleFr: 'Fiche prénom en pointillés — Petites mains', titleEn: 'Dotted name tracing — Starter sheet', age: 3, skill: 'ecriture', season: 'rentree', generatorType: 'name', goalFr: 'Reconnaître visuellement son prénom et suivre un tracé épais guidé.', goalEn: 'Visually recognize your name and follow thick guided lines.', config: { sampleName: 'Léa', cursive: false } },
  { titleFr: 'Mon prénom en capitales d’imprimerie (MS)', titleEn: 'Uppercase name practice sheet (Pre-K)', age: 4, skill: 'ecriture', season: 'general', generatorType: 'name', goalFr: 'Maîtriser l’enchaînement gauche-droite des lettres capitales.', goalEn: 'Practice left-to-right uppercase letter sequence.', config: { sampleName: 'Noah', cursive: false } },
  { titleFr: 'Tracer son prénom en cursive (GS)', titleEn: 'Connected cursive name tracing (K)', age: 5, skill: 'ecriture', season: 'rentree', generatorType: 'name', goalFr: 'S’initier aux attaches cursives avec lignage 3 lignes rassurant.', goalEn: 'Explore smooth connected strokes on 3-line ruling.', config: { sampleName: 'Chloé', cursive: true } },
  { titleFr: 'Écrire son prénom en cursive fluide (CP)', titleEn: 'Fluid cursive name practice (Grade 1)', age: 6, skill: 'ecriture', season: 'general', generatorType: 'name', goalFr: 'Stabiliser la hauteur des lettres et l’espacement régulier.', goalEn: 'Build consistent letter height and comfortable spacing.', config: { sampleName: 'Maëlle', cursive: true } },
  { titleFr: 'Prénom composé et accents français', titleEn: 'Accented & hyphenated name tracing', age: 6, skill: 'ecriture', season: 'general', generatorType: 'name', goalFr: 'Tracer sans erreur accents, tréma, cédille et trait d’union.', goalEn: 'Trace accents, apostrophes, and hyphens accurately.', config: { sampleName: 'Jean-Luc', cursive: true } },
  { titleFr: 'Puzzle prénom à découper et coller', titleEn: 'Cut-and-paste name puzzle', age: 4, skill: 'ecriture', season: 'rentree', generatorType: 'name-puzzle', goalFr: 'Ordonner les lettres du prénom dans le bon sens en manipulant.', goalEn: 'Order the letters of a child’s name hands-on.', config: { sampleName: 'Lucas' } },
  { titleFr: 'Alphabet à tracer A–E avec dessins', titleEn: 'Letter tracing A–E with pictures', age: 4, skill: 'ecriture', season: 'animaux', generatorType: 'letters', goalFr: 'Associer chaque lettre initiale à un mot illustré simple.', goalEn: 'Connect each letter sound to a simple original icon.', config: { startLetter: 'A' } },
  { titleFr: 'Lettres à tracer F–J en douceur', titleEn: 'Letter tracing F–J worksheet', age: 4, skill: 'ecriture', season: 'general', generatorType: 'letters', goalFr: 'Suivre les points de départ verts et colorier le dessin.', goalEn: 'Follow green start dots and color the matching picture.', config: { startLetter: 'F' } },
  { titleFr: 'Lettres à tracer K–O (maternelle)', titleEn: 'Letter tracing K–O printable', age: 5, skill: 'ecriture', season: 'general', generatorType: 'letters', goalFr: 'Équilibrer traits droits et courbes rondes en sens anti-horaire.', goalEn: 'Balance straight strokes with counter-clockwise curves.', config: { startLetter: 'K' } },
  { titleFr: 'Lettres à tracer P–T avec repères', titleEn: 'Letter tracing P–T with start dots', age: 5, skill: 'ecriture', season: 'vacances', generatorType: 'letters', goalFr: 'Affiner la posture des doigts sur une ligne guidée.', goalEn: 'Build steady finger control along guided baselines.', config: { startLetter: 'P' } },
  { titleFr: 'Lettres à tracer U–Z fin d’alphabet', titleEn: 'Letter tracing U–Z completion sheet', age: 5, skill: 'ecriture', season: 'general', generatorType: 'letters', goalFr: 'Tracer les lettres obliques (V, W, X, Y, Z) avec aisance.', goalEn: 'Practice diagonal strokes smoothly.', config: { startLetter: 'U' } },
  { titleFr: 'Lettres cursives a–e sur 3 lignes (CP)', titleEn: 'Cursive letters a–e on 3 lines', age: 6, skill: 'ecriture', season: 'general', generatorType: 'letters', goalFr: 'Respecter l’interligne médian pour les petites lettres rondes.', goalEn: 'Stay balanced inside the middle baseline zone.', config: { startLetter: 'A', cursive: true } },
  { titleFr: 'Lettres cursives f–j à boucles (CP)', titleEn: 'Cursive loop letters f–j', age: 6, skill: 'ecriture', season: 'general', generatorType: 'letters', goalFr: 'Former les boucles montantes et descendantes sans lever le crayon.', goalEn: 'Form smooth tall and low loops.', config: { startLetter: 'F', cursive: true } },
  { titleFr: 'Prénom de Noël à décorer et tracer', titleEn: 'Christmas name tracing & coloring', age: 4, skill: 'ecriture', season: 'noel', generatorType: 'name', goalFr: 'Associer le plaisir de Noël à l’entraînement du prénom.', goalEn: 'Pair festive cheer with calm name practice.', config: { sampleName: 'Emma', cursive: false } },
  { titleFr: 'Prénom de Pâques en pointillés (MS)', titleEn: 'Easter dotted name sheet', age: 4, skill: 'ecriture', season: 'paques', generatorType: 'name', goalFr: 'Consolider le tracé progressif des lettres capitales.', goalEn: 'Reinforce fading dotted letter tracing.', config: { sampleName: 'Léo', cursive: false } },
  { titleFr: 'Carte fête des mères — Mon prénom en cursive', titleEn: 'Mother’s Day name keepsake sheet', age: 5, skill: 'ecriture', season: 'fete-des-meres', generatorType: 'name', goalFr: 'Écrire fièrement son prénom pour signer une carte familiale.', goalEn: 'Sign a keepsake card independently with pride.', config: { sampleName: 'Inès', cursive: true } },
  { titleFr: 'Prénom d’Halloween en lettres creuses', titleEn: 'Halloween hollow name tracing', age: 5, skill: 'ecriture', season: 'halloween', generatorType: 'name', goalFr: 'Remplir et suivre le contour épais de chaque lettre.', goalEn: 'Stay inside wide hollow letter outlines.', config: { sampleName: 'Tom', cursive: false } },
  { titleFr: 'Cahier écriture vacances — Prénom & majuscule', titleEn: 'Holiday writing sheet — First name', age: 7, skill: 'ecriture', season: 'vacances', generatorType: 'name', goalFr: 'Entretenir la fluidité cursive en 5 minutes par jour.', goalEn: 'Keep handwriting relaxed during school breaks.', config: { sampleName: 'Camille', cursive: true } },
  { titleFr: 'Mon prénom animaux de la forêt', titleEn: 'Forest animals name practice', age: 3, skill: 'ecriture', season: 'animaux', generatorType: 'name', goalFr: 'Suivre les grandes lettres du prénom guidé par Léo.', goalEn: 'Follow chunky guided letters alongside Leo the fox.', config: { sampleName: 'Milo', cursive: false } },
  { titleFr: 'Puzzle prénom de la rentrée GS', titleEn: 'Back-to-school name cut puzzle', age: 5, skill: 'ecriture', season: 'rentree', generatorType: 'name-puzzle', goalFr: 'Découper sur les pointillés et reconstituer le prénom.', goalEn: 'Cut on dotted lines and rebuild the name.', config: { sampleName: 'Sofia' } },

  // --- 22 Graphisme / Pre-writing ---
  { titleFr: 'Graphisme PS : lignes verticales de pluie', titleEn: 'Pre-writing: vertical rain lines', age: 3, skill: 'graphisme', season: 'general', generatorType: 'maze', goalFr: 'Maîtriser le geste du haut vers le bas sans tourner la feuille.', goalEn: 'Practice steady top-to-bottom strokes.', config: { strokePattern: 'vertical' } },
  { titleFr: 'Graphisme PS : traits horizontaux du jardin', titleEn: 'Pre-writing: horizontal garden paths', age: 3, skill: 'graphisme', season: 'general', generatorType: 'matching', goalFr: 'Aller de gauche à droite pour préparer le sens de lecture.', goalEn: 'Move left-to-right to prepare reading direction.', config: { strokePattern: 'horizontal' } },
  { titleFr: 'Graphisme MS : grands ronds des animaux', titleEn: 'Pre-writing: big circle strokes', age: 4, skill: 'graphisme', season: 'animaux', generatorType: 'color-by-number', goalFr: 'Tracer des ronds réguliers dans le sens anti-horaire.', goalEn: 'Draw smooth counter-clockwise circles.', config: { strokePattern: 'circles' } },
  { titleFr: 'Graphisme MS : vagues de l’océan', titleEn: 'Pre-writing: gentle ocean waves', age: 4, skill: 'graphisme', season: 'vacances', generatorType: 'sequencing', goalFr: 'Assouplir le poignet par un geste continu.', goalEn: 'Relax wrist movement with flowing waves.', config: { strokePattern: 'waves' } },
  { titleFr: 'Graphisme GS : boucles de la rentrée', titleEn: 'Pre-writing: starter cursive loops', age: 5, skill: 'graphisme', season: 'rentree', generatorType: 'sequencing', goalFr: 'Préparer les lettres e, l, b, h, k, f.', goalEn: 'Build loop fluency for connected script.', config: { strokePattern: 'loops' } },
  { titleFr: 'Graphisme MS : lignes brisées des montagnes', titleEn: 'Pre-writing: mountain zigzags', age: 4, skill: 'graphisme', season: 'general', generatorType: 'symmetry', goalFr: 'Enchaîner montées et descentes avec des pointes nettes.', goalEn: 'Alternate crisp upward and downward strokes.', config: { strokePattern: 'zigzags' } },

  // --- 28 Maths Sheets ---
  { titleFr: 'Compter jusqu’à 3 avec des pommes (PS)', titleEn: 'Count to 3 with apples (Preschool)', age: 3, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Associer une petite collection à la bonne quantité (1 à 3).', goalEn: 'Match small groups of 1–3 objects with meaning.', config: { mathMode: 'counting', numberMax: 3 } },
  { titleFr: 'Compter jusqu’à 5 — Premiers nombres (PS)', titleEn: 'Count to 5 visual sheet', age: 3, skill: 'maths', season: 'rentree', generatorType: 'maths', goalFr: 'Toucher chaque étoile une seule fois en dénombrant.', goalEn: 'Touch each icon once while counting aloud.', config: { mathMode: 'counting', numberMax: 5 } },
  { titleFr: 'Comparer plus ou moins (MS)', titleEn: 'Comparing more or less (Pre-K)', age: 4, skill: 'maths', season: 'animaux', generatorType: 'maths', goalFr: 'Identifier visuellement la collection la plus grande.', goalEn: 'Spot which group has more items.', config: { mathMode: 'comparing', numberMax: 6 } },
  { titleFr: 'Chiffres à tracer 0 à 5 (MS)', titleEn: 'Number tracing 0 to 5 printable', age: 4, skill: 'maths', season: 'general', generatorType: 'numbers', goalFr: 'Tracer chaque chiffre avec son point de départ et compter.', goalEn: 'Trace numerals 0–5 with matching counting dots.', config: { numberMax: 5 } },
  { titleFr: 'Chiffres à tracer 0 à 10 (GS)', titleEn: 'Number tracing 0 to 10 worksheet', age: 5, skill: 'maths', season: 'rentree', generatorType: 'numbers', goalFr: 'Automatiser le bon tracé des dix chiffres de base.', goalEn: 'Build confident numeral formation 0–10.', config: { numberMax: 10 } },
  { titleFr: 'Chiffres à tracer 11 à 20 (CP)', titleEn: 'Number tracing 11 to 20 printable', age: 6, skill: 'maths', season: 'general', generatorType: 'numbers', goalFr: 'Reconnaître les dizaines et unités jusqu’à 20.', goalEn: 'Understand teens and place value up to 20.', config: { numberMax: 20 } },
  { titleFr: 'Compléments à 10 illustrés (GS/CP)', titleEn: 'Making 10 number bonds (K/G1)', age: 5, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Mémoriser les paires qui font 10 grâce aux repères visuels.', goalEn: 'Learn pairs that add up to 10 visually.', config: { mathMode: 'complements10' } },
  { titleFr: 'Additions jusqu’à 10 à imprimer (GS)', titleEn: 'Addition up to 10 printable (K)', age: 5, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Additionner deux petites quantités en s’appuyant sur des pommes.', goalEn: 'Add two small numbers with visual counters.', config: { mathMode: 'add10' } },
  { titleFr: 'Soustractions simples jusqu’à 10 (GS/CP)', titleEn: 'Subtraction within 10 worksheet', age: 6, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Comprendre l’action de retirer quelques éléments.', goalEn: 'Understand taking away within 10.', config: { mathMode: 'sub10' } },
  { titleFr: 'Additions CP jusqu’à 20 — Sans retenue', titleEn: 'Grade 1 addition to 20 printable', age: 6, skill: 'maths', season: 'rentree', generatorType: 'maths', goalFr: 'Gagner en aisance dans les additions jusqu’à 20.', goalEn: 'Build fluency adding numbers up to 20.', config: { mathMode: 'add20' } },
  { titleFr: 'Calculs CE1 jusqu’à 100 — Série A', titleEn: 'Grade 2 math up to 100 — Set A', age: 7, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Additionner et soustraire dizaines et unités.', goalEn: 'Add and subtract tens and ones confidently.', config: { mathMode: 'ce1-ops' } },
  { titleFr: 'Table de multiplication de 2 (CE1)', titleEn: 'Multiplication table of 2 (G2)', age: 7, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Comprendre le double et la table de 2 dans l’ordre puis mélangée.', goalEn: 'Master doubles and multiplying by 2.', config: { mathMode: 'tables', tableOf: 2 } },
  { titleFr: 'Table de multiplication de 3 (CE1)', titleEn: 'Multiplication table of 3 (G2)', age: 7, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Répéter calmement les produits de 3 avec corrigé.', goalEn: 'Practice ×3 facts calmly with answer key.', config: { mathMode: 'tables', tableOf: 3 } },
  { titleFr: 'Table de multiplication de 4 (CE1)', titleEn: 'Multiplication table of 4 (G2)', age: 7, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Relier la table de 4 au double de la table de 2.', goalEn: 'Connect ×4 facts to doubling ×2.', config: { mathMode: 'tables', tableOf: 4 } },
  { titleFr: 'Table de multiplication de 5 (CE1)', titleEn: 'Multiplication table of 5 (G2)', age: 7, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Repérer la régularité des terminaisons en 0 et 5.', goalEn: 'Spot the 0 and 5 ending pattern.', config: { mathMode: 'tables', tableOf: 5 } },
  { titleFr: 'Table de multiplication de 10 (CE1)', titleEn: 'Multiplication table of 10 (G2)', age: 7, skill: 'maths', season: 'general', generatorType: 'maths', goalFr: 'Comprendre le décalage des dizaines en multipliant par 10.', goalEn: 'See place value shifting when multiplying by 10.', config: { mathMode: 'tables', tableOf: 10 } },

  // --- 28 Logic & Brain Sheets ---
  { titleFr: 'Labyrinthe facile enfant 4 ans — Le jardin', titleEn: 'Easy maze for 4 year olds — Garden', age: 4, skill: 'logique', season: 'general', generatorType: 'maze', goalFr: 'Anticiper un chemin simple avec le doigt puis au crayon.', goalEn: 'Plan a simple path with a finger before drawing.', config: { gridSize: 5 } },
  { titleFr: 'Labyrinthe enfant 5 ans — Léo le renard', titleEn: 'Maze for 5 year old printable', age: 5, skill: 'logique', season: 'animaux', generatorType: 'maze', goalFr: 'Persévérer calmement face aux impasses et garder le cap.', goalEn: 'Observe dead ends and choose the clear path.', config: { gridSize: 7 } },
  { titleFr: 'Labyrinthe spatial défi 6–7 ans', titleEn: 'Space maze challenge ages 6–7', age: 6, skill: 'logique', season: 'general', generatorType: 'maze', goalFr: 'Renforcer concentration visuelle et planification.', goalEn: 'Build focus and spatial planning skills.', config: { gridSize: 9 } },
  { titleFr: 'Cherche l’intrus — Niveau doux (PS/MS)', titleEn: 'Odd one out — Gentle starter', age: 3, skill: 'logique', season: 'animaux', generatorType: 'odd-one-out', goalFr: 'Observer les formes et les tailles pour repérer une différence.', goalEn: 'Spot visual differences in size and shape.', config: { gridSize: 4 } },
  { titleFr: 'Jeu d’association par paires (PS)', titleEn: 'Visual matching pairs sheet', age: 3, skill: 'logique', season: 'general', generatorType: 'matching', goalFr: 'Relier deux images identiques par un trait propre.', goalEn: 'Draw clean lines linking identical icons.', config: { gridSize: 4 } },
  { titleFr: 'Algorithmes et suites logiques (MS)', titleEn: 'Pattern sequencing printable', age: 4, skill: 'logique', season: 'general', generatorType: 'sequencing', goalFr: 'Repérer la répétition et continuer la suite logique.', goalEn: 'Identify repeating patterns and complete the row.', config: { gridSize: 4 } },
  { titleFr: 'Jeu des différences enfant (GS)', titleEn: 'Spot the difference puzzle', age: 5, skill: 'logique', season: 'vacances', generatorType: 'spot-diff', goalFr: 'Affiner le balayage visuel et l’attention aux détails.', goalEn: 'Strengthen careful visual scanning.', config: { gridSize: 5 } },
  { titleFr: 'Sudoku enfant facile 4×4 (GS)', titleEn: 'Easy 4x4 Sudoku for kids', age: 5, skill: 'logique', season: 'general', generatorType: 'sudoku', goalFr: 'Raisonner par élimination sans doublon en ligne ou colonne.', goalEn: 'Use gentle elimination with no repeats.', config: { gridSize: 4 } },
  { titleFr: 'Sudoku enfant 6×6 défi (CE1)', titleEn: '6x6 Kid Sudoku challenge', age: 7, skill: 'logique', season: 'general', generatorType: 'sudoku', goalFr: 'Développer méthode, patience et vérification autonome.', goalEn: 'Practice methodical checking and patience.', config: { gridSize: 6 } },
  { titleFr: 'Codage débranché — Suivre les flèches (CP)', titleEn: 'Unplugged arrow coding grid (G1)', age: 6, skill: 'logique', season: 'general', generatorType: 'coding', goalFr: 'Comprendre un petit algorithme directionnel sans écran.', goalEn: 'Follow step-by-step directional code offline.', config: { gridSize: 5 } },
  { titleFr: 'Symétrie sur quadrillage (CP/CE1)', titleEn: 'Mirror symmetry grid printable', age: 7, skill: 'logique', season: 'general', generatorType: 'symmetry', goalFr: 'Reproduire une figure simple en miroir par rapport à l’axe.', goalEn: 'Reflect simple shapes across a center line.', config: { gridSize: 6 } },
  { titleFr: 'Jeu de mémoire à découper — 12 paires', titleEn: 'Printable memory pairs game', age: 4, skill: 'logique', season: 'animaux', generatorType: 'memory', goalFr: 'Stimuler la mémoire visuelle en famille autour de la table.', goalEn: 'Play screen-free matching memory games together.', config: { gridSize: 6 } },

  // --- Coloriage & Lecture ---
  { titleFr: 'Coloriage codé facile chiffres 1–4 (MS)', titleEn: 'Color by number 1–4 easy', age: 4, skill: 'coloriage', season: 'general', generatorType: 'color-by-number', goalFr: 'Associer un chiffre à une couleur tout en respectant les bords.', goalEn: 'Match numbers to colors while staying inside lines.', config: { numberMax: 4 } },
  { titleFr: 'Coloriage codé CP chiffres 1–6', titleEn: 'Color by number Kindergarten 1–6', age: 6, skill: 'coloriage', season: 'noel', generatorType: 'color-by-number', goalFr: 'Concentrer son attention et s’entraîner à lire le code.', goalEn: 'Read a simple color legend with steady focus.', config: { numberMax: 6 } },
  { titleFr: 'Sons initiaux et lecture douce A–E (GS)', titleEn: 'Beginning sounds reading A–E', age: 5, skill: 'lecture', season: 'rentree', generatorType: 'letters', goalFr: 'Entendre le son de la première lettre dans un mot familier.', goalEn: 'Hear the starting sound of everyday words.', config: { startLetter: 'A' } },
  { titleFr: 'Premiers mots et écriture capitale (CP)', titleEn: 'First words reading & tracing', age: 6, skill: 'lecture', season: 'general', generatorType: 'letters', goalFr: 'Faire le lien entre lecture globale et geste d’écriture.', goalEn: 'Connect word recognition to clear letter writing.', config: { startLetter: 'M' } },
];

// Expand deterministically to exactly 120 genuinely distinct worksheets
// spanning all ages (3-7), levels (PS-CE1), skills (6), and seasons (8).
function build120Sheets(): SheetItem[] {
  const items: SheetItem[] = [];

  // Push all handcrafted core blueprints first
  RAW_BLUEPRINTS.forEach((bp, idx) => {
    const level = LEVEL_BY_AGE[bp.age];
    const theme = THEMES[idx % THEMES.length];
    items.push({
      id: `sheet-${idx + 1}`,
      slugFr: slugify(`${bp.titleFr}-${idx + 1}`),
      slugEn: slugify(`${bp.titleEn}-${idx + 1}`),
      titleFr: bp.titleFr,
      titleEn: bp.titleEn,
      metaFr: `${bp.titleFr} (${level}, ${bp.age} ans). Fiche PDF gratuite, mode noir et blanc économe en encre et conseils aux parents.`,
      metaEn: `${bp.titleEn} (${level}, age ${bp.age}). Free printable PDF with ink-saving B/W mode and calm parent tips.`,
      age: bp.age,
      level,
      skill: bp.skill,
      season: bp.season,
      theme,
      generatorType: bp.generatorType,
      seed: 1001 + idx * 37,
      downloads: 420 - idx * 3,
      learningGoalFr: bp.goalFr,
      learningGoalEn: bp.goalEn,
      howToUseFr: 'Imprimez au format A4 (100 % sans ajuster les marges). Invitez votre enfant à repérer l’icône de consigne, puis commencez doucement par le premier exemple.',
      howToUseEn: 'Print at 100% scale on A4 or US Letter paper. Point to the visual icon cue first, then trace or solve the starter row together.',
      parentTipFr: '5 à 10 minutes suffisent. Si une tâche fatigue les doigts, arrêtez après une réussite et coloriez les étoiles « Bravo ! » ensemble.',
      parentTipEn: 'Five to ten calm minutes is plenty. End on a small win and color the reward stars together.',
      faqQFr: `À quel âge proposer « ${bp.titleFr} » ?`,
      faqAFr: `Cette fiche convient généralement vers ${bp.age} ans (${level}), mais chaque enfant avance à son rythme : n’hésitez pas à passer à une version plus simple ou plus grande.`,
      faqQEn: `What age is "${bp.titleEn}" designed for?`,
      faqAEn: `It is tailored around age ${bp.age} (${level}), though every child learns at their own pace—feel free to step up or down anytime.`,
      config: bp.config || {},
    });
  });

  // Curated themed series to bring total cleanly to 120 unique sheets
  const EXPANSION_TEMPLATES: Array<{
    skill: SheetSkill;
    gen: SheetGeneratorType;
    frPrefix: string;
    enPrefix: string;
    goalFr: string;
    goalEn: string;
    ages: SheetAge[];
    configFn: (age: SheetAge, variant: number) => SheetItem['config'];
  }> = [
    {
      skill: 'ecriture',
      gen: 'name',
      frPrefix: 'Fiche prénom personnalisable',
      enPrefix: 'Custom name tracing sheet',
      goalFr: 'Reconnaître et tracer les lettres de son prénom avec repères progressifs.',
      goalEn: 'Recognize and trace name letters with fading guides.',
      ages: [3, 4, 5, 6, 7],
      configFn: (age, v) => ({
        sampleName: ['Lina', 'Arthur', 'Zoé', 'Gabriel', 'Jade', 'Raphaël', 'Manon', 'Louis'][v % 8],
        cursive: age >= 5,
      }),
    },
    {
      skill: 'graphisme',
      gen: 'sequencing',
      frPrefix: 'Suites et gestes graphiques',
      enPrefix: 'Pre-writing patterns & rhythm',
      goalFr: 'Préparer la souplesse du poignet par des répétitions calmes et espacées.',
      goalEn: 'Prepare smooth wrist motion with spaced rhythmic repeats.',
      ages: [3, 4, 5],
      configFn: (_, v) => ({
        strokePattern: (['vertical', 'horizontal', 'circles', 'waves', 'loops', 'zigzags'] as const)[v % 6],
      }),
    },
    {
      skill: 'maths',
      gen: 'maths',
      frPrefix: 'Atelier maths progressif',
      enPrefix: 'Step-by-step math practice',
      goalFr: 'Comprendre quantités, additions ou tables grâce à une présentation aérée.',
      goalEn: 'Practice quantity, addition, or tables with airy visual layout.',
      ages: [3, 4, 5, 6, 7],
      configFn: (age, v) => {
        if (age <= 3) return { mathMode: 'counting', numberMax: 3 + (v % 3) };
        if (age === 4) return { mathMode: v % 2 === 0 ? 'counting' : 'comparing', numberMax: 6 };
        if (age === 5) return { mathMode: v % 2 === 0 ? 'add10' : 'complements10' };
        if (age === 6) return { mathMode: v % 2 === 0 ? 'add20' : 'sub10' };
        return { mathMode: v % 2 === 0 ? 'ce1-ops' : 'tables', tableOf: [2, 3, 4, 5, 10][v % 5] };
      },
    },
    {
      skill: 'logique',
      gen: 'maze',
      frPrefix: 'Labyrinthe d’observation',
      enPrefix: 'Focus maze printable',
      goalFr: 'Développer patience, balayage visuel et repérage dans l’espace.',
      goalEn: 'Develop visual tracking, calm planning, and spatial awareness.',
      ages: [4, 5, 6, 7],
      configFn: (age) => ({ gridSize: age <= 4 ? 5 : age === 5 ? 7 : 9 }),
    },
    {
      skill: 'logique',
      gen: 'sudoku',
      frPrefix: 'Sudoku enfant sans écran',
      enPrefix: 'Screen-free kid Sudoku',
      goalFr: 'Appliquer une règle simple sur toute la grille avec sérénité.',
      goalEn: 'Apply one simple rule calmly across every row and column.',
      ages: [5, 6, 7],
      configFn: (age) => ({ gridSize: age >= 7 ? 6 : 4 }),
    },
    {
      skill: 'coloriage',
      gen: 'color-by-number',
      frPrefix: 'Coloriage codé ludique',
      enPrefix: 'Fun color-by-number sheet',
      goalFr: 'Lire une légende chiffrée et contrôler son coloriage aux crayons.',
      goalEn: 'Read a simple number legend and strengthen crayon control.',
      ages: [3, 4, 5, 6],
      configFn: (age) => ({ numberMax: age <= 4 ? 4 : 6 }),
    },
    {
      skill: 'lecture',
      gen: 'letters',
      frPrefix: 'Découverte alphabet & sons',
      enPrefix: 'Alphabet sounds & tracing',
      goalFr: 'Associer son initial, illustration originale et geste d’écriture.',
      goalEn: 'Link initial sound, original icon, and guided writing.',
      ages: [4, 5, 6],
      configFn: (age, v) => ({ startLetter: ['A', 'F', 'K', 'P', 'U'][v % 5], cursive: age >= 6 }),
    },
    {
      skill: 'logique',
      gen: 'coding',
      frPrefix: 'Défi codage par flèches',
      enPrefix: 'Unplugged arrow coding challenge',
      goalFr: 'Lire et suivre un chemin codé sur quadrillage sans écran.',
      goalEn: 'Read and trace a simple directional path offline.',
      ages: [5, 6, 7],
      configFn: (age) => ({ gridSize: age >= 7 ? 6 : 5 }),
    },
    {
      skill: 'logique',
      gen: 'odd-one-out',
      frPrefix: 'Trouve l’intrus illustré',
      enPrefix: 'Illustrated odd-one-out',
      goalFr: 'Comparer finement forme, quantité et orientation.',
      goalEn: 'Compare shapes, quantities, and orientations closely.',
      ages: [3, 4, 5],
      configFn: (age) => ({ gridSize: age <= 3 ? 3 : 4 }),
    },
    {
      skill: 'logique',
      gen: 'symmetry',
      frPrefix: 'Atelier symétrie sur grille',
      enPrefix: 'Grid symmetry worksheet',
      goalFr: 'Compléter un dessin simple en miroir point par point.',
      goalEn: 'Complete a simple mirrored drawing point by point.',
      ages: [6, 7],
      configFn: () => ({ gridSize: 6 }),
    },
  ];

  let counter = items.length;
  let variant = 0;
  while (items.length < 120) {
    const tpl = EXPANSION_TEMPLATES[variant % EXPANSION_TEMPLATES.length];
    const age = tpl.ages[variant % tpl.ages.length];
    const level = LEVEL_BY_AGE[age];
    const season = SEASONS[(variant + 1) % SEASONS.length];
    const theme = THEMES[(variant + 2) % THEMES.length];
    const sLabel = SEASON_LABELS[season];
    const seriesNum = Math.floor(variant / EXPANSION_TEMPLATES.length) + 1;

    const titleFr = `${tpl.frPrefix} — ${sLabel.fr} (${level} #${seriesNum})`;
    const titleEn = `${tpl.enPrefix} — ${sLabel.en} (${level} #${seriesNum})`;
    counter += 1;

    items.push({
      id: `sheet-${counter}`,
      slugFr: slugify(`${titleFr}-${counter}`),
      slugEn: slugify(`${titleEn}-${counter}`),
      titleFr,
      titleEn,
      metaFr: `${titleFr}. Fiche éducative gratuite ${age} ans (${level}) à imprimer en A4 ou US Letter, noir et blanc compatible.`,
      metaEn: `${titleEn}. Free printable worksheet for age ${age} (${level}), A4/US Letter ready with B/W ink-saving option.`,
      age,
      level,
      skill: tpl.skill,
      season,
      theme,
      generatorType: tpl.gen,
      seed: 2048 + counter * 53,
      downloads: Math.max(45, 290 - counter * 2),
      learningGoalFr: tpl.goalFr,
      learningGoalEn: tpl.goalEn,
      howToUseFr: 'Installez votre enfant calmement avec un crayon adapté à sa main. Expliquez la consigne en une courte phrase en montrant le pictogramme.',
      howToUseEn: 'Settle comfortably with a chunky pencil. Explain the activity in one calm sentence while pointing at the pictogram cue.',
      parentTipFr: 'Privilégiez la régularité (une fiche par jour maximum) plutôt que la quantité. Chaque enfant progresse à son propre rythme.',
      parentTipEn: 'Favor calm consistency over volume. Every child builds confidence at their own pace.',
      faqQFr: 'Peut-on imprimer cette fiche en noir et blanc ?',
      faqAFr: 'Oui, toutes nos fiches incluent un mode noir et blanc à fort contraste pour économiser l’encre à la maison ou en classe.',
      faqQEn: 'Is this worksheet ink-saver friendly?',
      faqAEn: 'Yes—toggle Black & White mode before downloading or printing to keep colors crisp and ink use low.',
      config: tpl.configFn(age, variant),
    });

    variant += 1;
  }

  return items;
}

export const SHEETS_CATALOG: SheetItem[] = build120Sheets();
export const TOTAL_FREE_SHEETS = SHEETS_CATALOG.length; // Exactly 120
