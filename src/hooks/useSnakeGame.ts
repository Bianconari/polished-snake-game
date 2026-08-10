import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Direction, Position, Food, FoodType, Particle, FloatingText, 
  GameMode, GridSize, GameSpeed, GameStats, GameSettings 
} from '../types';
import { audio } from '../utils/audio';
import { THEMES } from '../utils/storage';

const GRID_DIMENSIONS: Record<GridSize, number> = {
  small: 15,
  medium: 20,
  large: 25,
};

const SPEED_FPS: Record<GameSpeed, number> = {
  chill: 8,
  standard: 12,
  hyper: 18,
  extreme: 24,
};

const SPEED_MULTIPLIERS: Record<GameSpeed, number> = {
  chill: 1,
  standard: 1.25,
  hyper: 1.75,
  extreme: 2.5,
};

export interface ScreenShake {
  intensity: number;
  duration: number;
  startTime: number;
}

export function useSnakeGame(settings: GameSettings, onGameOver: (stats: GameStats) => void) {
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'PAUSED' | 'GAMEOVER'>('IDLE');
  const [mode, setMode] = useState<GameMode>('classic');

  const gridCols = GRID_DIMENSIONS[settings.gridSize];
  const gridRows = GRID_DIMENSIONS[settings.gridSize];

  // Game state refs for 60fps render loop access without re-render delays
  const snakeRef = useRef<Position[]>([{ x: Math.floor(gridCols / 2), y: Math.floor(gridRows / 2) }]);
  const directionRef = useRef<Direction>('RIGHT');
  const nextDirectionsRef = useRef<Direction[]>([]);
  const foodRef = useRef<Food[]>([]);
  const obstaclesRef = useRef<Position[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const screenShakeRef = useRef<ScreenShake | null>(null);

  // Stats
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    length: 1,
    maxCombo: 1,
    currentCombo: 1,
    comboTimer: 0,
    foodCollected: 0,
    timeSurvived: 0,
  });

  const statsRef = useRef(stats);
  statsRef.current = stats;

  const currentSpeedFpsRef = useRef<number>(SPEED_FPS[settings.speed]);
  const lastTickTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const comboExpiryRef = useRef<number>(0);
  const lastTimeUpdateRef = useRef<number>(0);

  // Speed boost / Ghost effects
  const ghostModeUntilRef = useRef<number>(0);
  const speedBoostUntilRef = useRef<number>(0);

  const triggerShake = useCallback((intensity: number, durationMs: number) => {
    if (!settings.screenShake) return;
    screenShakeRef.current = {
      intensity,
      duration: durationMs,
      startTime: performance.now(),
    };
  }, [settings.screenShake]);

  const addFloatingText = useCallback((x: number, y: number, text: string, color: string) => {
    const newText: FloatingText = {
      id: Math.random().toString(36).substring(2, 9),
      x,
      y,
      text,
      color,
      life: 1,
      maxLife: 1,
      vy: -1.5,
    };
    floatingTextsRef.current.push(newText);
  }, []);

  const spawnParticles = useCallback((x: number, y: number, count: number, color: string, isExplosion = false) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = isExplosion ? (Math.random() * 8 + 3) : (Math.random() * 4 + 1);
      newParticles.push({
        id: Math.random().toString(36).substring(2, 9),
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: isExplosion ? Math.random() * 6 + 3 : Math.random() * 4 + 2,
        life: 1,
        maxLife: isExplosion ? Math.random() * 0.8 + 0.4 : Math.random() * 0.5 + 0.3,
        alpha: 1,
      });
    }
    particlesRef.current.push(...newParticles);
  }, []);

  // Generate Maze obstacles
  const generateObstacles = useCallback((cols: number, rows: number, currentSnake: Position[]) => {
    const obs: Position[] = [];
    const count = Math.floor((cols * rows) * 0.06); // ~6% of grid
    const center = { x: Math.floor(cols / 2), y: Math.floor(rows / 2) };

    let attempts = 0;
    while (obs.length < count && attempts < 200) {
      attempts++;
      const x = Math.floor(Math.random() * cols);
      const y = Math.floor(Math.random() * rows);

      // Keep safe zone around start center
      if (Math.abs(x - center.x) <= 3 && Math.abs(y - center.y) <= 1) continue;
      if (currentSnake.some(s => s.x === x && s.y === y)) continue;
      if (obs.some(o => o.x === x && o.y === y)) continue;

      obs.push({ x, y });
    }
    return obs;
  }, []);

  const spawnFood = useCallback((currentSnake: Position[], currentObstacles: Position[], currentFood: Food[], count = 1) => {
    const newFoods: Food[] = [...currentFood];

    for (let f = 0; f < count; f++) {
      if (newFoods.length >= 3) break;
      let attempts = 0;
      while (attempts < 100) {
        attempts++;
        const x = Math.floor(Math.random() * gridCols);
        const y = Math.floor(Math.random() * gridRows);

        if (currentSnake.some(s => s.x === x && s.y === y)) continue;
        if (currentObstacles.some(o => o.x === x && o.y === y)) continue;
        if (newFoods.some(fd => fd.x === x && fd.y === y)) continue;

        // Decide type
        const rand = Math.random();
        let type: FoodType = 'standard';
        let points = 100;
        if (rand < 0.15) {
          type = 'gold';
          points = 300;
        } else if (rand < 0.30) {
          type = 'speed';
          points = 150;
        } else if (rand < 0.40) {
          type = 'ghost';
          points = 200;
        }

        newFoods.push({
          x,
          y,
          type,
          points,
          spawnTime: performance.now(),
        });
        break;
      }
    }
    foodRef.current = newFoods;
  }, [gridCols, gridRows, settings.theme]);

  const startGame = useCallback((selectedMode: GameMode) => {
    setMode(selectedMode);
    const startX = Math.floor(gridCols / 2);
    const startY = Math.floor(gridRows / 2);
    const initialSnake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];
    snakeRef.current = initialSnake;
    directionRef.current = 'RIGHT';
    nextDirectionsRef.current = [];

    const initialObstacles = selectedMode === 'maze' ? generateObstacles(gridCols, gridRows, initialSnake) : [];
    obstaclesRef.current = initialObstacles;

    foodRef.current = [];
    spawnFood(initialSnake, initialObstacles, [], 2);

    particlesRef.current = [];
    floatingTextsRef.current = [];
    screenShakeRef.current = null;

    currentSpeedFpsRef.current = SPEED_FPS[settings.speed];
    const now = performance.now();
    lastTickTimeRef.current = now;
    startTimeRef.current = now;
    lastTimeUpdateRef.current = now;
    comboExpiryRef.current = 0;
    ghostModeUntilRef.current = 0;
    speedBoostUntilRef.current = 0;

    setStats({
      score: 0,
      highScore: statsRef.current.highScore,
      length: 3,
      maxCombo: 1,
      currentCombo: 1,
      comboTimer: 0,
      foodCollected: 0,
      timeSurvived: 0,
    });

    setGameState('PLAYING');
    audio.playStart(settings.sfxEnabled);
    if (settings.musicEnabled) {
      audio.startBackgroundPulse(true);
    }
  }, [gridCols, gridRows, settings.speed, settings.sfxEnabled, settings.musicEnabled, generateObstacles, spawnFood]);

  const pauseGame = useCallback(() => {
    if (gameState === 'PLAYING') {
      setGameState('PAUSED');
      audio.playPause(settings.sfxEnabled);
      audio.stopBackgroundPulse();
    } else if (gameState === 'PAUSED') {
      setGameState('PLAYING');
      lastTickTimeRef.current = performance.now();
      audio.playPause(settings.sfxEnabled);
      if (settings.musicEnabled) {
        audio.startBackgroundPulse(true);
      }
    }
  }, [gameState, settings.sfxEnabled, settings.musicEnabled]);

  const queueDirection = useCallback((newDir: Direction) => {
    if (gameState !== 'PLAYING') return;
    const queue = nextDirectionsRef.current;
    const lastDir = queue.length > 0 ? queue[queue.length - 1] : directionRef.current;

    // Prevent 180 degree turns
    if (newDir === 'UP' && lastDir === 'DOWN') return;
    if (newDir === 'DOWN' && lastDir === 'UP') return;
    if (newDir === 'LEFT' && lastDir === 'RIGHT') return;
    if (newDir === 'RIGHT' && lastDir === 'LEFT') return;
    if (newDir === lastDir) return;

    if (queue.length < 2) {
      queue.push(newDir);
      audio.playTurn(settings.sfxEnabled);
    }
  }, [gameState, settings.sfxEnabled]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        // Prevent default window scrolling
        if (e.target === document.body || (e.target as HTMLElement).tagName !== 'INPUT') {
          e.preventDefault();
        }
      }

      if (e.code === 'Space' || e.code === 'Enter') {
        if (gameState === 'IDLE') {
          startGame(mode);
          return;
        }
        if (gameState === 'GAMEOVER') {
          startGame(mode);
          return;
        }
        if (gameState === 'PLAYING' || gameState === 'PAUSED') {
          pauseGame();
          return;
        }
      }

      if (e.code === 'Escape') {
        if (gameState === 'PLAYING') {
          pauseGame();
        }
      }

      if (gameState === 'PLAYING') {
        switch (e.code) {
          case 'ArrowUp':
          case 'KeyW':
            queueDirection('UP');
            break;
          case 'ArrowDown':
          case 'KeyS':
            queueDirection('DOWN');
            break;
          case 'ArrowLeft':
          case 'KeyA':
            queueDirection('LEFT');
            break;
          case 'ArrowRight':
          case 'KeyD':
            queueDirection('RIGHT');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, mode, startGame, pauseGame, queueDirection]);

  // Main game loop (Fixed timestep tick + 60fps updates)
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    let animId: number;

    const loop = (timestamp: number) => {
      animId = requestAnimationFrame(loop);

      // Update particles & floating texts at 60fps
      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15; // subtle gravity
        p.life -= 1 / 60;
        p.alpha = Math.max(0, p.life / p.maxLife);
      });
      particlesRef.current = particlesRef.current.filter(p => p.life > 0);

      floatingTextsRef.current.forEach(ft => {
        ft.y += ft.vy;
        ft.life -= 1 / 60;
      });
      floatingTextsRef.current = floatingTextsRef.current.filter(ft => ft.life > 0);

      // Update time survived
      if (timestamp - lastTimeUpdateRef.current >= 1000) {
        lastTimeUpdateRef.current = timestamp;
        setStats(prev => ({ ...prev, timeSurvived: prev.timeSurvived + 1 }));
      }

      // Combo timer decay
      if (comboExpiryRef.current > 0) {
        const remaining = comboExpiryRef.current - timestamp;
        if (remaining <= 0) {
          comboExpiryRef.current = 0;
          setStats(prev => ({ ...prev, currentCombo: 1, comboTimer: 0 }));
        } else {
          setStats(prev => ({ ...prev, comboTimer: remaining / 4000 }));
        }
      }

      // Check tick time
      let effectiveSpeed = currentSpeedFpsRef.current;
      if (timestamp < speedBoostUntilRef.current) {
        effectiveSpeed *= 1.6;
      }
      const tickInterval = 1000 / effectiveSpeed;

      if (timestamp - lastTickTimeRef.current >= tickInterval) {
        lastTickTimeRef.current = timestamp;

        // Execute queued turn
        if (nextDirectionsRef.current.length > 0) {
          directionRef.current = nextDirectionsRef.current.shift()!;
        }

        const currentDir = directionRef.current;
        const snake = [...snakeRef.current];
        const head = { ...snake[0] };

        switch (currentDir) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

        const isGhost = timestamp < ghostModeUntilRef.current;

        // Handle wall wrap / collision
        if (mode === 'wrap') {
          if (head.x < 0) head.x = gridCols - 1;
          if (head.x >= gridCols) head.x = 0;
          if (head.y < 0) head.y = gridRows - 1;
          if (head.y >= gridRows) head.y = 0;
        } else {
          if (head.x < 0 || head.x >= gridCols || head.y < 0 || head.y >= gridRows) {
            if (!isGhost) {
              handleDeath(snake);
              return;
            } else {
              if (head.x < 0) head.x = 0;
              if (head.x >= gridCols) head.x = gridCols - 1;
              if (head.y < 0) head.y = 0;
              if (head.y >= gridRows) head.y = gridRows - 1;
            }
          }
        }

        // Obstacle collision
        if (!isGhost && obstaclesRef.current.some(o => o.x === head.x && o.y === head.y)) {
          handleDeath(snake);
          return;
        }

        // Self collision
        if (!isGhost && snake.slice(1).some(s => s.x === head.x && s.y === head.y)) {
          handleDeath(snake);
          return;
        }

        // Check food consumption
        const foodIdx = foodRef.current.findIndex(f => f.x === head.x && f.y === head.y);

        if (foodIdx >= 0) {
          const eatenFood = foodRef.current[foodIdx];
          const newFoods = foodRef.current.filter((_, idx) => idx !== foodIdx);

          // Update combo
          const nowTime = timestamp;
          let newCombo = statsRef.current.currentCombo;
          if (comboExpiryRef.current > nowTime) {
            newCombo = Math.min(5, newCombo + 1);
          } else {
            newCombo = 1;
          }
          comboExpiryRef.current = nowTime + 4000; // 4 seconds combo window

          const speedMult = SPEED_MULTIPLIERS[settings.speed];
          const calculatedPoints = Math.round(eatenFood.points * newCombo * speedMult);

          // Trigger juicy feedback
          const theme = THEMES[settings.theme];
          const foodColor = eatenFood.type === 'gold' ? theme.foodGold : eatenFood.type === 'speed' ? theme.foodSpeed : eatenFood.type === 'ghost' ? theme.foodGhost : theme.foodStandard;
          spawnParticles(head.x, head.y, 18, foodColor);

          let comboText = `+${calculatedPoints}`;
          if (newCombo > 1) comboText += ` (${newCombo}X!)`;
          addFloatingText(head.x, head.y, comboText, foodColor);

          triggerShake(eatenFood.type === 'gold' ? 8 : 4, 150);

          if (eatenFood.type === 'gold') {
            audio.playSpecialPickup('gold', settings.sfxEnabled);
          } else if (eatenFood.type === 'speed') {
            audio.playSpecialPickup('speed', settings.sfxEnabled);
            speedBoostUntilRef.current = nowTime + 5000;
            addFloatingText(head.x, head.y - 1, 'HYPER DASH!', theme.foodSpeed);
          } else if (eatenFood.type === 'ghost') {
            audio.playSpecialPickup('ghost', settings.sfxEnabled);
            ghostModeUntilRef.current = nowTime + 6000;
            addFloatingText(head.x, head.y - 1, 'GHOST MODE!', theme.foodGhost);
          } else {
            audio.playChomp(newCombo, settings.sfxEnabled);
          }

          if (mode === 'speed_rush') {
            currentSpeedFpsRef.current = Math.min(32, currentSpeedFpsRef.current + 0.5);
          }

          snake.unshift(head);

          // In ghost mode pill, optionally trim tail slightly or keep normal length
          if (eatenFood.type === 'ghost' && snake.length > 4) {
            snake.pop();
            snake.pop();
          }

          snakeRef.current = snake;
          foodRef.current = newFoods;
          spawnFood(snake, obstaclesRef.current, newFoods, 1);

          setStats(prev => {
            const nextScore = prev.score + calculatedPoints;
            return {
              ...prev,
              score: nextScore,
              highScore: Math.max(prev.highScore, nextScore),
              length: snake.length,
              maxCombo: Math.max(prev.maxCombo, newCombo),
              currentCombo: newCombo,
              comboTimer: 1,
              foodCollected: prev.foodCollected + 1,
            };
          });

        } else {
          // Normal move without food
          snake.unshift(head);
          snake.pop();
          snakeRef.current = snake;
        }
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [gameState, gridCols, gridRows, mode, settings.speed, settings.theme, settings.sfxEnabled, spawnParticles, addFloatingText, triggerShake, spawnFood]);

  const handleDeath = (currentSnake: Position[]) => {
    setGameState('GAMEOVER');
    audio.stopBackgroundPulse();
    audio.playGameOver(settings.sfxEnabled);
    triggerShake(20, 500);

    const theme = THEMES[settings.theme];
    currentSnake.forEach(seg => {
      spawnParticles(seg.x, seg.y, 8, theme.snakeHead, true);
    });

    onGameOver(statsRef.current);
  };

  return {
    gameState,
    mode,
    stats,
    snakeRef,
    foodRef,
    obstaclesRef,
    particlesRef,
    floatingTextsRef,
    screenShakeRef,
    directionRef,
    gridCols,
    gridRows,
    startGame,
    pauseGame,
    queueDirection,
    setGameState,
  };
}
