// Input: the mouse (move, click) and the keyboard (Esc clears a selection, R restarts
// after the win). Stage coordinates are the canvas coordinates scaled back to 1280x480.
import { H, W } from './config.js';

/** The keys the game answers to. */
export const KEY_RESTART = 'r';
export const KEY_DESELECT = 'Escape';

export function createInput(canvas, world) {
  let mouse = { x: 0, y: 0 };

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    const ox = (rect.width - W * scale) / 2;
    const oy = (rect.height - H * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function updateHover(point) {
    mouse = point;
    world.state.mouse = point;
    if (world.state.screen !== 'play') {
      world.state.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    const hot = world.hotspotAt(point.x, point.y);
    world.state.hover = hot ? hot.id : null;
    canvas.style.cursor = hot || point.y >= 428 ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => updateHover(toStage(event)));
  canvas.addEventListener('click', (event) => {
    const point = toStage(event);
    updateHover(point);
    if (world.state.screen === 'win' || world.state.screen === 'fail') {
      world.reset();
      return;
    }
    world.clickAt(point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === KEY_DESELECT) world.state.selected = null;
    if ((event.key === KEY_RESTART || event.key === 'R') && (world.state.screen === 'win' || world.state.screen === 'fail')) world.reset();
    if (event.key === ' ' && world.state.screen === 'title') world.clickAt(W / 2, 200);
  });
  return { mouse: () => mouse };
}
