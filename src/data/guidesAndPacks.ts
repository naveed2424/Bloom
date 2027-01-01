export interface GuideItem {
  id: string;
  slugFr: string;
  slugEn: string;
  titleFr: string;
  titleEn: string;
  excerptFr: string;
  excerptEn: string;
  author: string;
  roleFr: string;
  roleEn: string;
  reviewedDate: string;
  readTimeMin: number;
  sourceLabel: string;
  sourceUrl: string;
  sectionsFr: { heading: string; body: string }[];
  sectionsEn: { heading: string; body: string }[];
  faqsFr: { q: string; a: string }[];
  faqsEn: { q: string; a: string }[];
  image: string;
}

export interface PackItem {
  id: string;
  slugFr: string;
  slugEn: string;
  priceEur: number;
  priceUsd: number;
  pages: number;
  levelFr: string;
  levelEn: string;
  titleFr: string;
  titleEn: string;
  summaryFr: string;
  summaryEn: string;
  includesFr: string[];
  includesEn: string[];
  theme: 'animals' | 'space' | 'garden' | 'rainbow' | 'dinosaurs';
  stripePriceEnvKey: string;
}

export const PARENT_GUIDES: GuideItem[] = [
  {
    id: 'guide-prenom',
    slugFr: 'a-quel-age-apprendre-a-ecrire-son-prenom',
    slugEn: 'what-age-learn-to-write-name',
    titleFr: 'À quel âge apprendre à écrire son prénom ?',
    titleEn: 'At what age should a child learn to write their name?',
    excerptFr: 'Repères progressifs de la Petite Section au CP, dans le respect du rythme propre à chaque enfant et des recommandations officielles.',
    excerptEn: 'Gentle milestones from preschool to first grade, respecting each child’s natural pace without pressure.',
    author: 'Claire Delacroix',
    roleFr: 'Professeure des écoles (12 ans en cycle 1)',
    roleEn: 'Early Childhood Educator (12 years experience)',
    reviewedDate: '2026-11-18',
    readTimeMin: 5,
    sourceLabel: 'Éduscol — Programme d’enseignement de l’école maternelle',
    sourceUrl: 'https://eduscol.education.fr/document/50983/download',
    image: '/src/assets/images/hero_parent_child_tracing_1798816977052.jpg',
    sectionsFr: [
      {
        heading: 'D’abord reconnaître avant de tracer',
        body: 'Entre 3 et 4 ans (Petite Section), l’objectif prioritaire n’est pas la calligraphie parfaite mais la reconnaissance visuelle du prénom et la découverte du plaisir de laisser une trace. Commencez par pointer l’initiale ensemble sur le manteau, la boîte à goûter ou une fiche colorée.',
      },
      {
        heading: 'La progression naturelle des tracés (PS → MS → GS → CP)',
        body: 'En Moyenne Section (4–5 ans), la plupart des enfants explorent les capitales d’imprimerie avec de gros crayons triangulaires. En Grande Section (5–6 ans), l’écriture cursive est introduite progressivement après un travail régulier sur les gestes graphiques (lignes, boucles, ponts). Au CP, le lignage s’affine et l’enfant consolide la fluidité.',
      },
      {
        heading: 'Comment accompagner sans mettre de pression',
        body: 'Chaque enfant avance à son rythme. Privilégiez des séances courtes de 5 à 10 minutes dans le calme, valorisez la tenue souple du crayon et félicitez l’effort plutôt que la perfection. Si vous avez des questions sur la motricité fine ou le geste graphique, parlez-en simplement à l’enseignant de votre enfant.',
      },
    ],
    sectionsEn: [
      {
        heading: 'Recognition always comes before tracing',
        body: 'Between ages 3 and 4, the priority is visual recognition of their name and enjoying making marks on paper. Start by spotting the first letter together on cubbies, books, or a colorful name mat.',
      },
      {
        heading: 'A gentle progression from age 3 to 7',
        body: 'Around ages 4–5, children explore large uppercase letters using chunky triangular crayons. By ages 5–6, lowercase and connected script can be introduced smoothly alongside pre-writing strokes like loops and waves. By age 6–7, lines become smaller as control matures.',
      },
      {
        heading: 'Encouraging without pressure',
        body: 'Every child progresses at their own pace. Keep practice joyful and brief (5–10 minutes), praise effort over neatness, and check in with your child’s teacher or pediatrician if you have any questions about fine motor comfort.',
      },
    ],
    faqsFr: [
      {
        q: 'Faut-il corriger immédiatement une lettre inversée à 4 ans ?',
        a: 'Non. À 4–5 ans, les inversions ponctuelles (comme le E ou le S) sont très fréquentes. Montrez doucement le point de départ avec une petite flèche et félicitez les lettres bien orientées.',
      },
      {
        q: 'Quelle hauteur de lignes choisir ?',
        a: 'Nous recommandons 18 mm en Petite Section, 14 mm en Moyenne Section, 10 mm en Grande Section et 6 à 8 mm au CP/CE1.',
      },
    ],
    faqsEn: [
      {
        q: 'Should I correct reversed letters at age 4?',
        a: 'No need to worry. Occasional reversals are very common around ages 4–5. Gently point to the green start dot and celebrate every letter they complete proudly.',
      },
      {
        q: 'What letter height should I print?',
        a: 'We suggest 18 mm for age 3, 14 mm for age 4, 10 mm for age 5, and 6–8 mm for ages 6–7.',
      },
    ],
  },
  {
    id: 'guide-rentree',
    slugFr: 'preparer-la-rentree-gs-cp',
    slugEn: 'preparing-for-kindergarten-first-grade',
    titleFr: 'Préparer sereinement la rentrée en GS et au CP',
    titleEn: 'Calmly preparing for Kindergarten and Grade 1',
    excerptFr: 'Un rituel simple de 10 minutes pendant l’été : autonomie, graphisme doux, dénombrement ludique et jeux de logique sans surcharge.',
    excerptEn: 'A relaxed 10-minute summer routine covering independence, gentle tracing, counting games, and playful logic.',
    author: 'Claire Delacroix',
    roleFr: 'Professeure des écoles (12 ans en cycle 1)',
    roleEn: 'Early Childhood Educator (12 years experience)',
    reviewedDate: '2026-11-22',
    readTimeMin: 6,
    sourceLabel: 'Ministère de l’Éducation nationale — Attendus de fin de cycle 1',
    sourceUrl: 'https://www.education.gouv.fr/bo/21/Hebdo25/MENE2115794A.htm',
    image: '/src/assets/images/teacher_classroom_sheets_1798816979149.jpg',
    sectionsFr: [
      {
        heading: 'Miser sur la confiance avant les cahiers de vacances',
        body: 'La meilleure préparation à la rentrée reste un enfant curieux et reposé. Des petites activités de 5 à 10 minutes (un labyrinthe, quelques lettres du prénom, compter les pommes dans une assiette) suffisent amplement.',
      },
      {
        heading: 'Les 4 piliers utiles avant le CP',
        body: 'Se repérer dans l’espace d’une feuille (gauche/droite, haut/bas), reconnaître les petites quantités jusqu’à 5 sans compter un à un, écouter les sons des mots à l’oral et manipuler ciseaux et crayon avec plaisir.',
      },
    ],
    sectionsEn: [
      {
        heading: 'Build confidence before buying big workbooks',
        body: 'The best preparation for a new school year is a curious, rested child. Short 5–10 minute moments—a maze, a few name letters, counting apples at snack time—go a long way.',
      },
      {
        heading: 'Four helpful everyday habits',
        body: 'Left-to-right page flow, recognizing small groups up to 5 at a glance, listening to rhyming sounds aloud, and playful scissor/crayon comfort.',
      },
    ],
    faqsFr: [
      {
        q: 'Mon enfant ne sait pas encore lire avant le CP, est-ce normal ?',
        a: 'Oui, parfaitement normal : apprendre à lire est précisément le rôle du CP. Jouez simplement avec les rimes et la lecture partagée d’histoires.',
      },
    ],
    faqsEn: [
      {
        q: 'Is it okay if my child cannot read before Grade 1?',
        a: 'Yes, completely normal. Reading instruction begins in Grade 1—enjoy shared storybooks and playful sound games together.',
      },
    ],
  },
  {
    id: 'guide-graphisme',
    slugFr: 'graphisme-maternelle-progression-ps-gs',
    slugEn: 'pre-writing-patterns-progression-ages-3-6',
    titleFr: 'Graphisme maternelle : la progression PS, MS, GS',
    titleEn: 'Pre-writing lines and patterns: a gentle progression',
    excerptFr: 'Traits verticaux, horizontaux, ronds, ponts et boucles : dans quel ordre proposer les gestes graphiques pour préparer l’écriture cursive.',
    excerptEn: 'Vertical lines, circles, arches, and loops: the natural sequence that prepares small hands for cursive writing.',
    author: 'Thomas Béraud',
    roleFr: 'Rédacteur pédagogique (supports cycle 1 & 2)',
    roleEn: 'Curriculum Designer (Early Years)',
    reviewedDate: '2026-12-01',
    readTimeMin: 4,
    sourceLabel: 'Éduscol — Le graphisme et l’écriture en maternelle',
    sourceUrl: 'https://eduscol.education.fr/',
    image: '/src/assets/images/parent_guide_reading_1798816980028.jpg',
    sectionsFr: [
      {
        heading: 'Du grand geste au petit geste',
        body: 'Avant de tracer sur une feuille A4, invitez votre enfant à faire le geste en grand : dans l’air, dans la farine ou sur un grand carton. Le mouvement de l’épaule et du coude prépare le poignet et les doigts.',
      },
      {
        heading: 'Ordre conseillé des motifs',
        body: 'PS : lignes verticales, horizontales, points, quadrillage simple. MS : ronds (sens inverse des aiguilles d’une montre), lignes brisées, obliques. GS : ponts, vagues, boucles hautes et basses, créneaux et spirales.',
      },
    ],
    sectionsEn: [
      {
        heading: 'From big arm movements to tiny finger strokes',
        body: 'Before sitting down with a pencil, let kids practice the motion big—in the air, on a chalk board, or in sand. Shoulder and elbow fluency prepares the fingers.',
      },
      {
        heading: 'Suggested pattern order',
        body: 'Age 3: vertical & horizontal lines, dots. Age 4: counter-clockwise circles, zigzags, diagonals. Age 5: arches, waves, loops, and gentle spirals.',
      },
    ],
    faqsFr: [
      {
        q: 'Pourquoi les ronds tournent-ils vers la gauche ?',
        a: 'Parce que la plupart des lettres cursives rondes (a, c, d, g, o, q) s’amorcent dans le sens anti-horaire. Prendre cette habitude tôt rend l’écriture cursive plus fluide.',
      },
    ],
    faqsEn: [
      {
        q: 'Why draw circles counter-clockwise?',
        a: 'Most round letters (a, c, d, g, o, q) start by moving left and down. Building that gentle habit early keeps writing smooth.',
      },
    ],
  },
  {
    id: 'guide-maths',
    slugFr: 'maths-maternelle-compter-sans-reciter',
    slugEn: 'preschool-math-counting-with-meaning',
    titleFr: 'Maths maternelle : compter sans réciter par cœur',
    titleEn: 'Early math: building real number sense beyond reciting',
    excerptFr: 'La différence entre dire « 1, 2, 3, 4, 5 » et comprendre réellement la quantité « 5 » grâce aux jetons, pommes et compléments visuels.',
    excerptEn: 'Why saying "1, 2, 3, 4, 5" is different from understanding quantity, and how visual counters build confidence.',
    author: 'Claire Delacroix',
    roleFr: 'Professeure des écoles (12 ans en cycle 1)',
    roleEn: 'Early Childhood Educator (12 years experience)',
    reviewedDate: '2026-12-05',
    readTimeMin: 5,
    sourceLabel: 'Éduscol — Construire les premiers outils pour structurer sa pensée',
    sourceUrl: 'https://eduscol.education.fr/',
    image: '/src/assets/images/teacher_classroom_sheets_1798816979149.jpg',
    sectionsFr: [
      {
        heading: 'Manipuler avant d’écrire les chiffres',
        body: 'Sur nos fiches PS et MS, chaque quantité est accompagnée d’objets simples (pommes, étoiles, cercles à colorier). Demandez à votre enfant de toucher chaque objet une seule fois en comptant doucement.',
      },
      {
        heading: 'Les décompositions magiques jusqu’à 10',
        body: 'Comprendre que 5 c’est « 3 et encore 2 » ou « 4 et 1 » prépare merveilleusement les additions du CP et les compléments à 10 sans avoir à tout recalculer sur les doigts.',
      },
    ],
    sectionsEn: [
      {
        heading: 'Touch and count before writing numerals',
        body: 'On our preschool sheets, every number is paired with clear icons (apples, stars, dots). Invite your child to point to each object once as they count.',
      },
      {
        heading: 'Composing numbers up to 10',
        body: 'Seeing that 5 is "3 and 2" or "4 and 1" builds strong mental math before Grade 1 addition ever starts.',
      },
    ],
    faqsFr: [
      {
        q: 'Combien d’exercices de maths faire sur une fiche ?',
        a: 'Entre 4 et 6 petites tâches bien espacées suffisent pour les 4–6 ans afin de garder une réussite rapide et gratifiante.',
      },
    ],
    faqsEn: [
      {
        q: 'How many problems should be on one page?',
        a: 'Four to six well-spaced problems keep ages 4–6 focused and ending on a proud note.',
      },
    ],
  },
  {
    id: 'guide-logique',
    slugFr: 'pourquoi-les-jeux-de-logique-sont-essentiels',
    slugEn: 'why-logic-puzzles-matter-for-young-learners',
    titleFr: 'Pourquoi les jeux de logique comptent autant que l’écriture',
    titleEn: 'Why logic puzzles matter just as much as tracing',
    excerptFr: 'Labyrinthes, intrus, sudokus 4×4 et codage débranché développent observation, mémoire de travail et concentration sans écran.',
    excerptEn: 'Mazes, odd-one-out, 4x4 Sudoku, and screen-free arrow coding build observation, working memory, and calm focus.',
    author: 'Thomas Béraud',
    roleFr: 'Rédacteur pédagogique (supports cycle 1 & 2)',
    roleEn: 'Curriculum Designer (Early Years)',
    reviewedDate: '2026-12-12',
    readTimeMin: 4,
    sourceLabel: 'Éduscol — Résolution de problèmes et pensée logique',
    sourceUrl: 'https://eduscol.education.fr/',
    image: '/src/assets/images/parent_guide_reading_1798816980028.jpg',
    sectionsFr: [
      {
        heading: 'Penser, anticiper, vérifier',
        body: 'Une fiche de logique apprend à l’enfant à observer avant d’agir, à tester une piste avec le doigt dans un labyrinthe, puis à accepter de recommencer avec le sourire si le chemin est fermé.',
      },
      {
        heading: 'Adapter la taille au niveau',
        body: 'Un Sudoku 4×4 avec des formes simples est idéal dès 5 ans. À 6–7 ans, le Sudoku 6×6 et les grilles de codage débranché (suivre les flèches) rencontrent un grand succès.',
      },
    ],
    sectionsEn: [
      {
        heading: 'Observe, try, and try again happily',
        body: 'Logic sheets invite children to scan a page, trace a maze with one finger first, and feel safe retrying a path—wonderful calm habits for any age.',
      },
      {
        heading: 'Match grid size to age',
        body: '4×4 Sudokus are great from age 5; 6×6 grids and unplugged arrow coding shine around ages 6–7.',
      },
    ],
    faqsFr: [
      {
        q: 'Faut-il imprimer la page corrigé ?',
        a: 'Inutile de l’imprimer si vous la consultez simplement sur écran pour vérifier calmement avec votre enfant.',
      },
    ],
    faqsEn: [
      {
        q: 'Do I need to print the answer key?',
        a: 'No—save paper by glancing at the answer key right on screen when checking together.',
      },
    ],
  },
  {
    id: 'guide-privacy',
    slugFr: 'ecrans-vie-privee-enfants-nos-engagements',
    slugEn: 'children-privacy-and-screen-free-learning-promise',
    titleFr: 'Vie privée des enfants : nos engagements concrets',
    titleEn: 'Children’s privacy: our concrete safety commitments',
    excerptFr: 'Aucun compte enfant, prénoms traités dans votre navigateur, aucune publicité ciblée et respect RGPD / COPPA expliqué simplement.',
    excerptEn: 'Parent-only accounts, browser-local names for free tools, zero behavioral ads, and plain-language GDPR-K / COPPA safeguards.',
    author: 'Naveed Afzal',
    roleFr: 'Fondateur de PetitTracé',
    roleEn: 'Founder of PetitTracé',
    reviewedDate: '2026-12-20',
    readTimeMin: 3,
    sourceLabel: 'CNIL — Protéger les données des mineurs',
    sourceUrl: 'https://www.cnil.fr/fr/la-protection-des-donnees-des-mineurs',
    image: '/src/assets/images/hero_parent_child_tracing_1798816977052.jpg',
    sectionsFr: [
      {
        heading: 'Les adultes utilisent le site, les enfants utilisent le papier',
        body: 'PetitTracé est conçu pour les parents et les enseignants. Lorsque vous générez une fiche gratuite avec un prénom, tout se passe directement dans votre navigateur : aucun prénom n’est envoyé ni stocké sur un serveur tiers.',
      },
      {
        heading: 'Transparence complète sur les données',
        body: 'Pour les comptes parents optionnels, nous ne demandons que le prénom et l’âge (3–8 ans) afin d’organiser vos cahiers. Aucun nom de famille enfant, aucune photo, aucun chat, aucune publicité.',
      },
    ],
    sectionsEn: [
      {
        heading: 'Adults use the site; children use the printed paper',
        body: 'When you type a child’s name into our free generators, the PDF is rendered locally inside your browser—nothing is sent to ad networks or stored on external servers.',
      },
      {
        heading: 'Minimal data by design',
        body: 'Optional parent accounts store only a child’s first name and age (3–8). No child email accounts, no photos, no comments, no behavioral tracking.',
      },
    ],
    faqsFr: [
      {
        q: 'Puis-je supprimer toutes mes données en un clic ?',
        a: 'Oui. Depuis votre espace Compte, vous pouvez exporter vos profils au format JSON ou supprimer définitivement votre compte.',
      },
    ],
    faqsEn: [
      {
        q: 'Can I delete my data anytime?',
        a: 'Yes. Inside your Account page you can export your saved profiles as JSON or permanently delete your account.',
      },
    ],
  },
];

export const PRINTABLE_PACKS: PackItem[] = [
  {
    id: 'pack-rentree-ps-ms',
    slugFr: 'pack-rentree-maternelle-ps-ms',
    slugEn: 'preschool-starter-pack-ages-3-5',
    priceEur: 4.99,
    priceUsd: 5.49,
    pages: 32,
    levelFr: 'PS / MS · 3–5 ans',
    levelEn: 'Preschool · Ages 3–5',
    titleFr: 'Pack Rentrée Maternelle (PS/MS)',
    titleEn: 'Preschool Starter Pack (Ages 3–5)',
    summaryFr: '32 pages imprimables : tracés verticaux et boucles, chiffres 1 à 10 illustrés, puzzles de formes, premiers labyrinthes et diplôme.',
    summaryEn: '32 printable pages: pre-writing strokes, illustrated numbers 1–10, shape puzzles, first mazes, and a certificate.',
    includesFr: ['10 fiches graphisme progressif', '8 fiches nombres et pommes à compter', '8 jeux d’observation et intrus', '6 coloriages calmes & diplôme'],
    includesEn: ['10 progressive pre-writing sheets', '8 visual counting sheets', '8 observation & odd-one-out games', '6 calm coloring pages & diploma'],
    theme: 'garden',
    stripePriceEnvKey: 'STRIPE_PRICE_PACK_RENTREE',
  },
  {
    id: 'pack-cursive-gs-cp',
    slugFr: 'pack-ecriture-cursive-gs-cp',
    slugEn: 'french-cursive-writing-pack-ages-5-7',
    priceEur: 6.99,
    priceUsd: 7.49,
    pages: 48,
    levelFr: 'GS / CP · 5–7 ans',
    levelEn: 'Kindergarten / Grade 1 · Ages 5–7',
    titleFr: 'Pack Écriture Cursive Complète',
    titleEn: 'Complete Cursive Handwriting Pack',
    summaryFr: '48 fiches progressives A à Z avec lignage 3 lignes, points de départ, mots illustrés et pages d’enchaînement fluide.',
    summaryEn: '48 progressive A–Z cursive sheets with 3-line ruling, start dots, illustrated words, and gentle letter joins.',
    includesFr: ['26 pages lettres cursives A–Z', '10 fiches enchaînement de boucles', '8 fiches mots du quotidien', '4 fiches vierges lignées + étoile'],
    includesEn: ['26 A–Z cursive letter pages', '10 loop & join drills', '8 everyday word pages', '4 blank lined practice pages'],
    theme: 'animals',
    stripePriceEnvKey: 'STRIPE_PRICE_PACK_CURSIVE',
  },
  {
    id: 'pack-logique-defis',
    slugFr: 'pack-logique-et-cerveau-5-8-ans',
    slugEn: 'logic-brain-games-pack-ages-5-8',
    priceEur: 5.99,
    priceUsd: 6.49,
    pages: 40,
    levelFr: 'GS / CP / CE1 · 5–8 ans',
    levelEn: 'Ages 5–8',
    titleFr: 'Pack Logique & Défis sans écran',
    titleEn: 'Screen-Free Logic & Brain Pack',
    summaryFr: '40 défis imprimables avec corrigés : labyrinthes progressifs, Sudokus 4×4 et 6×6, codage débranché et symétries.',
    summaryEn: '40 printable challenges with answer keys: mazes, 4x4 & 6x6 Kid Sudokus, unplugged arrow coding, and symmetry grids.',
    includesFr: ['12 labyrinthes gradués', '10 Sudokus enfants (4×4 et 6×6)', '10 grilles de codage par flèches', '8 symétries + livret corrigés'],
    includesEn: ['12 progressive mazes', '10 Kid Sudokus (4×4 & 6×6)', '10 arrow coding grids', '8 symmetry sheets + answer key'],
    theme: 'space',
    stripePriceEnvKey: 'STRIPE_PRICE_PACK_LOGIQUE',
  },
  {
    id: 'pack-super-cahier',
    slugFr: 'pack-complet-maternelle-cp-ce1',
    slugEn: 'complete-family-bundle-ages-3-8',
    priceEur: 9.99,
    priceUsd: 10.99,
    pages: 110,
    levelFr: 'PS à CE1 · 3–8 ans',
    levelEn: 'Full Bundle · Ages 3–8',
    titleFr: 'Grand Coffret Famille (3–8 ans)',
    titleEn: 'Complete Family Printable Bundle',
    summaryFr: 'Les 3 packs réunis en un seul téléchargement économique pour accompagner les fratries toute l’année.',
    summaryEn: 'All three packs together in one value download to support siblings all year long.',
    includesFr: ['Pack Rentrée Maternelle (32 p.)', 'Pack Écriture Cursive (48 p.)', 'Pack Logique & Défis (40 p.)', 'Bonus : mémo tables 2 à 10'],
    includesEn: ['Preschool Starter Pack (32 p.)', 'Cursive Handwriting Pack (48 p.)', 'Logic & Brain Pack (40 p.)', 'Bonus: multiplication cheat sheet'],
    theme: 'rainbow',
    stripePriceEnvKey: 'STRIPE_PRICE_PACK_BUNDLE',
  },
];

export const KEYWORD_MAP_SUMMARY = [
  { type: 'Hub court', fr: 'fiches maternelle à imprimer', en: 'preschool worksheets', page: '/fiches' },
  { type: 'Hub court', fr: 'exercices GS / fiches CP', en: 'kindergarten worksheets', page: '/niveaux/gs' },
  { type: 'Hub court', fr: 'coloriages à imprimer', en: 'coloring pages for kids', page: '/fiches?skill=coloriage' },
  { type: 'Outil longue traîne', fr: 'fiche prénom à imprimer / pointillés', en: 'personalized name tracing worksheet free', page: '/generateur-fiche-prenom' },
  { type: 'Outil longue traîne', fr: 'tracer son prénom en cursive CP', en: 'preschool name practice printable', page: '/ecrire-son-prenom-en-cursive-cp' },
  { type: 'Maths longue traîne', fr: 'additions CP à imprimer / compléments à 10', en: 'kindergarten addition worksheets printable', page: '/generateur-maths' },
  { type: 'Logique longue traîne', fr: 'labyrinthe enfant 5 ans / sudoku enfant', en: 'maze for 5 year old printable', page: '/generateur-labyrinthes' },
  { type: 'Saisonnier', fr: 'activités Noël maternelle à imprimer', en: 'Christmas preschool printable sheets', page: '/fiches?season=noel' },
  { type: 'Guide E-E-A-T', fr: 'à quel âge écrire son prénom', en: 'what age learn to write name', page: '/guides/a-quel-age-apprendre-a-ecrire-son-prenom' },
];
