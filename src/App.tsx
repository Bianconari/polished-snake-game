import { useState, useEffect, useCallback } from 'react';
import { GameSettings, GameStats, HighScore } from './types';
import { loadSettings, saveSettings, loadHighScores, addHighScore, THEMES } from './utils/storage';
import { useSnakeGame } from './hooks/useSnakeGame';
import { StartScreen } from './components/StartScreen';
import { HUD } from './components/HUD';
import { GameCanvas } from './components/GameCanvas';
import { TouchControls } from './components/TouchControls';
import { PauseModal } from './components/PauseModal';
import { GameOverModal } from './components/GameOverModal';
import { SettingsModal } from './components/SettingsModal';

export function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [highScores, setHighScores] = useState<HighScore[]>(() => loadHighScores());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [lastStats, setLastStats] = useState<GameStats | null>(null);

  const handleGameOver = useCallback((stats: GameStats) => {
    setLastStats(stats);
  }, []);

  const {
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
  } = useSnakeGame(settings, handleGameOver);

  const updateSettings = useCallback((newPartial: Partial<GameSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newPartial };
      saveSettings(updated);
      return updated;
    });
  }, []);

  const handleSaveHighScore = useCallback((name: string) => {
    if (!lastStats) return;
    const updated = addHighScore({
      name,
      score: lastStats.score,
      mode,
      speed: settings.speed,
      length: lastStats.length,
      maxCombo: lastStats.maxCombo,
    });
    setHighScores(updated);
  }, [lastStats, mode, settings.speed]);

  const handleRestart = useCallback(() => {
    startGame(mode);
  }, [startGame, mode]);

  const handleQuitToMenu = useCallback(() => {
    setGameState('IDLE');
  }, [setGameState]);

  // Update highest score in HUD if current score beats loaded top score for mode
  useEffect(() => {
    const topForMode = highScores.filter(s => s.mode === mode).sort((a, b) => b.score - a.score)[0];
    if (topForMode && stats.highScore < topForMode.score) {
      stats.highScore = topForMode.score;
    }
  }, [mode, highScores, stats]);

  const currentTheme = THEMES[settings.theme];
  const isNewHighScore = lastStats ? highScores.filter(s => s.mode === mode).every(s => lastStats.score > s.score) || highScores.filter(s => s.mode === mode).length < 10 : false;

  return (
    <div 
      className="min-h-dvh w-full flex flex-col justify-start sm:justify-center items-center p-2 sm:p-6 pt-4 sm:pt-6 transition-colors duration-500 overflow-x-hidden select-none font-mono text-white"
      style={{ backgroundColor: currentTheme.uiBg }}
    >
      <div className="w-full max-w-[660px] mx-auto relative flex flex-col">
        {gameState === 'IDLE' && (
          <StartScreen
            settings={settings}
            highScores={highScores}
            onStart={startGame}
            onUpdateSettings={updateSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}

        {(gameState === 'PLAYING' || gameState === 'PAUSED' || gameState === 'GAMEOVER') && (
          <div className="w-full flex flex-col animate-fade-in">
            <HUD
              stats={stats}
              mode={mode}
              settings={settings}
              onPause={pauseGame}
              onToggleSfx={() => updateSettings({ sfxEnabled: !settings.sfxEnabled })}
            />

            <TouchControls
              onDirection={queueDirection}
              showButtons={settings.showTouchControls && gameState === 'PLAYING'}
            >
              <div className="relative">
                <GameCanvas
                  snakeRef={snakeRef}
                  foodRef={foodRef}
                  obstaclesRef={obstaclesRef}
                  particlesRef={particlesRef}
                  floatingTextsRef={floatingTextsRef}
                  screenShakeRef={screenShakeRef}
                  directionRef={directionRef}
                  gridCols={gridCols}
                  gridRows={gridRows}
                  settings={settings}
                  isGhostMode={false}
                  isSpeedBoost={false}
                />

                {gameState === 'PAUSED' && (
                  <PauseModal
                    onResume={pauseGame}
                    onRestart={handleRestart}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                    onQuit={handleQuitToMenu}
                  />
                )}

                {gameState === 'GAMEOVER' && lastStats && (
                  <GameOverModal
                    stats={lastStats}
                    mode={mode}
                    speed={settings.speed}
                    isNewHighScore={isNewHighScore && lastStats.score > 0}
                    onSaveHighScore={handleSaveHighScore}
                    onRestart={handleRestart}
                    onQuit={handleQuitToMenu}
                  />
                )}
              </div>
            </TouchControls>
          </div>
        )}

        {isSettingsOpen && (
          <SettingsModal
            settings={settings}
            onUpdate={updateSettings}
            onClose={() => setIsSettingsOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
export default App;
