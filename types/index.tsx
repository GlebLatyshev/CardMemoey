// types/index.tsx
export interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface Level {
  id: number;
  name: string;
  pairs: number;
  grid: number;
  timeLimit: number;
  reward: number;
}

export interface GameStats {
  moves: number;
  matches: number;
  time: number;
  score: number;
}