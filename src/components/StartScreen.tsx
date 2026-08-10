import React, { useState } from 'react';
import { GameMode, GameSpeed, GameSettings, HighScore } from '../types';
import { THEMES } from '../utils/storage';
import { Play, Zap, ShieldAlert, FastForward, Repeat, Trophy, Settings, Sparkles } from 'lucide-react';
import { HighScoreTable } from './HighScoreTable';

interface StartScreenProps {
  settings: GameSettings;
  highScores: HighScore[];
  onStart: (mode: GameMode) => void;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onOpenSettings: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  settings,
  highScores,
  onStart,
  onUpdateSettings,
  onOpenSettings,
}) => {
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [activeTab, setActiveTab] = useState<'PLAY' | 'LEADERBOARD'>('PLAY');

  const modes: Array<{ id: GameMode; title: string; desc: string; icon: React.ReactNode; color: string }> = [
    {
      id: 'classic',
      title: 'Classic Neon',
      desc: 'Traditional cyber grid. Walls are lethal. Pure retro reflex challenge.',
      icon: <Zap className="w-6 h-6 text-cyan-400" />,
      color: 'border-cyan-500/40 hover:border-cyan-400 bg-cyan-950/20 text-cyan-400',
    },
    {
      id: 'wrap',
      title: 'Hyper Wrap',
      desc: 'No boundaries! Warp seamlessly across screen edges to build massive lengths.',
      icon: <Repeat className="w-6 h-6 text-purple-400" />,
      color: 'border-purple-500/40 hover:border-purple-400 bg-purple-950/20 text-purple-400',
    },
    {
      id: 'maze',
      title: 'Cyber Maze',
      desc: 'Navigate dangerous laser barriers and neon obstacles scattered on the grid.',
      icon: <ShieldAlert className="w-6 h-6 text-rose-400" />,
      color: 'border-rose-500/40 hover:border-rose-400 bg-rose-950/20 text-rose-400',
    },
    {
      id: 'speed_rush',
      title: 'Speed Rush',
      desc: 'Adrenaline rush! The snake accelerates every single time you eat an energy core.',
      icon: <FastForward className="w-6 h-6 text-amber-400" />,
      color: 'border-amber-500/40 hover:border-amber-400 bg-amber-950/20 text-amber-400',
    },
  ];

  const speeds: Array<{ id: GameSpeed; label: string; mult: string }> = [
    { id: 'chill', label: 'Chill', mult: '1.0x Pts' },
    { id: 'standard', label: 'Standard', mult: '1.25x Pts' },
    { id: 'hyper', label: 'Hyper', mult: '1.75x Pts' },
    { id: 'extreme', label: 'Extreme', mult: '2.5x Pts' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 flex flex-col items-center">
      {/* Title Header */}
      <div className="text-center mb-6 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono mb-3 uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          Hyper Grid Arcade v2.6
        </div>
        <h1 className="text-4xl sm:text-6xl font-black font-mono tracking-tight bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(0,240,255,0.3)]">
          NEON SNAKE
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-md mx-auto">
          Experience ultra-responsive 60fps retro snake with dynamic combos, synth audio, and particle explosions.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 mb-6 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('PLAY')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono font-bold text-sm transition-all ${
            activeTab === 'PLAY'
              ? 'bg-gradient-to-r from-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.4)] to-teal-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Play className="w-4 h-4" />
          PLAY
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('LEADERBOARD')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono font-bold text-sm transition-all ${
            activeTab === 'LEADERBOARD'
              ? 'bg-gradient-to-r from-amber-500 text-slate-950 shadow-[0_0_15px_rgba(255,193,7,0.4)] to-yellow-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4" />
          HIGH SCORES
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {activeTab === 'PLAY' ? (
        <div className="w-full flex flex-col gap-6">
          {/* Mode Selector */}
          <div>
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3 text-center sm:text-left">
              Select Game Mode
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {modes.map(m => {
                const isSelected = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMode(m.id)}
                    className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? `${m.color} ring-2 ring-cyan-400 shadow-lg scale-[1.01]`
                        : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-slate-950/60 shrink-0">
                      {m.icon}
                    </div>
                    <div>
                      <h3 className="font-mono font-bold text-base text-white flex items-center gap-2">
                        {m.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {m.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Speed & Theme Selector Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Speed selection */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                Speed / Difficulty
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {speeds.map(sp => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => onUpdateSettings({ speed: sp.id })}
                    className={`px-3 py-2 rounded-lg font-mono text-xs font-bold transition-all flex flex-col items-center ${
                      settings.speed === sp.id
                        ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span>{sp.label}</span>
                    <span className="text-[10px] opacity-80 font-normal">{sp.mult}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Theme selection */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                Visual Theme
              </h2>
              <div className="flex flex-wrap gap-2">
                {Object.values(THEMES).map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: t.id })}
                    className={`px-3 py-2 rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-2 ${
                      settings.theme === t.id
                        ? 'ring-2 ring-white shadow-lg text-white bg-slate-800'
                        : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: t.snakeHead }} />
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Giant START Button */}
          <button
            type="button"
            onClick={() => onStart(selectedMode)}
            className="w-full py-4 bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 active:scale-[0.99] text-slate-950 font-mono font-black text-xl rounded-2xl shadow-[0_0_30px_rgba(0,240,255,0.4)] flex items-center justify-center gap-3 transition-all cursor-pointer group"
          >
            <Play className="w-6 h-6 fill-slate-950 transition-transform group-hover:scale-110" />
            START GAME (SPACE / TAP)
          </button>

          {/* Instructions */}
          <div className="text-center text-xs font-mono text-slate-500 bg-slate-900/40 p-3 rounded-xl border border-slate-800/60">
            <span className="text-cyan-400 font-bold">CONTROLS:</span> Arrow Keys / WASD on Keyboard • Swipe / Tap on Touchscreens • Space to Pause/Restart
          </div>
        </div>
      ) : (
        <div className="w-full">
          <HighScoreTable scores={highScores} currentMode={selectedMode} />
        </div>
      )}
    </div>
  );
};
