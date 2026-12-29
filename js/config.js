/**
 * Global configuration, constants, and shared game state for Granary Inclinometer.
 */
window.Granary = window.Granary || {};

window.Granary.CONFIG = {
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 540,
  FIXED_DT: 1 / 120,
  MAX_FRAME_DT: 0.05,

  // Physics & Rig Movement
  GRAVITY: 980,
  RIG_ACCEL: 520,
  RIG_MAX_SPEED: 260,
  RIG_FRICTION: 0.96,
  BRAKE_DAMPING: 0.82,
  LEAN_SPEED: 1.8,          // rad/s
  MAX_TILT_RAD: (75 * Math.PI) / 180,

  // Plumb-bob Pendulum
  PLUMB_LENGTH: 36,
  PLUMB_DAMPING: 0.985,
  PLUMB_GRAVITY_FACTOR: 14.0,

  // Grain Load Stability
  GRAIN_START: 100,
  GRAIN_MIN_QUOTA: 70,
  GRAIN_SLOSH_THRESHOLD: 0.42, // rad
  GRAIN_SPILL_RATE: 22,        // % per second when over threshold

  // Inclinometer Alignment
  ARRAY_TOLERANCE_DEG: 6.0,
  ARRAY_LOCK_TIME: 1.6,        // seconds

  // Rebound Physics
  LAUNCH_IMPULSE: 540,
  BUMPER_RESTITUTION: 0.92
};

window.Granary.GAME_STATE = {
  status: "MENU", // "MENU" | "ACTIVE" | "WON" | "LOST"
  currentLevel: 1,
  timeRemaining: null,
  loseReason: "",
  grainLoad: 100,
  arraysLocked: 0,
  totalArrays: 0,
  keys: {},
  mouse: { x: 480, y: 270, down: false }
};
