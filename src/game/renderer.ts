import { Character } from './character';
import { ProjectileSystem } from './projectile';
import { ParticleSystem } from './particle';

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;
  private animTime = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  public render(
    dt: number,
    width: number,
    height: number,
    floorY: number,
    player: Character,
    ai: Character,
    projectiles: ProjectileSystem,
    particles: ParticleSystem
  ) {
    this.animTime += dt;

    // 1. Clear & Render Background Arena
    this.renderArena(width, height, floorY);

    // 2. Render Shadows under fighters
    this.renderShadow(player.x, floorY, player.width);
    this.renderShadow(ai.x, floorY, ai.width);

    // 3. Render Fighters
    this.renderNinja(player, floorY);
    this.renderNinja(ai, floorY);

    // 4. Render Projectiles
    this.renderProjectiles(projectiles);

    // 5. Render Particles
    this.renderParticles(particles);
  }

  private renderArena(width: number, height: number, floorY: number) {
    const ctx = this.ctx;

    // 1. Dark Geometric Canvas Background
    ctx.fillStyle = '#0A0C10';
    ctx.fillRect(0, 0, width, height);

    // Subtle Radial Center Ambient Glow
    ctx.save();
    const bgGlow = ctx.createRadialGradient(width / 2, floorY - 80, 20, width / 2, floorY - 80, width * 0.6);
    bgGlow.addColorStop(0, 'rgba(30, 41, 59, 0.5)');
    bgGlow.addColorStop(0.6, 'rgba(15, 23, 42, 0.2)');
    bgGlow.addColorStop(1, 'rgba(10, 12, 16, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // 2. Geometric Balance Grid & Polygon Backdrop
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;

    // Vertical Perspective Grid Lines
    const gridCols = 16;
    for (let i = 0; i <= gridCols; i++) {
      const x = (width / gridCols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }

    // Horizontal Perspective Lines
    const gridRows = 8;
    for (let j = 0; j <= gridRows; j++) {
      const y = (floorY / gridRows) * j;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Geometric Diamond Center emblem
    const cx = width / 2;
    const cy = floorY - 120;
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 50);
    ctx.lineTo(cx + 60, cy);
    ctx.lineTo(cx, cy + 50);
    ctx.lineTo(cx - 60, cy);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 30);
    ctx.lineTo(cx + 36, cy);
    ctx.lineTo(cx, cy + 30);
    ctx.lineTo(cx - 36, cy);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // 3. Geometric Solid Floor Platform
    ctx.fillStyle = '#151921';
    ctx.fillRect(0, floorY, width, height - floorY);

    // Crisp Top Border Beam
    ctx.fillStyle = '#2D343F';
    ctx.fillRect(0, floorY, width, 4);

    // Accent Laser Line
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(0, floorY + 4, width, 2);

    // Floor Perspective Lines
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = -width; x < width * 2; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, floorY + 6);
      ctx.lineTo(x + (x - width / 2) * 0.5, height);
      ctx.stroke();
    }
    ctx.restore();

    // Geometric Energy Pillars on edges
    this.renderEnergyPillar(30, floorY);
    this.renderEnergyPillar(width - 30, floorY);
  }

  private renderEnergyPillar(x: number, floorY: number) {
    const ctx = this.ctx;
    ctx.save();
    // Base block
    ctx.fillStyle = '#1A1D23';
    ctx.strokeStyle = '#2D343F';
    ctx.lineWidth = 2;
    ctx.fillRect(x - 10, floorY - 140, 20, 140);
    ctx.strokeRect(x - 10, floorY - 140, 20, 140);

    // Glowing Core Line
    const pulse = Math.sin(this.animTime * 6) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(59, 130, 246, ${pulse})`;
    ctx.fillRect(x - 2, floorY - 130, 4, 120);
    ctx.restore();
  }

  private renderShadow(x: number, floorY: number, width: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x, floorY + 2, width * 0.7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private renderNinja(ninja: Character, floorY: number) {
    const ctx = this.ctx;
    const x = ninja.x;
    const y = ninja.y;
    const facing = ninja.facingRight ? 1 : -1;
    const bodyHeight = ninja.height;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    // Pose modifications based on state
    let headOffsetY = -bodyHeight + 15;
    let chestOffsetY = -bodyHeight * 0.55;
    let torsoTilt = 0;
    let armLeftAngle = 0.2;
    let armRightAngle = -0.4;
    let legLeftAngle = 0.1;
    let legRightAngle = -0.1;

    const breathe = Math.sin(this.animTime * 4) * 2;

    if (ninja.state === 'IDLE') {
      chestOffsetY += breathe;
      headOffsetY += breathe;
      armRightAngle = 0.5 + Math.sin(this.animTime * 4) * 0.1;
    } else if (ninja.state === 'RUN') {
      torsoTilt = 0.25;
      const cycle = Math.sin(this.animTime * 12);
      legLeftAngle = cycle * 0.6;
      legRightAngle = -cycle * 0.6;
      armLeftAngle = -cycle * 0.8;
      armRightAngle = cycle * 0.8;
    } else if (ninja.state === 'JUMP') {
      torsoTilt = 0.15;
      legLeftAngle = 0.6;
      legRightAngle = -0.4;
      armLeftAngle = -0.9;
      armRightAngle = 0.9;
    } else if (ninja.state === 'DASH') {
      torsoTilt = 0.45;
      legLeftAngle = -0.8;
      legRightAngle = 0.8;
      armLeftAngle = -1.2;
      armRightAngle = -1.2;
    } else if (ninja.state === 'PUNCH_1') {
      torsoTilt = 0.2;
      armRightAngle = 1.4; // Extended punch jab
      armLeftAngle = -0.8;
    } else if (ninja.state === 'PUNCH_2') {
      torsoTilt = 0.3;
      armLeftAngle = 1.5; // Hook strike
      armRightAngle = -0.6;
      legLeftAngle = 0.5;
    } else if (ninja.state === 'PUNCH_3') {
      torsoTilt = -0.2;
      armRightAngle = 2.0; // Spinning uppercut
      armLeftAngle = 1.2;
      headOffsetY -= 8;
    } else if (ninja.state === 'SPECIAL') {
      torsoTilt = -0.3;
      armRightAngle = 1.8;
      armLeftAngle = 1.8;
    } else if (ninja.state === 'HURT') {
      torsoTilt = -0.4;
      armLeftAngle = -0.8;
      armRightAngle = -0.8;
      headOffsetY += 6;
    } else if (ninja.state === 'KNOCKDOWN' || ninja.state === 'DEFEAT') {
      ctx.rotate(-Math.PI / 2);
      ctx.translate(-30, 20);
    } else if (ninja.state === 'VICTORY') {
      armLeftAngle = -1.8;
      armRightAngle = -1.8;
      headOffsetY -= 4;
    }

    // Apply Torso Tilt
    ctx.rotate(torsoTilt);

    // 1. Legs / Shinobi Hakama Pants
    ctx.strokeStyle = ninja.secondaryColor;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';

    // Left Leg
    ctx.beginPath();
    ctx.moveTo(0, chestOffsetY + 20);
    ctx.lineTo(Math.sin(legLeftAngle) * 20, chestOffsetY + 45);
    ctx.lineTo(Math.sin(legLeftAngle) * 25, 0);
    ctx.stroke();

    // Right Leg
    ctx.beginPath();
    ctx.moveTo(0, chestOffsetY + 20);
    ctx.lineTo(Math.sin(legRightAngle) * 20, chestOffsetY + 45);
    ctx.lineTo(Math.sin(legRightAngle) * 25, 0);
    ctx.stroke();

    // Ninja Tabi Boots
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(Math.sin(legLeftAngle) * 25 - 5, -4, 12, 6);
    ctx.fillRect(Math.sin(legRightAngle) * 25 - 5, -4, 12, 6);

    // 2. Torso / Gi Uniform
    ctx.fillStyle = ninja.primaryColor;
    ctx.beginPath();
    ctx.roundRect(-14, chestOffsetY - 10, 28, 38, 6);
    ctx.fill();

    // Gi Belt / Sash
    ctx.fillStyle = ninja.headbandColor;
    ctx.fillRect(-15, chestOffsetY + 12, 30, 6);

    // 3. Arms / Shinobi Sleeves & Gauntlets
    ctx.strokeStyle = ninja.primaryColor;
    ctx.lineWidth = 8;

    // Back Arm
    ctx.beginPath();
    ctx.moveTo(-5, chestOffsetY);
    ctx.lineTo(-5 + Math.cos(armLeftAngle) * 25, chestOffsetY + Math.sin(armLeftAngle) * 25);
    ctx.stroke();

    // Front Arm
    ctx.beginPath();
    ctx.moveTo(5, chestOffsetY);
    ctx.lineTo(5 + Math.cos(armRightAngle) * 28, chestOffsetY + Math.sin(armRightAngle) * 28);
    ctx.stroke();

    // Ninja Fist Wraps
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(5 + Math.cos(armRightAngle) * 28, chestOffsetY + Math.sin(armRightAngle) * 28, 5, 0, Math.PI * 2);
    ctx.fill();

    // 4. Ninja Head / Hood
    ctx.fillStyle = ninja.primaryColor;
    ctx.beginPath();
    ctx.arc(0, headOffsetY, 15, 0, Math.PI * 2);
    ctx.fill();

    // Visor Eye Slit (Glowing Eyes)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(1, headOffsetY - 3, 13, 6);

    ctx.fillStyle = ninja.isPlayer ? '#38bdf8' : '#f87171'; // Glowing Eye Slit
    ctx.fillRect(4, headOffsetY - 2, 8, 3);

    // 5. Headband Knot & Long Trailing Ribbon (Fluid Animation)
    ctx.fillStyle = ninja.headbandColor;
    ctx.fillRect(-16, headOffsetY - 5, 18, 5); // Headband strap

    const ribbonWave1 = Math.sin(this.animTime * 10) * 8;
    const ribbonWave2 = Math.cos(this.animTime * 12) * 10;

    ctx.strokeStyle = ninja.headbandColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, headOffsetY - 3);
    ctx.quadraticCurveTo(-26, headOffsetY - 8 + ribbonWave1, -38, headOffsetY - 4 + ribbonWave2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-14, headOffsetY - 1);
    ctx.quadraticCurveTo(-28, headOffsetY + 2 + ribbonWave2, -42, headOffsetY + 6 + ribbonWave1);
    ctx.stroke();

    ctx.restore();
  }

  private renderProjectiles(projectiles: ProjectileSystem) {
    const ctx = this.ctx;
    for (const p of projectiles.getProjectiles()) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      // Energy Shuriken Glow
      const glowColor = p.ownerIsPlayer ? 'rgba(56, 189, 248, 0.8)' : 'rgba(239, 68, 68, 0.8)';
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 12;

      ctx.fillStyle = p.ownerIsPlayer ? '#38bdf8' : '#ef4444';

      // 4-Pointed Star Shuriken
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * p.radius, Math.sin(angle) * p.radius);
        const innerAngle = angle + Math.PI / 4;
        ctx.lineTo(Math.cos(innerAngle) * (p.radius * 0.35), Math.sin(innerAngle) * (p.radius * 0.35));
      }
      ctx.closePath();
      ctx.fill();

      // Center ring hole
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private renderParticles(particles: ParticleSystem) {
    const ctx = this.ctx;
    for (const p of particles.getParticles()) {
      ctx.save();
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (p.type === 'spark') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'dust') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'text') {
        ctx.font = '900 18px sans-serif';
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(p.text || '', p.x, p.y);
        ctx.fillText(p.text || '', p.x, p.y);
      } else if (p.type === 'slash') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, -0.8, 0.8);
        ctx.stroke();
      } else if (p.type === 'petal') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.5, Math.sin(p.life * 2), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'trail') {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha * 0.35;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
