import React, { useState, useEffect } from 'react';
import { GameStats, GameMode, GameSpeed } from '../types';
import { RotateCcw, Home, Trophy, Zap, Clock, ShieldCheck, Sparkles } from 'lucide-react';

interface GameOverModalProps {
  stats: GameStats;
  mode: GameMode;
  speed: GameSpeed;
  isNewHighScore: boolean;
  onSaveHighScore: (name: string) => void;
  onRestart: () => void;
  onQuit: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  mode,
  isNewHighScore,
  onSaveHighScore,
  onRestart,
  onQuit,
}) => {
  const [initials, setInitials] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('neon_snake_last_initials') || 'AAA';
    }
    return 'AAA';
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isNewHighScore) {
      setSubmitted(true);
    }
  }, [isNewHighScore]);

  const handleSubmitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitted) return;
    const cleanName = initials.trim().toUpperCase() || 'VEX';
    if (typeof window !== 'undefined') {
      localStorage.setItem('neon_snake_last_initials', cleanName);
    }
    onSaveHighScore(cleanName);
    setSubmitted(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-slate-900 border-2 border-rose-500/50 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-[0_0_50px_rgba(255,0,85,0.25)] text-center max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-400 font-mono text-xs uppercase tracking-widest rounded-full mb-2">
          CRITICAL FAILURE
        </div>
        <h2 className="text-3xl sm:text-5xl font-black font-mono tracking-tight text-white mb-2">
          GAME OVER
        </h2>
        <p className="text-xs uppercase tracking-wider font-mono text-slate-400 mb-6">
          MODE: <span className="text-cyan-400 font-bold">{mode.replace('_', ' ')}</span>
        </p>

        {/* Score & HighScore Banner */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 mb-6">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">Final Score</div>
          <div className="text-4xl sm:text-5xl font-black font-mono text-cyan-400 drop-shadow-[0_0_12px_rgba(0,240,255,0.4)] my-1">
            {stats.score.toLocaleString()}
          </div>
          {isNewHighScore && (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full mt-2 animate-bounce">
              <Sparkles className="w-3.5 h-3.5" />
              NEW HIGH RECORD ACHIEVED!
            </div>
          )}
        </div>

        {/* High Score Initials Entry */}
        {isNewHighScore && !submitted ? (
          <form onSubmit={handleSubmitScore} className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4 mb-6">
            <label className="block text-xs font-mono font-bold text-amber-300 uppercase mb-2">
              Enter Arcade Initials (3 Chars)
            </label>
            <div className="flex items-center justify-center gap-2">
              <input
                type="text"
                maxLength={3}
                value={initials}
                onChange={e => setInitials(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                className="w-24 px-3 py-2 bg-slate-950 border-2 border-amber-400 text-amber-300 font-mono font-black text-2xl text-center rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 uppercase tracking-widest"
                autoFocus
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-mono font-black rounded-lg shadow transition-all"
              >
                SAVE
              </button>
            </div>
          </form>
        ) : null}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-6 text-left font-mono">
          <div className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Max Length</div>
              <div className="text-base font-bold text-white">{stats.length} <span className="text-xs font-normal text-slate-500">cells</span></div>
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
            <Zap className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Best Combo</div>
              <div className="text-base font-bold text-white">{stats.maxCombo}x <span className="text-xs font-normal text-slate-500">mult</span></div>
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
            <Clock className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Time Survived</div>
              <div className="text-base font-bold text-white">{formatTime(stats.timeSurvived)}</div>
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-purple-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Food Eaten</div>
              <div className="text-base font-bold text-white">{stats.foodCollected} <span className="text-xs font-normal text-slate-500">cores</span></div>
            </div>
          </div>
        </div>

        {/* Instant Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 py-4 bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 active:scale-95 text-slate-950 font-mono font-black text-lg rounded-xl shadow-[0_0_25px_rgba(0,240,255,0.4)] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            INSTANT RESTART (SPACE)
          </button>

          <button
            type="button"
            onClick={onQuit}
            className="px-5 py-4 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-mono font-bold text-base rounded-xl border border-slate-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
            title="Menu"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
