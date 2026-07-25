import React from 'react';
import { Trophy, Skull, RotateCcw, Swords, Flame, Zap, Clock } from 'lucide-react';
import { GameStats } from '../types';

interface GameOverModalProps {
  stats: GameStats;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ stats, onRestart }) => {
  const isVictory = stats.winner === 'player';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-lg bg-[#1A1D23] border-4 border-[#2D343F] p-8 shadow-2xl text-center relative overflow-hidden flex flex-col items-center">
        {/* Glow accent bar */}
        <div
          className={`absolute top-0 left-0 right-0 h-2 ${
            isVictory ? 'bg-blue-500 shadow-[0_0_20px_#3b82f6]' : 'bg-red-600 shadow-[0_0_20px_#dc2626]'
          }`}
        />

        {/* Victory / Defeat Icon Banner */}
        <div className="my-2 flex justify-center">
          {isVictory ? (
            <div className="w-16 h-16 bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.4)]">
              <Trophy size={36} />
            </div>
          ) : (
            <div className="w-16 h-16 bg-red-600/20 border-2 border-red-600 flex items-center justify-center text-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)]">
              <Skull size={36} />
            </div>
          )}
        </div>

        <h2 className={`text-5xl sm:text-6xl font-black italic tracking-tighter uppercase mb-2 ${isVictory ? 'text-blue-400' : 'text-red-500'}`}>
          {isVictory ? 'VICTORY' : 'DEFEAT'}
        </h2>
        <p className="text-gray-400 font-mono text-xs sm:text-sm mb-6 uppercase tracking-widest">
          {isVictory ? 'Dominance achieved in combat' : 'Opponent prevailed this round'}
        </p>

        {/* Fight Statistics */}
        <div className="w-full bg-[#0A0C10] border-2 border-gray-800 p-4 text-left space-y-3 mb-6 font-mono">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="text-gray-400 flex items-center gap-2">
              <Flame size={16} className="text-amber-400" /> DAMAGE DEALT
            </span>
            <span className="font-bold text-white">{stats.playerDamageDealt} HP</span>
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="text-gray-400 flex items-center gap-2">
              <Zap size={16} className="text-blue-400" /> MAX COMBO
            </span>
            <span className="font-bold text-blue-400">{stats.maxPlayerCombo}x</span>
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="text-gray-400 flex items-center gap-2">
              <Clock size={16} className="text-gray-400" /> DURATION
            </span>
            <span className="font-bold text-gray-200">
              {Math.floor(stats.fightDurationSec)}s
            </span>
          </div>
        </div>

        {/* Restart Button */}
        <button
          onClick={onRestart}
          className={`w-full py-4 font-mono font-bold text-lg sm:text-xl tracking-widest uppercase flex items-center justify-center gap-2 transition-colors active:scale-95 shadow-lg ${
            isVictory
              ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.4)]'
              : 'bg-red-600 text-white hover:bg-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)]'
          }`}
        >
          <RotateCcw size={22} />
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
};
