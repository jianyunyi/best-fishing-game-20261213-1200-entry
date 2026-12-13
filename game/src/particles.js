// Small physical traces give the water, bites, and landed fish their weight.
export function createParticles() { return []; }

export function emitParticles(particles, type, x, y, rng = () => 0.5, label = '') {
  if (type === 'text') {
    particles.push({ kind: 'text', x, y, vx: 0, vy: -22, age: 0, life: 2.2, label });
    return;
  }
  const surfaceY = type === 'cast' || type === 'catch' ? 310 : y;
  particles.push({ kind: 'ring', x, y: surfaceY, age: 0, life: 1.3, radius: 5 });
  const count = type === 'bite' ? 24 : type === 'catch' ? 0 : 10;
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * (0.08 + rng() * 0.84);
    const speed = 35 + rng() * (type === 'catch' ? 170 : 100);
    particles.push({ kind: 'drop', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      age: 0, life: 0.5 + rng() * 0.65, radius: 1.5 + rng() * 2.8 });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.age += dt;
    if (p.age >= p.life) { particles.splice(i, 1); continue; }
    if (p.kind !== 'ring') { p.x += p.vx * dt; p.y += p.vy * dt; }
    if (p.kind === 'drop') p.vy += 330 * dt;
  }
}

export function renderParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    if (p.kind === 'ring') {
      ctx.strokeStyle = '#e8f7db'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.radius + p.age * 55, 2 + p.age * 12, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'text') {
      ctx.font = 'bold 25px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe1a2';
      ctx.shadowColor = '#132e3e'; ctx.shadowBlur = 5; ctx.fillText(p.label, p.x, p.y);
    } else {
      ctx.fillStyle = '#e2f1d5'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.radius, p.radius * 1.7, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
