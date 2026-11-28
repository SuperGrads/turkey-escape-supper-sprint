// The in-run HUD, sized to read even when the screen is shrunk: score and combo, the stage and
// the metres to the back door on a route bar, lives, shield, the sound icon, and the big alerts
// (SPOTTED!, JUMP THE FORK!, stage banners, hit flash).
import { ESCAPE_M, FARMER, STAGES, VIEW } from '../config.js';
import { comboMultiplier } from '../world.js';

const FONT = '"Trebuchet MS", "Arial Black", Verdana, sans-serif';

export function outlinedText(g, text, x, y, size, fill, align = 'center', stroke = '#2a1408', weight = 900) {
  g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = align;
  g.lineJoin = 'round';
  g.lineWidth = Math.max(4, size / 6);
  g.strokeStyle = stroke;
  g.strokeText(text, x, y);
  g.fillStyle = fill;
  g.fillText(text, x, y);
}

function heart(g, x, y, size, full) {
  g.save();
  g.translate(x, y);
  g.scale(size / 32, size / 32);
  g.beginPath();
  g.moveTo(0, 10);
  g.bezierCurveTo(-26, -8, -12, -30, 0, -14);
  g.bezierCurveTo(12, -30, 26, -8, 0, 10);
  g.closePath();
  g.fillStyle = full ? '#e8382e' : 'rgba(60,30,20,0.55)';
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = '#2a1408';
  g.stroke();
  g.restore();
}

function speaker(g, x, y, muted) {
  g.fillStyle = '#fff6d8';
  g.beginPath();
  g.moveTo(x, y - 7);
  g.lineTo(x + 8, y - 7);
  g.lineTo(x + 18, y - 16);
  g.lineTo(x + 18, y + 16);
  g.lineTo(x + 8, y + 7);
  g.lineTo(x, y + 7);
  g.closePath();
  g.fill();
  g.strokeStyle = muted ? '#e8382e' : '#fff6d8';
  g.lineWidth = 3;
  g.beginPath();
  if (muted) {
    g.moveTo(x + 24, y - 9);
    g.lineTo(x + 40, y + 9);
    g.moveTo(x + 40, y - 9);
    g.lineTo(x + 24, y + 9);
  } else {
    g.arc(x + 20, y, 10, -0.9, 0.9);
    g.moveTo(x + 34, y - 15);
    g.arc(x + 20, y, 20, -0.8, 0.8);
  }
  g.stroke();
}

/** The route from coop to back door, with stage segments and Tom's marker. */
function routeBar(g, world) {
  const x = 380;
  const y = 50;
  const w = 520;
  const colours = ['#7f9a3a', '#b5522a', '#c9a24a'];
  STAGES.forEach((stage, i) => {
    const from = stage.from / ESCAPE_M;
    const to = (STAGES[i + 1]?.from ?? ESCAPE_M) / ESCAPE_M;
    g.fillStyle = colours[i];
    g.fillRect(x + from * w, y, (to - from) * w, 16);
  });
  g.strokeStyle = '#2a1408';
  g.lineWidth = 3;
  g.strokeRect(x, y, w, 16);
  const done = Math.min(1, world.metres / ESCAPE_M);
  g.fillStyle = 'rgba(255,246,216,0.55)';
  g.fillRect(x, y, done * w, 16);
  // door at the end, Tom on the bar, the farmer just behind
  g.fillStyle = '#3c8d3f';
  g.fillRect(x + w + 4, y - 8, 18, 30);
  const tx = x + done * w;
  g.fillStyle = '#7a4524';
  g.beginPath();
  g.arc(tx, y + 8, 11, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e8382e';
  g.beginPath();
  g.arc(tx + 7, y + 5, 4, 0, Math.PI * 2);
  g.fill();
  const stage = STAGES[world.stage];
  outlinedText(g, `STAGE ${world.stage + 1}: ${stage.name.toUpperCase()}`, x, y - 14, 21, '#ffe28a', 'left');
  outlinedText(g, `${Math.floor(world.metres)} m / ${ESCAPE_M} m`, x + w + 22, y - 14, 21, '#fff6d8', 'right');
}

/** Draw the HUD over a run. `flash` is the hit flash 0..1; `banner` is { text, age } or null. */
export function drawHud(g, world, { muted = false, flash = 0, banner = null, time = 0 } = {}) {
  const f = world.farmer;
  // red edge while the farmer has spotted Tom
  if (f.spotted || f.lunge === 'warn') {
    const pulse = 0.35 + Math.sin(time * 10) * 0.12;
    const v = g.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 300, VIEW.width / 2, VIEW.height / 2, 760);
    v.addColorStop(0, 'rgba(200,0,0,0)');
    v.addColorStop(1, `rgba(200,20,10,${pulse})`);
    g.fillStyle = v;
    g.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (flash > 0) {
    g.fillStyle = `rgba(255,255,255,${flash * 0.6})`;
    g.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  g.fillStyle = 'rgba(30,14,6,0.72)';
  g.fillRect(0, 0, VIEW.width, 84);
  g.fillStyle = '#e08a2e';
  g.fillRect(0, 84, VIEW.width, 4);

  outlinedText(g, 'SCORE', 24, 30, 20, '#ffe28a', 'left');
  outlinedText(g, String(world.score).padStart(5, '0'), 24, 72, 40, '#fff6d8', 'left');
  const mult = comboMultiplier(world);
  if (world.combo > 0) outlinedText(g, `CORN x${world.combo}  COMBO x${mult}`, 24, 120, 26, mult > 1 ? '#ffd23f' : '#fff6d8', 'left');

  routeBar(g, world);

  for (let i = 0; i < 3; i += 1) heart(g, 1000 + i * 46, 46, 38, i < world.lives);
  if (world.turkey.shield) outlinedText(g, 'SHIELD', 1046, 120, 24, '#9fe3ff');
  if (world.turkey.dash > 0) outlinedText(g, 'GOLDEN DASH!', 1046, world.turkey.shield ? 150 : 120, 26, '#ffd23f');
  speaker(g, 1196, 44, muted);

  // farmer alerts, pinned above him
  if (f.lunge === 'warn' || f.lunge === 'strike') {
    const s = 1 + Math.sin(time * 18) * 0.06;
    g.save();
    g.translate(700, 170);
    g.scale(s, s);
    outlinedText(g, 'FORK LUNGE!', 0, 0, 46, '#ff5a3a');
    outlinedText(g, 'JUMP!', 0, 50, 46, '#ffe28a');
    g.restore();
  } else if (f.spotted) {
    outlinedText(g, 'SPOTTED!', 700, 180, 52, '#ff5a3a');
    outlinedText(g, 'Farmer Bramblecott is right behind you!', 700, 216, 24, '#fff6d8');
  }
  if (f.gap < FARMER.spottedGap + 80) {
    // how close he is, as a shrinking bar
    const danger = 1 - Math.max(0, f.gap - FARMER.catchGap) / (FARMER.spottedGap + 80 - FARMER.catchGap);
    g.fillStyle = 'rgba(30,14,6,0.7)';
    g.fillRect(24, 150, 220, 22);
    g.fillStyle = '#e8382e';
    g.fillRect(27, 153, 214 * danger, 16);
    outlinedText(g, 'FARMER CLOSE', 24, 196, 20, '#ffb0a0', 'left');
  }

  if (banner && banner.age < 2.4) {
    const a = Math.min(1, banner.age * 4, (2.4 - banner.age) * 2);
    g.globalAlpha = a;
    g.fillStyle = 'rgba(30,14,6,0.7)';
    g.fillRect(0, 300, VIEW.width, 110);
    outlinedText(g, banner.text, VIEW.width / 2, 368, 56, '#ffe28a');
    if (banner.sub) outlinedText(g, banner.sub, VIEW.width / 2, 402, 24, '#fff6d8');
    g.globalAlpha = 1;
  }
}
