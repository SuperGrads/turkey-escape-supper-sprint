// The rules of a run, with no drawing and no DOM: the turkey's running and jumping, the course
// spawner, collisions, pickups, combo and score, and the farmer's chase. step() advances one fixed
// step and pushes what happened onto state.events for sound, particles and the HUD to react to.
import { COMBO_MAX, COMBO_STEP, ESCAPE_M, FARMER, GROUND_Y, LIVES, POINTS, PX_PER_M, SPEED, STAGES, TURKEY, VIEW } from './config.js';
import { createFarmer, stepFarmer } from './farmer.js';
import { createRng } from './rng.js';
import { spawnNext } from './spawner.js';

export function stageAt(metres) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (metres >= STAGES[i].from) index = i;
  return index;
}

export function createWorld(seed) {
  const rng = createRng(seed);
  return {
    rng,
    time: 0,
    phase: 'run', // run | caught | escaped
    phaseTime: 0,
    speed: SPEED.start,
    distance: 0,
    metres: 0,
    stage: 0,
    score: 0,
    bonus: 0,
    corn: 0,
    combo: 0,
    bestCombo: 0,
    nearMisses: 0,
    lives: LIVES,
    hits: 0,
    nextSpawn: VIEW.width * 0.9,
    turkey: {
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      ducking: false,
      jumps: 0,
      hurt: 0,
      shield: false,
      dash: 0,
      flap: 0,
    },
    farmer: createFarmer(),
    obstacles: [],
    pickups: [],
    events: [],
    caughtBy: null,
    // Hooks the farmer calls, so farmer.js need not import this module back.
    hurt: hurtTurkey,
    end: endRun,
  };
}

/** The turkey's hit box this step (x, y = top-left). */
export function turkeyBox(world) {
  const t = world.turkey;
  const h = t.ducking ? TURKEY.duckHeight : TURKEY.height;
  const w = t.ducking ? TURKEY.width + 18 : TURKEY.width;
  return { x: TURKEY.x - w / 2, y: t.y - h, w, h };
}

const overlaps = (a, b, inset = 6) =>
  a.x + inset < b.x + b.w && a.x + a.w - inset > b.x && a.y + inset < b.y + b.h && a.y + a.h - inset > b.y;

/** Hitbox of an obstacle, including an oven's flame burst when it is lit. */
export function obstacleBox(o) {
  if (o.kind === 'oven' && o.flame > 0.4) return { x: o.x + 10, y: o.y - 90, w: o.w - 20, h: o.h + 90 };
  return { x: o.x, y: o.y, w: o.w, h: o.h };
}

function emit(world, type, extra = {}) {
  world.events.push({ type, ...extra });
}

function stepTurkey(world, dt, input) {
  const t = world.turkey;
  if (input.jumpPressed && t.jumps < 2) {
    t.vy = -TURKEY.jumpSpeed * (t.jumps === 0 ? 1 : 0.85);
    t.onGround = false;
    t.jumps += 1;
    t.ducking = false;
    emit(world, t.jumps === 1 ? 'jump' : 'doubleJump');
  }
  if (t.onGround) {
    t.ducking = input.duckHeld;
  } else {
    t.ducking = false;
    const rising = t.vy < 0;
    const gravity = input.duckHeld ? TURKEY.fastFall : rising && input.jumpHeld ? TURKEY.floatGravity : TURKEY.gravity;
    t.vy += gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.onGround = true;
      t.jumps = 0;
      emit(world, 'land');
    }
  }
  t.flap += dt * (world.speed / 60);
  if (t.hurt > 0) t.hurt = Math.max(0, t.hurt - dt);
  if (t.dash > 0) {
    t.dash = Math.max(0, t.dash - dt);
    if (t.dash === 0) emit(world, 'dashEnd');
  }
}

/** Apply one hit from `cause`; returns true when the run is over. */
export function hurtTurkey(world, cause) {
  const t = world.turkey;
  if (t.hurt > 0 || world.phase !== 'run') return false;
  if (t.shield) {
    t.shield = false;
    t.hurt = 0.7;
    emit(world, 'shieldPop', { cause });
    return false;
  }
  world.lives -= 1;
  world.hits += 1;
  world.combo = 0;
  world.speed = Math.max(SPEED.start, world.speed * 0.88);
  world.farmer.gap -= FARMER.hitGain;
  t.hurt = TURKEY.hurtTime;
  emit(world, 'hit', { cause });
  if (world.lives <= 0) {
    endRun(world, 'caught', cause);
    return true;
  }
  return false;
}

export function endRun(world, phase, cause = null) {
  if (world.phase !== 'run') return;
  world.phase = phase;
  world.phaseTime = 0;
  world.caughtBy = cause;
  if (phase === 'escaped') world.bonus += POINTS.escapeBonus + world.lives * 250;
  world.score = Math.floor(world.metres) * POINTS.perMetre + world.bonus;
  emit(world, phase);
}

function collectPickup(world, p) {
  p.taken = true;
  const t = world.turkey;
  if (p.kind === 'corn') {
    world.corn += 1;
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    world.bonus += POINTS.corn * comboMultiplier(world);
    world.farmer.gap += FARMER.cornPush;
    emit(world, 'corn', { x: p.x, y: p.y, combo: world.combo });
  } else if (p.kind === 'golden') {
    world.bonus += POINTS.golden;
    t.dash = SPEED.dashTime;
    world.farmer.gap += FARMER.dashPush;
    emit(world, 'golden', { x: p.x, y: p.y });
  } else if (p.kind === 'feather') {
    t.shield = true;
    emit(world, 'feather', { x: p.x, y: p.y });
  }
}

export const comboMultiplier = (world) => Math.min(COMBO_MAX, 1 + Math.floor(world.combo / COMBO_STEP));

function stepCourse(world, dt) {
  const move = world.speed * dt;
  const t = world.turkey;
  const box = turkeyBox(world);
  for (const o of world.obstacles) {
    o.x -= move + (o.vx ?? 0) * dt;
    if (o.kind === 'cleaver' && !o.stuck) {
      o.vy += 2400 * dt;
      o.y += o.vy * dt;
      if (o.y + o.h >= GROUND_Y + 8) {
        o.y = GROUND_Y + 8 - o.h;
        o.stuck = true;
        emit(world, 'thunk', { x: o.x + o.w / 2, y: GROUND_Y });
      }
    }
    if (o.kind === 'oven' && o.burns) {
      o.cycle += dt;
      o.flame = Math.max(0, Math.sin(o.cycle * 2.4));
    }
    if (o.dead) continue;
    if (overlaps(box, obstacleBox(o))) {
      if (t.dash > 0) {
        o.dead = true;
        world.bonus += 50;
        emit(world, 'smash', { x: o.x + o.w / 2, y: o.y + o.h / 2, kind: o.kind });
      } else if (!o.hit) {
        o.hit = true;
        hurtTurkey(world, o.kind);
      }
    } else {
      // Track the closest vertical shave while the obstacle is under or over the turkey.
      const ob = obstacleBox(o);
      if (ob.x < box.x + box.w && ob.x + ob.w > box.x) {
        const clearance = box.y + box.h <= ob.y ? ob.y - (box.y + box.h) : box.y - (ob.y + ob.h);
        o.minClear = Math.min(o.minClear ?? Infinity, Math.max(0, clearance));
      }
    }
    if (!o.passed && o.x + o.w < box.x) {
      o.passed = true;
      if (!o.hit && !o.dead) {
        // A near miss: cleared by a hair.
        if ((o.minClear ?? Infinity) < 26) {
          world.nearMisses += 1;
          world.bonus += POINTS.nearMiss;
          world.farmer.gap += FARMER.nearMissPush;
          emit(world, 'nearMiss', { x: TURKEY.x, y: box.y });
        }
      }
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -200);

  for (const p of world.pickups) {
    p.x -= move;
    p.bob += dt * 4;
    if (p.taken) continue;
    const magnet = t.dash > 0 ? 70 : 0;
    const cx = Math.max(box.x, Math.min(p.x, box.x + box.w));
    const cy = Math.max(box.y, Math.min(p.y, box.y + box.h));
    if (Math.hypot(p.x - cx, p.y - cy) < p.r + magnet) collectPickup(world, p);
  }
  world.pickups = world.pickups.filter((p) => p.x > -60 && !p.taken);

  world.nextSpawn -= move;
  while (world.nextSpawn <= 0 && world.metres < ESCAPE_M - 40) world.nextSpawn += spawnNext(world);
}

/**
 * Advance one fixed step. `input` is { jumpPressed, jumpHeld, duckHeld } for this step.
 */
export function stepWorld(world, dt, input) {
  world.events.length = 0;
  world.time += dt;
  world.phaseTime += dt;
  if (world.phase !== 'run') {
    // After the run: the scene keeps moving for the end animation only.
    if (world.phase === 'escaped') world.distance += world.speed * dt * 0.5;
    stepFarmer(world, dt, false);
    return;
  }
  const target = Math.min(SPEED.max, SPEED.start + SPEED.ramp * world.time);
  world.speed += (target - world.speed) * Math.min(1, dt * 0.8);
  const speed = world.speed + (world.turkey.dash > 0 ? SPEED.dash : 0);
  const saved = world.speed;
  world.speed = speed;
  stepTurkey(world, dt, input);
  stepCourse(world, dt);
  world.distance += speed * dt;
  world.speed = saved;
  world.metres = world.distance / PX_PER_M;

  const stage = stageAt(world.metres);
  if (stage !== world.stage) {
    world.stage = stage;
    emit(world, 'stage', { stage });
  }
  if (world.phase === 'run') stepFarmer(world, dt, true);
  if (world.phase === 'run' && world.metres >= ESCAPE_M) endRun(world, 'escaped');
  world.score = Math.floor(world.metres) * POINTS.perMetre + world.bonus;
}
