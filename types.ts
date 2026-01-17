
export enum WordType {
  SUSTANTIVO = 'SUSTANTIVO',
  VERBO = 'VERBO',
  ADJETIVO = 'ADJETIVO',
  ARTICULO = 'ARTICULO'
}

export interface GameWord {
  text: string;
  type: WordType;
  difficulty: number; // 1: 10pts, 2: 30-40pts, 3: 50pts
}

export interface Team {
  id: number;
  name: string;
  score: number;
  color: string;
  hasEarnedBreak?: boolean;
}

export interface GameState {
  currentTeamIndex: number;
  teams: Team[];
  isGameOver: boolean;
  revealedCards: number[];
  words: GameWord[];
}

export const CATEGORY_COLORS = {
  [WordType.SUSTANTIVO]: 'bg-blue-500',
  [WordType.VERBO]: 'bg-red-500',
  [WordType.ADJETIVO]: 'bg-green-500',
  [WordType.ARTICULO]: 'bg-fuchsia-500',
};

export const CATEGORY_LABELS = {
  [WordType.SUSTANTIVO]: 'Sustantivo',
  [WordType.VERBO]: 'Verbo',
  [WordType.ADJETIVO]: 'Adjetivo',
  [WordType.ARTICULO]: 'Artículo',
};

export const getPointsByDifficulty = (difficulty: number, index: number): number => {
  if (difficulty === 1) return 10;
  if (difficulty === 2) return index % 2 === 0 ? 30 : 40;
  if (difficulty === 3) return 50;
  return 10;
};
