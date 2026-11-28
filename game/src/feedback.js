// Turns what happened in a step (world.events) into feedback: sounds, feathers, sparkles,
// floating text, the hit flash, screen shake and stage banners.
import { STAGES, TURKEY } from './config.js';
import { sfx } from './audio.js';
import { burstFeathers, burstSparks, popup, puffDust } from './particles.js';
import { comboMultiplier } from './world.js';

const STAGE_SUBTITLES = [
  'Out of the coop! Hop the hay, duck the feed sacks.',
  'Ovens in the barn now, and the farmer speeds up.',
  'Fire-breathing ovens, flying knives, falling cleavers. Find the back door!',
];

export function applyEvents(world, fx, view, rand = Math.random) {
  const ty = world.turkey.y - 60;
  for (const e of world.events) {
    switch (e.type) {
      case 'jump': sfx.jump(); puffDust(fx, TURKEY.x - 20, world.turkey.y, rand); break;
      case 'doubleJump': sfx.doubleJump(); burstFeathers(fx, TURKEY.x - 20, ty + 30, 3, rand); break;
      case 'land': sfx.land(); puffDust(fx, TURKEY.x, world.turkey.y, rand); break;
      case 'corn':
        sfx.corn(e.combo);
        burstSparks(fx, e.x, e.y, '#ffd23f', 6, rand);
        popup(fx, e.x, e.y - 20, `+${10 * comboMultiplier(world)}`, '#ffe28a', 22);
        break;
      case 'golden':
        sfx.golden();
        burstSparks(fx, e.x, e.y, '#fff3a0', 20, rand);
        popup(fx, TURKEY.x, ty - 40, 'GOLDEN DASH!', '#ffd23f', 36);
        break;
      case 'feather':
        sfx.feather();
        popup(fx, TURKEY.x, ty - 40, 'FEATHER SHIELD!', '#9fe3ff', 32);
        break;
      case 'shieldPop':
        sfx.shieldPop();
        view.shake = 0.5;
        burstSparks(fx, TURKEY.x, ty, '#9fe3ff', 16, rand);
        popup(fx, TURKEY.x, ty - 40, 'SHIELD SAVED YOU!', '#9fe3ff', 30);
        break;
      case 'hit':
        sfx.hit();
        sfx.gobble();
        view.shake = 1;
        view.flash = 1;
        burstFeathers(fx, TURKEY.x, ty, 16, rand);
        popup(fx, TURKEY.x, ty - 50, e.cause === 'fork' ? 'FORKED! -1 LIFE' : 'OUCH! -1 LIFE', '#ff6a4a', 34);
        break;
      case 'smash':
        sfx.hit();
        view.shake = 0.4;
        burstSparks(fx, e.x, e.y, '#ffb43a', 18, rand);
        popup(fx, e.x, e.y - 30, 'SMASH +50', '#ffd23f', 28);
        break;
      case 'nearMiss':
        sfx.nearMiss();
        popup(fx, TURKEY.x + 40, e.y - 20, 'CLOSE SHAVE +25', '#7dff8a', 24);
        break;
      case 'thunk': sfx.hit(); view.shake = Math.max(view.shake, 0.25); break;
      case 'spotted': sfx.warn(); break;
      case 'lungeWarn': sfx.warn(); break;
      case 'lunge': sfx.whoosh(); break;
      case 'dodged':
        sfx.nearMiss();
        popup(fx, TURKEY.x - 80, ty - 70, 'DODGED THE FORK! +75', '#7dff8a', 30);
        break;
      case 'stage':
        sfx.stage();
        view.banner = { text: `STAGE ${e.stage + 1}: ${STAGES[e.stage].name.toUpperCase()}`, sub: STAGE_SUBTITLES[e.stage], age: 0 };
        break;
      case 'caught': sfx.caught(); view.shake = 1; burstFeathers(fx, TURKEY.x, ty, 30, rand); break;
      case 'escaped': sfx.escaped(); burstSparks(fx, TURKEY.x, ty, '#7dff8a', 30, rand); break;
      default: break;
    }
  }
}
