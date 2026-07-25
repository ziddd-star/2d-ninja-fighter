import { Character } from './character';
import { ProjectileSystem } from './projectile';
import { ParticleSystem } from './particle';

export class FightingAI {
  private decisionTimer = 0;
  private currentAction: 'NONE' | 'APPROACH' | 'RETREAT' | 'JUMP_ATTACK' = 'NONE';
  private actionDuration = 0;

  public update(
    dt: number,
    ai: Character,
    player: Character,
    projectiles: ProjectileSystem,
    particles: ParticleSystem
  ) {
    if (!ai.canAct() || ai.state === 'VICTORY' || ai.state === 'DEFEAT' || player.state === 'DEFEAT') {
      ai.stopHorizontal();
      return;
    }

    this.decisionTimer -= dt;
    if (this.actionDuration > 0) {
      this.actionDuration -= dt;
    }

    const dist = player.x - ai.x;
    const absDist = Math.abs(dist);
    const facingPlayer = (dist > 0 && ai.facingRight) || (dist < 0 && !ai.facingRight);

    // Make new decision periodically or if current action finished
    if (this.decisionTimer <= 0 || this.actionDuration <= 0) {
      this.decisionTimer = 0.18 + Math.random() * 0.12; // Decision loop ~5-6 times per second

      // Turn towards player if not facing
      if (!facingPlayer) {
        ai.facingRight = dist > 0;
      }

      // Reaction logic based on distance
      if (absDist > 320) {
        // Far range: 50% approach, 30% special projectile, 20% jump approach
        const rand = Math.random();
        if (rand < 0.45) {
          this.currentAction = 'APPROACH';
          this.actionDuration = 0.4;
        } else if (rand < 0.75 && ai.energy >= 30 && ai.specialCooldown <= 0) {
          if (ai.special()) {
            projectiles.spawn(ai.x + (ai.facingRight ? 20 : -20), ai.y - ai.height * 0.6, ai.facingRight, false);
          }
        } else {
          this.currentAction = 'JUMP_ATTACK';
          this.actionDuration = 0.3;
          ai.jump(particles);
        }
      } else if (absDist > 110) {
        // Medium range: Dash attack, Special Shuriken, or approach
        const rand = Math.random();
        if (rand < 0.35 && ai.dashCooldown <= 0) {
          ai.facingRight = dist > 0;
          ai.dash(particles);
        } else if (rand < 0.65 && ai.energy >= 30 && ai.specialCooldown <= 0) {
          if (ai.special()) {
            projectiles.spawn(ai.x + (ai.facingRight ? 20 : -20), ai.y - ai.height * 0.6, ai.facingRight, false);
          }
        } else {
          this.currentAction = 'APPROACH';
          this.actionDuration = 0.3;
        }
      } else {
        // Close range (Melee combat range)
        // Check if player is attacking -> 30% chance to jump over or dash away
        if (player.state.startsWith('PUNCH') && Math.random() < 0.35 && ai.dashCooldown <= 0) {
          ai.facingRight = dist < 0; // Dash away
          ai.dash(particles);
          this.currentAction = 'RETREAT';
          this.actionDuration = 0.25;
        } else {
          // Execute punch combo!
          ai.facingRight = dist > 0;
          ai.punch(particles);
          this.currentAction = 'NONE';
        }
      }
    }

    // Execute active movement action
    if (this.currentAction === 'APPROACH') {
      if (dist > 0) {
        ai.moveRight();
      } else {
        ai.moveLeft();
      }
    } else if (this.currentAction === 'RETREAT') {
      if (dist > 0) {
        ai.moveLeft();
      } else {
        ai.moveRight();
      }
    } else if (this.currentAction === 'JUMP_ATTACK') {
      if (dist > 0) ai.moveRight();
      else ai.moveLeft();

      // Punch in mid-air when close
      if (absDist < 90) {
        ai.punch(particles);
      }
    } else if (this.currentAction === 'NONE') {
      ai.stopHorizontal();
    }
  }

  public reset() {
    this.decisionTimer = 0;
    this.currentAction = 'NONE';
    this.actionDuration = 0;
  }
}
