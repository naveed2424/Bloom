import { ASSETS } from '../lib/i18n';
import { RouteKey } from '../lib/routes';

export interface LearningAgeStage {
  slug: string;
  shortLabel: string;
  label: string;
  subtitle: string;
  focusAreas: string[];
  guidanceNote: string;
  recommendedTools: Array<{ key: RouteKey; label: string }>;
  accent: string;
  tint: string;
  border: string;
  badgeBg: string;
}

export const LEARNING_AGE_STAGES: LearningAgeStage[] = [
  {
    slug: '2-3-years',
    shortLabel: 'Ages 2–3',
    label: 'Ages 2–3 · Toddler',
    subtitle: 'Big playful marks, bright colour spotting, and discovering simple shapes.',
    focusAreas: [
      'Chunky crayon gripping & joyful scribbling',
      'Spotting everyday colours (red, blue, yellow, green)',
      'Recognising circles, hearts, and big flowers',
    ],
    guidanceNote: 'Keep sessions tiny (3–5 minutes) and celebrate every happy mark on the page.',
    recommendedTools: [
      { key: 'gen-colours', label: 'Colour Learning' },
      { key: 'gen-shapes', label: 'Shape Tracing' },
    ],
    accent: '#DB2777',
    tint: '#FDF2F8',
    border: '#FBCFE8',
    badgeBg: '#FCE7F3',
  },
  {
    slug: '3-4-years',
    shortLabel: 'Ages 3–4',
    label: 'Ages 3–4 · Preschool',
    subtitle: 'Recognising their own first name, large tracing lines, and counting 1–5.',
    focusAreas: [
      'Large 16–18 mm first-name tracing with green start dots',
      'Counting dots, apples, and petals from 1 to 5',
      'Simple odd-one-out and shape matching puzzles',
    ],
    guidanceNote: 'Name recognition comes naturally before neat tracing—point out their first letter proudly.',
    recommendedTools: [
      { key: 'gen-name', label: 'Name Tracing' },
      { key: 'gen-numbers', label: 'Numbers 0–5' },
    ],
    accent: '#0284C7',
    tint: '#F0F9FF',
    border: '#BAE6FD',
    badgeBg: '#E0F2FE',
  },
  {
    slug: '4-5-years',
    shortLabel: 'Ages 4–5',
    label: 'Ages 4–5 · Pre-K',
    subtitle: 'Tracing letters A–Z, counting to 10, easy mazes, and cheerful sight words.',
    focusAreas: [
      'Uppercase and lowercase letter pairs (Aa, Bb, Cc)',
      'Counting visual sets and tracing numerals 0–10',
      'Finger-first mazes and colourful shape outlines',
    ],
    guidanceNote: 'Occasional reversed letters are completely normal at age 4–5—gentle reminders work best.',
    recommendedTools: [
      { key: 'gen-letters', label: 'Alphabet A–Z' },
      { key: 'gen-mazes', label: 'Easy Mazes' },
    ],
    accent: '#059669',
    tint: '#ECFDF5',
    border: '#A7F3D0',
    badgeBg: '#D1FAE5',
  },
  {
    slug: '5-6-years',
    shortLabel: 'Ages 5–6',
    label: 'Ages 5–6 · Kindergarten',
    subtitle: 'First & last name practice, short words, early addition, and 4×4 Sudoku.',
    focusAreas: [
      'Comfortable spacing between first and last names',
      'Visual additions, subtractions, and number bonds to 10',
      'Fun word tracing and beginner 4×4 logic grids',
    ],
    guidanceNote: 'Short 10-minute routines build steady confidence without tiring little hands.',
    recommendedTools: [
      { key: 'gen-full-name', label: 'First & Last Name' },
      { key: 'gen-maths', label: 'Math Sheets' },
    ],
    accent: '#D97706',
    tint: '#FFFBEB',
    border: '#FDE68A',
    badgeBg: '#FEF3C7',
  },
  {
    slug: '6-8-years',
    shortLabel: 'Ages 6–8',
    label: 'Ages 6–8 · Early Primary',
    subtitle: 'Connected handwriting sentences, numbers to 100, and clever coding puzzles.',
    focusAreas: [
      'Short sentence copywriting with blank independent rows',
      'Addition/subtraction to 20–100 and intro tables',
      'Arrow coding grids, symmetry, and 6×6 Sudoku',
    ],
    guidanceNote: 'Encourage neat pacing and let kids pick their favourite theme to keep practice exciting.',
    recommendedTools: [
      { key: 'gen-handwriting', label: 'Handwriting' },
      { key: 'gen-logic', label: 'Logic Puzzles' },
    ],
    accent: '#7C3AED',
    tint: '#F5F3FF',
    border: '#DDD6FE',
    badgeBg: '#EDE9FE',
  },
];

export interface GuideItem {
  id: string;
  slugFr: string;
  slugEn: string;
  category: string;
  titleEn: string;
  excerptEn: string;
  author: string;
  publishedDate: string;
  reviewedDate: string;
  readTimeMin: number;
  sourceLabel: string;
  sourceUrl: string;
  image: string;
  secondaryImage?: string;
  secondaryImageAlt?: string;
  secondaryImageCaption?: string;
  relatedTool: { key: RouteKey; label: string };
  sectionsEn: { heading: string; body: string }[];
  faqsEn: { q: string; a: string }[];
}

export const PARENT_GUIDES: GuideItem[] = [
  {
    id: 'guide-about-bloomkids',
    slugFr: 'about-bloomkids-free-personalised-worksheets-for-kids',
    slugEn: 'about-bloomkids-free-personalised-worksheets-for-kids',
    category: 'About bloomkids.org',
    titleEn: 'Welcome to bloomkids.org: Free Personalised Worksheets Made for Happy Early Learning',
    excerptEn: 'Discover how bloomkids.org helps parents, teachers, and homeschoolers create colourful, private, print-ready worksheets in seconds—with Blue, Pink, and Unisex themes for ages 2–8.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2027-01-02',
    reviewedDate: '2027-01-02',
    readTimeMin: 5,
    sourceLabel: 'bloomkids.org — Privacy & Learning Promise',
    sourceUrl: 'https://bloomkids.org/about',
    image: ASSETS.blogTracingHome,
    secondaryImage: ASSETS.blogPrintablesDesk,
    secondaryImageAlt: 'Bright wooden family table set up with blue and pink printable worksheets, chunky crayons, and fresh daisies',
    secondaryImageCaption: 'Print in vibrant Blue, Pink, or Unisex colour combinations—or switch to ink-saving Black & White anytime.',
    relatedTool: { key: 'gen-name', label: 'Create a Free Worksheet' },
    sectionsEn: [
      {
        heading: 'Why we built bloomkids.org',
        body: 'bloomkids.org started with a simple goal: give parents, preschool teachers, and homeschooling families a fast, joyful, and trustworthy way to print personalised worksheets for children aged 2 to 8. With our tagline “Little Steps. Beautiful Learning.”, every tool focuses on turning short 5- to 10-minute moments at the kitchen table into proud smiles—with zero forced sign-ups and zero distracting clutter.',
      },
      {
        heading: 'Every free learning tool in one colourful place',
        body: 'Instead of searching dozens of websites for one clean sheet, bloomkids.org brings 10+ free printable generators together: Name Tracing, First & Last Name Practice, Alphabet Tracing (A–Z), Number Tracing (0–100), Shape Tracing, Colour Learning, Custom Word Tracing, Handwriting Sentence Practice, Visual Math, Mazes, Logic Puzzles, and a Personalized Name Book—plus a searchable library of 120 ready-to-print worksheets.',
      },
      {
        heading: 'Blue for boys, Pink for girls, and Blue + Pink for everyone',
        body: 'Kids feel more excited to pick up a pencil when a worksheet matches their favourite colours. On bloomkids.org you can switch the entire site and worksheet previews between Boys · Blue, Girls · Pink, or our cheerful Unisex Blue + Pink combo in a single tap. Every generator also supports US Letter and A4 paper sizes, along with a one-click ink-saving Black & White mode for everyday printing at home or school.',
      },
      {
        heading: 'Designed for real privacy and busy classrooms',
        body: 'Adults use the website; children enjoy the printed paper. When you type a child’s name, custom sight words, or sentences into any free generator, everything stays right inside your web browser to render the preview and PDF file—nothing is sent to ad networks or stored on external servers. Teachers can even switch on Class List Batch mode to export up to 60 individual student name pages inside one crisp PDF packet.',
      },
    ],
    faqsEn: [
      {
        q: 'Is bloomkids.org completely free for families and teachers?',
        a: 'Yes. Every interactive worksheet generator and all 120 printable library sheets download instantly for free with no account required. Optional curated PDF learning packs are offered separately for anyone who wants a bundled binder set.',
      },
      {
        q: 'Can I choose between US Letter and A4 paper?',
        a: 'Yes. Every generator offers both US Letter (8.5 × 11 in) for North America and A4 (210 × 297 mm) for the UK, Australia, and international printers.',
      },
      {
        q: 'Are children’s names saved on a server?',
        a: 'No. Names typed into our free tools stay strictly inside your own browser to build the live preview and PDF download.',
      },
    ],
  },
  {
    id: 'guide-name-age',
    slugFr: 'what-age-learn-to-write-name',
    slugEn: 'what-age-learn-to-write-name',
    category: 'Name Tracing',
    titleEn: 'At what age should a child learn to write their name?',
    excerptEn: 'Gentle, pressure-free milestones from toddler recognition through kindergarten fluency.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-10-12',
    reviewedDate: '2026-12-20',
    readTimeMin: 5,
    sourceLabel: 'CDC — Early Childhood Milestones Overview',
    sourceUrl: 'https://www.cdc.gov/ncbddd/actearly/milestones/index.html',
    image: ASSETS.heroParentChild,
    relatedTool: { key: 'gen-name', label: 'Open Name Tracing Tool' },
    sectionsEn: [
      {
        heading: 'Recognition always comes before tracing',
        body: 'Around ages 2–3, spotting the first letter of their name on a cubby, story book, or brightly coloured mat builds joyful ownership. You do not need to rush pencil practice while hands are still strengthening.',
      },
      {
        heading: 'Big lines first, smaller lines later',
        body: 'Preschoolers (ages 3–4) feel happiest tracing extra-large 16–18 mm letters with chunky triangular crayons. By ages 4–6, spacing gently narrows to 10–12 mm as finger coordination settles.',
      },
    ],
    faqsEn: [
      {
        q: 'Should I correct reversed letters at age 4?',
        a: 'No need to worry. Occasional letter reversals are very common around ages 4–5. Gently point to the green starting dot and celebrate every completed letter.',
      },
    ],
  },
  {
    id: 'guide-fine-motor',
    slugFr: 'fun-fine-motor-activities-ages-2-5',
    slugEn: 'fun-fine-motor-activities-ages-2-5',
    category: 'Fine Motor',
    titleEn: '10 playful fine motor activities before pencil tracing',
    excerptEn: 'Playdough pinching, sticker peeling, flower petals, and finger mazes that build hand strength.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-10-18',
    reviewedDate: '2026-12-18',
    readTimeMin: 4,
    sourceLabel: 'NAEYC — Fine Motor Development in Play',
    sourceUrl: 'https://www.naeyc.org/',
    image: ASSETS.kidsColoringFlowers,
    relatedTool: { key: 'gen-shapes', label: 'Try Shape Tracing' },
    sectionsEn: [
      {
        heading: 'Play builds the muscles writing needs',
        body: 'Before tracing tiny letters, children build finger endurance through peeling stickers, threading chunky beads, watering garden plants with a small spray bottle, and squishing playdough.',
      },
      {
        heading: 'Pair big paper shapes with crayons',
        body: 'Colourful shape outlines like stars, hearts, and circles invite wide arm and wrist strokes that gradually refine into confident letter control.',
      },
    ],
    faqsEn: [
      {
        q: 'What crayons work best for beginners?',
        a: 'Short, chunky triangular crayons or broken pastel stubs naturally encourage a relaxed tripod grasp without nagging.',
      },
    ],
  },
  {
    id: 'guide-alphabet-order',
    slugFr: 'best-order-to-teach-alphabet-letters',
    slugEn: 'best-order-to-teach-alphabet-letters',
    category: 'Alphabet',
    titleEn: 'What order should kids practise alphabet letters?',
    excerptEn: 'Why starting with the letters inside your child’s own name sparks instant curiosity.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-10-25',
    reviewedDate: '2026-12-19',
    readTimeMin: 4,
    sourceLabel: 'Reading Rockets — Early Letter Knowledge',
    sourceUrl: 'https://www.readingrockets.org/',
    image: ASSETS.teacherClassroom,
    relatedTool: { key: 'gen-letters', label: 'Open Alphabet A–Z' },
    sectionsEn: [
      {
        heading: 'Start with meaningful letters first',
        body: 'Children care deeply about the letters in their own name, "M" for Mom, or "D" for Dad. Personal meaning turns tracing practice from a chore into a proud game.',
      },
      {
        heading: 'Group similar strokes together',
        body: 'Straight-line uppercase letters (L, I, T, E, F, H) are easier to trace before curved letters (S, G, Q) or tricky diagonals (K, X, Z).',
      },
    ],
    faqsEn: [
      {
        q: 'Uppercase or lowercase first?',
        a: 'Uppercase letters are often easier for early writing, while lowercase letters appear most often in books. Paired Aa sheets let kids see both side by side.',
      },
    ],
  },
  {
    id: 'guide-counting-sense',
    slugFr: 'preschool-math-counting-with-meaning',
    slugEn: 'preschool-math-counting-with-meaning',
    category: 'Numbers & Math',
    titleEn: 'Early math: helping kids understand numbers, not just recite them',
    excerptEn: 'Using bright dots, petals, and snacks to build real number sense up to 10 and 20.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-11-02',
    reviewedDate: '2026-12-22',
    readTimeMin: 5,
    sourceLabel: 'NAEYC — Early Math Concepts at Home',
    sourceUrl: 'https://www.naeyc.org/our-work/families/support-math-readiness',
    image: ASSETS.parentGuideMaze,
    relatedTool: { key: 'gen-numbers', label: 'Open Number Tracing' },
    sectionsEn: [
      {
        heading: 'Touch and count once',
        body: 'Invite children to gently tap each dot or picture once while counting aloud. One-to-one matching turns memorized chanting into lasting math understanding.',
      },
      {
        heading: 'Explore friendly number bonds',
        body: 'Spotting that 5 is "3 red dots and 2 blue dots" prepares children smoothly for mental addition in kindergarten.',
      },
    ],
    faqsEn: [
      {
        q: 'How many math problems belong on one page?',
        a: 'Four to six well-spaced visual problems keep young learners feeling successful and eager for tomorrow.',
      },
    ],
  },
  {
    id: 'guide-colours-shapes',
    slugFr: 'teaching-colours-and-shapes-playfully',
    slugEn: 'teaching-colours-and-shapes-playfully',
    category: 'Colours & Shapes',
    titleEn: 'Easy ways to teach colours and shapes every day',
    excerptEn: 'Turn kitchen snacks, garden flowers, and simple matching sheets into joyful mini games.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-11-08',
    reviewedDate: '2026-12-21',
    readTimeMin: 3,
    sourceLabel: 'Zero to Three — Playful Early Learning',
    sourceUrl: 'https://www.zerotothree.org/',
    image: ASSETS.heroGarden,
    relatedTool: { key: 'gen-colours', label: 'Open Colour Learning' },
    sectionsEn: [
      {
        heading: 'Go on a colour treasure hunt',
        body: 'After colouring a sheet together, ask your child to spot two yellow or blue items in the room—real-world connections lock in vocabulary naturally.',
      },
      {
        heading: 'One shape per day keeps it fun',
        body: 'Focus on just a circle or star at a time: trace the outline, count the sides, and draw a smiling face inside.',
      },
    ],
    faqsEn: [
      {
        q: 'When do kids usually recognise basic colours?',
        a: 'Many children start matching colours between ages 2 and 3 and naming several favourites between ages 3 and 4, each on their own timeline.',
      },
    ],
  },
  {
    id: 'guide-logic-mazes',
    slugFr: 'why-logic-puzzles-matter-for-young-learners',
    slugEn: 'why-logic-puzzles-matter-for-young-learners',
    category: 'Logic & Focus',
    titleEn: 'Why mazes and simple puzzles matter just as much as tracing',
    excerptEn: 'Screen-free mazes, Sudoku, and arrow coding build calm problem-solving habits.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-11-15',
    reviewedDate: '2026-12-20',
    readTimeMin: 4,
    sourceLabel: 'Harvard Center on the Developing Child',
    sourceUrl: 'https://developingchild.harvard.edu/',
    image: ASSETS.parentGuideMaze,
    relatedTool: { key: 'gen-logic', label: 'Open Logic Puzzles' },
    sectionsEn: [
      {
        heading: 'Trace with a finger first',
        body: 'Inviting children to test a maze path with their finger builds patience and makes retrying a blocked turn feel safe and silly rather than frustrating.',
      },
      {
        heading: 'Choose grids that invite quick wins',
        body: '4×4 Kid Sudoku and 5×5 easy mazes shine around ages 4–6; challenge learners with 6×6 Sudoku and arrow coding around ages 6–8.',
      },
    ],
    faqsEn: [
      {
        q: 'Should I print the answer key?',
        a: 'Save paper by peeking at the answer key right on your screen while celebrating solutions together.',
      },
    ],
  },
  {
    id: 'guide-routine-10min',
    slugFr: 'ten-minute-screen-free-learning-routine',
    slugEn: 'ten-minute-screen-free-learning-routine',
    category: 'Home Routines',
    titleEn: 'A joyful 10-minute screen-free morning worksheet routine',
    excerptEn: 'How one calm printable sheet a day builds readiness without tears or overwhelm.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-11-22',
    reviewedDate: '2026-12-21',
    readTimeMin: 4,
    sourceLabel: 'American Academy of Pediatrics — Healthy Media',
    sourceUrl: 'https://www.healthychildren.org/',
    image: ASSETS.heroParentChild,
    relatedTool: { key: 'name-book', label: 'Build a Name Book' },
    sectionsEn: [
      {
        heading: 'Short beats long every single time',
        body: 'Ending a worksheet while your child is still smiling leaves them excited for the next day. Keep a small tray with crayons, one printable page, and a star sticker.',
      },
      {
        heading: 'Mix skill sheets with pure fun',
        body: 'Alternate a name tracing page with a butterfly colouring sheet, easy maze, or colour-by-number flower so variety stays high.',
      },
    ],
    faqsEn: [
      {
        q: 'What if my child skips a day?',
        a: 'No pressure at all! Early learning thrives on warmth and consistency over months, not rigid daily checklists.',
      },
    ],
  },
  {
    id: 'guide-classroom-batch',
    slugFr: 'teacher-tips-classroom-name-tracing',
    slugEn: 'teacher-tips-classroom-name-tracing',
    category: 'Teachers',
    titleEn: 'How teachers batch 30 student name sheets in under a minute',
    excerptEn: 'Tips for US Letter/A4 printing, reusable dry-erase pockets, and saving classroom ink.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-12-01',
    reviewedDate: '2026-12-22',
    readTimeMin: 3,
    sourceLabel: 'bloomkids.org Classroom Guide',
    sourceUrl: 'https://bloomkids.org/name-tracing',
    image: ASSETS.teacherClassroom,
    relatedTool: { key: 'gen-name', label: 'Batch Class List' },
    sectionsEn: [
      {
        heading: 'One PDF for your entire class',
        body: 'Turn on Class List Batch mode in our Name Tracing Generator, paste up to 60 first names (one per line), and export a single ready-to-print PDF packet with one clean page per learner.',
      },
      {
        heading: 'Slip into dry-erase sleeves',
        body: 'Print once on sturdy paper and tuck into clear plastic pockets so students can practise happily all semester with washable dry-erase markers.',
      },
    ],
    faqsEn: [
      {
        q: 'Does bloomkids.org store my class roster?',
        a: 'Never. Every student name stays strictly inside your browser to create the local PDF file.',
      },
    ],
  },
  {
    id: 'guide-cursive-ready',
    slugFr: 'when-to-introduce-handwriting-sentences',
    slugEn: 'when-to-introduce-handwriting-sentences',
    category: 'Handwriting',
    titleEn: 'Moving smoothly from single words to short sentences',
    excerptEn: 'Finger spaces, encouraging affirmations, and copywriting practice for ages 5–8.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-12-08',
    reviewedDate: '2026-12-23',
    readTimeMin: 4,
    sourceLabel: 'Reading Rockets — Early Writing Tips',
    sourceUrl: 'https://www.readingrockets.org/',
    image: ASSETS.kidsColoringFlowers,
    relatedTool: { key: 'gen-handwriting', label: 'Handwriting Practice' },
    sectionsEn: [
      {
        heading: 'Celebrate finger spaces between words',
        body: 'Young writers love using a colourful popsicle stick or their own index finger to leave neat spaces between words on three-line writing paper.',
      },
      {
        heading: 'Copy kind, cheerful sentences',
        body: 'Short encouraging lines like "I can try my best today." keep handwriting meaningful and emotionally uplifting.',
      },
    ],
    faqsEn: [
      {
        q: 'Should sentences be traced or copied freehand?',
        a: 'Start with one faded tracing line directly above one blank line so children can glance straight up for confidence.',
      },
    ],
  },
  {
    id: 'guide-privacy-safety',
    slugFr: 'children-privacy-and-screen-free-learning-promise',
    slugEn: 'children-privacy-and-screen-free-learning-promise',
    category: 'Safety & Privacy',
    titleEn: 'Children’s privacy: why our free tools run locally in your browser',
    excerptEn: 'Plain-language summary of zero child accounts, local PDF generation, and ink-saving design.',
    author: 'bloomkids.org Editorial Team',
    publishedDate: '2026-12-15',
    reviewedDate: '2026-12-27',
    readTimeMin: 3,
    sourceLabel: 'FTC — COPPA Guidance for Parents',
    sourceUrl: 'https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions',
    image: ASSETS.heroGarden,
    relatedTool: { key: 'library', label: 'Browse Free Worksheets' },
    sectionsEn: [
      {
        heading: 'Adults use the screen; children enjoy the paper',
        body: 'bloomkids.org is built for parents, guardians, and teachers to create printable sheets in seconds. Names, custom words, and sentences never leave your browser when using our free generators.',
      },
      {
        heading: 'No forced sign-ups or hidden tricks',
        body: 'Every core tool and all 120 printable library sheets download immediately without creating a child profile or entering personal information.',
      },
    ],
    faqsEn: [
      {
        q: 'Can I clear my saved name preference?',
        a: 'Yes. Clear your browser’s site data anytime, or erase the name directly in the input box.',
      },
    ],
  },
];

export interface PackItem {
  id: string;
  slugFr: string;
  slugEn: string;
  priceUsd: number;
  ageRange: string;
  fileFormat: string;
  titleEn: string;
  shortDescEn: string;
  summaryEn: string;
  objectivesEn: string[];
  includesEn: string[];
  previewLabels: string[];
  accent: string;
  tint: string;
  border: string;
}

export const PRINTABLE_PACKS: PackItem[] = [
  {
    id: 'complete-preschool-learning-bundle',
    slugFr: 'complete-preschool-learning-bundle',
    slugEn: 'complete-preschool-learning-bundle',
    priceUsd: 9.99,
    ageRange: 'Suggested Ages 3–5',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: 'Complete Preschool Learning Bundle',
    shortDescEn: 'All-in-one binder set covering tracing lines, alphabet, numbers 0–10, shapes, and cheerful games.',
    summaryEn: 'A cohesive, ready-to-print digital PDF collection built for relaxed home learning or preschool mornings—packed with bright flower, animal, and rainbow visuals.',
    objectivesEn: ['Strengthen pencil control with large tracing paths', 'Recognise letters, shapes, and colours playfully', 'Build counting confidence up to 10'],
    includesEn: ['Pre-writing loops, waves & zigzags', 'Illustrated alphabet & numbers 0–10', 'Shape & colour matching mats', 'Bonus completion certificate'],
    previewLabels: ['Line Tracing', 'Numbers 0–10', 'Shape Match'],
    accent: '#DB2777',
    tint: '#FDF2F8',
    border: '#FBCFE8',
  },
  {
    id: 'kindergarten-handwriting-workbook',
    slugFr: 'kindergarten-handwriting-workbook',
    slugEn: 'kindergarten-handwriting-workbook',
    priceUsd: 6.99,
    ageRange: 'Suggested Ages 5–6',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: 'Kindergarten Handwriting Workbook',
    shortDescEn: 'Guided three-line uppercase, lowercase, sight word, and beginner sentence pages.',
    summaryEn: 'Structured three-line ruling designed for small hands transitioning from single letters to proud sight words and cheerful sentences.',
    objectivesEn: ['Smooth stroke order with green starting dots', 'Consistent spacing between letters and words', 'Confidence writing short everyday sentences'],
    includesEn: ['Uppercase & lowercase paired rows', 'High-frequency sight word tracing', 'Guided & blank copywriting lines', 'Ink-saving B/W printable option'],
    previewLabels: ['Aa–Zz Rows', 'Sight Words', 'Sentences'],
    accent: '#0284C7',
    tint: '#F0F9FF',
    border: '#BAE6FD',
  },
  {
    id: 'alphabet-and-phonics-starter-pack',
    slugFr: 'alphabet-and-phonics-starter-pack',
    slugEn: 'alphabet-and-phonics-starter-pack',
    priceUsd: 5.99,
    ageRange: 'Suggested Ages 3–5',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: 'Alphabet & Phonics Starter Pack',
    shortDescEn: 'A–Z letter tracing sheets paired with friendly beginning-sound word illustrations.',
    summaryEn: 'Celebrate every letter of the alphabet with clear outlines, simple phonics sound cues, and fun colouring spots.',
    objectivesEn: ['Connect uppercase and lowercase letter forms', 'Notice everyday beginning sounds aloud', 'Practise smooth letter formation'],
    includesEn: ['Dedicated A–Z letter practice sheets', 'Beginning sound spotting games', 'Uppercase/lowercase matching rows', 'Mini wall flashcard printables'],
    previewLabels: ['Letter Pages', 'Sound Match', 'Flashcards'],
    accent: '#059669',
    tint: '#ECFDF5',
    border: '#A7F3D0',
  },
  {
    id: 'numbers-and-counting-workbook',
    slugFr: 'numbers-and-counting-workbook',
    slugEn: 'numbers-and-counting-workbook',
    priceUsd: 5.49,
    ageRange: 'Suggested Ages 3–6',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: 'Numbers & Counting Workbook',
    shortDescEn: 'Visual counting sets, numeral tracing 0–20, comparing games, and intro number bonds.',
    summaryEn: 'Hands-on visual math pages that help young learners truly see what each quantity means using colourful counters and friendly objects.',
    objectivesEn: ['Count groups reliably with one-to-one touch', 'Trace numerals cleanly from 0 to 20', 'Discover early addition through number bonds'],
    includesEn: ['Numeral tracing rows with dots', 'Count & circle quantity sheets', 'More / less comparing games', 'Answer key reference page'],
    previewLabels: ['Count Dots', '0–20 Trace', 'More / Less'],
    accent: '#D97706',
    tint: '#FFFBEB',
    border: '#FDE68A',
  },
  {
    id: 'my-first-writing-workbook',
    slugFr: 'my-first-writing-workbook',
    slugEn: 'my-first-writing-workbook',
    priceUsd: 4.99,
    ageRange: 'Suggested Ages 2–4',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: 'My First Writing Workbook',
    shortDescEn: 'Extra-large playful paths, straight lines, curved rainbows, and starter shape tracing.',
    summaryEn: 'Gentle first-time pencil fun built specifically for toddlers and young preschoolers just discovering crayons and straight strokes.',
    objectivesEn: ['Build comfortable crayon grip strength', 'Follow wide dotted paths left to right', 'Enjoy tracing big circles, stars, and hearts'],
    includesEn: ['Extra-wide vertical & horizontal lines', 'Rainbow curves & flower loops', 'Jumbo shape colouring outlines', 'Simple encouragement stickers'],
    previewLabels: ['Wide Lines', 'Rainbow Arcs', 'Big Shapes'],
    accent: '#EA580C',
    tint: '#FFF7ED',
    border: '#FED7AA',
  },
  {
    id: '30-day-handwriting-practice-pack',
    slugFr: '30-day-handwriting-practice-pack',
    slugEn: '30-day-handwriting-practice-pack',
    priceUsd: 6.49,
    ageRange: 'Suggested Ages 5–8',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: '30-Day Handwriting Practice Pack',
    shortDescEn: 'One calm daily printable page for a full month of steady writing pride.',
    summaryEn: 'A simple, structured 30-day rhythm of short 10-minute copywriting pages featuring cheerful themes, affirmations, and neatness checks.',
    objectivesEn: ['Establish a relaxed daily writing habit', 'Improve legibility and consistent line sizing', 'Celebrate visible progress across 30 days'],
    includesEn: ['30 dated practice pages', 'Print & cursive warm-up lines', 'Encouraging quote sentences', 'Day 30 award certificate'],
    previewLabels: ['Daily Warmup', 'Copywriting', 'Certificate'],
    accent: '#7C3AED',
    tint: '#F5F3FF',
    border: '#DDD6FE',
  },
  {
    id: 'preschool-summer-activity-bundle',
    slugFr: 'preschool-summer-activity-bundle',
    slugEn: 'preschool-summer-activity-bundle',
    priceUsd: 7.49,
    ageRange: 'Suggested Ages 3–6',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: 'Sunny Garden & Summer Activity Pack',
    shortDescEn: 'Screen-free travel mazes, flower colour-by-number, symmetry, and butterfly puzzles.',
    summaryEn: 'Bright sunny garden activities perfect for rainy afternoons, road trips, and keeping young minds curious between school terms.',
    objectivesEn: ['Keep early skills fresh through playful games', 'Practise calm observation and pattern matching', 'Provide screen-free fun on the go'],
    includesEn: ['Graduated printable mazes', 'Flower & butterfly colour-by-number', 'Cut-and-match memory cards', 'Summer garden colouring pages'],
    previewLabels: ['Garden Mazes', 'Colour Key', 'Memory Pairs'],
    accent: '#0D9488',
    tint: '#F0FDFA',
    border: '#99F6E4',
  },
  {
    id: 'complete-name-tracing-collection',
    slugFr: 'complete-name-tracing-collection',
    slugEn: 'complete-name-tracing-collection',
    priceUsd: 4.99,
    ageRange: 'Suggested Ages 3–7',
    fileFormat: 'US Letter & A4 PDF',
    titleEn: 'Complete Name Tracing Collection',
    shortDescEn: 'Reusable template bundle featuring flowers, dinosaurs, ocean, space, and rainbow mats.',
    summaryEn: 'Designed to complement our free Name Tracing Generator with matching binder covers, rainbow tracing posters, and celebration certificates.',
    objectivesEn: ['Recognise and trace names across playful themes', 'Create wipe-clean dry-erase binder sheets', 'Celebrate writing milestones proudly'],
    includesEn: ['12 themed name mat frames', 'Name puzzle cut-and-paste guides', 'Printable dry-erase binder covers', 'Reward badges & certificate'],
    previewLabels: ['12 Themes', 'Name Puzzle', 'Binder Cover'],
    accent: '#E11D48',
    tint: '#FFF1F2',
    border: '#FECDD3',
  },
];

export const KEYWORD_MAP_SUMMARY = [
  { type: 'Core Hub', en: 'free printable worksheets for kids', page: '/worksheets' },
  { type: 'Tool', en: 'personalized name tracing worksheet free', page: '/name-tracing' },
  { type: 'Tool', en: 'first and last name tracing practice', page: '/first-and-last-name-tracing' },
  { type: 'Tool', en: 'alphabet tracing worksheets A-Z', page: '/alphabet-tracing' },
  { type: 'Tool', en: 'number tracing worksheets 0-100', page: '/number-tracing' },
  { type: 'Tool', en: 'shape and colour learning worksheets', page: '/shape-tracing' },
  { type: 'Math', en: 'kindergarten addition worksheets printable', page: '/math-worksheet-generator' },
  { type: 'Logic', en: 'maze for 5 year old printable', page: '/maze-generator' },
  { type: 'Guide', en: 'what age learn to write name', page: '/blog/what-age-learn-to-write-name' },
];
