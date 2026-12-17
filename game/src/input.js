// Keyboard and pointer input, mapped to named intents. No game logic here.
const MAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'dash', ShiftRight: 'dash', Space: 'dash',
  KeyE: 'steal', KeyQ: 'coin', KeyF: 'shove', KeyR: 'snuff',
  KeyP: 'pause', Escape: 'pause', KeyH: 'help', Enter: 'confirm', KeyL: 'almanac', KeyM: 'mute',
};

export function makeInput(target) {
  const held = new Set();
  const pressed = new Set();
  const pointer = { x: 0, y: 0, down: false, clicked: false };
  target.addEventListener('keydown', (ev) => {
    const intent = MAP[ev.code];
    if (!intent) return;
    ev.preventDefault();
    if (!held.has(intent)) pressed.add(intent);
    held.add(intent);
  });
  target.addEventListener('keyup', (ev) => {
    const intent = MAP[ev.code];
    if (intent) held.delete(intent);
  });
  target.addEventListener('mousemove', (ev) => {
    const r = target.getBoundingClientRect();
    pointer.x = ((ev.clientX - r.left) / r.width) * target.width;
    pointer.y = ((ev.clientY - r.top) / r.height) * target.height;
  });
  target.addEventListener('mousedown', () => {
    pointer.down = true;
    pointer.clicked = true;
  });
  target.addEventListener('mouseup', () => {
    pointer.down = false;
  });
  return {
    state: () => ({
      up: held.has('up'), down: held.has('down'), left: held.has('left'), right: held.has('right'),
      dash: held.has('dash'), steal: held.has('steal'),
    }),
    consume: (intent) => {
      const had = pressed.has(intent);
      pressed.delete(intent);
      return had;
    },
    held: (intent) => held.has(intent),
    pointer,
    endFrame: () => {
      pressed.clear();
      pointer.clicked = false;
    },
  };
}

// A scripted input for shots and the title demo: a list of pressed intents per second.
export function scriptedInput(presses) {
  const held = new Set();
  return {
    state: () => ({
      up: held.has('up'), down: held.has('down'), left: held.has('left'), right: held.has('right'),
      dash: held.has('dash'), steal: held.has('steal'),
    }),
    consume: (intent) => held.has(intent),
    held: (intent) => held.has(intent),
    pointer: { x: 0, y: 0, down: false, clicked: false },
    endFrame: () => {},
    // The shot script feeds one intent per tick.
    set: (intent, on) => (on ? held.add(intent) : held.delete(intent)),
  };
}
