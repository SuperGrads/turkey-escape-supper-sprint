// Farmer Bramblecott: straw hat, ginger beard, plaid shirt, blue overalls, a dinner bib already tucked
// in, and a carving fork as long as he is. Drawn facing right with his boots at (x, feetY).

function boot(g, x, y, swing) {
  g.save();
  g.translate(x, y);
  g.rotate(swing);
  g.fillStyle = '#2f5d9a';
  g.fillRect(-11, 0, 22, 50);
  g.fillStyle = '#3b2414';
  g.beginPath();
  g.roundRect(-13, 46, 34, 16, 6);
  g.fill();
  g.restore();
}

function fork(g, fromX, fromY, toX, toY) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  const length = Math.hypot(toX - fromX, toY - fromY);
  g.save();
  g.translate(fromX, fromY);
  g.rotate(angle);
  // handle
  g.fillStyle = '#6d3b1d';
  g.beginPath();
  g.roundRect(-40, -6, 70, 12, 5);
  g.fill();
  // shaft and prongs
  g.fillStyle = '#cfd6de';
  g.fillRect(30, -3.5, length - 70, 7);
  g.beginPath();
  g.roundRect(length - 44, -14, 12, 28, 3);
  g.fill();
  for (const dy of [-11, 9]) {
    g.beginPath();
    g.moveTo(length - 34, dy - 2);
    g.lineTo(length, dy);
    g.lineTo(length - 34, dy + 4);
    g.closePath();
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.fillRect(34, -3, length - 80, 2);
  g.restore();
}

/**
 * opts: phase (stride), lunge ('idle'|'warn'|'strike'|'stumble'), tipX (fork tip x when striking),
 * mood ('chase'|'grab'|'angry'), holding (draw a dangling turkey callback)
 */
export function drawFarmer(g, x, feetY, opts = {}) {
  const { phase = 0, lunge = 'idle', tipX = null, mood = 'chase', scale = 1 } = opts;
  g.save();
  g.translate(x, feetY);
  g.scale(scale, scale);
  const lean = lunge === 'warn' ? -0.12 : lunge === 'strike' ? 0.22 : lunge === 'stumble' ? 0.35 : 0.08;
  const bob = Math.abs(Math.sin(phase)) * 5;
  const stride = Math.sin(phase) * 0.55;

  boot(g, -10, -110 - bob * 0.3, stride);
  boot(g, 14, -110 - bob * 0.3, -stride);

  g.save();
  g.translate(0, -110 - bob);
  g.rotate(lean);

  // torso: plaid shirt under overalls
  g.fillStyle = '#c0392b';
  g.beginPath();
  g.roundRect(-34, -88, 70, 92, 18);
  g.fill();
  g.strokeStyle = 'rgba(60,10,10,0.35)';
  g.lineWidth = 3;
  for (let i = -24; i < 36; i += 14) {
    g.beginPath();
    g.moveTo(i, -86);
    g.lineTo(i, 0);
    g.stroke();
  }
  for (let j = -76; j < 0; j += 14) {
    g.beginPath();
    g.moveTo(-32, j);
    g.lineTo(34, j);
    g.stroke();
  }
  g.fillStyle = '#2f5d9a';
  g.beginPath();
  g.roundRect(-30, -52, 62, 58, 10);
  g.fill();
  g.fillRect(-24, -84, 10, 36);
  g.fillRect(16, -84, 10, 36);
  g.fillStyle = '#f2c94c';
  g.beginPath();
  g.arc(-19, -50, 4, 0, Math.PI * 2);
  g.arc(21, -50, 4, 0, Math.PI * 2);
  g.fill();
  // dinner bib with a drumstick on it
  g.fillStyle = '#fbf6ea';
  g.beginPath();
  g.moveTo(-14, -84);
  g.lineTo(26, -84);
  g.lineTo(30, -42);
  g.lineTo(-18, -42);
  g.closePath();
  g.fill();
  g.fillStyle = '#c47a3a';
  g.beginPath();
  g.ellipse(6, -62, 9, 6, -0.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.fillRect(12, -60, 8, 3);

  // head
  g.fillStyle = '#f0b48a';
  g.beginPath();
  g.arc(6, -112, 26, 0, Math.PI * 2);
  g.fill();
  // beard
  g.fillStyle = '#c4622d';
  g.beginPath();
  g.moveTo(-18, -110);
  g.quadraticCurveTo(6, -62, 32, -108);
  g.lineTo(28, -100);
  g.quadraticCurveTo(6, -92, -14, -100);
  g.closePath();
  g.fill();
  // grin or snarl
  g.fillStyle = mood === 'grab' ? '#fff' : '#7a1f1f';
  g.beginPath();
  g.ellipse(12, -98, 9, mood === 'grab' ? 6 : 4, 0, 0, Math.PI);
  g.fill();
  if (mood !== 'angry') {
    // licking his lips
    g.fillStyle = '#e06b7a';
    g.beginPath();
    g.ellipse(18, -95, 4, 3, 0, 0, Math.PI * 2);
    g.fill();
  }
  // nose and eye
  g.fillStyle = '#e0866a';
  g.beginPath();
  g.arc(27, -112, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1b1b1b';
  g.beginPath();
  g.arc(16, -120, 3.5, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#5a2a10';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(8, -130);
  g.lineTo(24, mood === 'angry' ? -124 : -128);
  g.stroke();
  // straw hat
  g.fillStyle = '#e9c46a';
  g.beginPath();
  g.ellipse(4, -132, 44, 9, -0.05, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.roundRect(-20, -160, 46, 30, 10);
  g.fill();
  g.fillStyle = '#b5522a';
  g.fillRect(-20, -140, 46, 7);
  g.strokeStyle = 'rgba(120,80,20,0.4)';
  g.lineWidth = 1.5;
  for (let i = -16; i < 26; i += 7) {
    g.beginPath();
    g.moveTo(i, -158);
    g.lineTo(i + 3, -132);
    g.stroke();
  }

  // arms and the fork
  const handX = lunge === 'strike' ? 52 : lunge === 'warn' ? 18 : 38;
  const handY = lunge === 'warn' ? -86 : -46;
  g.fillStyle = '#c0392b';
  g.beginPath();
  g.roundRect(-4, -78, handX + 8, 18, 9);
  g.fill();
  g.fillStyle = '#f0b48a';
  g.beginPath();
  g.arc(handX, handY + 4, 10, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Fork in world space so a strike can reach the turkey exactly.
  const shoulderY = -110 - bob - 50;
  if (mood !== 'grab') {
    const tip = tipX !== null ? (tipX - x) / scale : 150;
    const tipY = lunge === 'warn' ? shoulderY - 60 : lunge === 'strike' ? -40 : shoulderY + 10;
    fork(g, 30, shoulderY + 6, Math.max(tip, 90), tipY);
  }
  g.restore();
}
