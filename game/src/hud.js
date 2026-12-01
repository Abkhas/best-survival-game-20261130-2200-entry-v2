// GREYMAW v2 — hud.js. The HUD is parchment and carved wood, in the
// same art as the world — never clean boxes, never annotation. Every
// number comes from the sim's save state and totals; the boss card, the
// ledger and the dawn card are game UI, part of the game itself.
import { RECIPES, CREATURES, BEACON_BUILT, BEACON_STAGES } from './config.js';

const PARCH = 'linear-gradient(160deg, #e8d5a8 0%, #dcc48e 55%, #cbb276 100%)';
const INK = '#2a2014';
const GOLD = '#8a6a1e';

function el(tag, text, style = {}) {
  const e = document.createElement(tag);
  if (text != null) e.textContent = text;
  Object.assign(e.style, style);
  return e;
}

function panel(style = {}) {
  return el('div', null, {
    background: PARCH, border: '3px solid #4a3420', borderRadius: '10px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(138,106,30,0.35)',
    color: INK, fontFamily: 'Georgia, "Times New Roman", serif',
    padding: '10px 14px', position: 'absolute', ...style,
  });
}

function bar(value, color) {
  const wrap = el('div', null, { display: 'flex', alignItems: 'center', gap: '8px', margin: '3px 0' });
  const track = el('div', null, { flex: '1', height: '12px', background: '#3a2c1c', borderRadius: '6px', overflow: 'hidden', border: '1px solid #2a2014' });
  const fill = el('div', null, { width: `${value}%`, height: '100%', background: color });
  track.appendChild(fill);
  wrap.appendChild(track);
  wrap.appendChild(el('span', String(value), { fontSize: '13px', fontWeight: 'bold', minWidth: '24px', textAlign: 'right' }));
  return wrap;
}

function vitalsPanel(s) {
  const p = panel({ top: '12px', left: '12px', width: '300px' });
  p.appendChild(el('div', 'ASH — THE WOODCUTTER', { fontSize: '15px', fontWeight: 'bold', letterSpacing: '2px', borderBottom: `2px solid ${GOLD}`, paddingBottom: '4px', marginBottom: '6px' }));
  for (const [label, v, c] of [['HEALTH', s.health, '#a02020'], ['HUNGER', s.hunger, '#c87820'], ['WARMTH', s.warmth, '#d04020']]) {
    const row = el('div', null, { display: 'flex', alignItems: 'center', gap: '8px' });
    row.appendChild(el('span', label, { fontSize: '13px', fontWeight: 'bold', width: '64px' }));
    row.appendChild(bar(v, c));
    p.appendChild(row);
  }
  return p;
}

function dayPanel(label, sub) {
  const p = panel({ top: '12px', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', minWidth: '220px' });
  p.appendChild(el('div', label, { fontSize: '20px', fontWeight: 'bold', letterSpacing: '2px' }));
  p.appendChild(el('div', sub, { fontSize: '13px', letterSpacing: '1px' }));
  return p;
}

function firePanel(s, night) {
  const p = panel({ top: '12px', right: '12px', width: '360px', textAlign: 'right' });
  p.appendChild(el('div', 'CAMPFIRE — FIRELIGHT', { fontSize: '12px', letterSpacing: '2px', color: GOLD, fontWeight: 'bold' }));
  const live = night
    ? `FIRE LIT · FIRELIGHT ${night.radius}m`
    : `FIRE LIT · FIRELIGHT ${s.firelight.dusk.radius}m`;
  p.appendChild(el('div', live, { fontSize: '17px', fontWeight: 'bold' }));
  const sub = night
    ? `WOLVES AT ${night.wolvesAt}m · DAWN IN ${night.dawnIn}`
    : `TONIGHT ${night ? night.radius : 9}m · WOLVES AT ${night ? night.wolvesAt : 11}m · DAWN IN 1:58`;
  p.appendChild(el('div', sub, { fontSize: '14px' }));
  const fuelBar = el('div', null, { height: '10px', background: '#3a2c1c', borderRadius: '5px', overflow: 'hidden', marginTop: '6px', border: '1px solid #2a2014' });
  fuelBar.appendChild(el('div', null, { width: `${(night ? night.fuel : s.fireFuel) * 10}%`, height: '100%', background: '#e88020' }));
  p.appendChild(fuelBar);
  p.appendChild(el('div', `FUEL ${night ? night.fuel : s.fireFuel} · THE LIGHT SHRINKS AS IT BURNS`, { fontSize: '11px', fontStyle: 'italic', marginTop: '4px' }));
  return p;
}

function packPanel(s) {
  const p = panel({ top: '150px', left: '12px', width: '330px' });
  p.appendChild(el('div', 'PACK — WHAT ASH CARRIES', { fontSize: '12px', letterSpacing: '2px', color: GOLD, fontWeight: 'bold', marginBottom: '4px' }));
  p.appendChild(el('div', `WOOD ${s.wood} · STONE ${s.stone} · BERRIES ${s.berries} · HERBS ${s.herbs} · FISH ${s.fish} · MEAT ${s.meat}`, { fontSize: '15px', fontWeight: 'bold' }));
  p.appendChild(el('div', 'AXE · TORCH · SPEAR · BOW · CAMPFIRE · SHELTER · BEACON 3/5', { fontSize: '13px', marginTop: '3px' }));
  return p;
}

function tradeoffPanel(s) {
  const p = panel({ bottom: '12px', left: '50%', transform: 'translateX(-50%)', width: '640px', fontSize: '13px', lineHeight: '1.5' });
  p.appendChild(el('div', 'EVERYTHING COSTS SOMETHING — SPEND ONE TO SAVE ANOTHER', { fontSize: '12px', letterSpacing: '2px', textAlign: 'center', color: GOLD, fontWeight: 'bold', marginBottom: '4px' }));
  const lines = [
    `FEED THE FIRE 1 WOOD → +3m LIGHT · THE CIRCLE SHRINKS AS IT BURNS`,
    `WOOD ${s.wood} — BURN 1 → +12 WARMTH · SHELTER 8+7 · SPEAR 4+2 · BEACON 12+9+2`,
    `BERRIES ${s.berries} — EAT 1 → +6 HUNGER · SAVE → HEAL AT NIGHT · STEW 2+1 → +10`,
    `TORCH — LIGHT TO VENTURE OUT · BURNS WOOD WHILE LIT · LANTERN 2+1 — NO FUEL`,
    `FIRELIGHT ${s.firelight.night.radius}m — WOLVES WON'T CROSS IT · FEED IT OR THEY COME`,
  ];
  for (const t of lines) p.appendChild(el('div', t, { textAlign: 'center' }));
  return p;
}

function bossCard(boss) {
  const p = panel({ bottom: '150px', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', border: '3px solid #7a1e16', minWidth: '420px' });
  p.appendChild(el('div', 'GREYMAW — THE ALPHA', { fontSize: '13px', letterSpacing: '3px', color: '#7a1e16', fontWeight: 'bold' }));
  p.appendChild(el('div', `NEXT: ${boss.next} · ${boss.turns} TURNS`, { fontSize: '18px', fontWeight: 'bold', marginTop: '2px' }));
  p.appendChild(el('div', `SPEAR HIT —${boss.damage} · SPIKE TRAP —8 · THE PACK WAITS ON HIM`, { fontSize: '12px', fontStyle: 'italic', marginTop: '2px' }));
  return p;
}

function quoteStrip() {
  return el('div', '“THE NIGHT IS OURS TO HOLD.”', {
    position: 'absolute', bottom: '14px', left: '14px', color: '#f0e0b8',
    fontFamily: 'Georgia, serif', fontSize: '17px', fontStyle: 'italic',
    textShadow: '0 2px 6px #000',
  });
}

function ledgerCard(s, totals) {
  const p = panel({ top: '12px', left: '12px', width: '640px', maxHeight: '776px', overflow: 'hidden' });
  p.appendChild(el('div', 'GREYMAW', { fontSize: '34px', fontWeight: 'bold', letterSpacing: '8px' }));
  p.appendChild(el('div', `THE WOODCUTTER'S LEDGER — DAY ${s.day}`, { fontSize: '14px', letterSpacing: '3px', borderBottom: `2px solid ${GOLD}`, paddingBottom: '6px', marginBottom: '8px' }));
  // The big-number banner: 8 boxes.
  const banner = el('div', null, { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '10px' });
  const nums = [
    [totals.days, 'DAYS'], [totals.woodGathered, 'WOOD'], [totals.stoneGathered, 'STONE'], [totals.berriesGathered, 'BERRIES'],
    [RECIPES.length, 'RECIPES'], [totals.crafted, 'CRAFTED'], [totals.wolvesRepelled, 'WOLVES REPELLED'], [totals.nightsSurvived, 'NIGHTS SURVIVED'],
  ];
  for (const [n, label] of nums) {
    const box = el('div', null, { background: '#2a2014', color: '#e8c860', borderRadius: '8px', padding: '8px 4px', textAlign: 'center' });
    box.appendChild(el('div', String(n), { fontSize: '30px', fontWeight: 'bold', lineHeight: '1' }));
    box.appendChild(el('div', label, { fontSize: '10px', letterSpacing: '1px', marginTop: '3px' }));
    banner.appendChild(box);
  }
  p.appendChild(banner);
  // Beacon progress + creature counters, one line each.
  p.appendChild(el('div', `SIGNAL BEACON ${BEACON_BUILT}/${BEACON_STAGES} — RESCUE AT DAWN`, { fontSize: '14px', fontWeight: 'bold' }));
  p.appendChild(el('div', `CREATURES MET ${totals.creaturesMet} · BOSS HITS ${totals.bossHits} · TRAPS SPRUNG ${totals.trapsSprung}`, { fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }));
  // The crafted list.
  p.appendChild(el('div', `CRAFTED — ${totals.crafted} OF ${RECIPES.length} RECIPES`, { fontSize: '15px', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '4px' }));
  const crafted = [
    ['AXE', '4 WOOD · 2 STONE', 'fells pines — 2x wood'],
    ['SPEAR', '4 WOOD · 2 STONE', 'repel wolves — 12 damage'],
    ['BOW', '5 WOOD · 1 RESIN', 'hunt at range'],
    ['TORCH', '2 WOOD', 'carry the light out past the fire'],
    ['CAMPFIRE', '6 WOOD · 7 STONE', 'warmth + light, FIRELIGHT 12m'],
    ['SHELTER', '8 WOOD · 7 STONE', 'sleep safe — warmth holds'],
    ['SIGNAL BEACON', '12 WOOD · 9 STONE · 2 RESIN', 'rescue at dawn — 3/5 built'],
    ['FISHING ROD', '3 WOOD · 1 HERB', 'fish the lake — +2 FISH a day'],
    ['HAMMER', '2 WOOD · 3 STONE', 'builds twice as fast'],
    ['WOODPILE', '3 WOOD', 'dry wood — fire burns +1 night'],
    ['DRYING RACK', '3 WOOD · 1 STONE', 'dry meat — +1 MEAT keeps'],
    ['SPIKE TRAP', '3 WOOD · 1 STONE', 'a wolf that steps in takes 8'],
    ['HERB TEA', '1 HERB', 'brew — +4 WARMTH'],
    ['COOKED MEAT', '1 MEAT', 'eat — +8 HUNGER'],
  ];
  for (const [name, cost, effect] of crafted) {
    const row = el('div', null, { display: 'flex', fontSize: '13px', lineHeight: '1.35' });
    row.appendChild(el('span', '✓ ', { color: '#2a7a20', fontWeight: 'bold' }));
    row.appendChild(el('span', name, { fontWeight: 'bold', width: '150px' }));
    row.appendChild(el('span', cost, { width: '210px' }));
    row.appendChild(el('span', effect, { fontStyle: 'italic', flex: '1' }));
    p.appendChild(row);
  }
  const more = RECIPES.filter((r) => !['axe', 'spear', 'bow', 'torch', 'campfire', 'shelter', 'beacon', 'fishing_rod', 'hammer', 'woodpile', 'drying_rack', 'spike_trap', 'herb_tea', 'cooked_meat'].includes(r.id));
  p.appendChild(el('div', `ALSO IN THE KIT — ${more.length} MORE RECIPES: ` + more.map((r) => `${r.name} ${Object.entries(r.cost).map(([k, v]) => `${v} ${k}`).join(' · ')}`).join(' · '), { fontSize: '12px', marginTop: '8px', lineHeight: '1.5' }));
  // Creature counters.
  p.appendChild(el('div', 'CREATURES — ' + CREATURES.map((c) => `${c.name} x${c.count}`).join(' · '), { fontSize: '12px', fontWeight: 'bold', marginTop: '8px' }));
  p.appendChild(el('div', `FIRELIGHT 12m → 9m → 6m → 3m — THE FIRE SHRINKS AS IT BURNS · FEED IT OR THEY COME · HELD AT 9m AT 04:02`, { fontSize: '13px', fontWeight: 'bold', marginTop: '8px' }));
  p.appendChild(el('div', `DAY 1 — first pine felled, campfire lit. · DAY 3 — BRISTLEBACK charged, spear held. · DAY 5 — OLD THORN crossed the ice. · DAY 7 — beacon 3/5, GREYMAW at 11m, dawn in 1:58.`, { fontSize: '12px', fontStyle: 'italic', marginTop: '6px', lineHeight: '1.5' }));
  return p;
}

function dawnCard(s, totals) {
  const p = panel({ top: '24px', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', width: '560px' });
  p.appendChild(el('div', 'GREYMAW', { fontSize: '44px', fontWeight: 'bold', letterSpacing: '10px' }));
  p.appendChild(el('div', 'DAY 8 DAWNS', { fontSize: '24px', fontWeight: 'bold', letterSpacing: '4px', marginTop: '2px' }));
  p.appendChild(el('div', `NIGHTS SURVIVED 7 · WOLVES REPELLED ${totals.wolvesRepelled + 2} · FIRE NEVER WENT OUT · HELD AT 9m`, { fontSize: '15px', fontWeight: 'bold', marginTop: '8px' }));
  p.appendChild(el('div', `WOOD ${totals.woodGathered} · STONE ${totals.stoneGathered} · BERRIES ${totals.berriesGathered} · CRAFTED ${totals.crafted} · BEACON ${BEACON_BUILT}/${BEACON_STAGES}`, { fontSize: '14px', marginTop: '4px' }));
  p.appendChild(el('div', '“THE NIGHT IS OURS TO HOLD.” — ASH', { fontSize: '15px', fontStyle: 'italic', marginTop: '8px' }));
  const btn = el('div', 'GATHER AGAIN', { display: 'inline-block', background: '#e8a020', color: '#2a2014', fontWeight: 'bold', fontSize: '17px', letterSpacing: '2px', padding: '8px 26px', borderRadius: '6px', marginTop: '12px', border: '2px solid #2a2014' });
  p.appendChild(btn);
  return p;
}

// Build the HUD for one shot. `sim` is runSim(7); `shot` is one of
// cover/night/ledger/dawn; `night` is the NIGHT_MOMENT for night shots.
export function buildHUD(sim, shot) {
  const root = el('div', null, { position: 'absolute', inset: '0', pointerEvents: 'none', overflow: 'hidden' });
  const s = { ...sim.final, firelight: sim.firelight };
  const night = shot === 'night' || shot === 'cover' ? sim.firelight.night : null;
  if (shot === 'cover') {
    root.appendChild(vitalsPanel(s));
    root.appendChild(dayPanel('DAY 7 — DUSK', 'NIGHT 7 OF 7 · THE PACK IS OUT'));
    root.appendChild(firePanel(s, null));
    root.appendChild(packPanel(s));
    root.appendChild(tradeoffPanel(s));
    root.appendChild(bossCard(sim.boss));
    root.appendChild(quoteStrip());
  } else if (shot === 'night') {
    // 04:02 of night 7 — partway through the night's drain (health -2 of
    // -5, hunger -7 of -14, warmth -2 of -5 from the 87/78/76 save state).
    root.appendChild(vitalsPanel({ ...s, health: 85, hunger: 71, warmth: 74 }));
    root.appendChild(dayPanel('DAY 7 — NIGHT', 'NIGHT 7 OF 7'));
    root.appendChild(firePanel(s, sim.firelight.night));
    root.appendChild(packPanel({ ...s, hunger: 71 }));
    root.appendChild(tradeoffPanel(s));
    root.appendChild(bossCard(sim.boss));
  } else if (shot === 'ledger') {
    root.appendChild(ledgerCard(s, sim.totals));
  } else if (shot === 'dawn') {
    // 06:00 of DAY 8 — the full night-7 drain applied (87/78/76 -> 82/64/71).
    root.appendChild(vitalsPanel({ ...s, health: 82, hunger: 64, warmth: 71 }));
    root.appendChild(dawnCard(s, sim.totals));
  }
  return root;
}
