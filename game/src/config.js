// Central constants, palette, physics tuning, driver roster, and item definitions.

export const VIEW = Object.freeze({
  width: 1280,
  height: 720,
});

export const WORLD = Object.freeze({
  width: 2600,
  height: 1700,
});

export const STEP = 1 / 60;
export const TOTAL_LAPS = 3;

export const TRACK = Object.freeze({
  width: 132,
  halfWidth: 66,
  curbWidth: 10,
  kartMargin: 18,
  samples: 900,
});

export const PHYSICS = Object.freeze({
  accel: 310,
  brake: 380,
  reverseMax: 80,
  drag: 1.08,
  baseTopSpeed: 278,
  boostSpeedBonus: 125,
  tideSpeedBonus: 88,
  splashSpeedScale: 0.62,
  steerSpeed: 205,
  steerReturn: 0.88,
  cornerPenalty: 0.36,
  contactPush: 26,
  contactSpeedLoss: 0.84,
  countdownStep: 0.9,
});

export const PALETTE = Object.freeze({
  skyTop: '#0b192c',
  skyMid: '#122b44',
  waterDeep: '#0e2d3f',
  waterMid: '#143d52',
  waterGlint: '#f7b955',
  sandWarm: '#2a3b47',
  quayStone: '#384654',
  boardBase: '#c67d4b',
  boardLight: '#d8935d',
  boardDark: '#9e5d34',
  boardSeam: '#754122',
  curbRed: '#e25444',
  curbCream: '#f6ebd8',
  cream: '#fbf3e4',
  creamSoft: '#e8dcc7',
  gold: '#f6b945',
  amber: '#ff9636',
  coral: '#eb5e4b',
  mint: '#5ec99b',
  marigold: '#f3b73f',
  violet: '#9474d6',
  cyan: '#4be2d4',
  ink: '#152232',
  inkSoft: '#22354a',
  panelBg: 'rgba(13, 29, 46, 0.88)',
  panelBorder: '#f6ebd8',
});

export const DRIVERS = Object.freeze([
  Object.freeze({
    id: 'pip',
    name: 'PIP',
    title: 'Mouse Mechanic',
    color: PALETTE.coral,
    trim: '#fbd8d0',
    accent: '#f6b945',
    isPlayer: true,
    preferredLine: 0,
    aiSpeedFactor: 1.0,
  }),
  Object.freeze({
    id: 'moss',
    name: 'MOSS',
    title: 'Calm Turtle',
    color: PALETTE.mint,
    trim: '#d6f5e6',
    accent: '#e25444',
    isPlayer: false,
    preferredLine: -18,
    aiSpeedFactor: 0.93,
  }),
  Object.freeze({
    id: 'sol',
    name: 'SOL',
    title: 'Cheerful Cat',
    color: PALETTE.marigold,
    trim: '#fff0c7',
    accent: '#eb5e4b',
    isPlayer: false,
    preferredLine: 18,
    aiSpeedFactor: 0.945,
  }),
  Object.freeze({
    id: 'nyx',
    name: 'NYX',
    title: 'Scholarly Owl',
    color: PALETTE.violet,
    trim: '#e4dbf8',
    accent: '#f6b945',
    isPlayer: false,
    preferredLine: -6,
    aiSpeedFactor: 0.925,
  }),
]);

export const ITEM_KINDS = Object.freeze({
  BOOST: 'boost',
  SHIELD: 'shield',
  SPLASH: 'splash',
});

export const ITEM_META = Object.freeze({
  [ITEM_KINDS.BOOST]: Object.freeze({
    id: ITEM_KINDS.BOOST,
    name: 'Pepper Boost',
    duration: 3.0,
    color: '#ff6f3c',
  }),
  [ITEM_KINDS.SHIELD]: Object.freeze({
    id: ITEM_KINDS.SHIELD,
    name: 'Moon Shield',
    duration: 3.5,
    color: '#9ee8ff',
  }),
  [ITEM_KINDS.SPLASH]: Object.freeze({
    id: ITEM_KINDS.SPLASH,
    name: 'Splash Pop',
    duration: 1.2,
    range: 420,
    color: '#ff5eb8',
  }),
});

export const ITEM_LIST = Object.freeze([
  ITEM_KINDS.BOOST,
  ITEM_KINDS.SHIELD,
  ITEM_KINDS.SPLASH,
]);
