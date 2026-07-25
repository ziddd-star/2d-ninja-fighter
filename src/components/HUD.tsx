import React from 'react';
import { Volume2, VolumeX, RotateCcw, Zap, Flame } from 'lucide-react';
import { Character } from '../game/character';
import { sound } from '../game/audio';

interface HUDProps {
  player: Character;
  ai: Character;
  fightTime: number;
  onRestart: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  player,
  ai,
  fightTime,
  onRestart,
  isMuted,
  onToggleMute,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="absolute top-0 left-0 right-0 p-3 sm:p-5 pointer-events-none flex flex-col justify-between select-none z-20">
      {/* Top Header Bar */}
      <div className="flex items-start justify-between gap-3 max-w-5xl mx-auto w-full">
        {/* Player Stats (Left) */}
        <div className="flex-1 max-w-[42%]">
          <div className="flex justify-between items-end mb-1">
            <span className="text-xs sm:text-base font-bold tracking-widest text-blue-400 font-mono">
              PLAYER 1
            </span>
            <span className="text-xs font-mono text-gray-400 hidden sm:inline-block">
              {player.name.toUpperCase()}
            </span>
          </div>

          {/* Health Bar */}
          <div className="h-6 sm:h-7 w-full bg-gray-900 border-2 border-gray-700 p-0.5 flex justify-end relative shadow-lg">
            <div
              className="h-full bg-blue-500 transition-all duration-150 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
              style={{ width: `${Math.max(0, (player.health / player.maxHealth) * 100)}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs font-mono font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {Math.ceil(player.health)} / {player.maxHealth}
            </span>
          </div>

          {/* Energy Bar */}
          <div className="h-2 w-full mt-1 bg-gray-800 border border-gray-700 flex justify-end">
            <div
              className="h-full bg-cyan-400 transition-all duration-100 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
              style={{ width: `${(player.energy / player.maxEnergy) * 100}%` }}
            />
          </div>
        </div>

        {/* Center Match Timer & Controls */}
        <div className="flex flex-col items-center -mt-1">
          <div className="text-xl sm:text-3xl font-mono font-black text-white bg-[#1A1D23] border-2 border-gray-700 px-4 py-1 rounded-lg shadow-xl tracking-widest">
            {formatTime(fightTime)}
          </div>
          <div className="text-[10px] tracking-[0.3em] font-mono mt-1 text-gray-400 uppercase">
            ROUND 1
          </div>

          {/* Mute & Restart Buttons */}
          <div className="flex items-center gap-2 mt-1.5 pointer-events-auto">
            <button
              onClick={onToggleMute}
              className="p-1.5 bg-[#151921] hover:bg-gray-800 border border-gray-700 rounded text-gray-300 transition-colors active:scale-95 shadow-md"
              title="Toggle Sound"
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <button
              onClick={onRestart}
              className="p-1.5 bg-[#151921] hover:bg-gray-800 border border-gray-700 rounded text-gray-300 transition-colors active:scale-95 shadow-md"
              title="Restart Battle"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* AI Stats (Right) */}
        <div className="flex-1 max-w-[42%] flex flex-col items-end">
          <div className="flex justify-between items-end mb-1 w-full">
            <span className="text-xs font-mono text-gray-400 hidden sm:inline-block">
              {ai.name.toUpperCase()} (AI)
            </span>
            <span className="text-xs sm:text-base font-bold tracking-widest text-red-500 font-mono ml-auto">
              OPPONENT
            </span>
          </div>

          {/* Health Bar (Fills from right) */}
          <div className="h-6 sm:h-7 w-full bg-gray-900 border-2 border-gray-700 p-0.5 relative shadow-lg">
            <div
              className="h-full bg-red-600 transition-all duration-150 ml-auto shadow-[0_0_15px_rgba(220,38,38,0.5)]"
              style={{ width: `${Math.max(0, (ai.health / ai.maxHealth) * 100)}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs font-mono font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {Math.ceil(ai.health)} / {ai.maxHealth}
            </span>
          </div>

          {/* Energy Bar */}
          <div className="h-2 w-full mt-1 bg-gray-800 border border-gray-700">
            <div
              className="h-full bg-orange-400 transition-all duration-100 ml-auto shadow-[0_0_8px_rgba(251,146,60,0.5)]"
              style={{ width: `${(ai.energy / ai.maxEnergy) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Combo Notification */}
      {player.currentHitsInCombo > 1 && (
        <div className="mt-4 ml-4 animate-bounce">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-blue-950/80 border-2 border-blue-500 text-cyan-300 font-mono font-black italic text-xs sm:text-sm tracking-wider shadow-[0_0_15px_rgba(59,130,246,0.4)]">
            <Zap size={16} className="text-cyan-400 animate-pulse" />
            {player.currentHitsInCombo}x COMBO!
          </div>
        </div>
      )}
    </div>
  );
};
