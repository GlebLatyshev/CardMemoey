// constants/levels.tsx
export interface Level {
  id: number;
  name: string;
  pairs: number;
  grid: number;
  timeLimit: number;
  reward: number;
}

export const LEVELS: Level[] = [
  {
    id: 1,
    name: 'Новичок',
    pairs: 4,
    grid: 4,
    timeLimit: 60,
    reward: 100
  },
  {
    id: 2,
    name: 'Любитель',
    pairs: 6,
    grid: 4,
    timeLimit: 90,
    reward: 200
  },
  {
    id: 3,
    name: 'Профессионал',
    pairs: 8,
    grid: 4,
    timeLimit: 120,
    reward: 300
  },
  {
    id: 4,
    name: 'Эксперт',
    pairs: 10,
    grid: 4,
    timeLimit: 150,
    reward: 400
  },
  {
    id: 5,
    name: 'Мастер',
    pairs: 12,
    grid: 6,
    timeLimit: 180,
    reward: 500
  }
];

export const EMOJIS = [
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
  '🐨', '🐯', '🦁', '🐮', '🐸', '🐙', '🦄', '🐧',
  '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🐺',
  '🐗', '🐴', '🦝', '🐲', '🐉', '🦕', '🦖', '🐠'
];