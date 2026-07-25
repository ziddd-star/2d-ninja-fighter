import { Character } from './character';
import { FightingAI } from './ai';
import { ProjectileSystem } from './projectile';
import { ParticleSystem } from './particle';
import { GameRenderer } from './renderer';
import { GameStats, InputState, Box } from '../types';
import { sound } from './audio';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer: GameRenderer;

  public player: Character;
  public ai: Character;
  public aiController: FightingAI;
  public projectiles: ProjectileSystem;
  public particles: ParticleSystem;

  private isRunning = false;
  private animFrameId: number | null = null;
  private lastTime = 0;

  public arenaWidth = 800;
  public arenaHeight = 450;
  public floorY = 380;

  public stats: GameStats = {
    playerDamageDealt: 0,
    aiDamageDealt: 0,
    maxPlayerCombo: 0,
    maxAiCombo: 0,
    fightDurationSec: 0,
    winner: null,
  };

  public onStatsUpdate?: (stats: GameStats) => void;
  public onGameOver?: (winner: 'player' | 'ai') => void;

  private playerInput: InputState = {
    left: false,
    right: false,
    jump: false,
    punch: false,
    dash: false,
    special: false,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.renderer = new GameRenderer(this.ctx);

    this.player = new Character({
      id: 'player',
      name: 'Shadow Ninja',
      primaryColor: '#1e293b', // Midnight Dark Slate
      secondaryColor: '#0f172a',
      headbandColor: '#38bdf8', // Glowing Cyan Headband
      isPlayer: true,
      startX: 220,
      facingRight: true,
    });

    this.ai = new Character({
      id: 'ai',
      name: 'Crimson Ninja',
      primaryColor: '#7f1d1d', // Crimson Dark Red
      secondaryColor: '#450a0a',
      headbandColor: '#ef4444', // Glowing Flame Red Headband
      isPlayer: false,
      startX: 580,
      facingRight: false,
    });

    this.aiController = new FightingAI();
    this.projectiles = new ProjectileSystem();
    this.particles = new ParticleSystem();

    this.resizeCanvas();
  }

  public resizeCanvas() {
    this.arenaWidth = this.canvas.clientWidth || 800;
    this.arenaHeight = this.canvas.clientHeight || 450;
    this.canvas.width = this.arenaWidth;
    this.canvas.height = this.arenaHeight;
    this.floorY = Math.round(this.arenaHeight * 0.82);
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop() {
    this.isRunning = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  public restart() {
    this.player.reset(220, true);
    this.ai.reset(this.arenaWidth - 220, false);
    this.aiController.reset();
    this.projectiles.clear();
    this.particles.clear();

    this.stats = {
      playerDamageDealt: 0,
      aiDamageDealt: 0,
      maxPlayerCombo: 0,
      maxAiCombo: 0,
      fightDurationSec: 0,
      winner: null,
    };

    if (this.onStatsUpdate) this.onStatsUpdate(this.stats);
    this.start();
  }

  public updateInput(input: InputState) {
    this.playerInput = input;
  }

  private loop = (time: number) => {
    if (!this.isRunning) return;

    const dt = Math.min(0.05, (time - this.lastTime) / 1000);
    this.lastTime = time;

    this.update(dt);
    this.render(dt);

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    // 1. Process Match Timer
    if (this.stats.winner === null) {
      this.stats.fightDurationSec += dt;
    }

    // 2. Process Player Inputs
    if (this.stats.winner === null) {
      if (this.playerInput.left) this.player.moveLeft();
      else if (this.playerInput.right) this.player.moveRight();
      else this.player.stopHorizontal();

      if (this.playerInput.jump) {
        this.player.jump(this.particles);
        this.playerInput.jump = false; // Trigger once
      }

      if (this.playerInput.dash) {
        this.player.dash(this.particles);
        this.playerInput.dash = false;
      }

      if (this.playerInput.punch) {
        this.player.punch(this.particles);
        this.playerInput.punch = false;
      }

      if (this.playerInput.special) {
        if (this.player.special()) {
          this.projectiles.spawn(
            this.player.x + (this.player.facingRight ? 20 : -20),
            this.player.y - this.player.height * 0.6,
            this.player.facingRight,
            true
          );
        }
        this.playerInput.special = false;
      }
    }

    // 3. Process AI Opponent
    if (this.stats.winner === null) {
      this.aiController.update(dt, this.ai, this.player, this.projectiles, this.particles);
    }

    // 4. Update Characters physics & state
    this.player.update(dt, this.arenaWidth, this.floorY, this.particles);
    this.ai.update(dt, this.arenaWidth, this.floorY, this.particles);

    // 5. Update Projectiles & Particles
    this.projectiles.update(dt, this.arenaWidth);
    this.particles.update(dt);

    // Random sakura blossom petal
    if (Math.random() < 0.1) {
      this.particles.createPetal(this.arenaWidth, this.arenaHeight);
    }

    // 6. Check Hitbox Collisions
    if (this.stats.winner === null) {
      this.checkCombatCollisions();
    }

    // 7. Check Game Over Win/Lose
    if (this.stats.winner === null) {
      if (this.ai.health <= 0) {
        this.stats.winner = 'player';
        this.player.state = 'VICTORY';
        this.ai.state = 'DEFEAT';
        sound.playVictory();
        if (this.onGameOver) this.onGameOver('player');
      } else if (this.player.health <= 0) {
        this.stats.winner = 'ai';
        this.ai.state = 'VICTORY';
        this.player.state = 'DEFEAT';
        sound.playDefeat();
        if (this.onGameOver) this.onGameOver('ai');
      }
    }

    if (this.onStatsUpdate) {
      this.onStatsUpdate({ ...this.stats });
    }
  }

  private checkCombatCollisions() {
    // A. Player Punch -> AI Hurtbox
    if (this.player.activeHitbox && !this.player.hasHitCurrentAttack) {
      const aiHurt = this.ai.getHurtbox();
      if (this.isBoxIntersecting(this.player.activeHitbox, aiHurt)) {
        this.player.hasHitCurrentAttack = true;
        const hb = this.player.activeHitbox;

        this.ai.takeDamage(hb.damage, hb.knockbackX, hb.knockbackY, hb.stunFrames, this.particles);

        this.player.currentHitsInCombo++;
        this.player.maxComboCount = Math.max(this.player.maxComboCount, this.player.currentHitsInCombo);
        this.stats.maxPlayerCombo = Math.max(this.stats.maxPlayerCombo, this.player.currentHitsInCombo);
        this.stats.playerDamageDealt += hb.damage;

        if (this.player.currentHitsInCombo > 1) {
          this.particles.createDamageText(
            this.ai.x,
            this.ai.y - this.ai.height - 10,
            `${this.player.currentHitsInCombo}x COMBO!`,
            '#38bdf8'
          );
        }
      }
    }

    // B. AI Punch -> Player Hurtbox
    if (this.ai.activeHitbox && !this.ai.hasHitCurrentAttack) {
      const playerHurt = this.player.getHurtbox();
      if (this.isBoxIntersecting(this.ai.activeHitbox, playerHurt)) {
        this.ai.hasHitCurrentAttack = true;
        const hb = this.ai.activeHitbox;

        this.player.takeDamage(hb.damage, hb.knockbackX, hb.knockbackY, hb.stunFrames, this.particles);

        this.ai.currentHitsInCombo++;
        this.ai.maxComboCount = Math.max(this.ai.maxComboCount, this.ai.currentHitsInCombo);
        this.stats.maxAiCombo = Math.max(this.stats.maxAiCombo, this.ai.currentHitsInCombo);
        this.stats.aiDamageDealt += hb.damage;
      }
    }

    // C. Projectiles -> Fighters
    const projs = this.projectiles.getProjectiles();
    for (const p of projs) {
      if (!p.active) continue;

      const pBox: Box = {
        x: p.x - p.radius,
        y: p.y - p.radius,
        width: p.radius * 2,
        height: p.radius * 2,
      };

      if (p.ownerIsPlayer) {
        // Check hitting AI
        if (this.isBoxIntersecting(pBox, this.ai.getHurtbox())) {
          p.active = false;
          this.ai.takeDamage(p.damage, p.vx > 0 ? 8 : -8, -4, 18, this.particles);
          this.stats.playerDamageDealt += p.damage;
          this.particles.createRing(p.x, p.y, '#38bdf8');
        }
      } else {
        // Check hitting Player
        if (this.isBoxIntersecting(pBox, this.player.getHurtbox())) {
          p.active = false;
          this.player.takeDamage(p.damage, p.vx > 0 ? 8 : -8, -4, 18, this.particles);
          this.stats.aiDamageDealt += p.damage;
          this.particles.createRing(p.x, p.y, '#ef4444');
        }
      }
    }
  }

  private isBoxIntersecting(a: Box, b: Box): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  private render(dt: number) {
    this.renderer.render(
      dt,
      this.arenaWidth,
      this.arenaHeight,
      this.floorY,
      this.player,
      this.ai,
      this.projectiles,
      this.particles
    );
  }
}
