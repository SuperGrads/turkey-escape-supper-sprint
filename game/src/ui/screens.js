// The menus: title, pause, CAUGHT FOR DINNER and TOM ESCAPED, each with big clickable buttons.
// Every draw function returns its buttons so main.js can hit-test clicks against them.
import { ESCAPE_M, GROUND_Y, VIEW } from '../config.js';
import { drawFarmer } from '../art/farmer-art.js';
import { drawObstacle } from '../art/hazard-art.js';
import { drawTurkey } from '../art/turkey-art.js';
import { drawScenery, drawWoods } from '../art/scenery.js';
import { outlinedText } from './hud.js';

const CX = VIEW.width / 2;

/** How each hazard is named when it ends a run. */
const CAUSES = {
  fork: "the farmer's carving fork", knife: 'a flying carving knife', cleaver: 'a falling cleaver',
  oven: 'a roasting oven', hay: 'a hay bale', fence: 'a fence', sack: 'a swinging feed sack',
  pans: 'a rack of pans', pot: 'a boiling pot',
};

function button(g, b, hovered) {
  g.fillStyle = '#2a1408';
  g.beginPath();
  g.roundRect(b.x - 4, b.y + 2, b.w + 8, b.h + 6, 18);
  g.fill();
  g.fillStyle = hovered ? '#ffd23f' : b.primary ? '#f0a23a' : '#e9dcc0';
  g.beginPath();
  g.roundRect(b.x, b.y, b.w, b.h, 16);
  g.fill();
  outlinedText(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 12, 34, '#2a1408', 'center', 'rgba(255,255,255,0.4)');
}

const inside = (b, p) => p && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

export function hitButton(buttons, point) {
  return buttons.find((b) => inside(b, point))?.id ?? null;
}

function drawButtons(g, buttons, pointer) {
  for (const b of buttons) button(g, b, inside(b, pointer));
  return buttons;
}

function panel(g, x, y, w, h) {
  g.fillStyle = 'rgba(30,14,6,0.8)';
  g.beginPath();
  g.roundRect(x, y, w, h, 22);
  g.fill();
  g.strokeStyle = '#e08a2e';
  g.lineWidth = 4;
  g.stroke();
}

/** Title: name, premise, Tom and the farmer posed with an oven and a flying knife, big controls. */
export function drawTitle(g, { time, pointer, record }) {
  drawScenery(g, 14200 + time * 60, time);
  g.fillStyle = 'rgba(30,14,6,0.35)';
  g.fillRect(0, 0, VIEW.width, VIEW.height);

  drawObstacle(g, { kind: 'oven', x: 900, y: GROUND_Y - 106, w: 118, h: 106, flame: 0.6 + Math.sin(time * 3) * 0.4 }, time);
  drawObstacle(g, { kind: 'knife', x: 760 + Math.sin(time * 2) * 10, y: GROUND_Y - 120, w: 96, h: 22 }, time);
  drawFarmer(g, 1130, GROUND_Y, { phase: time * 4, lunge: 'warn', mood: 'chase' });
  drawTurkey(g, 610, GROUND_Y - Math.abs(Math.sin(time * 3)) * 16, { pose: 'run', phase: time * 9, scale: 1.9, worried: true });

  outlinedText(g, "TOM WATTLE'S", CX, 96, 46, '#fff6d8');
  outlinedText(g, 'SUPPER SPRINT', CX, 178, 92, '#ffb43a', 'center', '#3a1208');
  outlinedText(g, "Thanksgiving is tonight. Tom is NOT on the menu!", CX, 228, 30, '#fff6d8');

  panel(g, 40, 260, 330, 170);
  outlinedText(g, 'JUMP  ↑ W SPACE', 60, 306, 28, '#ffe28a', 'left');
  outlinedText(g, 'or LEFT CLICK (x2)', 60, 340, 22, '#fff6d8', 'left');
  outlinedText(g, 'DUCK  ↓ S', 60, 384, 28, '#ffe28a', 'left');
  outlinedText(g, 'or RIGHT CLICK', 60, 414, 22, '#fff6d8', 'left');

  outlinedText(g, `FARMYARD → BARN → KITCHEN → ${ESCAPE_M} m TO FREEDOM`, CX, 650, 28, '#fff6d8');
  if (record.score > 0) outlinedText(g, `BEST ${record.score}   FARTHEST ${record.metres} m   ESCAPES ${record.escapes}`, CX, 694, 24, '#ffe28a');

  return drawButtons(g, [{ id: 'start', label: '▶ RUN, TOM!  (ENTER)', x: CX - 220, y: 268, w: 440, h: 74, primary: true }], pointer);
}

export function drawPause(g, { pointer }) {
  g.fillStyle = 'rgba(20,10,4,0.6)';
  g.fillRect(0, 0, VIEW.width, VIEW.height);
  outlinedText(g, 'PAUSED', CX, 280, 96, '#ffe28a');
  outlinedText(g, 'P or ESC to keep running   ·   M toggles sound', CX, 340, 28, '#fff6d8');
  return drawButtons(g, [
    { id: 'resume', label: 'RESUME', x: CX - 230, y: 390, w: 220, h: 74, primary: true },
    { id: 'title', label: 'TITLE', x: CX + 10, y: 390, w: 220, h: 74 },
  ], pointer);
}

function stats(g, world, record, isBest, y) {
  panel(g, CX - 330, y, 660, 190);
  const rows = [
    ['DISTANCE', `${Math.floor(world.metres)} m / ${ESCAPE_M} m`],
    ['CORN', `${world.corn}   best combo ${world.bestCombo}`],
    ['CLOSE SHAVES', String(world.nearMisses)],
    ['SCORE', `${world.score}${isBest ? '   NEW BEST!' : `   best ${record.score}`}`],
  ];
  rows.forEach(([label, value], i) => {
    outlinedText(g, label, CX - 300, y + 46 + i * 42, 28, '#ffe28a', 'left');
    outlinedText(g, value, CX + 300, y + 46 + i * 42, 28, i === 3 && isBest ? '#7dff8a' : '#fff6d8', 'right');
  });
}

const END_BUTTONS = [
  { id: 'restart', label: '↻ RUN AGAIN  (ENTER)', x: CX - 330, y: 610, w: 440, h: 80, primary: true },
  { id: 'title', label: 'TITLE', x: CX + 130, y: 610, w: 200, h: 80 },
];

/** Caught: the farmer holds Tom up by the feet in front of the hot oven. */
export function drawCaught(g, { world, time, pointer, record, isBest }) {
  drawScenery(g, world.distance, time);
  g.fillStyle = 'rgba(90,10,6,0.55)';
  g.fillRect(0, 0, VIEW.width, VIEW.height);
  drawObstacle(g, { kind: 'oven', x: 1010, y: GROUND_Y - 106, w: 118, h: 106, flame: 0.8 + Math.sin(time * 5) * 0.2 }, time);
  drawFarmer(g, 170, GROUND_Y, { phase: 0, mood: 'grab' });
  drawTurkey(g, 240 + Math.sin(time * 4) * 6, GROUND_Y - 210, { pose: 'dangle', phase: time * 8, worried: true });
  outlinedText(g, 'CAUGHT FOR DINNER!', CX, 120, 84, '#ff6a4a', 'center', '#2a0804');
  const why = world.caughtBy === 'grabbed' ? 'Farmer Bramblecott closed the gap and grabbed Tom.' : `Out of lives. The final blow: ${CAUSES[world.caughtBy] ?? 'a kitchen hazard'}.`;
  outlinedText(g, why, CX, 176, 30, '#fff6d8');
  stats(g, world, record, isBest, 230);
  outlinedText(g, 'Jump the fork, duck the knives, grab golden corn!', CX, 470, 26, '#ffe28a');
  return drawButtons(g, END_BUTTONS, pointer);
}

/** Escaped: Tom cheers in the moonlit woods; the farmer shakes his fist from the back door. */
export function drawEscaped(g, { world, time, pointer, record, isBest }) {
  drawWoods(g, time);
  drawFarmer(g, 1150, GROUND_Y - 20, { phase: time * 6, mood: 'angry', scale: 0.55 });
  drawTurkey(g, 175, GROUND_Y - Math.abs(Math.sin(time * 5)) * 30, { pose: 'cheer', phase: time * 6, scale: 1.6 });
  outlinedText(g, 'TOM ESCAPED!', CX, 120, 96, '#7dff8a', 'center', '#0c2a10');
  outlinedText(g, `Free range at last. Lives left: ${world.lives}   Escape bonus +${1000 + world.lives * 250}`, CX, 176, 30, '#fff6d8');
  stats(g, world, record, isBest, 230);
  outlinedText(g, 'Faster next time? The farmer gets quicker every stage.', CX, 470, 26, '#ffe28a');
  return drawButtons(g, END_BUTTONS, pointer);
}
