import React, { useEffect, useRef } from 'react';
import { Direction, Food, FloatingText, Particle, Position, GameSettings } from '../types';
import { THEMES } from '../utils/storage';
import { ScreenShake } from '../hooks/useSnakeGame';

interface GameCanvasProps {
  snakeRef: React.MutableRefObject<Position[]>;
  foodRef: React.MutableRefObject<Food[]>;
  obstaclesRef: React.MutableRefObject<Position[]>;
  particlesRef: React.MutableRefObject<Particle[]>;
  floatingTextsRef: React.MutableRefObject<FloatingText[]>;
  screenShakeRef: React.MutableRefObject<ScreenShake | null>;
  directionRef: React.MutableRefObject<Direction>;
  gridCols: number;
  gridRows: number;
  settings: GameSettings;
  isGhostMode: boolean;
  isSpeedBoost: boolean;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  snakeRef,
  foodRef,
  obstaclesRef,
  particlesRef,
  floatingTextsRef,
  screenShakeRef,
  directionRef,
  gridCols,
  gridRows,
  settings,
  isGhostMode,
  isSpeedBoost,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      animId = requestAnimationFrame(render);

      const width = canvas.width;
      const height = canvas.height;
      const cellW = width / gridCols;
      const cellH = height / gridRows;

      const theme = THEMES[settings.theme];

      // Handle screen shake
      let shakeX = 0;
      let shakeY = 0;
      const shake = screenShakeRef.current;
      if (shake) {
        const elapsed = performance.now() - shake.startTime;
        if (elapsed < shake.duration) {
          const progress = 1 - elapsed / shake.duration;
          const currentIntensity = shake.intensity * progress;
          shakeX = (Math.random() * 2 - 1) * currentIntensity;
          shakeY = (Math.random() * 2 - 1) * currentIntensity;
        } else {
          screenShakeRef.current = null;
        }
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Background
      ctx.fillStyle = theme.bg;
      ctx.fillRect(-10, -10, width + 20, height + 20);

      // Grid lines
      ctx.strokeStyle = theme.gridLine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= gridCols; x++) {
        ctx.moveTo(x * cellW, 0);
        ctx.lineTo(x * cellW, height);
      }
      for (let y = 0; y <= gridRows; y++) {
        ctx.moveTo(0, y * cellH);
        ctx.lineTo(width, y * cellH);
      }
      ctx.stroke();

      const time = performance.now();

      // Render Obstacles
      obstaclesRef.current.forEach(obs => {
        const px = obs.x * cellW;
        const py = obs.y * cellH;
        const pad = cellW * 0.1;

        ctx.fillStyle = 'rgba(255, 30, 80, 0.25)';
        ctx.fillRect(px + pad, py + pad, cellW - pad * 2, cellH - pad * 2);

        ctx.strokeStyle = '#ff1e50';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + pad, py + pad, cellW - pad * 2, cellH - pad * 2);

        // Inner glowing cross / hazard lines
        ctx.beginPath();
        ctx.moveTo(px + pad, py + pad);
        ctx.lineTo(px + cellW - pad, py + cellH - pad);
        ctx.moveTo(px + cellW - pad, py + pad);
        ctx.lineTo(px + pad, py + cellH - pad);
        ctx.stroke();
      });

      // Render Food
      foodRef.current.forEach(fd => {
        const cx = fd.x * cellW + cellW / 2;
        const cy = fd.y * cellH + cellH / 2;
        const radius = Math.min(cellW, cellH) * 0.38;

        const pulse = Math.sin((time - fd.spawnTime) * 0.006) * 0.12 + 1;
        const currentRadius = radius * pulse;

        let mainColor = theme.foodStandard;
        let glowColor = 'rgba(255, 0, 85, 0.6)';
        if (fd.type === 'gold') {
          mainColor = theme.foodGold;
          glowColor = 'rgba(255, 215, 0, 0.7)';
        } else if (fd.type === 'speed') {
          mainColor = theme.foodSpeed;
          glowColor = 'rgba(0, 255, 102, 0.7)';
        } else if (fd.type === 'ghost') {
          mainColor = theme.foodGhost;
          glowColor = 'rgba(179, 0, 255, 0.7)';
        }

        ctx.save();
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 12;

        ctx.fillStyle = mainColor;
        ctx.beginPath();
        ctx.arc(cx, cy, currentRadius, 0, Math.PI * 2);
        ctx.fill();

        // Outer rotating dashed ring for special foods
        if (fd.type !== 'standard') {
          ctx.strokeStyle = mainColor;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.lineDashOffset = -time * 0.03;
          ctx.beginPath();
          ctx.arc(cx, cy, currentRadius + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.restore();
      });

      // Render Snake
      const snake = snakeRef.current;
      if (snake.length > 0) {
        ctx.save();
        ctx.shadowColor = isGhostMode ? theme.foodGhost : isSpeedBoost ? theme.foodSpeed : theme.snakeGlow;
        ctx.shadowBlur = isGhostMode || isSpeedBoost ? 18 : 12;

        snake.forEach((seg, idx) => {
          const sx = seg.x * cellW;
          const sy = seg.y * cellH;
          const pad = cellW * 0.08;

          const isHead = idx === 0;
          const ratio = 1 - idx / Math.max(1, snake.length);

          if (isGhostMode) {
            ctx.fillStyle = `rgba(179, 0, 255, ${0.4 + ratio * 0.5})`;
          } else if (isSpeedBoost) {
            ctx.fillStyle = idx % 2 === 0 ? theme.foodSpeed : theme.snakeHead;
          } else {
            ctx.fillStyle = isHead ? theme.snakeHead : theme.snakeBody;
          }

          // Smooth rounded rectangle for segment
          const segW = cellW - pad * 2;
          const segH = cellH - pad * 2;
          const cornerRadius = isHead ? Math.min(segW, segH) * 0.4 : Math.min(segW, segH) * 0.25;

          ctx.beginPath();
          ctx.roundRect(sx + pad, sy + pad, segW, segH, cornerRadius);
          ctx.fill();

          // Render Head Eyes
          if (isHead) {
            ctx.fillStyle = '#0f172a';
            const eyeRadius = Math.min(cellW, cellH) * 0.09;
            const dir = directionRef.current;

            let e1x = sx + cellW * 0.3;
            let e1y = sy + cellH * 0.3;
            let e2x = sx + cellW * 0.7;
            let e2y = sy + cellH * 0.3;

            if (dir === 'DOWN') {
              e1y = sy + cellH * 0.7;
              e2y = sy + cellH * 0.7;
            } else if (dir === 'LEFT') {
              e1x = sx + cellW * 0.3;
              e1y = sy + cellH * 0.3;
              e2x = sx + cellW * 0.3;
              e2y = sy + cellH * 0.7;
            } else if (dir === 'RIGHT') {
              e1x = sx + cellW * 0.7;
              e1y = sy + cellH * 0.3;
              e2x = sx + cellW * 0.7;
              e2y = sy + cellH * 0.7;
            }

            ctx.beginPath();
            ctx.arc(e1x, e1y, eyeRadius, 0, Math.PI * 2);
            ctx.arc(e2x, e2y, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        ctx.restore();
      }

      // Render Particles
      particlesRef.current.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        const px = p.x * cellW + cellW / 2;
        const py = p.y * cellH + cellH / 2;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Render Floating Texts
      floatingTextsRef.current.forEach(ft => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.fillStyle = ft.color;
        ctx.font = `bold ${Math.max(12, Math.floor(cellH * 0.65))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 4;

        const tx = ft.x * cellW + cellW / 2;
        const ty = ft.y * cellH + cellH / 2;
        ctx.fillText(ft.text, tx, ty);
        ctx.restore();
      });

      ctx.restore();
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [gridCols, gridRows, settings.theme, isGhostMode, isSpeedBoost, snakeRef, foodRef, obstaclesRef, particlesRef, floatingTextsRef, screenShakeRef, directionRef]);

  return (
    <div className="relative w-full aspect-square max-w-[620px] max-h-[620px] mx-auto rounded-xl overflow-hidden shadow-[0_0_40px_rgba(0,240,255,0.15)] border-2 transition-colors duration-300"
      style={{ borderColor: THEMES[settings.theme].border }}>
      <canvas
        ref={canvasRef}
        width={600}
        height={600}
        className="w-full h-full block bg-black select-none touch-none"
      />
    </div>
  );
};
