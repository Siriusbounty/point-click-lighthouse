// Boot and the one loop: the world advances in fixed 1/60 s steps, and the renderer paints
// the 1280x480 stage scaled to the window. The game moves between three screens: title,
// play and win.
//
// ?seed=N fixes the stars and the sea. ?shot=cliff|lamp|lit|win (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.
import { H, STEP, W } from './config.js';
import { createRandom } from './random.js';
import { CLIFF_HOTSPOTS, LAMP_HOTSPOTS } from './config.js';
import { createWorld, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function runShot(name) {
  const scene = stageShot(name, world, CLIFF_HOTSPOTS, LAMP_HOTSPOTS);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, world);
  window.__world = world;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (world.state.screen === SCREEN_PLAY || world.state.screen === SCREEN_WIN) {
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
        if (world.state.screen === SCREEN_WIN) break;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, now / 1000);
    if (world.state.screen === SCREEN_WIN && !frame.announcedWin) {
      frame.announcedWin = true;
      announce(`The light is lit. Dawn breaks. ${world.state.steps} steps.`);
    }
    if (world.state.screen === 'fail' && !frame.announcedFail) {
      frame.announcedFail = true;
      announce('The dawn came too soon. The light never lit. Click anywhere to try again.');
    }
    if (world.state.screen === SCREEN_TITLE) {
      frame.announcedWin = false;
      frame.announcedFail = false;
    }
  }

  announce('The Gull Who Lit the Dawn. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
