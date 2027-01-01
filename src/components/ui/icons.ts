// Stroke paths on a 24x24 grid, taken from the Alaka design.

/** Icons a category can use. Category.icon holds one of these names. */
const categoryIcons = {
  food: 'M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10M17 3c-4 3-4 10 0 10v8z',
  transport: 'M5 16V7a3 3 0 013-3h8a3 3 0 013 3v9zM5 11h14M8 16v3M16 16v3',
  housing: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  utilities: 'M13 3L5 14h6l-1 7 8-11h-6z',
  health: 'M12 20C5 15 3 12 3 9a5 5 0 019-3 5 5 0 019 3c0 3-2 6-9 11z',
  shopping: 'M6 8h12l1 12H5zM9 10V6a3 3 0 016 0v4',
  salary: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  freelance: 'M5 6h14v10H5zM3 19h18',
  investment: 'M4 17l6-6 4 4 6-8M15 7h5v5',
  gift: 'M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9C7 9 7 3 12 9c5-6 5 0 0 0',
  travel: 'M3 13l18-8-6 16-3-7z',
  education: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  coffee: 'M5 9h11v6a5 5 0 01-11 0zM16 10h2a3 3 0 010 6h-2M8 3v3M12 3v3',
  phone: 'M7 3h10v18H7zM11 18h2',
  music: 'M9 18V5l10-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z',
  fitness: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',
  pet: 'M8 19c0-3 2-6 4-6s4 3 4 6zM5 10h.01M9 6h.01M15 6h.01M19 10h.01',
  savings: 'M5 8h14v11H5zM9 4h6v4M12 11v5',
  movie: 'M4 5h16v14H4zM10 9l5 3-5 3z',
  repair: 'M14 6a4 4 0 005 5l-9 9a2 2 0 01-3-3l9-9',
  family: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-7 12-7 12 0M16 6a3 3 0 010 5M18 14c2 1 3 3 3 6',
} as const

export const icons = {
  arrowDown: 'M12 5v14M6 13l6 6 6-6',
  arrowUp: 'M12 19V5M6 11l6-6 6 6',
  average: 'M5 20v-6M12 20V5M19 20v-9',
  calendar: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',
  check: 'M5 13l4 4L19 7',
  chevronDown: 'M6 9l6 6 6-6',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronRight: 'M9 6l6 6-6 6',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2',
  close: 'M6 6l12 12M18 6L6 18',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  home: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  plus: 'M12 5v14M5 12h14',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  sliders: 'M4 7h16M7 12h10M10 17h4',
  tag: 'M4 4h7l9 9-7 7-9-9zM8 8h.01',
  target: 'M12 3a9 9 0 109 9M12 8a4 4 0 104 4M12 12l8-8',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  trend: 'M4 4v16h16M7 15l4-5 3 3 5-6',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c0-7 16-7 16 0',
  wallet: 'M4 7h15a1 1 0 011 1v11H5a1 1 0 01-1-1V6a2 2 0 012-2h11M16 13h1',
  ...categoryIcons,
} as const

export type IconName = keyof typeof icons

/** Every choice in the category icon picker, starting with the default. */
export const categoryIconNames = ['tag', ...Object.keys(categoryIcons)]

/** Falls back to a tag, since category icons come from stored data. */
export const categoryIcon = (name: string): IconName =>
  Object.hasOwn(categoryIcons, name) ? (name as keyof typeof categoryIcons) : 'tag'
