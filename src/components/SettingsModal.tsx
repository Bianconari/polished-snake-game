import React from 'react';
import { GameSettings, GridSize, GameSpeed } from '../types';
import { THEMES } from '../utils/storage';
import { X, Volume2, Music, Vibrate, Smartphone, Grid, Gauge, Palette } from 'lucide-react';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdate: (newSettings: Partial<GameSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdate,
  onClose,
}) => {
  const gridSizes: Array<{ id: GridSize; label: string; desc: string }> = [
    { id: 'small', label: '15x15', desc: 'Tight & fast' },
    { id: 'medium', label: '20x20', desc: 'Standard arcade' },
    { id: 'large', label: '25x25', desc: 'Spacious arena' },
  ];

  const speeds: Array<{ id: GameSpeed; label: string; mult: string }> = [
    { id: 'chill', label: 'Chill (8 FPS)', mult: '1.0x Pts' },
    { id: 'standard', label: 'Standard (12 FPS)', mult: '1.25x Pts' },
    { id: 'hyper', label: 'Hyper (18 FPS)', mult: '1.75x Pts' },
    { id: 'extreme', label: 'Extreme (24 FPS)', mult: '2.5x Pts' },
  ];

  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto font-mono text-left">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            SETTINGS & PREFERENCES
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Visual Theme */}
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-2 font-bold">
              <Palette className="w-4 h-4 text-cyan-400" />
              Visual Theme
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.values(THEMES).map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdate({ theme: t.id })}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                    settings.theme === t.id
                      ? 'bg-slate-800 border-cyan-400 text-white shadow-md'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: t.snakeHead }} />
                  <span className="text-xs font-bold truncate">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Grid Size */}
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-2 font-bold">
              <Grid className="w-4 h-4 text-emerald-400" />
              Grid Dimensions (Takes effect on next run)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {gridSizes.map(sz => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => onUpdate({ gridSize: sz.id })}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    settings.gridSize === sz.id
                      ? 'bg-emerald-500/10 border-emerald-400 text-emerald-300 font-bold'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-sm font-bold">{sz.label}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{sz.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Speed Selection */}
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-2 font-bold">
              <Gauge className="w-4 h-4 text-amber-400" />
              Speed & Point Multiplier
            </label>
            <div className="grid grid-cols-2 gap-2">
              {speeds.map(sp => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onUpdate({ speed: sp.id })}
                  className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                    settings.speed === sp.id
                      ? 'bg-amber-500/10 border-amber-400 text-amber-300 font-bold'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="text-xs font-bold">{sp.label}</span>
                  <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-300">{sp.mult}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Audio & Juice Toggles */}
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-2.5 block font-bold">
              Audio & Juicy Feedback
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdate({ sfxEnabled: !settings.sfxEnabled })}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  settings.sfxEnabled
                    ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
                    : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Volume2 className="w-4 h-4" />
                  Arcade SFX
                </span>
                <span className="text-xs font-bold">{settings.sfxEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdate({ musicEnabled: !settings.musicEnabled })}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  settings.musicEnabled
                    ? 'bg-purple-500/10 border-purple-500/40 text-purple-300'
                    : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Music className="w-4 h-4" />
                  Synth Pulse
                </span>
                <span className="text-xs font-bold">{settings.musicEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdate({ screenShake: !settings.screenShake })}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  settings.screenShake
                    ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                    : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Vibrate className="w-4 h-4" />
                  Screen Shake
                </span>
                <span className="text-xs font-bold">{settings.screenShake ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdate({ showTouchControls: !settings.showTouchControls })}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  settings.showTouchControls
                    ? 'bg-teal-500/10 border-teal-500/40 text-teal-300'
                    : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Smartphone className="w-4 h-4" />
                  Mobile Buttons
                </span>
                <span className="text-xs font-bold">{settings.showTouchControls ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full mt-8 py-3.5 bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 font-bold rounded-xl shadow transition-all cursor-pointer text-center block"
        >
          APPLY & RETURN
        </button>
      </div>
    </div>
  );
};
