// Parallax backdrops for the three stages (farmyard at sunset, the barn by lantern light, the
// kitchen on Thanksgiving Day), the coop the run starts from, the back door out, and the moonlit
// woods of the escape screen. Each layer scrolls at its own fraction of the run's distance.
import { ESCAPE_M, GROUND_Y, PX_PER_M, STAGES, TURKEY, VIEW } from '../config.js';

const W = VIEW.width;
const H = VIEW.height;
/** Cheap repeatable hash for per-tile variety. */
const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/** Call draw(x, index) for each repeat of a tile of `width` px scrolling at `factor`. */
function repeat(scroll, factor, width, draw) {
  const offset = (scroll * factor) % width;
  const first = Math.floor((scroll * factor) / width);
  for (let i = -1; i <= Math.ceil(W / width) + 1; i += 1) draw(i * width - offset, first + i);
}

function farmyard(g, scroll, time) {
  // crisp autumn morning: cold blue sky, pale low sun
  const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#5fa8c9');
  sky.addColorStop(0.6, '#b9dde0');
  sky.addColorStop(1, '#f1ead2');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, GROUND_Y);
  const sun = g.createRadialGradient(1080, 130, 20, 1080, 130, 120);
  sun.addColorStop(0, 'rgba(255,252,235,1)');
  sun.addColorStop(0.3, 'rgba(255,248,215,0.7)');
  sun.addColorStop(1, 'rgba(255,248,215,0)');
  g.fillStyle = sun;
  g.fillRect(960, 10, 240, 240);
  // clouds
  g.fillStyle = 'rgba(255,255,255,0.85)';
  repeat(scroll + time * 20, 0.05, 520, (x, i) => {
    const y = 70 + hash(i) * 90;
    g.beginPath();
    g.ellipse(x + 80, y, 70, 20, 0, 0, Math.PI * 2);
    g.ellipse(x + 120, y - 14, 46, 22, 0, 0, Math.PI * 2);
    g.fill();
  });
  // hills
  for (const [factor, colour, base, amp] of [[0.08, '#8fa889', 430, 40], [0.16, '#6f8f5a', 470, 34]]) {
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(0, GROUND_Y);
    for (let x = 0; x <= W; x += 20) {
      const wx = x + scroll * factor;
      g.lineTo(x, base - Math.sin(wx * 0.006) * amp - Math.sin(wx * 0.017) * amp * 0.4);
    }
    g.lineTo(W, GROUND_Y);
    g.fill();
  }
  // barn and silo in the distance
  repeat(scroll, 0.25, 1500, (x) => {
    const bx = x + 500;
    g.fillStyle = '#a8322a';
    g.fillRect(bx, 380, 170, 120);
    g.beginPath();
    g.moveTo(bx - 14, 384);
    g.lineTo(bx + 85, 320);
    g.lineTo(bx + 184, 384);
    g.fill();
    g.fillStyle = '#f3e6cf';
    g.fillRect(bx + 60, 430, 50, 70);
    g.strokeStyle = '#a8322a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(bx + 60, 430);
    g.lineTo(bx + 110, 500);
    g.moveTo(bx + 110, 430);
    g.lineTo(bx + 60, 500);
    g.stroke();
    g.fillStyle = '#9aa6ad';
    g.fillRect(bx + 190, 350, 50, 150);
    g.beginPath();
    g.arc(bx + 215, 350, 25, Math.PI, 0);
    g.fill();
  });
  // autumn trees
  repeat(scroll, 0.42, 260, (x, i) => {
    const tall = 80 + hash(i) * 60;
    const tx = x + hash(i + 9) * 120;
    g.fillStyle = '#5a3417';
    g.fillRect(tx - 7, GROUND_Y - 40 - tall * 0.5, 14, tall * 0.5 + 40);
    g.fillStyle = ['#d9542b', '#e8922e', '#c7372a', '#f0b13c'][Math.floor(hash(i + 3) * 4)];
    g.beginPath();
    g.arc(tx, GROUND_Y - 40 - tall * 0.6, 44, 0, Math.PI * 2);
    g.arc(tx - 30, GROUND_Y - 30 - tall * 0.45, 32, 0, Math.PI * 2);
    g.arc(tx + 30, GROUND_Y - 30 - tall * 0.45, 32, 0, Math.PI * 2);
    g.fill();
  });
  // near fence
  g.fillStyle = '#e9dcc0';
  repeat(scroll, 0.7, 120, (x) => {
    g.fillRect(x, GROUND_Y - 70, 10, 70);
  });
  g.fillRect(0, GROUND_Y - 58, W, 8);
  g.fillRect(0, GROUND_Y - 32, W, 8);
  // ground
  g.fillStyle = '#8a5a32';
  g.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  g.fillStyle = '#7f9a3a';
  g.fillRect(0, GROUND_Y, W, 14);
  g.fillStyle = '#6b8530';
  repeat(scroll, 1, 90, (x, i) => {
    g.fillRect(x + hash(i) * 60, GROUND_Y + 30 + hash(i + 1) * 60, 26, 5);
    g.beginPath();
    g.moveTo(x + 10, GROUND_Y + 2);
    g.lineTo(x + 16, GROUND_Y - 12);
    g.lineTo(x + 22, GROUND_Y + 2);
    g.fill();
  });
}

function barn(g, scroll, time) {
  g.fillStyle = '#5e2f1c';
  g.fillRect(0, 0, W, GROUND_Y);
  repeat(scroll, 0.3, 64, (x, i) => {
    g.fillStyle = i % 2 ? '#6e3822' : '#64321f';
    g.fillRect(x, 0, 62, GROUND_Y);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.arc(x + 30, 120 + hash(i) * 300, 3, 0, Math.PI * 2);
    g.fill();
  });
  // moonlit windows
  repeat(scroll, 0.3, 900, (x) => {
    g.fillStyle = '#2a3560';
    g.fillRect(x + 300, 150, 140, 110);
    g.fillStyle = '#f5f0d0';
    g.beginPath();
    g.arc(x + 400, 185, 18, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#3e2214';
    g.lineWidth = 8;
    g.strokeRect(x + 300, 150, 140, 110);
    g.beginPath();
    g.moveTo(x + 370, 150);
    g.lineTo(x + 370, 260);
    g.moveTo(x + 300, 205);
    g.lineTo(x + 440, 205);
    g.stroke();
  });
  // hay piles at the back
  repeat(scroll, 0.45, 700, (x, i) => {
    g.fillStyle = '#d6a843';
    g.beginPath();
    g.ellipse(x + 200, GROUND_Y, 160 + hash(i) * 60, 90, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = '#b8862a';
    for (let k = 0; k < 10; k += 1) g.fillRect(x + 90 + k * 22, GROUND_Y - 40 - hash(i + k) * 30, 3, 20);
  });
  // beams, posts and lanterns
  g.fillStyle = '#3e2214';
  g.fillRect(0, 70, W, 26);
  repeat(scroll, 0.6, 420, (x) => {
    g.fillStyle = '#3e2214';
    g.fillRect(x + 40, 70, 30, GROUND_Y - 70);
    g.beginPath();
    g.moveTo(x + 40, 96);
    g.lineTo(x - 30, 96);
    g.lineTo(x + 40, 160);
    g.fill();
    const lx = x + 250;
    const glow = g.createRadialGradient(lx, 190, 6, lx, 190, 170);
    glow.addColorStop(0, `rgba(255,210,120,${0.55 + Math.sin(time * 7 + x) * 0.05})`);
    glow.addColorStop(1, 'rgba(255,180,90,0)');
    g.fillStyle = glow;
    g.fillRect(lx - 170, 20, 340, 340);
    g.strokeStyle = '#222';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(lx, 96);
    g.lineTo(lx, 170);
    g.stroke();
    g.fillStyle = '#ffd880';
    g.beginPath();
    g.roundRect(lx - 12, 170, 24, 34, 6);
    g.fill();
    g.fillStyle = '#2b2b30';
    g.fillRect(lx - 14, 166, 28, 6);
  });
  // straw floor
  g.fillStyle = '#b58a45';
  g.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  g.fillStyle = '#d9b260';
  g.fillRect(0, GROUND_Y, W, 10);
  g.strokeStyle = '#8f6a30';
  g.lineWidth = 2;
  repeat(scroll, 1, 70, (x, i) => {
    g.beginPath();
    g.moveTo(x, GROUND_Y + 20 + hash(i) * 70);
    g.lineTo(x + 30, GROUND_Y + 16 + hash(i) * 70);
    g.stroke();
  });
}

function kitchen(g, scroll, time) {
  g.fillStyle = '#f6e7c8';
  g.fillRect(0, 0, W, GROUND_Y);
  g.strokeStyle = 'rgba(180,150,110,0.35)';
  g.lineWidth = 2;
  repeat(scroll, 0.3, 48, (x) => {
    g.beginPath();
    g.moveTo(x, 180);
    g.lineTo(x, 400);
    g.stroke();
  });
  for (let y = 180; y <= 400; y += 48) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  // windows onto the evening, a calendar and a menu
  repeat(scroll, 0.3, 1100, (x) => {
    const sky = g.createLinearGradient(0, 200, 0, 360);
    sky.addColorStop(0, '#5b3a7a');
    sky.addColorStop(1, '#f08a4b');
    g.fillStyle = sky;
    g.fillRect(x + 120, 200, 200, 150);
    g.fillStyle = '#c0392b';
    g.fillRect(x + 100, 190, 40, 170);
    g.fillRect(x + 300, 190, 40, 170);
    g.fillStyle = '#fffaf0';
    g.fillRect(x + 560, 210, 110, 120);
    g.fillStyle = '#c0392b';
    g.fillRect(x + 560, 210, 110, 26);
    g.fillStyle = '#fff';
    g.font = '900 16px sans-serif';
    g.textAlign = 'center';
    g.fillText('NOVEMBER', x + 615, 229);
    g.fillStyle = '#3a1d0c';
    g.font = '900 44px sans-serif';
    g.fillText('26', x + 615, 290);
    g.strokeStyle = '#d6302f';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(x + 615, 275, 36, 28, 0, 0, Math.PI * 2);
    g.stroke();
    g.font = '700 13px sans-serif';
    g.fillStyle = '#d6302f';
    g.fillText('TURKEY DAY!', x + 615, 320);
    g.fillStyle = '#2b2b30';
    g.fillRect(x + 820, 220, 150, 100);
    g.fillStyle = '#f6e7c8';
    g.font = '700 18px "Comic Sans MS", cursive';
    g.fillText('TONIGHT:', x + 895, 252);
    g.fillText('Roast Turkey', x + 895, 278);
    g.fillText('w/ stuffing', x + 895, 302);
  });
  // upper cabinets
  repeat(scroll, 0.5, 260, (x) => {
    g.fillStyle = '#8b5a2b';
    g.fillRect(x, 30, 250, 130);
    g.fillStyle = '#9d6a36';
    g.fillRect(x + 14, 42, 104, 106);
    g.fillRect(x + 132, 42, 104, 106);
    g.fillStyle = '#e9c46a';
    g.fillRect(x + 108, 90, 6, 18);
    g.fillRect(x + 138, 90, 6, 18);
  });
  // counter with the feast laid out
  g.fillStyle = '#a8432e';
  g.fillRect(0, 470, W, GROUND_Y - 470);
  repeat(scroll, 0.5, 520, (x, i) => {
    g.fillStyle = '#7a4a26';
    g.fillRect(x, 420, 500, 50);
    g.fillStyle = '#d8c3a0';
    g.fillRect(x - 6, 412, 512, 12);
    // pumpkin pie
    g.fillStyle = '#c8701f';
    g.beginPath();
    g.ellipse(x + 90, 404, 44, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e0a45a';
    g.fillRect(x + 46, 404, 88, 8);
    // cranberry jar
    g.fillStyle = '#a3172d';
    g.beginPath();
    g.roundRect(x + 200, 366, 34, 46, 6);
    g.fill();
    g.fillStyle = '#e9e1d2';
    g.fillRect(x + 198, 362, 38, 8);
    // gravy boat
    g.fillStyle = '#f4f0e8';
    g.beginPath();
    g.ellipse(x + 330, 398, 40, 14, 0, 0, Math.PI);
    g.fill();
    // an empty platter, waiting
    g.fillStyle = '#eaeaea';
    g.beginPath();
    g.ellipse(x + 440, 406, 52, 10, 0, 0, Math.PI * 2);
    g.fill();
    if (hash(i) > 0.5) {
      g.fillStyle = '#6aa84f';
      g.fillRect(x + 420, 398, 40, 5);
    }
  });
  // checkered floor
  g.fillStyle = '#f3ead8';
  g.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  g.fillStyle = '#b33a2c';
  repeat(scroll, 1, 80, (x, i) => {
    for (let row = 0; row < 3; row += 1) if ((i + row) % 2 === 0) g.fillRect(x, GROUND_Y + row * 40, 40, 40);
    for (let row = 0; row < 3; row += 1) if ((i + row) % 2 === 1) g.fillRect(x + 40, GROUND_Y + row * 40, 40, 40);
  });
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(0, GROUND_Y, W, 6);
}

const SCENES = [farmyard, barn, kitchen];

/** The whole backdrop for a run at `distance` px, cross-fading for 40 m into each new stage. */
export function drawScenery(g, distance, time) {
  const metres = distance / PX_PER_M;
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (metres >= STAGES[i].from) index = i;
  SCENES[index](g, distance, time);
  const into = metres - STAGES[index].from;
  if (index > 0 && into < 40) {
    g.globalAlpha = 1 - into / 40;
    SCENES[index - 1](g, distance, time);
    g.globalAlpha = 1;
  }
  drawCoop(g, TURKEY.x - 260 - distance);
  drawBackDoor(g, TURKEY.x + ESCAPE_M * PX_PER_M - distance, time);
}

/** The turkey coop the run starts from. */
function drawCoop(g, x) {
  if (x < -300 || x > W) return;
  g.fillStyle = '#9b4a2a';
  g.fillRect(x, GROUND_Y - 150, 200, 150);
  g.fillStyle = '#6b2e18';
  g.beginPath();
  g.moveTo(x - 20, GROUND_Y - 145);
  g.lineTo(x + 100, GROUND_Y - 215);
  g.lineTo(x + 220, GROUND_Y - 145);
  g.fill();
  g.fillStyle = '#2b1408';
  g.fillRect(x + 130, GROUND_Y - 80, 50, 80);
  g.fillStyle = '#f3e6cf';
  g.fillRect(x + 20, GROUND_Y - 130, 100, 30);
  g.fillStyle = '#6b2e18';
  g.font = '900 16px sans-serif';
  g.textAlign = 'center';
  g.fillText('TURKEY COOP', x + 70, GROUND_Y - 109);
}

/** The kitchen's back door, thrown open onto the woods: the way out. */
function drawBackDoor(g, x, time) {
  if (x < -300 || x > W + 50) return;
  const top = GROUND_Y - 300;
  const night = g.createLinearGradient(0, top, 0, GROUND_Y);
  night.addColorStop(0, '#1d2a4d');
  night.addColorStop(1, '#3f5d3a');
  g.fillStyle = night;
  g.fillRect(x, top, 170, 300);
  g.fillStyle = '#1f3b24';
  for (let i = 0; i < 4; i += 1) {
    g.beginPath();
    g.moveTo(x + 20 + i * 40, GROUND_Y - 40);
    g.lineTo(x + 40 + i * 40, top + 70 + (i % 2) * 30);
    g.lineTo(x + 60 + i * 40, GROUND_Y - 40);
    g.fill();
  }
  g.strokeStyle = '#6b3a1c';
  g.lineWidth = 16;
  g.strokeRect(x, top, 170, 300);
  g.fillStyle = '#8b5a2b';
  g.beginPath();
  g.moveTo(x + 170, top);
  g.lineTo(x + 230, top + 30);
  g.lineTo(x + 230, GROUND_Y - 10);
  g.lineTo(x + 170, GROUND_Y);
  g.fill();
  const pulse = 1 + Math.sin(time * 6) * 0.05;
  g.save();
  g.translate(x + 85, top - 40);
  g.scale(pulse, pulse);
  g.fillStyle = '#3c8d3f';
  g.beginPath();
  g.roundRect(-90, -24, 180, 44, 10);
  g.fill();
  g.fillStyle = '#fff';
  g.font = '900 26px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText('FREEDOM →', 0, 8);
  g.restore();
}

/** The moonlit woods behind the farm, for the escape screen. */
export function drawWoods(g, time) {
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2a1f4d');
  sky.addColorStop(0.5, '#a24a5a');
  sky.addColorStop(1, '#f29a4a');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff6d8';
  g.beginPath();
  g.arc(1030, 140, 54, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 40; i += 1) {
    g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i));
    g.fillRect(hash(i) * W, hash(i + 50) * 260, 2.5, 2.5);
  }
  g.globalAlpha = 1;
  for (const [base, colour, step] of [[520, '#3b2a4a', 70], [580, '#2b3a2a', 90]]) {
    g.fillStyle = colour;
    for (let x = -40; x < W + 80; x += step) {
      const h = 140 + hash(x + base) * 120;
      g.beginPath();
      g.moveTo(x - 40, base + 40);
      g.lineTo(x, base - h);
      g.lineTo(x + 40, base + 40);
      g.fill();
    }
  }
  g.fillStyle = '#4b3a22';
  g.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  g.fillStyle = '#5e7d34';
  g.fillRect(0, GROUND_Y, W, 12);
}
