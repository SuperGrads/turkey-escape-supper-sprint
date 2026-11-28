// The obstacles and pickups: roasting ovens (some breathing fire), thrown carving knives, falling
// cleavers, hay bales, fences, hanging sacks and pan racks, boiling pots; corn, golden corn and
// the shield feather.
import { GROUND_Y, VIEW } from '../config.js';

function oven(g, o, time) {
  const { x, y, w, h } = o;
  // flame burst above when lit
  if (o.flame > 0.05) {
    const fh = 100 * o.flame;
    const grad = g.createLinearGradient(0, y - fh, 0, y);
    grad.addColorStop(0, 'rgba(255,230,120,0)');
    grad.addColorStop(0.4, 'rgba(255,160,40,0.9)');
    grad.addColorStop(1, 'rgba(230,60,20,1)');
    g.fillStyle = grad;
    for (let i = 0; i < 4; i += 1) {
      const fx = x + 16 + i * ((w - 32) / 3);
      const flick = Math.sin(time * 18 + i * 2) * 8;
      g.beginPath();
      g.moveTo(fx - 16, y + 4);
      g.quadraticCurveTo(fx - 10 + flick, y - fh * 0.6, fx + flick * 0.5, y - fh);
      g.quadraticCurveTo(fx + 10 + flick, y - fh * 0.5, fx + 16, y + 4);
      g.fill();
    }
  }
  // legs, body, chimney
  g.fillStyle = '#2b2b30';
  g.fillRect(x + 10, y + h - 12, 12, 12);
  g.fillRect(x + w - 22, y + h - 12, 12, 12);
  g.fillStyle = '#b8332a';
  g.beginPath();
  g.roundRect(x, y + 8, w, h - 18, 14);
  g.fill();
  g.fillStyle = '#8f2620';
  g.fillRect(x + 6, y + 14, w - 12, 16);
  g.fillStyle = '#dcdcdc';
  for (let i = 0; i < 3; i += 1) {
    g.beginPath();
    g.arc(x + 22 + i * 18, y + 22, 5, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#2b2b30';
  g.fillRect(x + w - 30, y - 6, 16, 16);
  // glowing window
  const glow = 0.6 + Math.sin(time * 6 + x * 0.01) * 0.2 + o.flame * 0.3;
  const wg = g.createRadialGradient(x + w / 2, y + 62, 4, x + w / 2, y + 62, 40);
  wg.addColorStop(0, `rgba(255,236,140,${glow})`);
  wg.addColorStop(1, 'rgba(230,90,20,0.95)');
  g.fillStyle = '#3a1a10';
  g.beginPath();
  g.roundRect(x + 14, y + 38, w - 28, h - 58, 10);
  g.fill();
  g.fillStyle = wg;
  g.beginPath();
  g.roundRect(x + 20, y + 44, w - 40, h - 70, 8);
  g.fill();
  g.fillStyle = '#e8e8e8';
  g.fillRect(x + 24, y + 34, w - 48, 5);
  // a little roasting tray inside, ominous
  g.fillStyle = 'rgba(80,30,10,0.6)';
  g.fillRect(x + 28, y + h - 36, w - 56, 6);
}

function knife(g, o, time) {
  const { x, y, w, h } = o;
  // motion lines
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    g.beginPath();
    g.moveTo(x + w + 10 + i * 4, y + 4 + i * 7);
    g.lineTo(x + w + 50 + i * 14, y + 4 + i * 7);
    g.stroke();
  }
  g.save();
  g.translate(x + w / 2, y + h / 2);
  g.rotate(Math.sin(time * 20) * 0.05);
  // blade (pointing left, toward the turkey)
  const blade = g.createLinearGradient(0, -h / 2, 0, h / 2);
  blade.addColorStop(0, '#ffffff');
  blade.addColorStop(1, '#9aa4ae');
  g.fillStyle = blade;
  g.beginPath();
  g.moveTo(-w / 2, 2);
  g.quadraticCurveTo(-w / 2 + 20, -h / 2, 10, -h / 2 + 2);
  g.lineTo(14, h / 2 - 2);
  g.lineTo(-w / 2 + 14, h / 2 - 2);
  g.closePath();
  g.fill();
  g.strokeStyle = '#5c6670';
  g.lineWidth = 1.5;
  g.stroke();
  // handle with rivets
  g.fillStyle = '#5b2e14';
  g.beginPath();
  g.roundRect(12, -h / 2 + 1, w / 2 - 10, h - 2, 5);
  g.fill();
  g.fillStyle = '#e0c080';
  g.beginPath();
  g.arc(24, 0, 2.5, 0, Math.PI * 2);
  g.arc(36, 0, 2.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function cleaver(g, o) {
  const { x, y, w, h } = o;
  if (!o.stuck) {
    // shadow where it will land
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.ellipse(x + w / 2, GROUND_Y + 6, w * 0.7, 7, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#5b2e14';
  g.beginPath();
  g.roundRect(x + w / 2 - 6, y - 34, 12, 40, 4);
  g.fill();
  const blade = g.createLinearGradient(x, 0, x + w, 0);
  blade.addColorStop(0, '#f4f6f8');
  blade.addColorStop(1, '#8e98a2');
  g.fillStyle = blade;
  g.beginPath();
  g.roundRect(x, y, w, h, 4);
  g.fill();
  g.fillStyle = '#2b2b30';
  g.beginPath();
  g.arc(x + w / 2, y + 12, 5, 0, Math.PI * 2);
  g.fill();
}

function hay(g, o) {
  const { x, y, w, h } = o;
  g.fillStyle = '#e3b448';
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.fill();
  g.strokeStyle = '#b8862a';
  g.lineWidth = 2;
  for (let i = 8; i < w; i += 9) {
    g.beginPath();
    g.moveTo(x + i, y + 4);
    g.lineTo(x + i - 4, y + h - 4);
    g.stroke();
  }
  g.fillStyle = '#9b3f22';
  g.fillRect(x + w * 0.25, y, 5, h);
  g.fillRect(x + w * 0.7, y, 5, h);
  g.fillStyle = '#f4d27a';
  for (let i = 0; i < 6; i += 1) g.fillRect(x + 6 + i * 15, y - 4, 3, 8);
}

function fence(g, o) {
  const { x, y, w, h } = o;
  g.fillStyle = '#f4ead6';
  g.fillRect(x + 4, y, 12, h);
  g.fillRect(x + w - 16, y, 12, h);
  g.fillRect(x - 6, y + 14, w + 12, 12);
  g.fillRect(x - 6, y + 46, w + 12, 12);
  g.strokeStyle = '#9b7b5a';
  g.lineWidth = 2;
  g.strokeRect(x + 4, y, 12, h);
  g.strokeRect(x + w - 16, y, 12, h);
}

function sack(g, o, time) {
  const { x, y, w, h } = o;
  const sway = Math.sin(time * 2 + x * 0.02) * 4;
  g.strokeStyle = '#8a6a3a';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x + w / 2, 0);
  g.lineTo(x + w / 2 + sway, y + h - 90);
  g.stroke();
  g.fillStyle = '#c9a66b';
  g.beginPath();
  g.ellipse(x + w / 2 + sway, y + h - 46, w / 2 + 6, 46, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#7a4a26';
  g.font = '900 16px sans-serif';
  g.textAlign = 'center';
  g.fillText('FEED', x + w / 2 + sway, y + h - 40);
}

function pans(g, o, time) {
  const { x, y, w, h } = o;
  g.fillStyle = '#4a3a30';
  g.fillRect(x - 10, y + h - 120, w + 20, 10);
  g.strokeStyle = '#4a3a30';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, 0);
  g.lineTo(x, y + h - 115);
  g.moveTo(x + w, 0);
  g.lineTo(x + w, y + h - 115);
  g.stroke();
  const colours = ['#b87333', '#2b2b30', '#c0392b'];
  for (let i = 0; i < 3; i += 1) {
    const px = x + 18 + i * 37;
    const swing = Math.sin(time * 3 + i) * 3;
    g.strokeStyle = '#555';
    g.beginPath();
    g.moveTo(px, y + h - 110);
    g.lineTo(px + swing, y + h - 70);
    g.stroke();
    g.fillStyle = colours[i];
    g.beginPath();
    g.arc(px + swing, y + h - 40 + (i === 1 ? -6 : 0), 20, 0, Math.PI * 2);
    g.fill();
  }
}

function pot(g, o, time) {
  const { x, y, w, h } = o;
  for (let i = 0; i < 3; i += 1) {
    const t = (time * 0.8 + i / 3) % 1;
    g.fillStyle = `rgba(255,255,255,${0.5 * (1 - t)})`;
    g.beginPath();
    g.arc(x + 20 + i * 22 + Math.sin(t * 6) * 6, y - 10 - t * 60, 10 + t * 10, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#3d4650';
  g.beginPath();
  g.roundRect(x, y + 8, w, h - 8, 12);
  g.fill();
  g.fillStyle = '#55606b';
  g.fillRect(x - 8, y + 6, w + 16, 10);
  g.fillStyle = '#e57b3a';
  g.fillRect(x + 6, y + 2, w - 12, 6);
}

const DRAW = { oven, knife, cleaver, hay, fence, sack, pans, pot };

export function drawObstacle(g, o, time) {
  if (o.dead) return;
  DRAW[o.kind](g, o, time);
}

/** A red warning tab at the right edge for a knife still off screen. */
export function drawKnifeWarning(g, o, time) {
  if (o.kind !== 'knife' || o.x < VIEW.width - 20 || o.dead) return;
  const blink = Math.sin(time * 20) > 0;
  g.fillStyle = blink ? '#ff4d3a' : '#ffd23f';
  g.beginPath();
  g.moveTo(VIEW.width - 12, o.y + o.h / 2);
  g.lineTo(VIEW.width - 52, o.y - 18);
  g.lineTo(VIEW.width - 52, o.y + o.h + 18);
  g.closePath();
  g.fill();
  g.fillStyle = '#3a1d0c';
  g.font = '900 30px sans-serif';
  g.textAlign = 'center';
  g.fillText('!', VIEW.width - 38, o.y + o.h / 2 + 11);
}

export function drawPickup(g, p, time) {
  const y = p.y + Math.sin(p.bob) * 5;
  g.save();
  g.translate(p.x, y);
  if (p.kind === 'feather') {
    const glow = g.createRadialGradient(0, 0, 4, 0, 0, 36);
    glow.addColorStop(0, 'rgba(160,230,255,0.8)');
    glow.addColorStop(1, 'rgba(160,230,255,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, 0, 36, 0, Math.PI * 2);
    g.fill();
    g.rotate(-0.6 + Math.sin(time * 3) * 0.2);
    g.fillStyle = '#e8f7ff';
    g.beginPath();
    g.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#4aa3d8';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-28, 0);
    g.lineTo(22, 0);
    g.stroke();
  } else {
    const golden = p.kind === 'golden';
    if (golden) {
      const glow = g.createRadialGradient(0, 0, 4, 0, 0, 42);
      glow.addColorStop(0, 'rgba(255,230,90,0.9)');
      glow.addColorStop(1, 'rgba(255,200,40,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(0, 0, 42, 0, Math.PI * 2);
      g.fill();
      g.scale(1.35, 1.35);
    }
    g.rotate(0.5);
    g.fillStyle = '#6aa84f';
    g.beginPath();
    g.ellipse(-4, 6, 6, 14, -0.4, 0, Math.PI * 2);
    g.ellipse(4, 6, 6, 14, 0.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = golden ? '#ffd700' : '#f7c531';
    g.beginPath();
    g.ellipse(0, -2, 7, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = golden ? '#fff3a0' : '#e0a414';
    for (let r = -10; r < 10; r += 5) {
      g.fillRect(-4, r - 2, 3, 3);
      g.fillRect(1, r, 3, 3);
    }
  }
  g.restore();
}
