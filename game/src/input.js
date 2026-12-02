// input.js — mouse and keyboard for Sproutwood Garden.
// Clicks hit-test through render.js; keys 1-4 pick tools, Space ends the day.
import { hitTest } from './render.js';
import { tillBed, plantBed, waterBed, harvestBed, buySeed, sellBasket, endDay } from './state.js';
import { playTone } from './audio.js';

export function attachInput(canvas, g) {
  const pointer = { x: 0, y: 0, inside: false };

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * (canvas.width / rect.width), y: (e.clientY - rect.top) * (canvas.height / rect.height) };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { pointer.inside = false; });

  canvas.addEventListener('click', (e) => {
    const p = canvasPos(e);
    pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
    const hit = hitTest(g, p.x, p.y);
    if (hit.kind === 'bed') {
      if (g.tool === 'hoe') { if (tillBed(g, hit.index)) playTone('till'); }
      else if (g.tool === 'seeds') { if (plantBed(g, hit.index)) playTone('plant'); }
      else if (g.tool === 'water') { if (waterBed(g, hit.index)) playTone('water'); }
      else if (g.tool === 'harvest') { if (harvestBed(g, hit.index)) playTone('harvest'); }
    } else if (hit.kind === 'tool') {
      g.tool = hit.tool;
      g.message = `Tool: ${hit.tool}. ${hit.tool === 'seeds' ? 'Pick a seed packet in the shop, then click a tilled bed.' : ''}`;
      playTone('click');
    } else if (hit.kind === 'buy') {
      if (buySeed(g, hit.crop)) playTone('buy');
    } else if (hit.kind === 'seed') {
      g.selectedSeed = hit.crop;
      g.tool = 'seeds';
      g.message = `${hit.crop} selected — click a tilled bed to plant it.`;
      playTone('click');
    } else if (hit.kind === 'sell') {
      if (sellBasket(g) > 0) playTone('sell');
    } else if (hit.kind === 'endday') {
      endDay(g);
      playTone('day');
    }
  });

  window.addEventListener('keydown', (e) => {
    const keys = { 1: 'hoe', 2: 'seeds', 3: 'water', 4: 'harvest' };
    if (keys[e.key]) { g.tool = keys[e.key]; playTone('click'); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endDay(g); playTone('day'); }
  });

  return pointer;
}
