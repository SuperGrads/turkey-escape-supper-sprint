// Short-lived effects: loose feathers, corn sparkles, dust puffs, flames and floating score text.
// Kept apart from the rules so effects never change how a run plays out.

const FEATHER_COLOURS = ['#7a4a26', '#a8642e', '#d98a3a', '#f2c15a', '#c0392b', '#5a3417'];

export function createParticles() {
  return { list: [], popups: [] };
}

function add(fx, p) {
  if (fx.list.length < 400) fx.list.push(p);
}

export function burstFeathers(fx, x, y, count, rand = Math.random) {
  for (let i = 0; i < count; i += 1) {
    add(fx, {
      kind: 'feather', x, y,
      vx: (rand() - 0.5) * 420, vy: -rand() * 380 - 60,
      rot: rand() * 6, vr: (rand() - 0.5) * 8,
      size: 10 + rand() * 10, life: 1.4 + rand() * 0.8, age: 0,
      colour: FEATHER_COLOURS[Math.floor(rand() * FEATHER_COLOURS.length)],
    });
  }
}

export function burstSparks(fx, x, y, colour, count = 10, rand = Math.random) {
  for (let i = 0; i < count; i += 1) {
    const a = rand() * Math.PI * 2;
    const s = 120 + rand() * 220;
    add(fx, { kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: 3 + rand() * 3, life: 0.45, age: 0, colour });
  }
}

export function puffDust(fx, x, y, rand = Math.random) {
  add(fx, { kind: 'dust', x, y, vx: -60 - rand() * 80, vy: -20 - rand() * 30, size: 6 + rand() * 6, life: 0.5, age: 0, colour: 'rgba(214,180,130,0.6)' });
}

export function popup(fx, x, y, text, colour = '#fff6d8', size = 26) {
  fx.popups.push({ x, y, text, colour, size, age: 0, life: 0.9 });
}

/** Move everything; `scroll` is how far the world moved this frame. */
export function stepParticles(fx, dt, scroll) {
  for (const p of fx.list) {
    p.age += dt;
    p.x += p.vx * dt - scroll;
    p.y += p.vy * dt;
    if (p.kind === 'feather') {
      p.vy = Math.min(p.vy + 500 * dt, 70);
      p.vx *= 1 - dt * 1.5;
      p.rot += p.vr * dt;
      p.x += Math.sin(p.age * 6) * 30 * dt;
    } else if (p.kind === 'spark') {
      p.vy += 600 * dt;
    }
  }
  fx.list = fx.list.filter((p) => p.age < p.life);
  for (const t of fx.popups) {
    t.age += dt;
    t.y -= 60 * dt;
  }
  fx.popups = fx.popups.filter((t) => t.age < t.life);
}

export function drawParticles(g, fx) {
  for (const p of fx.list) {
    const fade = 1 - p.age / p.life;
    g.globalAlpha = Math.max(0, fade);
    g.fillStyle = p.colour;
    if (p.kind === 'feather') {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.beginPath();
      g.ellipse(0, 0, p.size, p.size * 0.32, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(255,240,210,0.7)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-p.size, 0);
      g.lineTo(p.size, 0);
      g.stroke();
      g.restore();
    } else {
      g.beginPath();
      g.arc(p.x, p.y, p.size * (p.kind === 'dust' ? 1 + p.age * 2 : fade), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
  g.textAlign = 'center';
  for (const t of fx.popups) {
    g.globalAlpha = Math.max(0, 1 - t.age / t.life);
    g.font = `900 ${t.size}px "Trebuchet MS", "Arial Black", sans-serif`;
    g.lineWidth = 5;
    g.strokeStyle = '#3a1d0c';
    g.strokeText(t.text, t.x, t.y);
    g.fillStyle = t.colour;
    g.fillText(t.text, t.x, t.y);
  }
  g.globalAlpha = 1;
}
