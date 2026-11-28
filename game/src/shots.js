// Screenshot staging behind ?shot=: each scene plays the real rules forward from a seeded run,
// steered by a simple autopilot, and stops on a frame that shows the moment named.
//   play     the cover: a kitchen chase with an oven, a flying knife and the farmer on Tom's tail
//   title    the title screen
//   lunge    the barn: Tom in the air over Farmer Bramblecott's fork lunge
//   escaped  the escape screen after a full run
//   caught   the caught screen
import { GROUND_Y, STEP, TURKEY, VIEW } from './config.js';
import { applyEvents } from './feedback.js';
import { createParticles, stepParticles } from './particles.js';
import { createRng } from './rng.js';
import { createWorld, stepWorld } from './world.js';

/** Decide this step's input by looking at the nearest hazard ahead. `skill` 0..1 scales reaction. */
const misses = new WeakMap();
const lungeMisses = new Map();
let missRng = createRng(99);

/** Reset the autopilot's own dice (kept apart from the course's seed). */
export function resetAutopilot(seed) {
  missRng = createRng(seed * 31 + 5);
  lungeMisses.clear();
}

function fumblesLunge(f, skill) {
  if (!lungeMisses.has(f.lunges)) lungeMisses.set(f.lunges, missRng.next() > skill);
  return lungeMisses.get(f.lunges);
}

/** Whether a sloppy pilot fumbles this hazard; decided once per hazard. */
function fumbles(o, skill) {
  if (!misses.has(o)) misses.set(o, missRng.next() > skill);
  return misses.get(o);
}

export function autopilot(world, skill = 1) {
  const t = world.turkey;
  const f = world.farmer;
  const front = TURKEY.x + TURKEY.width / 2;
  const reach = world.speed * (0.2 + 0.06 * skill);
  let jumpPressed = false;
  let duckHeld = false;
  let jumpHeld = !t.onGround && t.vy < 0;
  for (const o of world.obstacles) {
    if (o.dead || o.x + o.w < TURKEY.x - TURKEY.width / 2 || o.x > VIEW.width || fumbles(o, skill)) continue;
    const ahead = o.x - front;
    const hanging = o.kind === 'sack' || o.kind === 'pans' || o.kind === 'knife';
    if (hanging) {
      if (ahead < world.speed * 0.35 + (o.vx ?? 0) * 0.35) duckHeld = t.onGround;
    } else if (ahead < reach && ahead > -o.w) {
      if (t.onGround) jumpPressed = true;
      const lit = o.kind === 'oven' && o.burns;
      if (lit && !t.onGround && t.vy > -200 && t.jumps < 2 && skill > 0.5) jumpPressed = true;
      jumpHeld = true;
    }
  }
  if (f.lunge === 'warn' && f.lungeTime > 0.7 && t.onGround && !fumblesLunge(f, skill)) {
    jumpPressed = true;
    duckHeld = false;
  }
  return { jumpPressed, jumpHeld: jumpHeld || jumpPressed, duckHeld: duckHeld && !jumpPressed };
}

/** Play a seeded run until `stop(world)` says so or `limit` seconds pass. */
function playUntil(app, seed, stop, { skill = 1, limit = 200 } = {}) {
  const rand = createRng(seed * 7 + 3).next;
  app.world = createWorld(seed);
  resetAutopilot(seed);
  app.fx = createParticles();
  app.view.banner = null;
  const w = app.world;
  for (let i = 0; i < limit / STEP; i += 1) {
    stepWorld(w, STEP, autopilot(w, skill));
    applyEvents(w, app.fx, app.view, rand);
    stepParticles(app.fx, STEP, w.phase === 'run' ? w.speed * STEP : 0);
    if (app.view.banner) app.view.banner.age += STEP;
    app.view.time += STEP;
    app.view.shake = Math.max(0, app.view.shake - STEP * 2.5);
    app.view.flash = Math.max(0, app.view.flash - STEP * 4);
    if (stop(w)) return true;
  }
  return false;
}

const onScreen = (o, from, to) => o.x > from && o.x + o.w < to;

const STOPS = {
  /** Kitchen, an oven and a flying knife on screen, the farmer close behind. */
  play: (w) =>
    w.stage === 2 && w.phase === 'run' &&
    w.obstacles.some((o) => o.kind === 'oven' && onScreen(o, 560, 1180)) &&
    w.obstacles.some((o) => o.kind === 'knife' && onScreen(o, 480, 1180)) &&
    w.farmer.gap < 160 && w.turkey.y > GROUND_Y - 120,
  /** Barn, the fork mid-strike under an airborne Tom. */
  lunge: (w) => w.stage === 1 && w.farmer.lunge === 'strike' && w.farmer.lungeTime > 0.12 && w.turkey.y < GROUND_Y - 70,
  escaped: (w) => w.phase === 'escaped' && w.phaseTime > 1,
  caught: (w) => w.phase === 'caught' && w.phaseTime > 1.3,
};

/** Set `app` to the named scene; tries seeds from `seed` up until the moment happens. */
export function stageShot(name, seed, app) {
  app.isBest = false;
  if (!STOPS[name]) {
    app.mode = 'title';
    app.view.time = 2.2;
    app.record = { score: 0, metres: 0, escapes: 0 };
    return;
  }
  const skill = name === 'caught' ? 0.55 : 1;
  for (let s = seed; s < seed + 200; s += 1) {
    if (!playUntil(app, s, STOPS[name], { skill })) continue;
    if (name === 'escaped' || name === 'caught') {
      app.mode = 'over';
      app.isBest = name === 'escaped';
      app.record = { score: app.world.score, metres: Math.floor(app.world.metres), escapes: 1 };
    } else {
      app.mode = 'play';
    }
    app.view.shake = 0;
    document.body.dataset.seed = String(s);
    return;
  }
}
