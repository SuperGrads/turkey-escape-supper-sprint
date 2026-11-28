// Farmer Bramblecott, who wants a turkey dinner: he creeps up on the turkey, spots it when close, and
// once in reach winds up and lunges with his giant carving fork. Jump the lunge and he stumbles
// back; let him close the gap and he grabs the turkey.
import { FARMER, GROUND_Y, TURKEY } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    lunge: 'idle', // idle | warn | strike | stumble
    lungeTime: 0,
    cooldown: FARMER.lungeEvery,
    spotted: false,
    stride: 0,
    lunges: 0,
  };
}

/** Where the farmer stands on screen (his front edge). */
export const farmerX = (world) => TURKEY.x - world.farmer.gap - 40;

/** The fork tip's x during a lunge. */
export function forkTipX(world) {
  const f = world.farmer;
  const base = farmerX(world) + 56;
  if (f.lunge !== 'strike') return base;
  const progress = Math.min(1, f.lungeTime / 0.28);
  return base + (f.gap + 40 + 30) * Math.sin(progress * Math.PI * 0.5);
}

export function stepFarmer(world, dt, active) {
  const f = world.farmer;
  f.stride += dt * 9;
  if (!active) {
    // After the run: closing in to grab (caught) or falling behind (escaped).
    if (world.phase === 'caught') f.gap = Math.max(-10, f.gap - 260 * dt);
    if (world.phase === 'escaped') f.gap += 220 * dt;
    return;
  }
  // Stage pressure: the farmer is quicker in the barn and kitchen.
  const creep = FARMER.creep * (1 + world.stage * 0.45);
  f.gap = Math.min(FARMER.maxGap, f.gap - creep * dt);

  const wasSpotted = f.spotted;
  f.spotted = f.gap < FARMER.spottedGap;
  if (f.spotted && !wasSpotted) world.events.push({ type: 'spotted' });

  f.lungeTime += dt;
  if (f.lunge === 'idle') {
    f.cooldown -= dt;
    if (f.cooldown <= 0 && f.gap < 230) {
      f.lunge = 'warn';
      f.lungeTime = 0;
      f.lunges += 1;
      world.events.push({ type: 'lungeWarn' });
    }
  } else if (f.lunge === 'warn' && f.lungeTime >= FARMER.lungeWarn) {
    f.lunge = 'strike';
    f.lungeTime = 0;
    world.events.push({ type: 'lunge' });
  } else if (f.lunge === 'strike') {
    const t = world.turkey;
    const reached = forkTipX(world) >= TURKEY.x - TURKEY.width / 2;
    const low = t.y > GROUND_Y - 60;
    if (reached && low && t.hurt <= 0 && t.dash <= 0) {
      world.events.push({ type: 'forked' });
      f.lunge = 'stumble';
      f.lungeTime = 0;
      return void world.hurt(world, 'fork');
    }
    if (f.lungeTime >= 0.4) {
      // Missed: he trips over his own boots and loses ground.
      f.lunge = 'stumble';
      f.lungeTime = 0;
      f.gap += 55;
      world.bonus += 75;
      world.events.push({ type: 'dodged' });
    }
  } else if (f.lunge === 'stumble' && f.lungeTime >= 0.6) {
    f.lunge = 'idle';
    f.cooldown = FARMER.lungeEvery * (1 - world.stage * 0.18);
  }

  if (f.gap <= FARMER.catchGap) world.end(world, 'caught', 'grabbed');
}
