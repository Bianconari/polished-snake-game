import React from 'react';
import { GameStats, GameMode, GameSettings } from '../types';
import { Pause, Volume2, VolumeX, Zap, Trophy, ShieldAlert } from 'lucide-react';

interface HUDProps {
  stats: GameStats;
  mode: GameMode;
  settings: GameSettings;
  onPause: () => void;
  onToggleSfx: () => void;
}

const MODE_LABELS: Record<GameMode, { title: string; color: string; icon: React.ReactNode }> = {
  classic: { title: 'CLASSIC NEON', color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10', icon: <Zap className="w-4 h-4" /> },
  wrap: { title: 'HYPER WRAP', color: 'text-purple-400 border-purple-500/30 bg-purple-500/10', icon: <Zap className="w-4 h-4" /> },
  maze: { title: 'CYBER MAZE', color: 'text-rose-400 border-rose-500/30 bg-rose-500/10', icon: <ShieldAlert className="w-4 h-4" /> },
  speed_rush: { title: 'SPEED RUSH', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10', icon: <Zap className="w-4 h-4" /> },
};

export const HUD: React.FC<HUDProps> = ({
  stats,
  mode,
  settings,
  onPause,
  onToggleSfx,
}) => {
  const modeInfo = MODE_LABELS[mode];

  return (
    <div className="w-full max-w-[620px] mx-auto mb-3 flex flex-col gap-2">
      <div className="flex items-center justify-between bg-slate-900/80 backdrop-blur border border-slate-700/60 rounded-xl px-4 py-3 shadow-lg">
        {/* Score */}
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Score</span>
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-400 drop-shadow-[0_0_8px_rgba(0,240,255,0.4)] transition-all">
            {stats.score.toLocaleString()}
          </span>
        </div>

        {/* Combo / Mode info */}
        <div className="hidden sm:flex flex-col items-center">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold font-mono border ${modeInfo.color}`}>
            {modeInfo.icon}
            {modeInfo.title}
          </div>
          {stats.currentCombo > 1 && (
            <div className="mt-1 flex items-center gap-1 text-xs font-bold font-mono text-amber-400 animate-pulse">
              <Zap className="w-3.5 h-3.5 fill-amber-400" />
              {stats.currentCombo}X COMBO!
            </div>
          )}
        </div>

        {/* High Score */}
        <div className="flex flex-col items-end mr-2 sm:mr-0">
          <div className="flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider text-slate-400">
            <Trophy className="w-3 h-3 text-amber-400" />
            High Score
          </div>
          <span className="text-xl sm:text-2xl font-bold font-mono text-amber-300 drop-shadow-[0_0_8px_rgba(255,215,0,0.3)]">
            {stats.highScore.toLocaleString()}
          </span>
        </div>

        {/* Quick Action buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSfx}
            className={`p-2 rounded-lg border transition-all ${
              settings.sfxEnabled 
                ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/20' 
                : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-400'
            }`}
            title={settings.sfxEnabled ? "Mute SFX" : "Enable SFX"}
            aria-label="Toggle sound"
          >
            {settings.sfxEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            className="p-2 bg-slate-800 hover:bg-slate-700 active:bg-cyan-500 active:text-slate-900 text-slate-200 border border-slate-600 rounded-lg shadow transition-all"
            title="Pause Game (Space/ESC)"
            aria-label="Pause game"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Combo Progress Gauge */}
      {stats.comboTimer > 0 && stats.currentCombo > 1 && (
        <div className="w-full bg-slate-900/80 rounded-full h-2 overflow-hidden border border-amber-500/30">
          <div
            className="bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-500 h-full transition-all duration-75"
            style={{ width: `${stats.comboTimer * 100}%` }}
          />
        </div>
      )}
    </div>
  );
};
