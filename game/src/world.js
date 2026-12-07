// The world: two scenes, four inventory objects, and the night's puzzle chain —
// brass key, oil, lens cloth, matches — from a dark cliff to a lit lamp and the dawn.
// Every click goes through here, so the screenshots stage real play, not a mock-up.
import { CLIFF_HOTSPOTS, ITEMS, LAMP_HOTSPOTS } from './config.js';
import { gullLine, keeperLine, lampRoomLine, lookLine } from './dialogue.js';

export const SCENE_CLIFF = 'cliff';
export const SCENE_LAMP = 'lamp';
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_FAIL = 'fail';

/** Seconds from lighting the lamp until the dawn breaks and the game is won. */
const DAWN_SECONDS = 4;

/** Seconds of night the player gets: if the lamp is still dark when the clock runs
 * out, the dawn arrives unlit and the night is lost. */
export const NIGHT_SECONDS = 300;

/** Fresh state: an unlit lighthouse, an empty strip, and a keeper waiting on the cliff. */
export function freshState() {
  return {
    scene: SCENE_CLIFF,
    screen: SCREEN_TITLE,
    inventory: [],
    selected: null,
    hover: null,
    flags: {
      keyTaken: false,
      oilTaken: false,
      clothTaken: false,
      matchesTaken: false,
      doorUnlocked: false,
      lensClean: false,
      oilFilled: false,
      lampLit: false,
      talkedKeeper: false,
      talkedGull: false,
      enteredLamp: false,
    },
    dialogue: null,
    steps: 0,
    elapsed: 0,
    dawn: 0,
    beamAngle: -0.5,
    log: [],
  };
}

export function createWorld(random) {
  const state = freshState();
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: random() * 1280, y: random() * 240, r: 0.5 + random() * 1.3, tw: random() * 6.28 });
  }
  const waves = [];
  for (let i = 0; i < 26; i += 1) {
    waves.push({ x: random() * 1280, y: 348 + random() * 76, len: 30 + random() * 90, ph: random() * 6.28 });
  }
  state.stars = stars;
  state.waves = waves;

  function say(speaker, text) {
    state.dialogue = { speaker, text };
    state.log.push(`${speaker ? `${speaker}: ` : ''}${text}`);
  }

  function take(itemId, text) {
    state.inventory.push(itemId);
    state.steps += 1;
    say('', text);
  }

  function useFails(itemId, where) {
    say('', `The ${ITEMS[itemId].name.toLowerCase()} does not belong ${where}.`);
  }

  /** The hotspot under a stage point, or null. The strip and the dialogue bar are not hotspots. */
  function hotspotAt(x, y) {
    const list = state.scene === SCENE_CLIFF ? CLIFF_HOTSPOTS : LAMP_HOTSPOTS;
    for (const h of list) {
      if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
    }
    return null;
  }

  /** Use the selected inventory object on a hotspot; returns true when it did something. */
  function useItem(itemId, hot) {
    const f = state.flags;
    if (state.scene === SCENE_CLIFF && hot.id === 'door') {
      if (!f.doorUnlocked) {
        if (itemId === 'key') {
          f.doorUnlocked = true;
          state.steps += 1;
          state.selected = null;
          say('Elias', 'There — the old lock turns like it remembers you. Up the stairs, then. Mind the lens.');
          return true;
        }
        useFails(itemId, 'on that door');
        return true;
      }
      // Already unlocked: the key has done its work, so walk straight through.
      state.selected = null;
      act(hot);
      return true;
    }
    if (state.scene === SCENE_LAMP && hot.id === 'lens') {
      if (itemId === 'cloth' && !f.lensClean) {
        f.lensClean = true;
        state.steps += 1;
        state.selected = null;
        say('', 'The cloth comes away grey with salt. Under it, the glass is clear as new ice.');
        return true;
      }
      if (itemId === 'cloth' && f.lensClean) say('', 'The lens is already clear. No need to polish a mirror.');
      else useFails(itemId, 'on the lens');
      return true;
    }
    if (state.scene === SCENE_LAMP && hot.id === 'tank') {
      if (itemId === 'oil' && !f.oilFilled) {
        f.oilFilled = true;
        state.steps += 1;
        state.selected = null;
        say('', 'Oil glugs into the tank, dark and slow. Full to the mark — enough for the whole night.');
        return true;
      }
      if (itemId === 'oil' && f.oilFilled) say('', 'The tank is full already. Save the rest for the next keeper.');
      else useFails(itemId, 'in the tank');
      return true;
    }
    if (state.scene === SCENE_LAMP && hot.id === 'burner') {
      if (itemId === 'matches' && !f.lampLit) {
        if (!f.lensClean) { say('Elias', 'Not yet — the lens is still filmed. A dirty lens lies to the sea.'); return true; }
        if (!f.oilFilled) { say('Elias', 'Not yet — the tank is dry. A match without oil is just a wish.'); return true; }
        f.lampLit = true;
        state.steps += 1;
        state.selected = null;
        say('Mira', 'There! There she is! Light her, light her — the whole black sea is watching!');
        return true;
      }
      if (itemId === 'matches' && f.lampLit) say('', 'She is lit already. Let her burn.');
      else useFails(itemId, 'on the burner');
      return true;
    }
    useFails(itemId, 'there');
    return true;
  }

  /** Click a hotspot with nothing selected: take, talk, look, or walk through a door. */
  function act(hot) {
    const f = state.flags;
    if (state.scene === SCENE_CLIFF) {
      if (hot.id === 'hook') {
        if (!f.keyTaken) { f.keyTaken = true; take('key', 'The brass key — still warm from the hook by the door. It has opened this lamp room forty years.'); }
        else say('', 'The hook is empty now. The key is in your pocket, where it belongs.');
        return;
      }
      if (hot.id === 'shed') {
        if (!f.oilTaken) { f.oilTaken = true; take('oil', 'The oil can — heavy, and the oil inside still good. The shed smells of rope and rain.'); }
        else say('', 'The shed is empty but for cobwebs and one patient spider.');
        return;
      }
      if (hot.id === 'door') {
        if (!f.doorUnlocked) { say('Elias', 'Locked, and has been since the storm of \'87. The brass key on the hook fits her — it always has.'); return; }
        state.scene = SCENE_LAMP;
        state.selected = null;
        state.steps += 1;
        if (!f.enteredLamp) { f.enteredLamp = true; say('Elias', lampRoomLine(f)); }
        else say('', 'Up the iron stairs, into the smell of oil and salt.');
        return;
      }
      if (hot.id === 'gull') {
        if (!f.clothTaken) { f.clothTaken = true; f.talkedGull = true; take('cloth', gullLine(f)); }
        else { f.talkedGull = true; state.steps += 1; say('Mira', gullLine(f)); }
        return;
      }
      if (hot.id === 'keeper') {
        f.talkedKeeper = true;
        state.steps += 1;
        say('Elias', keeperLine(f));
        return;
      }
      say('', lookLine(hot.id));
      return;
    }
    // Lamp room.
    if (hot.id === 'lens') {
      say('', f.lensClean ? 'The lens is clear as new glass — every prism catching the dark.' : 'The great lens is filmed white with salt. No light could shine honest through that.');
      return;
    }
    if (hot.id === 'tank') {
      say('', f.oilFilled ? 'The tank is full to the mark, oil dark as treacle.' : 'The oil tank is bone dry. A lamp with no oil is a lighthouse with no light.');
      return;
    }
    if (hot.id === 'burner') {
      if (f.lampLit) { say('', 'The burner hisses softly, the flame steady and gold.'); return; }
      if (!f.lensClean) { say('Elias', 'Clean the lens first. A dirty lens lies to the sea.'); return; }
      if (!f.oilFilled) { say('Elias', 'Fill the tank first. A match without oil is just a wish.'); return; }
      say('Elias', 'Lens clear, tank full. Strike a match and light her — like you mean it.');
      return;
    }
    if (hot.id === 'matches') {
      if (!f.matchesTaken) { f.matchesTaken = true; take('matches', 'A box of matches, dry as a bone. One box — strike once, strike true.'); }
      else say('', 'The matchbox is empty now. The matches are in your pocket.');
      return;
    }
    if (hot.id === 'stairs') {
      state.scene = SCENE_CLIFF;
      state.selected = null;
      state.steps += 1;
      say('', 'Down the iron stairs, back to the wind and the gulls.');
      return;
    }
    say('', lookLine(hot.id));
  }

  /** One click at a stage point: the strip, a hotspot, or open scene. */
  function clickAt(x, y) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      say('Elias', keeperLine(state.flags));
      return 'start';
    }
    if (state.screen === SCREEN_WIN) return 'win';
    if (state.screen === SCREEN_FAIL) {
      reset();
      return 'fail';
    }
    if (y >= 428) {
      const slot = Math.floor((x - 24) / 92);
      if (slot >= 0 && slot < 4 && state.inventory[slot]) {
        const id = state.inventory[slot];
        state.selected = state.selected === id ? null : id;
        say('', state.selected ? `${ITEMS[id].name} — ${ITEMS[id].blurb}` : 'Put away.');
      }
      return 'strip';
    }
    const hot = hotspotAt(x, y);
    if (!hot) {
      // A click on the dialogue bar (and not on a hotspot) puts the line away.
      if (state.dialogue && y >= 344 && y <= 420 && x >= 40 && x <= 820) state.dialogue = null;
      state.selected = null;
      return 'scene';
    }
    if (state.selected) useItem(state.selected, hot);
    else act(hot);
    return hot.id;
  }

  /** Advance the clock: the beam sweeps, the dawn breaks once the lamp is lit — and if
   * the night runs out with the lamp still dark, the dawn arrives unlit and the night
   * is lost. */
  function step(dt) {
    if (state.screen !== SCREEN_PLAY) return;
    state.elapsed += dt;
    if (state.flags.lampLit) {
      state.dawn = Math.min(1, state.dawn + dt / DAWN_SECONDS);
      state.beamAngle += dt * 0.5;
      if (state.dawn >= 1) {
        state.screen = SCREEN_WIN;
        say('', 'Dawn breaks over the black water — and the light is still turning.');
      }
      return;
    }
    if (state.elapsed >= NIGHT_SECONDS) {
      state.screen = SCREEN_FAIL;
      say('', 'Dawn breaks over a dark sea. The light never lit — the ships turn back.');
    }
  }

  function reset() {
    const keep = { stars: state.stars, waves: state.waves };
    Object.assign(state, freshState(), keep);
  }

  return { state, reset, hotspotAt, clickAt, step, say };
}
