import React, { useRef } from 'react';
import { Direction } from '../types';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface TouchControlsProps {
  onDirection: (dir: Direction) => void;
  showButtons: boolean;
  children: React.ReactNode;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onDirection,
  showButtons,
  children,
}) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    // Prevent scrolling when swiping inside game area
    if (e.cancelable) {
      e.preventDefault();
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length === 0) return;

    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;

    const dx = endX - touchStartRef.current.x;
    const dy = endY - touchStartRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    const threshold = 20; // minimum swipe px

    if (Math.max(absDx, absDy) >= threshold) {
      if (absDx > absDy) {
        onDirection(dx > 0 ? 'RIGHT' : 'LEFT');
      } else {
        onDirection(dy > 0 ? 'DOWN' : 'UP');
      }
    }

    touchStartRef.current = null;
  };

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      <div
        className="w-full touch-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>

      {showButtons && (
        <div className="mt-3 sm:mt-6 grid grid-cols-3 gap-1.5 sm:gap-2 w-40 h-40 sm:w-48 sm:h-48 select-none md:hidden">
          <div />
          <button
            type="button"
            onClick={() => onDirection('UP')}
            className="flex items-center justify-center bg-slate-800/80 hover:bg-slate-700 active:bg-cyan-500 active:text-slate-900 text-cyan-400 border border-cyan-500/30 rounded-xl shadow-lg transition-all active:scale-95 touch-manipulation"
            aria-label="Up"
          >
            <ArrowUp className="w-8 h-8" />
          </button>
          <div />

          <button
            type="button"
            onClick={() => onDirection('LEFT')}
            className="flex items-center justify-center bg-slate-800/80 hover:bg-slate-700 active:bg-cyan-500 active:text-slate-900 text-cyan-400 border border-cyan-500/30 rounded-xl shadow-lg transition-all active:scale-95 touch-manipulation"
            aria-label="Left"
          >
            <ArrowLeft className="w-8 h-8" />
          </button>
          <div className="flex items-center justify-center text-xs font-mono text-cyan-500/50">
            SWIPE / TAP
          </div>
          <button
            type="button"
            onClick={() => onDirection('RIGHT')}
            className="flex items-center justify-center bg-slate-800/80 hover:bg-slate-700 active:bg-cyan-500 active:text-slate-900 text-cyan-400 border border-cyan-500/30 rounded-xl shadow-lg transition-all active:scale-95 touch-manipulation"
            aria-label="Right"
          >
            <ArrowRight className="w-8 h-8" />
          </button>

          <div />
          <button
            type="button"
            onClick={() => onDirection('DOWN')}
            className="flex items-center justify-center bg-slate-800/80 hover:bg-slate-700 active:bg-cyan-500 active:text-slate-900 text-cyan-400 border border-cyan-500/30 rounded-xl shadow-lg transition-all active:scale-95 touch-manipulation"
            aria-label="Down"
          >
            <ArrowDown className="w-8 h-8" />
          </button>
          <div />
        </div>
      )}
    </div>
  );
};
