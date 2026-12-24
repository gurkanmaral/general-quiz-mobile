import { Platform, type ViewStyle } from 'react-native';

/**
 * KNO. design tokens: the "Bilgi Adaları" world. A clear sea ground, white rounded panels with soft
 * shadows, flat island colours as category tints and ink capsules for the main action.
 */
export const colors = {
  ink: '#1f2421',
  /** The sea: the ground every screen sits on. */
  paper: '#cfe9ff',
  white: '#ffffff',
  /** Links and focus. */
  blue: '#2147ff',
  lime: '#8ed462',
  coral: '#ff705d',
  /** The logo mark only. */
  yellow: '#ffd83d',
  sky: '#b7ece5',
  // Pale tiles and states (island shore tints)
  violet: '#f1dcff',
  blush: '#ffd9d3',
  mint: '#e6f6d9',
  cream: '#fbf5a8',
  ice: '#d9edff',
  lilac: '#f9edff',
  stone: '#e4edf3',
  /** Inset surface on a white panel: idle controls, inputs, meters. */
  panel: '#e1f1ff',
  correct: '#d6f3bf',
  live: '#1fa84a',
  up: '#1c6b2f',
  down: '#b8321f',
  muted: '#55615b',
  faint: 'rgba(31,36,33,0.32)',
  /** Hairlines and dashed outlines. */
  line: 'rgba(31,36,33,0.16)',
  shallow: '#e6f5ff',
  halo: '#d9eeff',
  deep: '#a6d0f4',
} as const;

/** Font family names as loaded by useFonts in the root layout. */
export const fonts = {
  display: 'Onest_800ExtraBold',
  displayMedium: 'Onest_700Bold',
  body: 'Onest_500Medium',
  bodyBold: 'Onest_600SemiBold',
  bodyHeavy: 'Onest_700Bold',
  bodyBlack: 'Onest_800ExtraBold',
} as const;

export const ISLAND_KEYS = ['Technology', 'Science', 'Movies', 'Music', 'History', 'Books', 'World'] as const;
export type IslandKey = (typeof ISLAND_KEYS)[number];

/** Each category is an island: its land colour, shore rim, hills and a pale tint for tiles and chips. */
export const islands: Record<IslandKey, { land: string; shore: string; hill: string; tint: string }> = {
  Technology: { land: '#8ed462', shore: '#d6f3bf', hill: '#6fc043', tint: '#e6f6d9' },
  Science: { land: '#2ba0ff', shore: '#a9d7ff', hill: '#1785e2', tint: '#d9edff' },
  Movies: { land: '#ff705d', shore: '#ffcbc3', hill: '#ea5340', tint: '#ffe1dc' },
  Music: { land: '#ebc1ff', shore: '#f9edff', hill: '#d9a0f8', tint: '#f6e6ff' },
  History: { land: '#f5e211', shore: '#fbf5a8', hill: '#dcc900', tint: '#fcf7bd' },
  Books: { land: '#ffa24c', shore: '#ffd9b2', hill: '#f08a2b', tint: '#ffe6cc' },
  World: { land: '#2fc4b2', shore: '#b7ece5', hill: '#1ca999', tint: '#d3f3ee' },
};

/** The screen's ground while a question of that island is open. */
export const islandPages: Record<IslandKey, string> = {
  Technology: '#a5df7e',
  Science: '#6cbcff',
  Movies: '#ff9c8e',
  Music: '#ebc1ff',
  History: '#f7e95a',
  Books: '#ffb56b',
  World: '#6fd8ca',
};

/** The live game: night at sea. */
export const night = {
  ground: '#12304f',
  deep: '#0c2340',
  raised: '#1c3d63',
  fill: '#35618f',
  text: '#ffffff',
  soft: '#cfe9ff',
  /** The four answers, in order. */
  options: ['#ff8a7a', '#6cbcff', '#ffd83d', '#8ed462'],
} as const;

const ISLAND_ALIASES: Record<string, IslandKey> = {
  technology: 'Technology', tech: 'Technology', teknoloji: 'Technology', computing: 'Technology', internet: 'Technology',
  science: 'Science', bilim: 'Science', nature: 'Science', space: 'Science',
  movies: 'Movies', movie: 'Movies', film: 'Movies', films: 'Movies', filmler: 'Movies', cinema: 'Movies', tv: 'Movies',
  music: 'Music', muzik: 'Music',
  history: 'History', tarih: 'History',
  books: 'Books', book: 'Books', kitap: 'Books', kitaplar: 'Books', literature: 'Books', edebiyat: 'Books',
  world: 'World', dunya: 'World', geography: 'World', cografya: 'World', travel: 'World',
};

/**
 * The island for whatever category text arrives (English or Turkish, any case). An unknown
 * category still lands somewhere: the same text always picks the same island.
 */
export function islandFor(category: string | null | undefined): IslandKey {
  const key = (category ?? '')
    .trim()
    .replaceAll('İ', 'i')
    .replaceAll('I', 'i')
    .toLowerCase()
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
  const known = ISLAND_ALIASES[key];
  if (known) return known;
  if (!key) return 'World';
  let sum = 0;
  for (let index = 0; index < key.length; index += 1) sum += key.charCodeAt(index);
  return ISLAND_KEYS[sum % ISLAND_KEYS.length]!;
}

/** Quiz accent colours by theme: pale island tints. */
export const accents: Record<string, string> = {
  violet: islands.Music.tint,
  crimson: islands.Movies.tint,
  cyan: islands.Science.tint,
  amber: islands.History.tint,
  coral: islands.Books.tint,
  blue: islands.Science.tint,
  emerald: islands.Technology.tint,
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const radius = { control: 20, card: 24, panel: 28, pill: 999 } as const;

const SHADOW_COLOR = '#1b4a73';
const soft = (opacity: number, blur: number, y: number, elevation: number): ViewStyle =>
  Platform.select<ViewStyle>({
    android: { elevation, shadowColor: SHADOW_COLOR },
    default: { shadowColor: SHADOW_COLOR, shadowOpacity: opacity, shadowRadius: blur, shadowOffset: { width: 0, height: y } },
  }) as ViewStyle;

/** Soft blurred shadows; the view needs a background colour of its own. */
export const shadows = {
  none: {} as ViewStyle,
  sm: soft(0.12, 6, 2, 2),
  md: soft(0.14, 14, 6, 4),
  lg: soft(0.18, 24, 10, 8),
} as const;
