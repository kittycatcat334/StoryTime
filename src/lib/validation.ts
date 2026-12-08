import type { StoryGenre } from '../types';

export const STORY_GENRES: StoryGenre[] = [
  'Literary',
  'Speculative',
  'Flash Fiction',
  'Noir & Mystery',
  'Slice of Life',
  'Historical',
];

export const STORY_BOUNDS = {
  titleMin: 2,
  titleMax: 140,
  deckMax: 280,
  bodyMin: 40,
  bodyMax: 35000,
  authorNameMin: 2,
  authorNameMax: 80,
  authorNoteMax: 600,
  contentWarningMax: 160,
  coverImageMax: 240,
  wordCountMin: 10,
  wordCountMax: 10000,
  readTimeMin: 1,
  readTimeMax: 60,
  editorialNoteMax: 1000,
  penNameMax: 80,
  bioMax: 400,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  coverImagePattern: /^\/src\/assets\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/,
} as const;

export const EDITORIAL_ILLUSTRATIONS = [
  {
    label: 'None (Typographic Plate)',
    path: '',
  },
  {
    label: 'Stone Lighthouse at Dusk',
    path: '/src/assets/images/lead_story_lighthouse_1796762158029.jpg',
  },
  {
    label: 'Station Bookshop in Rain',
    path: '/src/assets/images/story_rain_library_1796762158535.jpg',
  },
  {
    label: 'Clockmaker Bench',
    path: '/src/assets/images/story_clockmaker_atelier_1796762160046.jpg',
  },
  {
    label: 'Winter Glasshouse',
    path: '/src/assets/images/story_greenhouse_winter_1796762159985.jpg',
  },
] as const;

export function computeWordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function computeReadTimeMinutes(wordCount: number): number {
  return Math.min(
    STORY_BOUNDS.readTimeMax,
    Math.max(STORY_BOUNDS.readTimeMin, Math.round(wordCount / 210)),
  );
}

export function sanitizeCoverImage(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) return '';
  return STORY_BOUNDS.coverImagePattern.test(trimmed) ? trimmed : '';
}

export interface StoryDraftInput {
  title: string;
  deck: string;
  body: string;
  genre: StoryGenre;
  authorName: string;
  authorNote: string;
  contentWarning: string;
  coverImage: string;
}

export function validateStoryDraft(input: StoryDraftInput): string | null {
  const title = input.title.trim();
  const deck = input.deck.trim();
  const body = input.body.trim();
  const authorName = input.authorName.trim();
  const authorNote = input.authorNote.trim();
  const contentWarning = input.contentWarning.trim();

  if (title.length < STORY_BOUNDS.titleMin || title.length > STORY_BOUNDS.titleMax) {
    return `Title must be between ${STORY_BOUNDS.titleMin} and ${STORY_BOUNDS.titleMax} characters.`;
  }
  if (deck.length > STORY_BOUNDS.deckMax) {
    return `Subtitle deck must be ${STORY_BOUNDS.deckMax} characters or fewer.`;
  }
  if (authorName.length < STORY_BOUNDS.authorNameMin || authorName.length > STORY_BOUNDS.authorNameMax) {
    return `Author byline must be between ${STORY_BOUNDS.authorNameMin} and ${STORY_BOUNDS.authorNameMax} characters.`;
  }
  if (body.length < STORY_BOUNDS.bodyMin || body.length > STORY_BOUNDS.bodyMax) {
    return `Story manuscript must be between ${STORY_BOUNDS.bodyMin} and ${STORY_BOUNDS.bodyMax.toLocaleString()} characters.`;
  }
  const words = computeWordCount(body);
  if (words < STORY_BOUNDS.wordCountMin || words > STORY_BOUNDS.wordCountMax) {
    return `Story must contain between ${STORY_BOUNDS.wordCountMin} and ${STORY_BOUNDS.wordCountMax.toLocaleString()} words.`;
  }
  if (authorNote.length > STORY_BOUNDS.authorNoteMax) {
    return `Author note must be ${STORY_BOUNDS.authorNoteMax} characters or fewer.`;
  }
  if (contentWarning.length > STORY_BOUNDS.contentWarningMax) {
    return `Content note must be ${STORY_BOUNDS.contentWarningMax} characters or fewer.`;
  }
  if (!STORY_GENRES.includes(input.genre)) {
    return 'Please select a valid genre.';
  }
  return null;
}
