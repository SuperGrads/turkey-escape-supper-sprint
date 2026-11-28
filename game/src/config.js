// Tuning for Tom Wattle's Supper Sprint: every number that shapes a run lives here.

/** Logical canvas size; the page scales it to fit the window. */
export const VIEW = { width: 1280, height: 720 };
/** The y of the running surface (top of the floor). */
export const GROUND_Y = 600;
/** Fixed simulation step, seconds. */
export const STEP = 1 / 120;
/** World pixels per metre shown in the HUD. */
export const PX_PER_M = 20;
/** Metres from the coop to the woods gate: reach it and the turkey escapes. */
export const ESCAPE_M = 2000;

export const TURKEY = {
  x: 360,
  width: 64,
  height: 82,
  duckHeight: 44,
  jumpSpeed: 1080,
  gravity: 3000,
  /** Holding jump floats the turkey a little longer (lower gravity while rising). */
  floatGravity: 2000,
  fastFall: 5200,
  /** Seconds of blinking safety after a hit. */
  hurtTime: 1.3,
};

export const SPEED = {
  start: 430,
  max: 860,
  /** Speed gained per second of running. */
  ramp: 7,
  /** Extra speed while a golden corn dash runs. */
  dash: 420,
  dashTime: 2.6,
};

export const FARMER = {
  /** Screen gap between farmer and turkey at the start, px. */
  startGap: 250,
  /** The farmer closes in by this many px a second on his own. */
  creep: 6.5,
  /** px he gains on every hit. */
  hitGain: 85,
  /** px a corn cob, a near miss and a golden corn push him back. */
  cornPush: 3,
  nearMissPush: 10,
  dashPush: 150,
  maxGap: 270,
  /** At this gap or less he grabs the turkey. */
  catchGap: 34,
  /** Under this gap he has spotted the turkey: red warning and heartbeat. */
  spottedGap: 120,
  /** Seconds between fork lunges once he is close; a lunge is dodged by jumping. */
  lungeEvery: 7,
  lungeWarn: 0.9,
  lungeReach: 120,
};

export const LIVES = 3;

/** Score values. */
export const POINTS = { corn: 10, golden: 100, nearMiss: 25, perMetre: 1, escapeBonus: 1000 };
/** Corn cobs in a row (no hit) per combo multiplier step. */
export const COMBO_STEP = 5;
export const COMBO_MAX = 5;

/** The three stages of the escape, by the metre they begin. */
export const STAGES = [
  { id: 'farmyard', name: 'The Farmyard', from: 0 },
  { id: 'barn', name: 'The Big Red Barn', from: 650 },
  { id: 'kitchen', name: 'The Kitchen', from: 1300 },
];

export const STORAGE_KEY = 'tom-wattle-supper-sprint.best.v1';
