// render.js — all drawing for Sproutwood Garden on one 1280x800 canvas.
// The beds are the hero: a tidy wooden top bar, a sidebar with the season
// calendar, seed shop and harvest basket, and a toolbar along the bottom.
import { CROPS, DAYS_PER_SEASON, STAGE_NAMES, cropById, growthStage, sellPrice } from './crops.js';
import { BED_COLS, BED_ROWS, seasonName, ripeCount, basketCount, basketValue, seasonBonusLine } from './state.js';

export const W = 1280;
export const H = 800;

// Bed grid geometry.
const GRID_X = 24;
const GRID_Y = 84;
const BED_W = 134;
const BED_H = 128;
const GAP = 12;

// Sidebar geometry.
const SIDE_X = 904;
const SIDE_W = 352;

export function bedRect(i) {
  const col = i % BED_COLS;
  const row = Math.floor(i / BED_COLS);
  return { x: GRID_X + col * (BED_W + GAP), y: GRID_Y + row * (BED_H + GAP), w: BED_W, h: BED_H };
}

const TOOLS = [
  { id: 'hoe', label: 'Hoe', key: '1', icon: '⛏️', hint: 'till soil' },
  { id: 'seeds', label: 'Seeds', key: '2', icon: '🌱', hint: 'plant seeds' },
  { id: 'water', label: 'Water', key: '3', icon: '💧', hint: 'water beds' },
  { id: 'harvest', label: 'Harvest', key: '4', icon: '✋', hint: 'pick ripe crops' },
];

export function toolRect(i) {
  return { x: 24 + i * 118, y: 668, w: 108, h: 52 };
}
export function endDayRect() {
  return { x: 24 + 4 * 118, y: 668, w: 150, h: 52 };
}
export function shopRowRect(i) {
  return { x: SIDE_X + 12, y: 316 + i * 46, w: SIDE_W - 24, h: 40 };
}
export function sellRect() {
  return { x: SIDE_X + 12, y: 700, w: SIDE_W - 24, h: 40 };
}

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// What did the player click? Used by input.js.
export function hitTest(g, x, y) {
  for (let i = 0; i < g.beds.length; i++) if (inside(bedRect(i), x, y)) return { kind: 'bed', index: i };
  for (let i = 0; i < TOOLS.length; i++) if (inside(toolRect(i), x, y)) return { kind: 'tool', tool: TOOLS[i].id };
  if (inside(endDayRect(), x, y)) return { kind: 'endday' };
  for (let i = 0; i < CROPS.length; i++) {
    const r = shopRowRect(i);
    if (inside(r, x, y)) {
      const buy = { x: r.x + r.w - 58, y: r.y + 5, w: 52, h: 30 };
      if (inside(buy, x, y)) return { kind: 'buy', crop: CROPS[i].id };
      return { kind: 'seed', crop: CROPS[i].id };
    }
  }
  if (inside(sellRect(), x, y)) return { kind: 'sell' };
  return { kind: 'none' };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPlant(ctx, crop, stage, cx, cy, scale) {
  const s = scale;
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // Seeds: three little dots in the soil.
    ctx.fillStyle = '#6b4a2b';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx * s, 6 * s, 4 * s, 0, Math.PI * 2); ctx.fill(); }
  } else if (stage === 1) {
    // Sprout: two tiny leaves.
    ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 10 * s); ctx.lineTo(0, -6 * s); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-8 * s, -4 * s, 8 * s, 4 * s, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8 * s, -4 * s, 8 * s, 4 * s, 0.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // Growing / budding / ripe: stem, leaves, then the crop itself.
    const h = stage === 2 ? 26 : stage === 3 ? 34 : 30;
    ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 12 * s); ctx.lineTo(0, -h * s); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-12 * s, -h * 0.45 * s, 12 * s, 5 * s, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12 * s, -h * 0.6 * s, 12 * s, 5 * s, 0.4, 0, Math.PI * 2); ctx.fill();
    if (stage === 3) {
      ctx.fillStyle = '#fff8d6';
      ctx.beginPath(); ctx.arc(0, -h * s - 4 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(0, -h * s - 4 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 4) {
      ctx.fillStyle = crop.color;
      if (crop.id === 'sunflower') {
        ctx.beginPath(); ctx.arc(0, -h * s - 8 * s, 16 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7a4a12';
        ctx.beginPath(); ctx.arc(0, -h * s - 8 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
      } else if (crop.id === 'pumpkin') {
        ctx.beginPath(); ctx.ellipse(0, 2 * s, 22 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b45f16'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(0, -12 * s); ctx.lineTo(0, 16 * s); ctx.stroke();
      } else {
        for (const [dx, dy] of [[-10, -h * s], [10, -h * s - 4 * s], [0, -h * s + 6 * s]]) {
          ctx.beginPath(); ctx.arc(dx * s, dy * s, 8 * s, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -16, -12, 34, 24, 6); ctx.fill();
  ctx.fillStyle = '#3570ad';
  ctx.fillRect(-22, -4, 8, 6);
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(34, 2); ctx.lineTo(30, 8); ctx.lineTo(18, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3570ad'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-20, 0, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (const [dx, dy] of [[40, 14], [48, 20], [36, 24]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function drawGarden(ctx, g, pointer) {
  // Sky-to-grass background.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#a8dcf0');
  sky.addColorStop(0.09, '#cfeec9');
  sky.addColorStop(1, '#8fbf6f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sun and clouds.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(840, 34, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy] of [[150, 30], [620, 26]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 22, cy + 4, 24, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ---- Top bar ----
  ctx.fillStyle = '#5b3a1e';
  roundRect(ctx, 12, 8, W - 24, 48, 10); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🌱 Sproutwood Garden', 28, 33);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`Year ${g.year} · ${seasonName(g)} · Day ${g.day} / ${DAYS_PER_SEASON}`, 330, 33);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`🪙 ${g.coins} coins`, 640, 33);
  ctx.fillStyle = '#ff9db0';
  ctx.fillText(`🍅 Ripe: ${ripeCount(g)}`, 800, 33);
  ctx.fillStyle = '#c9f2c0';
  ctx.fillText(`🧺 Basket: ${basketCount(g)}`, 940, 33);
  ctx.textAlign = 'left';

  // ---- Beds ----
  for (let i = 0; i < g.beds.length; i++) {
    const b = g.beds[i];
    const r = bedRect(i);
    ctx.fillStyle = b.tilled ? (b.moisture > 0 ? '#5a3a22' : '#7a5230') : '#69a84f';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    if (b.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      for (let f = 1; f <= 3; f++) {
        ctx.beginPath(); ctx.moveTo(r.x + 10, r.y + f * 30); ctx.lineTo(r.x + r.w - 10, r.y + f * 30); ctx.stroke();
      }
      if (b.moisture > 0) {
        ctx.fillStyle = '#6db7e8';
        ctx.font = '16px sans-serif';
        ctx.fillText('💧', r.x + r.w - 26, r.y + 18);
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.font = '13px sans-serif';
      ctx.fillText('🌿 grass', r.x + 12, r.y + 20);
    }
    if (b.crop) {
      const crop = cropById(b.crop);
      const stage = growthStage(b.age, crop.days);
      if (stage === 4) {
        ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4;
        roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8); ctx.stroke();
      }
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, 1.15);
      ctx.fillStyle = stage === 4 ? '#7a4a00' : '#3a2a18';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stage === 4 ? `${crop.name} — RIPE!` : `${crop.name} · ${STAGE_NAMES[stage]}`, r.x + r.w / 2, r.y + r.h - 12);
      ctx.textAlign = 'left';
    } else if (b.tilled) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '13px sans-serif';
      ctx.fillText('tilled — plant seeds', r.x + 12, r.y + r.h - 12);
    }
  }

  // ---- Sidebar ----
  ctx.fillStyle = 'rgba(255,248,225,0.96)';
  roundRect(ctx, SIDE_X, 72, SIDE_W, 676, 12); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  roundRect(ctx, SIDE_X, 72, SIDE_W, 676, 12); ctx.stroke();
  ctx.fillStyle = '#5b3a1e';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('📅 Season calendar', SIDE_X + 14, 96);
  // 10 day cells, today highlighted.
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cx = SIDE_X + 14 + (d - 1) * 33;
    const isToday = d === g.day;
    ctx.fillStyle = isToday ? '#ffd94d' : '#fff';
    roundRect(ctx, cx, 108, 29, 26, 6); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 1;
    roundRect(ctx, cx, 108, 29, 26, 6); ctx.stroke();
    ctx.fillStyle = '#5b3a1e';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), cx + 14.5, 122);
    ctx.textAlign = 'left';
  }
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText('Spring → Summer → Autumn · 10 days each', SIDE_X + 14, 152);
  ctx.fillStyle = '#2f7d3a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`★ ${seasonBonusLine(g)}`, SIDE_X + 14, 174);

  ctx.fillStyle = '#5b3a1e';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('🛒 Seed shop — click to buy & select', SIDE_X + 14, 206);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText('Buy a packet, then click a tilled bed to plant it.', SIDE_X + 14, 224);
  CROPS.forEach((crop, i) => {
    const r = shopRowRect(i);
    const selected = g.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#e8a800' : '#d9c48f'; ctx.lineWidth = selected ? 2.5 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    ctx.font = '20px sans-serif';
    ctx.fillText(crop.emoji, r.x + 8, r.y + 21);
    ctx.fillStyle = '#3a2a18';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(crop.name, r.x + 38, r.y + 15);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#7a5a2e';
    const bonus = crop.bonusSeason ? ` · ${crop.bonusSeason} x${crop.mult}` : '';
    ctx.fillText(`${crop.days}d · sells ${crop.value}🪙${bonus}`, r.x + 38, r.y + 31);
    ctx.fillStyle = '#2f7d3a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`seeds: ${g.seeds[crop.id] ?? 0}`, r.x + r.w - 118, r.y + 21);
    ctx.fillStyle = g.coins >= crop.cost ? '#2f7d3a' : '#b0a090';
    roundRect(ctx, r.x + r.w - 58, r.y + 5, 52, 30, 6); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy ${crop.cost}🪙`, r.x + r.w - 32, r.y + 21);
    ctx.textAlign = 'left';
  });

  // Harvest basket.
  ctx.fillStyle = '#5b3a1e';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('🧺 Harvest basket', SIDE_X + 14, 616);
  const entries = Object.entries(g.basket);
  if (entries.length === 0) {
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText('Empty — harvest ripe crops to fill it.', SIDE_X + 14, 640);
  } else {
    ctx.font = '14px sans-serif';
    const shown = entries.slice(0, 3);
    shown.forEach(([id, n], k) => {
      const crop = cropById(id);
      ctx.fillStyle = '#3a2a18';
      ctx.fillText(`${crop.emoji} ${crop.name} x${n} — ${sellPrice(crop, seasonName(g)) * n}🪙`, SIDE_X + 14, 640 + k * 20);
    });
    if (entries.length > 3) {
      ctx.fillStyle = '#7a5a2e';
      ctx.fillText(`…and ${entries.length - 3} more in the basket`, SIDE_X + 14, 640 + 3 * 20);
    }
  }
  ctx.fillStyle = '#2f7d3a';
  roundRect(ctx, sellRect().x, sellRect().y, sellRect().w, sellRect().h, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Sell harvest — ${basketValue(g)}🪙`, SIDE_X + SIDE_W / 2, 721);
  ctx.textAlign = 'left';

  // ---- Toolbar ----
  TOOLS.forEach((t, i) => {
    const r = toolRect(i);
    const active = g.tool === t.id;
    ctx.fillStyle = active ? '#ffd94d' : '#fff8e1';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = active ? '#e8a800' : '#c9a86a'; ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.icon, r.x + r.w / 2, r.y + 22);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`${t.label} (${t.key})`, r.x + r.w / 2, r.y + 42);
    ctx.textAlign = 'left';
  });
  const ed = endDayRect();
  ctx.fillStyle = '#2f7d3a';
  roundRect(ctx, ed.x, ed.y, ed.w, ed.h, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day', ed.x + ed.w / 2, ed.y + 27);
  ctx.fillText('(Space)', ed.x + ed.w / 2, ed.y + 45);
  ctx.textAlign = 'left';

  // Message line under the toolbar.
  ctx.fillStyle = 'rgba(255,248,225,0.95)';
  roundRect(ctx, 24, 732, 856, 30, 8); ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.font = '15px sans-serif';
  ctx.fillText(`💬 ${g.message}`, 36, 752);

  // Watering can follows the cursor when the can is in hand.
  if (g.tool === 'water' && pointer && pointer.inside) {
    drawWateringCan(ctx, pointer.x, pointer.y - 6);
  }
}
