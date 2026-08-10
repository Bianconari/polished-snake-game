export type GameMode = 'classic' | 'wrap' | 'maze' | 'speed_rush';

export type GridSize = 'small' | 'medium' | 'large';
export type GameSpeed = 'chill' | 'standard' | 'hyper' | 'extreme';

export type ThemeId = 'cyber_neon' | 'retro_matrix' | 'solar_flare' | 'midnight_frost' | 'gameboy';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  bg: string;
  gridLine: string;
  snakeHead: string;
  snakeBody: string;
  snakeGlow: string;
  foodStandard: string;
  foodGold: string;
  foodSpeed: string;
  foodGhost: string;
  textAccent: string;
  uiBg: string;
  border: string;
  fontFamily?: string;
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Position {
  x: number;
  y: number;
}

export type FoodType = 'standard' | 'gold' | 'speed' | 'ghost';

export interface Food {
  x: number;
  y: number;
  type: FoodType;
  points: number;
  spawnTime: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  alpha: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  vy: number;
}

export interface HighScore {
  id: string;
  name: string;
  score: number;
  mode: GameMode;
  speed: GameSpeed;
  date: string;
  length: number;
  maxCombo: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  length: number;
  maxCombo: number;
  currentCombo: number;
  comboTimer: number; // 0 to 1
  foodCollected: number;
  timeSurvived: number;
}

export interface GameSettings {
  theme: ThemeId;
  gridSize: GridSize;
  speed: GameSpeed;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  screenShake: boolean;
  showTouchControls: boolean;
}
