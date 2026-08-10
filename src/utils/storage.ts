import { GameSettings, HighScore, ThemeConfig, ThemeId } from '../types';

export const THEMES: Record<ThemeId, ThemeConfig> = {
  cyber_neon: {
    id: 'cyber_neon',
    name: 'Cyber Arcade',
    bg: '#090d16',
    gridLine: 'rgba(0, 240, 255, 0.07)',
    snakeHead: '#00f0ff',
    snakeBody: '#00b4d8',
    snakeGlow: 'rgba(0, 240, 255, 0.5)',
    foodStandard: '#ff0055',
    foodGold: '#ffd700',
    foodSpeed: '#00ff66',
    foodGhost: '#b300ff',
    textAccent: '#00f0ff',
    uiBg: '#0f172a',
    border: 'rgba(0, 240, 255, 0.3)',
  },
  retro_matrix: {
    id: 'retro_matrix',
    name: 'Phosphor CRT',
    bg: '#051105',
    gridLine: 'rgba(0, 255, 68, 0.08)',
    snakeHead: '#00ff44',
    snakeBody: '#00cc33',
    snakeGlow: 'rgba(0, 255, 68, 0.4)',
    foodStandard: '#33ff77',
    foodGold: '#ffffff',
    foodSpeed: '#aaff00',
    foodGhost: '#008822',
    textAccent: '#00ff44',
    uiBg: '#0a1f0a',
    border: 'rgba(0, 255, 68, 0.3)',
  },
  solar_flare: {
    id: 'solar_flare',
    name: 'Synth Sunset',
    bg: '#14081c',
    gridLine: 'rgba(255, 87, 34, 0.08)',
    snakeHead: '#ff9e00',
    snakeBody: '#ff6000',
    snakeGlow: 'rgba(255, 158, 0, 0.5)',
    foodStandard: '#ff0055',
    foodGold: '#ffee00',
    foodSpeed: '#00e5ff',
    foodGhost: '#c700ff',
    textAccent: '#ff9e00',
    uiBg: '#200c2d',
    border: 'rgba(255, 158, 0, 0.3)',
  },
  midnight_frost: {
    id: 'midnight_frost',
    name: 'Midnight Frost',
    bg: '#080c14',
    gridLine: 'rgba(168, 218, 255, 0.07)',
    snakeHead: '#a8daff',
    snakeBody: '#64a2ff',
    snakeGlow: 'rgba(168, 218, 255, 0.4)',
    foodStandard: '#ff7eb6',
    foodGold: '#ffe494',
    foodSpeed: '#7effd4',
    foodGhost: '#c47eff',
    textAccent: '#a8daff',
    uiBg: '#0f1826',
    border: 'rgba(168, 218, 255, 0.3)',
  },
  gameboy: {
    id: 'gameboy',
    name: '1989 Classic',
    bg: '#8b956d',
    gridLine: 'rgba(47, 54, 30, 0.15)',
    snakeHead: '#1f2411',
    snakeBody: '#3b4224',
    snakeGlow: 'rgba(31, 36, 17, 0.2)',
    foodStandard: '#1f2411',
    foodGold: '#525c34',
    foodSpeed: '#1f2411',
    foodGhost: '#3b4224',
    textAccent: '#1f2411',
    uiBg: '#7c865e',
    border: 'rgba(31, 36, 17, 0.4)',
  },
};

const SETTINGS_KEY = 'neon_snake_settings_v1';
const HIGHSCORES_KEY = 'neon_snake_highscores_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'cyber_neon',
  gridSize: 'medium',
  speed: 'standard',
  sfxEnabled: true,
  musicEnabled: false,
  screenShake: true,
  showTouchControls: true,
};

const INITIAL_SCORES: HighScore[] = [
  { id: '1', name: 'VEX', score: 3850, mode: 'classic', speed: 'standard', date: '2026-02-18', length: 32, maxCombo: 5 },
  { id: '2', name: 'ZEO', score: 2940, mode: 'wrap', speed: 'hyper', date: '2026-02-17', length: 28, maxCombo: 4 },
  { id: '3', name: 'CYB', score: 2410, mode: 'maze', speed: 'standard', date: '2026-02-16', length: 24, maxCombo: 4 },
  { id: '4', name: 'ARC', score: 1850, mode: 'speed_rush', speed: 'standard', date: '2026-02-15', length: 19, maxCombo: 3 },
  { id: '5', name: 'NEO', score: 1520, mode: 'classic', speed: 'chill', date: '2026-02-14', length: 17, maxCombo: 2 },
  { id: '6', name: 'SNA', score: 1200, mode: 'classic', speed: 'standard', date: '2026-02-13', length: 14, maxCombo: 2 },
];

export function loadSettings(): GameSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function loadHighScores(): HighScore[] {
  if (typeof window === 'undefined') return INITIAL_SCORES;
  try {
    const raw = localStorage.getItem(HIGHSCORES_KEY);
    if (!raw) {
      saveHighScores(INITIAL_SCORES);
      return INITIAL_SCORES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_SCORES;
  }
}

export function saveHighScores(scores: HighScore[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HIGHSCORES_KEY, JSON.stringify(scores));
  } catch (e) {
    console.error('Failed to save high scores', e);
  }
}

export function addHighScore(newEntry: Omit<HighScore, 'id' | 'date'>): HighScore[] {
  const scores = loadHighScores();
  const entry: HighScore = {
    ...newEntry,
    id: Math.random().toString(36).substring(2, 9),
    date: new Date().toISOString().split('T')[0],
  };
  const updated = [...scores, entry].sort((a, b) => b.score - a.score).slice(0, 50);
  saveHighScores(updated);
  return updated;
}
