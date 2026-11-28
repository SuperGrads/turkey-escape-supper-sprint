// The course builder: picks the next obstacle for the stage the turkey is in, lays corn around it
// and now and then a feather (shield) or golden corn (dash). Gaps are measured in seconds at the
// current speed, so the course stays fair as the run speeds up.
import { GROUND_Y, TURKEY, VIEW } from './config.js';

const SPAWN_X = VIEW.width + 40;

/** Obstacle shapes: w, h and where their top sits. */
const SHAPES = {
  hay: { w: 96, h: 62 },
  fence: { w: 62, h: 80 },
  oven: { w: 118, h: 106 },
  pot: { w: 84, h: 58 },
  sack: { w: 64, h: 206, top: GROUND_Y - 258 },
  pans: { w: 110, h: 200, top: GROUND_Y - 252 },
  knife: { w: 96, h: 22, top: GROUND_Y - 80 },
  cleaver: { w: 48, h: 74 },
};

/** Weighted obstacle mix per stage index. */
const MIX = [
  [['hay', 4], ['fence', 3], ['oven', 2], ['knife', 1.4], ['sack', 1]],
  [['hay', 3], ['oven', 3], ['sack', 3], ['knife', 2.4], ['fence', 1]],
  [['oven', 4], ['knife', 3.4], ['cleaver', 2.4], ['pot', 2], ['pans', 2.4]],
];

function weighted(rng, entries) {
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng.next() * total;
  for (const [kind, w] of entries) {
    roll -= w;
    if (roll <= 0) return kind;
  }
  return entries[0][0];
}

function makeObstacle(world, kind) {
  const shape = SHAPES[kind];
  const o = { kind, x: SPAWN_X, y: shape.top ?? GROUND_Y - shape.h, w: shape.w, h: shape.h, flame: 0, cycle: 0 };
  if (kind === 'knife') {
    // Thrown from ahead: it flies faster than the scroll, so it starts further out with a warning.
    o.x = SPAWN_X + 260;
    o.vx = 240 + world.stage * 60;
    o.spin = 0;
  }
  if (kind === 'cleaver') {
    o.x = VIEW.width - 160 + world.rng.range(0, 120);
    o.y = -o.h - 20;
    o.vy = 150;
  }
  if (kind === 'oven') {
    o.burns = world.stage >= 1 && world.rng.chance(world.stage === 2 ? 0.8 : 0.45);
    o.cycle = world.rng.range(0, 3);
  }
  world.obstacles.push(o);
  return o;
}

function addCorn(world, x, y, kind = 'corn') {
  world.pickups.push({ kind, x, y, r: kind === 'corn' ? 16 : 20, bob: world.rng.range(0, 6), taken: false });
}

/** Corn over a ground obstacle in a jump arc, along the floor, or low under a hanging one. */
function layCorn(world, o) {
  const rng = world.rng;
  const centre = o.x + o.w / 2;
  if (o.kind === 'sack' || o.kind === 'pans') {
    for (let i = -2; i <= 2; i += 1) addCorn(world, centre + i * 46, GROUND_Y - 24);
  } else if (o.kind === 'knife' || o.kind === 'cleaver') {
    if (rng.chance(0.6)) for (let i = 0; i < 4; i += 1) addCorn(world, SPAWN_X + 260 + i * 50, GROUND_Y - 30);
  } else if (rng.chance(0.75)) {
    const peak = o.h + 90;
    for (let i = -3; i <= 3; i += 1) addCorn(world, centre + i * 44, GROUND_Y - 40 - peak * (1 - (i / 3.6) ** 2));
  }
}

/**
 * A volley: a carving knife thrown so it reaches Tom just as he reaches the oven. A high, early
 * jump clears both; a late or low one meets the knife.
 */
function throwOverOven(world, oven) {
  const knife = makeObstacle(world, 'knife');
  const arrival = (oven.x - (TURKEY.x + TURKEY.width / 2)) / world.speed;
  knife.x = TURKEY.x + TURKEY.width / 2 + (world.speed + knife.vx) * arrival;
}

/** Spawn the next piece of course and return the px until the one after it. */
export function spawnNext(world) {
  const rng = world.rng;
  const kind = weighted(rng, MIX[world.stage]);
  const o = makeObstacle(world, kind);
  layCorn(world, o);
  if (kind === 'oven' && world.stage >= 1 && rng.chance(world.stage === 2 ? 0.45 : 0.2)) throwOverOven(world, o);

  // Power-ups by distance: a feather about every 280 m, golden corn about every 420 m.
  const m = world.metres;
  world.nextFeather ??= 180;
  world.nextGolden ??= 320;
  if (m >= world.nextFeather) {
    addCorn(world, SPAWN_X + o.w + 180, GROUND_Y - 150, 'feather');
    world.nextFeather = m + rng.range(230, 330);
  } else if (m >= world.nextGolden) {
    addCorn(world, SPAWN_X + o.w + 200, GROUND_Y - 170, 'golden');
    world.nextGolden = m + rng.range(360, 480);
  }

  // Seconds to the next obstacle shrink as the run goes on, never below a fair reaction time.
  const tight = Math.min(1, m / 1800);
  let seconds = rng.range(1.05, 1.6) - tight * 0.35;
  if (kind === 'knife') seconds += 0.25;
  if (rng.chance(0.12)) seconds += 0.8; // a breather
  const extra = kind === 'knife' ? 260 : 0;
  return Math.max(world.speed * 0.62, world.speed * seconds) + o.w + extra;
}
