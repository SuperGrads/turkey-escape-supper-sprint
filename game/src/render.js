// Draws one frame of a run: backdrop, pickups, hazards, the farmer and Tom, effects, then the HUD,
// all shaken together after a hit.
import { GROUND_Y, TURKEY } from './config.js';
import { drawFarmer } from './art/farmer-art.js';
import { drawKnifeWarning, drawObstacle, drawPickup } from './art/hazard-art.js';
import { drawScenery } from './art/scenery.js';
import { drawTurkey } from './art/turkey-art.js';
import { drawParticles } from './particles.js';
import { farmerX, forkTipX } from './farmer.js';
import { drawHud } from './ui/hud.js';

function turkeyPose(world) {
  const t = world.turkey;
  if (t.hurt > TURKEY.hurtTime - 0.35) return 'hurt';
  if (!t.onGround) return 'jump';
  return t.ducking ? 'duck' : 'run';
}

export function drawRun(g, world, fx, view) {
  const { shake = 0, time = 0 } = view;
  g.save();
  if (shake > 0) g.translate((Math.random() - 0.5) * shake * 26, (Math.random() - 0.5) * shake * 18);

  drawScenery(g, world.distance, time);
  for (const p of world.pickups) drawPickup(g, p, time);
  for (const o of world.obstacles) drawObstacle(g, o, time);

  const f = world.farmer;
  const fx0 = farmerX(world);
  // a dust cloud behind the running farmer
  g.fillStyle = 'rgba(200,170,120,0.35)';
  g.beginPath();
  g.ellipse(fx0 - 40, GROUND_Y - 8, 50, 14, 0, 0, Math.PI * 2);
  g.fill();
  drawFarmer(g, fx0, GROUND_Y, {
    phase: f.stride,
    lunge: f.lunge,
    tipX: f.lunge === 'strike' ? forkTipX(world) : null,
    mood: world.phase === 'caught' ? 'grab' : f.lunge === 'stumble' ? 'angry' : 'chase',
  });
  if (f.lunge === 'warn') {
    // wind-up tell: a big "!" over his hat
    g.fillStyle = '#ffd23f';
    g.beginPath();
    g.arc(fx0 + 6, GROUND_Y - 310, 26, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2a1408';
    g.font = '900 40px sans-serif';
    g.textAlign = 'center';
    g.fillText('!', fx0 + 6, GROUND_Y - 296);
  }

  const t = world.turkey;
  const blink = t.hurt > 0 && Math.floor(t.hurt * 14) % 2 === 0;
  // ground shadow, smaller the higher Tom is
  const lift = Math.min(1, (GROUND_Y - t.y) / 220);
  g.fillStyle = `rgba(0,0,0,${0.25 * (1 - lift * 0.6)})`;
  g.beginPath();
  g.ellipse(TURKEY.x, GROUND_Y + 4, 36 * (1 - lift * 0.5), 8, 0, 0, Math.PI * 2);
  g.fill();
  drawTurkey(g, TURKEY.x, t.y, {
    pose: turkeyPose(world),
    phase: t.flap,
    shield: t.shield,
    dash: t.dash > 0,
    worried: f.spotted,
    alpha: blink ? 0.45 : 1,
    scale: 1.15,
  });

  drawParticles(g, fx);
  for (const o of world.obstacles) drawKnifeWarning(g, o, time);
  g.restore();
  drawHud(g, world, view);
}
