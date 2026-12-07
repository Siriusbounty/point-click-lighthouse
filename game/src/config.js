// The Gull Who Lit the Dawn: constants — the logical stage, the palette, and every item and
// hotspot rectangle. The game paints a fixed 1280x480 stage and scales it to the window,
// so a screenshot at 1280x480 is the game exactly as designed.
export const W = 1280;
export const H = 480;
export const STEP = 1 / 60;

/** The inventory strip along the bottom; the scene paints above it. */
export const STRIP_Y = 428;
export const DIALOGUE_Y = 344;

/** Palette: a night coast in indigo, salt-amber and lamp-gold. */
export const PALETTE = {
  skyTop: '#0a0e2a',
  skyMid: '#241a4e',
  skyLow: '#7a3b2e',
  horizon: '#c97a3f',
  seaDeep: '#0a1a30',
  seaLight: '#16385c',
  rock: '#1c1626',
  rockLight: '#2e2440',
  grass: '#3d5a3a',
  towerWhite: '#e8ddc8',
  towerRed: '#a03a2c',
  towerShade: '#8a7a5e',
  brass: '#c9973f',
  brassLight: '#f2cd7e',
  lampGlow: '#ffd98a',
  beam: 'rgba(255, 214, 130, 0.20)',
  wood: '#4a3220',
  woodLight: '#6b4a2e',
  panel: 'rgba(10, 10, 26, 0.82)',
  panelEdge: '#c9973f',
  text: '#f2e8d0',
  dimText: '#b8a888',
  sparkle: '#ffd76a',
};

/** The four objects the keeper can carry, in the order they join the strip. */
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from the hook by the door.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Heavy. Lamp oil, still good.' },
  cloth: { id: 'cloth', name: 'Lens Cloth', blurb: 'Soft, dry, forty years kept.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'One box. Strike dry, strike once.' },
};

/** Hotspot rectangles on the cliff scene, in stage coordinates. */
export const CLIFF_HOTSPOTS = [
  { id: 'hook', label: 'Brass key', x: 978, y: 282, w: 44, h: 40, spark: [1000, 276] },
  { id: 'door', label: 'Lamp-room door', x: 908, y: 296, w: 72, h: 114, spark: [944, 288] },
  { id: 'shed', label: 'Oil shed', x: 118, y: 272, w: 150, h: 138, spark: [193, 264] },
  { id: 'gull', label: 'Ghost gull', x: 290, y: 250, w: 105, h: 80, spark: [342, 242] },
  { id: 'keeper', label: 'Elias, the keeper', x: 820, y: 270, w: 82, h: 142, spark: [860, 262] },
  { id: 'tower', label: 'The lighthouse', x: 1010, y: 40, w: 150, h: 270, spark: [1085, 60] },
  { id: 'sea', label: 'The sea', x: 0, y: 330, w: 700, h: 98, spark: [420, 380] },
];

/** Hotspot rectangles inside the lamp room, in stage coordinates. */
export const LAMP_HOTSPOTS = [
  { id: 'lens', label: 'Fresnel lens', x: 540, y: 56, w: 220, h: 234, spark: [650, 48] },
  { id: 'burner', label: 'Lamp burner', x: 590, y: 268, w: 120, h: 74, spark: [650, 262] },
  { id: 'tank', label: 'Oil tank', x: 150, y: 222, w: 150, h: 128, spark: [225, 214] },
  { id: 'matches', label: 'Box of matches', x: 902, y: 268, w: 84, h: 40, spark: [944, 260] },
  { id: 'window', label: 'Storm window', x: 60, y: 60, w: 190, h: 170, spark: [155, 52] },
  { id: 'stairs', label: 'Stairs down', x: 1060, y: 260, w: 150, h: 150, spark: [1140, 252] },
];
