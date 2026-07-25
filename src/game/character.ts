import { CharacterAction, CharacterConfig, Hitbox, Box } from '../types';
import { ParticleSystem } from './particle';
import { sound } from './audio';

export class Character {
  public id: string;
  public name: string;
  public primaryColor: string;
  public secondaryColor: string;
  public headbandColor: string;
  public isPlayer: boolean;

  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;
  public width = 45;
  public height = 85;

  public facingRight: boolean;
  public health = 100;
  public maxHealth = 100;
  public energy = 100;
  public maxEnergy = 100;

  public state: CharacterAction = 'IDLE';
  public isGrounded = true;

  public comboStep = 0;
  public comboWindowTimer = 0;
  public stateTimer = 0;
  public dashCooldown = 0;
  public specialCooldown = 0;
  public stunTimer = 0;

  public currentHitsInCombo = 0;
  public maxComboCount = 0;
  public totalDamageDealt = 0;

  public activeHitbox: Hitbox | null = null;
  public hasHitCurrentAttack = false;

  constructor(config: CharacterConfig) {
    this.id = config.id;
    this.name = config.name;
    this.primaryColor = config.primaryColor;
    this.secondaryColor = config.secondaryColor;
    this.headbandColor = config.headbandColor;
    this.isPlayer = config.isPlayer;
    this.x = config.startX;
    this.y = 0;
    this.facingRight = config.facingRight;
  }

  public getHurtbox(): Box {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height,
      width: this.width,
      height: this.height,
    };
  }

  public moveLeft() {
    if (!this.canAct()) return;
    this.vx = -6;
    this.facingRight = false;
    if (this.isGrounded && this.state === 'IDLE') {
      this.state = 'RUN';
    }
  }

  public moveRight() {
    if (!this.canAct()) return;
    this.vx = 6;
    this.facingRight = true;
    if (this.isGrounded && this.state === 'IDLE') {
      this.state = 'RUN';
    }
  }

  public stopHorizontal() {
    if (this.state === 'RUN' || (this.isGrounded && this.state === 'IDLE')) {
      this.vx = 0;
      if (this.isGrounded && this.canAct()) {
        this.state = 'IDLE';
      }
    }
  }

  public jump(particles?: ParticleSystem) {
    if (!this.canAct() || !this.isGrounded) return;
    this.vy = -14;
    this.isGrounded = false;
    this.state = 'JUMP';
    sound.playJump();
    if (particles) {
      particles.createDust(this.x, this.y, 6);
    }
  }

  public dash(particles?: ParticleSystem) {
    if (!this.canAct() || this.dashCooldown > 0) return;
    this.dashCooldown = 0.8; // 0.8s cooldown
    this.state = 'DASH';
    this.stateTimer = 0.2; // Dash lasts 0.2s
    this.vx = this.facingRight ? 18 : -18;
    this.vy = 0;
    sound.playDash();
    if (particles) {
      particles.createTrail(this.x, this.y - this.height / 2, this.primaryColor);
      particles.createDust(this.x, this.y, 4);
    }
  }

  public punch(particles?: ParticleSystem) {
    if (!this.canAct()) return;

    let nextPunch: CharacterAction = 'PUNCH_1';
    let damage = 8;
    let reach = 40;
    let duration = 0.22;

    if (this.comboWindowTimer > 0) {
      if (this.comboStep === 1) {
        nextPunch = 'PUNCH_2';
        this.comboStep = 2;
        damage = 12;
        reach = 48;
        duration = 0.25;
      } else if (this.comboStep === 2) {
        nextPunch = 'PUNCH_3';
        this.comboStep = 3;
        damage = 22;
        reach = 60;
        duration = 0.35;
      } else {
        this.comboStep = 1;
      }
    } else {
      this.comboStep = 1;
    }

    this.state = nextPunch;
    this.stateTimer = duration;
    this.hasHitCurrentAttack = false;
    this.comboWindowTimer = 0.45; // Window to chain next combo hit
    this.vx = this.facingRight ? 3 : -3;

    // Spawn hitbox
    const hitboxWidth = reach;
    const hitboxHeight = 35;
    const hitboxX = this.facingRight ? this.x + 10 : this.x - 10 - hitboxWidth;
    const hitboxY = this.y - this.height * 0.75;

    this.activeHitbox = {
      id: `${this.id}_${nextPunch}_${Date.now()}`,
      x: hitboxX,
      y: hitboxY,
      width: hitboxWidth,
      height: hitboxHeight,
      damage,
      knockbackX: this.facingRight ? (nextPunch === 'PUNCH_3' ? 12 : 4) : (nextPunch === 'PUNCH_3' ? -12 : -4),
      knockbackY: nextPunch === 'PUNCH_3' ? -6 : -2,
      stunFrames: nextPunch === 'PUNCH_3' ? 24 : 12,
    };

    sound.playPunch(this.comboStep);

    if (particles) {
      particles.createSlash(this.x, this.y - this.height / 2, this.facingRight, this.comboStep === 3 ? '#f59e0b' : '#38bdf8');
    }
  }

  public special(): boolean {
    if (!this.canAct() || this.specialCooldown > 0 || this.energy < 30) return false;

    this.energy -= 30;
    this.specialCooldown = 1.2; // 1.2s cooldown
    this.state = 'SPECIAL';
    this.stateTimer = 0.3;
    this.vx = 0;
    this.hasHitCurrentAttack = false;
    
    sound.playSpecial();
    return true;
  }

  public takeDamage(
    damage: number,
    knockbackX: number,
    knockbackY: number,
    stunFrames: number,
    particles?: ParticleSystem
  ) {
    if (this.state === 'DEFEAT' || this.state === 'VICTORY') return;

    this.health = Math.max(0, this.health - damage);
    this.vx = knockbackX;
    this.vy = knockbackY;
    this.isGrounded = false;
    this.stunTimer = stunFrames / 60;
    this.activeHitbox = null;

    if (particles) {
      particles.createSparks(this.x, this.y - this.height / 2, 12, this.isPlayer ? '#38bdf8' : '#ef4444');
      particles.createDamageText(this.x, this.y - this.height, `${damage}`, '#ef4444');
    }

    if (this.health <= 0) {
      this.state = 'DEFEAT';
      this.vx = knockbackX * 1.5;
      this.vy = -8;
      sound.playHit(true);
    } else {
      this.state = Math.abs(knockbackX) > 8 ? 'KNOCKDOWN' : 'HURT';
      sound.playHit(Math.abs(knockbackX) > 8);
    }
  }

  public canAct(): boolean {
    return (
      this.state !== 'HURT' &&
      this.state !== 'KNOCKDOWN' &&
      this.state !== 'DEFEAT' &&
      this.state !== 'VICTORY' &&
      this.stateTimer <= 0
    );
  }

  public update(dt: number, arenaWidth: number, floorY: number, particles?: ParticleSystem) {
    // Cooldown timers
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);
    if (this.comboWindowTimer > 0) {
      this.comboWindowTimer -= dt;
      if (this.comboWindowTimer <= 0) {
        this.comboStep = 0;
        this.currentHitsInCombo = 0;
      }
    }
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      if (this.stunTimer <= 0 && this.state === 'HURT') {
        this.state = 'IDLE';
      }
    }

    // Energy regeneration over time
    if (this.energy < this.maxEnergy) {
      this.energy = Math.min(this.maxEnergy, this.energy + dt * 10);
    }

    // State Timer handling (e.g. attack duration)
    if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.activeHitbox = null;
        if (this.state !== 'DEFEAT' && this.state !== 'VICTORY') {
          this.state = this.isGrounded ? 'IDLE' : 'JUMP';
        }
      }
    }

    // Physics
    this.vy += 28 * dt * 60 * dt; // Gravity
    this.x += this.vx;
    this.y += this.vy;

    // Arena Floor collision
    if (this.y >= floorY) {
      this.y = floorY;
      this.vy = 0;
      if (!this.isGrounded) {
        this.isGrounded = true;
        if (particles && (this.state === 'JUMP' || this.state === 'KNOCKDOWN')) {
          particles.createDust(this.x, this.y, 8);
        }
        if (this.state === 'KNOCKDOWN') {
          this.stateTimer = 0.3; // Recovery time on ground
        } else if (this.canAct() && this.vx === 0) {
          this.state = 'IDLE';
        }
      }
    } else {
      this.isGrounded = false;
    }

    // Horizontal Arena boundaries
    const halfW = this.width / 2;
    if (this.x - halfW < 10) {
      this.x = 10 + halfW;
      this.vx = 0;
    } else if (this.x + halfW > arenaWidth - 10) {
      this.x = arenaWidth - 10 - halfW;
      this.vx = 0;
    }

    // Friction when grounded
    if (this.isGrounded && this.state !== 'RUN' && this.state !== 'DASH') {
      this.vx *= 0.8;
      if (Math.abs(this.vx) < 0.1) this.vx = 0;
    }
  }

  public reset(startX: number, facingRight: boolean) {
    this.x = startX;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.health = this.maxHealth;
    this.energy = this.maxEnergy;
    this.facingRight = facingRight;
    this.state = 'IDLE';
    this.isGrounded = true;
    this.comboStep = 0;
    this.comboWindowTimer = 0;
    this.stateTimer = 0;
    this.dashCooldown = 0;
    this.specialCooldown = 0;
    this.stunTimer = 0;
    this.currentHitsInCombo = 0;
    this.maxComboCount = 0;
    this.totalDamageDealt = 0;
    this.activeHitbox = null;
  }
}
