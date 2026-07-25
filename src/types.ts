export type CharacterAction = 
  | 'IDLE' 
  | 'RUN' 
  | 'JUMP' 
  | 'DASH' 
  | 'PUNCH_1' 
  | 'PUNCH_2' 
  | 'PUNCH_3' 
  | 'SPECIAL' 
  | 'HURT' 
  | 'KNOCKDOWN' 
  | 'VICTORY' 
  | 'DEFEAT';

export interface Vector2D {
  x: number;
  y: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  punch: boolean;
  dash: boolean;
  special: boolean;
}

export interface CharacterConfig {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  headbandColor: string;
  isPlayer: boolean;
  startX: number;
  facingRight: boolean;
}

export interface Hitbox {
  x: number;
  y: number;
  width: number;
  height: number;
  damage: number;
  knockbackX: number;
  knockbackY: number;
  stunFrames: number;
  id: string;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  ownerIsPlayer: boolean;
  active: boolean;
  damage: number;
  rotation: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'spark' | 'trail' | 'dust' | 'text' | 'petal' | 'flame' | 'slash' | 'ring';
  text?: string;
}

export interface GameStats {
  playerDamageDealt: number;
  aiDamageDealt: number;
  maxPlayerCombo: number;
  maxAiCombo: number;
  fightDurationSec: number;
  winner: 'player' | 'ai' | null;
}
