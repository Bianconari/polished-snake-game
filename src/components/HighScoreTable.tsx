import React, { useState } from 'react';
import { HighScore, GameMode } from '../types';
import { Trophy, Medal, Zap } from 'lucide-react';

interface HighScoreTableProps {
  scores: HighScore[];
  currentMode?: GameMode;
}

export const HighScoreTable: React.FC<HighScoreTableProps> = ({ scores, currentMode = 'classic' }) => {
  const [filterMode, setFilterMode] = useState<GameMode | 'all'>(currentMode);

  const filtered = scores
    .filter(s => filterMode === 'all' || s.mode === filterMode)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const modeBadges: Record<string, string> = {
    classic: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    wrap: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    maze: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    speed_rush: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  };

  return (
    <div className="w-full bg-slate-900/80 backdrop-blur rounded-2xl p-5 border border-slate-800 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-slate-800 pb-4">
        <h3 className="text-lg font-mono font-bold text-amber-400 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          LOCAL HIGH SCORES
        </h3>

        {/* Filter buttons */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold transition-all ${
              filterMode === 'all' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            ALL
          </button>
          {(['classic', 'wrap', 'maze', 'speed_rush'] as GameMode[]).map(m => (
            <button
              key={m}
              type="button"
              onClick={() => setFilterMode(m)}
              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold uppercase transition-all ${
                filterMode === m ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {m.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-8 text-center text-slate-500 font-mono text-sm">
          No scores recorded for this mode yet. Be the first!
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((entry, idx) => {
            const isTop1 = idx === 0;
            const isTop2 = idx === 1;
            const isTop3 = idx === 2;

            return (
              <div
                key={entry.id || idx}
                className={`flex items-center justify-between p-3 rounded-xl font-mono border transition-all ${
                  isTop1 
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                    : isTop2
                    ? 'bg-slate-400/10 border-slate-400/30 text-slate-200'
                    : isTop3
                    ? 'bg-amber-800/10 border-amber-700/30 text-amber-500'
                    : 'bg-slate-950/40 border-slate-800/60 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold text-sm">
                    {isTop1 ? <Trophy className="w-4 h-4 text-amber-400 inline" /> : isTop2 ? <Medal className="w-4 h-4 text-slate-300 inline" /> : isTop3 ? <Medal className="w-4 h-4 text-amber-600 inline" /> : `${idx + 1}.`}
                  </span>
                  <span className="font-extrabold tracking-wider text-white px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700">
                    {entry.name || 'ANON'}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded uppercase border ${modeBadges[entry.mode] || 'bg-slate-800 text-slate-400'}`}>
                    {entry.mode.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="hidden sm:flex items-center gap-1 text-xs text-slate-400">
                    <Zap className="w-3 h-3 text-amber-400" />
                    {entry.maxCombo || 1}x Combo
                  </div>
                  <span className="text-lg font-black tracking-tight text-white">
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
