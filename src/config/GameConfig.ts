// ─── All tunable constants live here ───
// Change any value and the whole game adjusts.

export const SCREEN = {
  WIDTH: 1200,
  HEIGHT: 900,
} as const;

export const PHYSICS = {
  GRAVITY_Y: 800,        // pixels/s² downward
  DEBUG: false,           // set true to see hitboxes
} as const;

export const PLAYER = {
  SPEED: 300,             // horizontal walk speed (pixels/s) — scaled 1.5x
  JUMP_VELOCITY: -490,    // scaled so jump height is 1.5x (h ∝ v², so v × √1.5)
  MAX_JUMPS: 2,           // 1 ground jump + 1 air jump (double jump)
  MAX_HEALTH: 10,         // hits before you're knocked out
  WIDTH: 48,              // texture width in pixels — scaled 1.5x
  HEIGHT: 72,             // texture height in pixels — scaled 1.5x
} as const;

export const WEAPON = {
  ARROW_SPEED: 685,       // tuned so arrows travel 1.3x longer arc
  BULLET_SPEED: 900,      // 1.5x arrow speed
  ARROW_DAMAGE: 1,
  BULLET_DAMAGE: 0.5,
  ARROW_COOLDOWN: 800,    // milliseconds between shots
  BULLET_COOLDOWN: 400,
  ARROW_AMMO: 20,
  BULLET_AMMO: 40,
  PROJECTILE_LIFESPAN: 3000,  // auto-destroy after 3 seconds
} as const;

export const SHIELD = {
  DURATION: 2000,         // how long the shield stays active (ms)
  COOLDOWN: 5000,         // time before you can shield again (ms)
  RADIUS: 45,             // size of the deflection circle — scaled 1.5x
} as const;

export const PLATFORM = {
  COLOR: 0x44aa44,        // green
  GROUND_COLOR: 0x336633, // darker green for the ground
  MOVING_SPEED: 1500,     // tween duration in ms (lower = faster)
} as const;

export const COLORS = {
  SKY: "#87CEEB",         // light blue sky background
  PLAYER_1: 0x3399ff,     // blue stick figure
  PLAYER_2: 0xff3333,     // red stick figure
  FLAG: 0xffdd00,         // gold flag
  HEALTH_BAR_BG: 0x333333,
  HEALTH_BAR_FILL: 0x00ff00,
  HEALTH_BAR_DAMAGE: 0xff0000,
} as const;
