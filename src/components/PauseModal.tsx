import React from 'react';
import { Play, RotateCcw, Settings, Home } from 'lucide-react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onQuit: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onOpenSettings,
  onQuit,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-4 z-40 animate-fade-in">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-[0_0_40px_rgba(0,240,255,0.2)] text-center">
        <div className="inline-block px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-xs uppercase tracking-widest rounded-full mb-3">
          SYSTEM SUSPENDED
        </div>
        <h2 className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white mb-6">
          GAME PAUSED
        </h2>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 active:scale-95 text-slate-950 font-mono font-black rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            RESUME (SPACE)
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 active:scale-95 text-cyan-400 font-mono font-bold rounded-xl flex items-center justify-center gap-2 border border-slate-700 transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            INSTANT RESTART
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-mono font-bold rounded-xl flex items-center justify-center gap-2 border border-slate-700 transition-all cursor-pointer"
          >
            <Settings className="w-5 h-5" />
            SETTINGS
          </button>

          <button
            type="button"
            onClick={onQuit}
            className="w-full py-3 bg-rose-950/40 hover:bg-rose-900/50 active:scale-95 text-rose-300 font-mono font-bold rounded-xl flex items-center justify-center gap-2 border border-rose-500/30 transition-all cursor-pointer mt-2"
          >
            <Home className="w-5 h-5" />
            QUIT TO MENU
          </button>
        </div>
      </div>
    </div>
  );
};
