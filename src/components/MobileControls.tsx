import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Zap, Wind, Disc } from 'lucide-react';
import { InputState } from '../types';

interface MobileControlsProps {
  onInputUpdate: (input: InputState) => void;
  playerEnergy: number;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onInputUpdate,
  playerEnergy,
}) => {
  const inputRef = useRef<InputState>({
    left: false,
    right: false,
    jump: false,
    punch: false,
    dash: false,
    special: false,
  });

  const updateInputState = (changes: Partial<InputState>) => {
    inputRef.current = { ...inputRef.current, ...changes };
    onInputUpdate({ ...inputRef.current });
  };

  // Keyboard Event Listeners for Desktop / Web testing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.code;

      if (key === 'ArrowLeft' || key === 'KeyA') {
        updateInputState({ left: true });
      } else if (key === 'ArrowRight' || key === 'KeyD') {
        updateInputState({ right: true });
      } else if (key === 'ArrowUp' || key === 'KeyW' || key === 'Space') {
        updateInputState({ jump: true });
      } else if (key === 'KeyJ' || key === 'KeyZ') {
        updateInputState({ punch: true });
      } else if (key === 'KeyK' || key === 'KeyX') {
        updateInputState({ dash: true });
      } else if (key === 'KeyL' || key === 'KeyC') {
        updateInputState({ special: true });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.code;
      if (key === 'ArrowLeft' || key === 'KeyA') {
        updateInputState({ left: false });
      } else if (key === 'ArrowRight' || key === 'KeyD') {
        updateInputState({ right: false });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const createTouchHandler = (key: keyof InputState, value: boolean) => {
    return (e: React.TouchEvent | React.MouseEvent) => {
      if (e.cancelable) e.preventDefault();
      updateInputState({ [key]: value });
    };
  };

  return (
    <div className="w-full select-none p-3 sm:p-5 flex items-end justify-between gap-3 max-w-5xl mx-auto pointer-events-auto">
      {/* Left Directional D-Pad */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onTouchStart={createTouchHandler('left', true)}
          onTouchEnd={createTouchHandler('left', false)}
          onMouseDown={createTouchHandler('left', true)}
          onMouseUp={createTouchHandler('left', false)}
          onMouseLeave={createTouchHandler('left', false)}
          className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-800/80 border-2 border-gray-600 active:bg-blue-600 active:border-blue-400 text-white flex items-center justify-center rounded-xl shadow-lg transition-all active:scale-95 touch-none"
        >
          <ArrowLeft size={26} />
        </button>

        <button
          onTouchStart={createTouchHandler('right', true)}
          onTouchEnd={createTouchHandler('right', false)}
          onMouseDown={createTouchHandler('right', true)}
          onMouseUp={createTouchHandler('right', false)}
          onMouseLeave={createTouchHandler('right', false)}
          className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-800/80 border-2 border-gray-600 active:bg-blue-600 active:border-blue-400 text-white flex items-center justify-center rounded-xl shadow-lg transition-all active:scale-95 touch-none"
        >
          <ArrowRight size={26} />
        </button>

        <button
          onTouchStart={createTouchHandler('jump', true)}
          onTouchEnd={createTouchHandler('jump', false)}
          onMouseDown={createTouchHandler('jump', true)}
          onMouseUp={createTouchHandler('jump', false)}
          className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-800/80 border-2 border-gray-600 active:bg-blue-600 active:border-blue-400 text-white flex flex-col items-center justify-center rounded-full shadow-lg transition-all active:scale-95 touch-none font-mono font-bold text-xs tracking-wider"
        >
          <ArrowUp size={22} />
          <span className="text-[9px]">JUMP</span>
        </button>
      </div>

      {/* Right Combat Action Buttons */}
      <div className="flex flex-col gap-2 w-48 sm:w-60">
        <div className="grid grid-cols-2 gap-2">
          {/* Punch Button */}
          <button
            onTouchStart={createTouchHandler('punch', true)}
            onTouchEnd={createTouchHandler('punch', false)}
            onMouseDown={createTouchHandler('punch', true)}
            onMouseUp={createTouchHandler('punch', false)}
            className="h-13 sm:h-15 bg-red-900/40 border-2 border-red-600 active:bg-red-600 text-white flex flex-col items-center justify-center rounded-2xl shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all active:scale-95 touch-none font-mono font-bold text-xs"
          >
            <Zap size={18} />
            <span>PUNCH</span>
          </button>

          {/* Dash Button */}
          <button
            onTouchStart={createTouchHandler('dash', true)}
            onTouchEnd={createTouchHandler('dash', false)}
            onMouseDown={createTouchHandler('dash', true)}
            onMouseUp={createTouchHandler('dash', false)}
            className="h-13 sm:h-15 bg-blue-900/40 border-2 border-blue-600 active:bg-blue-600 text-white flex flex-col items-center justify-center rounded-2xl shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all active:scale-95 touch-none font-mono font-bold text-xs"
          >
            <Wind size={18} />
            <span>DASH</span>
          </button>
        </div>

        {/* Special Shuriken Button */}
        <button
          onTouchStart={createTouchHandler('special', true)}
          onTouchEnd={createTouchHandler('special', false)}
          onMouseDown={createTouchHandler('special', true)}
          onMouseUp={createTouchHandler('special', false)}
          disabled={playerEnergy < 30}
          className={`w-full h-11 sm:h-13 border-2 flex items-center justify-center gap-2 rounded-xl shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all active:scale-95 touch-none font-mono font-black tracking-widest text-xs sm:text-sm text-white ${
            playerEnergy >= 30
              ? 'bg-gradient-to-r from-orange-600 to-yellow-500 border-white/40 active:from-orange-500 active:to-yellow-400'
              : 'bg-gray-900/80 border-gray-700 text-gray-500 opacity-60 shadow-none'
          }`}
        >
          <Disc size={18} className={playerEnergy >= 30 ? 'animate-spin' : ''} />
          <span>SPECIAL ATTACK</span>
        </button>
      </div>
    </div>
  );
};
