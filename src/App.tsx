import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/engine';
import { HUD } from './components/HUD';
import { MobileControls } from './components/MobileControls';
import { GameOverModal } from './components/GameOverModal';
import { GameStats, InputState } from './types';
import { sound } from './game/audio';
import { Smartphone, Monitor } from 'lucide-react';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [stats, setStats] = useState<GameStats>({
    playerDamageDealt: 0,
    aiDamageDealt: 0,
    maxPlayerCombo: 0,
    maxAiCombo: 0,
    fightDurationSec: 0,
    winner: null,
  });

  const [isMuted, setIsMuted] = useState(false);
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  const [, setPlayerEnergy] = useState(100);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;

    engine.onStatsUpdate = (newStats) => {
      setStats(newStats);
      if (engineRef.current) {
        setPlayerEnergy(engineRef.current.player.energy);
      }
    };

    engine.start();

    const handleResize = () => {
      if (engineRef.current) {
        engineRef.current.resizeCanvas();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.stop();
    };
  }, []);

  const handleRestart = () => {
    if (engineRef.current) {
      engineRef.current.restart();
    }
  };

  const handleToggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const handleInputUpdate = (input: InputState) => {
    if (engineRef.current) {
      engineRef.current.updateInput(input);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] text-white flex flex-col items-center justify-between overflow-hidden select-none font-sans border-8 border-[#1A1D23]">
      {/* Top Banner Bar */}
      <header className="w-full max-w-5xl px-6 py-3 flex items-center justify-between border-b-2 border-[#2D343F] bg-[#1A1D23]/90 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
          <h1 className="font-mono font-bold text-sm sm:text-base tracking-[0.2em] text-white uppercase">
            GEOMETRIC FIGHTER 2D
          </h1>
          <span className="text-[10px] bg-[#0A0C10] text-blue-400 px-2.5 py-0.5 rounded border border-blue-500/40 font-mono tracking-widest hidden sm:inline-block">
            ANDROID CORE
          </span>
        </div>

        {/* Device Frame View Toggle */}
        <button
          onClick={() => {
            setIsMobileFrame(!isMobileFrame);
            setTimeout(() => {
              if (engineRef.current) engineRef.current.resizeCanvas();
            }, 100);
          }}
          className="flex items-center gap-2 text-xs font-mono font-bold text-gray-300 hover:text-white bg-[#151921] hover:bg-gray-800 px-3 py-1.5 rounded border border-gray-700 transition-colors uppercase tracking-wider"
        >
          {isMobileFrame ? <Monitor size={14} /> : <Smartphone size={14} />}
          <span>{isMobileFrame ? 'Full Screen' : 'Mobile Frame'}</span>
        </button>
      </header>

      {/* Main Game Stage Container */}
      <main className="flex-1 w-full flex items-center justify-center p-0 sm:p-3 relative overflow-hidden">
        <div
          className={`relative w-full transition-all duration-300 flex flex-col items-center justify-center ${
            isMobileFrame
              ? 'max-w-2xl aspect-[16/9] border-4 border-[#2D343F] rounded-2xl shadow-2xl bg-[#0A0C10] p-1 overflow-hidden'
              : 'max-w-5xl h-[calc(100vh-140px)] min-h-[380px] max-h-[600px] border-2 border-[#2D343F] rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.8)] bg-[#0A0C10] overflow-hidden'
          }`}
        >
          {/* HTML5 Game Canvas */}
          <canvas
            ref={canvasRef}
            className="w-full h-full block touch-none bg-[#0A0C10]"
          />

          {/* HUD Overlay */}
          {engineRef.current && (
            <HUD
              player={engineRef.current.player}
              ai={engineRef.current.ai}
              fightTime={stats.fightDurationSec}
              onRestart={handleRestart}
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
            />
          )}

          {/* Touch / Virtual Mobile Controls */}
          <div className="absolute bottom-0 left-0 right-0 z-20">
            <MobileControls
              onInputUpdate={handleInputUpdate}
              playerEnergy={engineRef.current?.player.energy || 100}
            />
          </div>
        </div>
      </main>

      {/* Game Over Screen */}
      {stats.winner !== null && (
        <GameOverModal stats={stats} onRestart={handleRestart} />
      )}
    </div>
  );
}
