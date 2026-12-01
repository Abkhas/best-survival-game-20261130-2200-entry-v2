// GREYMAW v2 — input.js. Keyboard + mouse for the live game. WASD moves
// Ash, E gathers the nearest node, F feeds the fire (1 wood -> +3m),
// 1-9 crafts from the recipe list, Space swings the spear. Every action
// answers at once: a pickup popup, a damage number, a HUD update.
export function bindInput(state, onAction) {
  const keys = new Set();
  const handlers = {
    KeyW: () => onAction('move', { dx: 0, dz: -1 }),
    KeyS: () => onAction('move', { dx: 0, dz: 1 }),
    KeyA: () => onAction('move', { dx: -1, dz: 0 }),
    KeyD: () => onAction('move', { dx: 1, dz: 0 }),
    KeyE: () => onAction('gather'),
    KeyF: () => onAction('feed'),
    Space: () => onAction('swing'),
  };
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    if (handlers[e.code]) { e.preventDefault(); handlers[e.code](); }
    if (/^Digit[1-9]$/.test(e.code)) onAction('craft', { slot: Number(e.code.slice(5)) });
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('mousedown', (e) => {
    if (e.button === 0) onAction('swing');
    if (e.button === 2) onAction('gather');
  });
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  return keys;
}
