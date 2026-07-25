import { Projectile } from '../types';

export class ProjectileSystem {
  private projectiles: Projectile[] = [];

  public update(dt: number, arenaWidth: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.rotation += 0.25;

      // Offscreen check or hit floor/wall
      if (p.x < -50 || p.x > arenaWidth + 50 || p.y > 600 || !p.active) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  public spawn(x: number, y: number, facingRight: boolean, ownerIsPlayer: boolean) {
    const speed = 12;
    this.projectiles.push({
      id: Math.random().toString(),
      x,
      y,
      vx: facingRight ? speed : -speed,
      vy: 0,
      radius: 12,
      ownerIsPlayer,
      active: true,
      damage: 15,
      rotation: 0,
    });
  }

  public getProjectiles(): Projectile[] {
    return this.projectiles;
  }

  public remove(id: string) {
    const idx = this.projectiles.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.projectiles.splice(idx, 1);
    }
  }

  public clear() {
    this.projectiles = [];
  }
}
