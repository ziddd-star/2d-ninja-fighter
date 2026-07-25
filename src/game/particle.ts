import { Particle } from '../types';

export class ParticleSystem {
  private particles: Particle[] = [];

  public update(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;

      if (p.type === 'dust' || p.type === 'flame') {
        p.size = Math.max(0, p.size - dt * 2);
      } else if (p.type === 'text') {
        p.vy -= dt * 0.5; // Float upwards
      }

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  public getParticles(): Particle[] {
    return this.particles;
  }

  public clear() {
    this.particles = [];
  }

  public createSparks(x: number, y: number, count = 8, color = '#facc15') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      this.particles.push({
        id: Math.random().toString(),
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.2 + Math.random() * 0.2,
        maxLife: 0.4,
        color,
        size: 2 + Math.random() * 3,
        type: 'spark',
      });
    }
  }

  public createDust(x: number, y: number, count = 5) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        id: Math.random().toString(),
        x: x + (Math.random() - 0.5) * 20,
        y: y - 5,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -Math.random() * 1.5,
        life: 0.3 + Math.random() * 0.2,
        maxLife: 0.5,
        color: 'rgba(200, 200, 200, 0.5)',
        size: 6 + Math.random() * 6,
        type: 'dust',
      });
    }
  }

  public createTrail(x: number, y: number, color: string) {
    this.particles.push({
      id: Math.random().toString(),
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.15,
      maxLife: 0.15,
      color,
      size: 40,
      type: 'trail',
    });
  }

  public createDamageText(x: number, y: number, text: string, color = '#ef4444') {
    this.particles.push({
      id: Math.random().toString(),
      x: x + (Math.random() - 0.5) * 20,
      y: y - 20,
      vx: (Math.random() - 0.5) * 1,
      vy: -2,
      life: 0.7,
      maxLife: 0.7,
      color,
      size: 16,
      type: 'text',
      text,
    });
  }

  public createSlash(x: number, y: number, facingRight: boolean, color = '#38bdf8') {
    this.particles.push({
      id: Math.random().toString(),
      x: x + (facingRight ? 30 : -30),
      y: y - 10,
      vx: facingRight ? 1 : -1,
      vy: 0,
      life: 0.15,
      maxLife: 0.15,
      color,
      size: 45,
      type: 'slash',
    });
  }

  public createRing(x: number, y: number, color = '#a855f7') {
    this.particles.push({
      id: Math.random().toString(),
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.25,
      maxLife: 0.25,
      color,
      size: 10,
      type: 'ring',
    });
  }

  public createPetal(width: number, height: number) {
    if (this.particles.filter(p => p.type === 'petal').length > 15) return;
    this.particles.push({
      id: Math.random().toString(),
      x: Math.random() * width,
      y: -10,
      vx: -1 + Math.random() * 0.5,
      vy: 1 + Math.random() * 1.5,
      life: 8,
      maxLife: 8,
      color: '#fbcfe8',
      size: 3 + Math.random() * 3,
      type: 'petal',
    });
  }
}
