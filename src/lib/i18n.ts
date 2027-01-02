import { Lang } from './routes';

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const ASSETS = {
  heroGarden: asset('src/assets/images/hero_garden_butterflies_1798817539802.jpg'),
  mascotButterfly: asset('src/assets/images/mascot_butterfly_garden_1798817540088.jpg'),
  kidsColoringFlowers: asset('src/assets/images/kids_coloring_flowers_1798817541319.jpg'),
  heroParentChild: asset('src/assets/images/hero_parent_child_tracing_1798816977052.jpg'),
  parentGuideMaze: asset('src/assets/images/parent_guide_reading_1798816980028.jpg'),
  teacherClassroom: asset('src/assets/images/teacher_classroom_sheets_1798816979149.jpg'),
  blogTracingHome: asset('src/assets/images/blog_bloomkids_tracing_home_1798905658563.jpg'),
  blogPrintablesDesk: asset('src/assets/images/blog_bloomkids_printables_desk_1798905659564.jpg'),
};

export const LEVEL_ENGLISH_LABELS: Record<string, string> = {
  PS: 'Ages 2–3 · Toddler',
  MS: 'Ages 3–4 · Preschool',
  GS: 'Ages 4–5 · Pre-K',
  CP: 'Ages 5–6 · Kindergarten',
  CE1: 'Ages 6–8 · Early Primary',
};

export const UI_COPY = {
  en: {
    brand: 'bloomkids.org',
    tagline: 'Little Steps. Beautiful Learning.',
    nav: {
      generators: 'Tools',
      library: 'Worksheets',
      nameBook: 'Name Book',
      packs: 'Learning Packs',
      guides: 'Blog',
      about: 'About',
      cta: 'Create Free Worksheet',
      account: 'Account',
      login: 'Sign in',
      admin: 'Admin',
    },
    hero: {
      kicker: 'Little Steps. Beautiful Learning.',
      title: 'Make Learning Personal, One Little Step at a Time.',
      subtitle:
        'Create personalised name tracing sheets, alphabet practice, number activities, shapes, colours and fun printable worksheets in seconds. Designed to make early learning joyful for children and effortless for parents and teachers.',
      placeholder: 'Enter child’s name (e.g. Olivia, Noah, Maya)',
      label: 'Child’s name',
      tryBtn: 'Create Your Free Worksheet',
      secondaryBtn: 'Explore Free Worksheets',
      privacyNote: 'No account required · Instant PDF downloads · Print at home · Designed for early learners',
      previewTip: 'Live preview matches your printable US Letter or A4 PDF.',
    },
    popularTitle: 'Free printable worksheets',
    popularSubtitle:
      'Every worksheet comes with clear instructions, suggested age guidance, ink-saving black & white printing, and instant name personalisation.',
    generatorsTitle: 'Popular free learning tools',
    generatorsSubtitle:
      'Independent, easy-to-use worksheet generators designed for parents, preschool teachers, and homeschooling families.',
    bookPromoTitle: 'The Personalized Name Book',
    bookPromoDesc:
      'Create a multi-page printable PDF booklet featuring your child’s name on the cover, guided tracing rows, individual letter pages, and a printable completion certificate.',
    bookPromoCta: 'Build Your Name Book',
    newsletter: {
      title: 'Free printable ideas by email',
      subtitle:
        'Occasional notes with seasonal worksheets and early-learning tips for parents and teachers. Unsubscribe anytime.',
      emailPlaceholder: 'parent@example.com',
      ageLabel: 'Child’s age',
      button: 'Subscribe',
      consent: 'No spam, no child profiles, and no third-party data sharing.',
      success: 'Thank you for subscribing. Please check your inbox if email confirmation is enabled.',
      privacy: 'Used strictly for bloomkids.org printable updates.',
    },
    footer: {
      tagline:
        'Free personalised worksheets & creative learning tools for children aged 2 to 8. Calm, thoughtful printables for families and educators.',
      colTools: 'Free Tools',
      colLibrary: 'Explore',
      colHelp: 'Trust & Legal',
      dyslexiaLabel: 'Dyslexia-friendly font (Lexend)',
      bwNotice: 'Ink-saving B/W ready',
      copyright: '© 2027 bloomkids.org — All rights reserved.',
    },
    complianceBadge:
      'Every child develops at their own pace. bloomkids.org printables provide general educational practice and are not clinical, developmental, or diagnostic assessments.',
    common: {
      downloadPdfA4: 'Download A4 PDF',
      downloadPdfLetter: 'Download US Letter PDF',
      printSheet: 'Print Worksheet',
      bwMode: 'Black & White',
      colorMode: 'Colour Mode',
      showSolution: 'Show Answer Key',
      hideSolution: 'Hide Answer Key',
      personalize: 'Personalise with a name',
      backToLibrary: 'Back to worksheets',
      searchPlaceholder: 'Search worksheets (e.g. name, alphabet, numbers, shapes, maze)...',
      all: 'All',
      age: 'Age',
      level: 'Stage',
      skill: 'Skill',
      season: 'Theme',
      years: 'years',
      parentTip: 'Parent tip',
      learningGoal: 'Learning goal',
      howToUse: 'How to use this sheet',
      faqTitle: 'Frequently asked questions',
      relatedSheets: 'Related free worksheets',
      downloadPin: 'Download Pinterest Pin',
      copyLink: 'Copy share link',
      copied: 'Link copied',
      noResults: 'No worksheets match your filters. Try another search or reset.',
      resetFilters: 'Reset filters',
      free: 'Free',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      bravo: 'Well done',
      date: 'Date',
      nameHeader: 'Name',
    },
  },
} as const;

export const getCopy = (_lang?: Lang) => UI_COPY.en;
