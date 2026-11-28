// Tom the turkey, drawn with canvas paths: fanned tail, round body, blue face, red wattle and two
// busy orange legs. Poses: run, jump, duck, hurt, cheer (escaped) and dangle (caught).

const TAIL = ['#6b3a1c', '#b5522a', '#e08a2e', '#f4c04f', '#e08a2e', '#b5522a', '#6b3a1c'];

function tail(g, spread, wobble) {
  for (let i = 0; i < TAIL.length; i += 1) {
    const a = -Math.PI * 0.95 + (i / (TAIL.length - 1)) * Math.PI * 0.75 * spread + Math.sin(wobble + i) * 0.03;
    g.save();
    g.rotate(a);
    g.fillStyle = TAIL[i];
    g.beginPath();
    g.ellipse(30, 0, 34, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,244,214,0.85)';
    g.beginPath();
    g.ellipse(56, 0, 8, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3d2210';
    g.beginPath();
    g.ellipse(60, 0, 3.5, 5, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

function leg(g, x, y, swing, lift) {
  g.save();
  g.translate(x, y);
  g.rotate(swing);
  g.strokeStyle = '#e8862a';
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 24 - lift);
  g.moveTo(0, 24 - lift);
  g.lineTo(9, 28 - lift);
  g.moveTo(0, 24 - lift);
  g.lineTo(-6, 28 - lift);
  g.stroke();
  g.restore();
}

function head(g, x, y, look) {
  // neck
  g.fillStyle = '#d9a4a0';
  g.beginPath();
  g.ellipse(x - 8, y + 14, 8, 16, 0.4, 0, Math.PI * 2);
  g.fill();
  // face
  g.fillStyle = '#9fd3e8';
  g.beginPath();
  g.arc(x, y, 14, 0, Math.PI * 2);
  g.fill();
  // snood and wattle
  g.fillStyle = '#d6302f';
  g.beginPath();
  g.ellipse(x + 13, y + 1, 4, 10, -0.2, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(x + 6, y + 16, 6, 9, 0.2, 0, Math.PI * 2);
  g.fill();
  // beak
  g.fillStyle = '#f6c443';
  g.beginPath();
  g.moveTo(x + 10, y - 3);
  g.lineTo(x + 24, y + 1);
  g.lineTo(x + 10, y + 5);
  g.closePath();
  g.fill();
  // eye
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(x + 4, y - 4, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1b1b1b';
  g.beginPath();
  g.arc(x + 5 + look.x, y - 4 + look.y, 3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(x + 6 + look.x, y - 5.5 + look.y, 1.1, 0, Math.PI * 2);
  g.fill();
  if (look.worried) {
    g.strokeStyle = '#3d2210';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x - 2, y - 13);
    g.lineTo(x + 9, y - 10);
    g.stroke();
  }
}

/**
 * Draw the turkey with its feet at (x, feetY).
 * opts: pose, phase (run cycle), scale, shield, dash, worried, alpha
 */
export function drawTurkey(g, x, feetY, opts = {}) {
  const { pose = 'run', phase = 0, scale = 1, shield = false, dash = false, worried = false, alpha = 1 } = opts;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, feetY);
  g.scale(scale, scale);
  if (pose === 'dangle') g.rotate(Math.PI);

  const duck = pose === 'duck';
  const air = pose === 'jump';
  const bob = pose === 'run' ? Math.abs(Math.sin(phase)) * 4 : 0;
  const bodyY = duck ? -26 : -50 - bob;

  if (dash) {
    // golden speed streaks
    g.strokeStyle = 'rgba(255,214,80,0.8)';
    g.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      g.beginPath();
      g.moveTo(-60 - i * 14, bodyY - 20 + i * 14);
      g.lineTo(-120 - i * 30, bodyY - 20 + i * 14);
      g.stroke();
    }
  }

  // legs
  if (!duck) {
    const swing = pose === 'run' ? Math.sin(phase) * 0.7 : air ? 0.5 : pose === 'cheer' ? Math.sin(phase * 2) * 0.3 : 0;
    leg(g, -6, bodyY + 22, swing, air ? 6 : 0);
    leg(g, 6, bodyY + 22, -swing, air ? 8 : 0);
  } else {
    leg(g, -10, -8, 1.2, 14);
    leg(g, 4, -8, 1.0, 14);
  }

  // tail fan
  g.save();
  g.translate(-14, bodyY + (duck ? 4 : 0));
  g.scale(duck ? 0.75 : 1, duck ? 0.6 : 1);
  tail(g, pose === 'cheer' ? 1.15 : 1, phase);
  g.restore();

  // body
  g.fillStyle = '#7a4524';
  g.beginPath();
  g.ellipse(0, bodyY, duck ? 38 : 32, duck ? 20 : 28, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#93572d';
  g.beginPath();
  g.ellipse(6, bodyY + 4, duck ? 26 : 20, duck ? 13 : 18, 0, 0, Math.PI * 2);
  g.fill();
  // wing, flapping in the air
  g.save();
  g.translate(-4, bodyY - 2);
  g.rotate(air ? -0.6 + Math.sin(phase * 3) * 0.5 : pose === 'cheer' ? -1.2 : 0.2);
  g.fillStyle = '#5a3018';
  g.beginPath();
  g.ellipse(0, 6, 20, 11, 0.3, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#c98a4a';
  g.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    g.beginPath();
    g.moveTo(-12 + i * 8, 10);
    g.lineTo(-6 + i * 8, 15);
    g.stroke();
  }
  g.restore();

  const hx = duck ? 40 : 28;
  const hy = duck ? -30 : bodyY - 30;
  head(g, hx, hy, { x: pose === 'hurt' ? -1 : 1, y: 0, worried: worried || pose === 'hurt' || pose === 'dangle' });

  if (shield) {
    const pulse = 0.5 + Math.sin(phase * 1.5) * 0.15;
    g.strokeStyle = `rgba(140,220,255,${pulse + 0.25})`;
    g.fillStyle = `rgba(140,220,255,${pulse * 0.25})`;
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(4, duck ? -26 : -52, duck ? 66 : 56, duck ? 40 : 62, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}
