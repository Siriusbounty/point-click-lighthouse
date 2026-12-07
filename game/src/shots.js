// The screenshot scenes behind ?shot=cliff|lamp|lit|win. Each one plays the real rules
// forward from a fresh world — the same clicks a player makes, in the same order — so the
// frame is what a short game really looks like, and the same seed always gives the same
// frame. A fixed time freezes the beam, the sparkles and the sea.
import { SCREEN_PLAY, SCREEN_WIN } from './world.js';

const FIXED_TIME = 1.0;

/** Click the centre of a hotspot by id, in the current scene. */
function clickHotspot(world, id, sceneHotspots) {
  const hot = sceneHotspots.find((h) => h.id === id);
  if (!hot) throw new Error(`no hotspot ${id}`);
  world.clickAt(hot.x + hot.w / 2, hot.y + hot.h / 2);
}

/** Click an inventory slot holding `itemId`. */
function clickInventory(world, itemId) {
  const slot = world.state.inventory.indexOf(itemId);
  if (slot < 0) throw new Error(`no inventory item ${itemId}`);
  world.clickAt(24 + slot * 92 + 38, 428 + 33);
}

function startGame(world) {
  world.clickAt(640, 200);
  if (world.state.screen !== SCREEN_PLAY) throw new Error('game did not start');
}

/**
 * Set `world` to the named scene and return the frame to draw: the screen, the fixed
 * time, and the dialogue that must be showing.
 */
export function stageShot(name, world, cliffHotspots, lampHotspots) {
  world.reset();
  const f = world.state.flags;
  if (name === 'cliff') {
    startGame(world);
    clickHotspot(world, 'hook', cliffHotspots);
    clickHotspot(world, 'shed', cliffHotspots);
    clickHotspot(world, 'keeper', cliffHotspots);
    world.state.hover = 'door';
    world.state.mouse = { x: 944, y: 330 };
    return { screen: SCREEN_PLAY, time: FIXED_TIME };
  }
  if (name === 'lamp') {
    startGame(world);
    clickHotspot(world, 'hook', cliffHotspots);
    clickHotspot(world, 'shed', cliffHotspots);
    clickHotspot(world, 'gull', cliffHotspots);
    clickInventory(world, 'key');
    clickHotspot(world, 'door', cliffHotspots);
    clickHotspot(world, 'door', cliffHotspots);
    clickHotspot(world, 'matches', lampHotspots);
    world.state.hover = 'lens';
    world.state.mouse = { x: 650, y: 180 };
    return { screen: SCREEN_PLAY, time: FIXED_TIME };
  }
  if (name === 'lit') {
    startGame(world);
    clickHotspot(world, 'hook', cliffHotspots);
    clickHotspot(world, 'shed', cliffHotspots);
    clickHotspot(world, 'gull', cliffHotspots);
    clickInventory(world, 'key');
    clickHotspot(world, 'door', cliffHotspots);
    clickHotspot(world, 'door', cliffHotspots);
    clickHotspot(world, 'matches', lampHotspots);
    clickInventory(world, 'cloth');
    clickHotspot(world, 'lens', lampHotspots);
    clickInventory(world, 'oil');
    clickHotspot(world, 'tank', lampHotspots);
    clickInventory(world, 'matches');
    clickHotspot(world, 'burner', lampHotspots);
    if (!f.lampLit) throw new Error('lamp did not light in the lit scene');
    // Step back outside to see the beam sweep the sea, and hear the keeper's line.
    clickHotspot(world, 'stairs', lampHotspots);
    clickHotspot(world, 'keeper', cliffHotspots);
    world.state.dawn = 0.45;
    world.state.beamAngle = 0.35;
    world.state.hover = null;
    return { screen: SCREEN_PLAY, time: FIXED_TIME };
  }
  if (name === 'win') {
    startGame(world);
    clickHotspot(world, 'hook', cliffHotspots);
    clickHotspot(world, 'shed', cliffHotspots);
    clickHotspot(world, 'gull', cliffHotspots);
    clickInventory(world, 'key');
    clickHotspot(world, 'door', cliffHotspots);
    clickHotspot(world, 'door', cliffHotspots);
    clickHotspot(world, 'matches', lampHotspots);
    clickInventory(world, 'cloth');
    clickHotspot(world, 'lens', lampHotspots);
    clickInventory(world, 'oil');
    clickHotspot(world, 'tank', lampHotspots);
    clickInventory(world, 'matches');
    clickHotspot(world, 'burner', lampHotspots);
    world.state.dawn = 1;
    world.state.elapsed = 247;
    world.state.screen = SCREEN_WIN;
    return { screen: SCREEN_WIN, time: FIXED_TIME };
  }
  return { screen: SCREEN_PLAY, time: FIXED_TIME };
}
