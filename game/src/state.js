// state.js — the garden's state and every rule that changes it.
// No DOM here on purpose: the same file runs in the browser and in the
// Node logic test. Water is the heart of the game: one watering sets
// moisture to 2, so it feeds two days of growth, and a dry bed never grows.
import { CROPS, SEASONS, DAYS_PER_SEASON, cropById, sellPrice } from './crops.js';

export const BED_COLS = 6;
export const BED_ROWS = 4;
export const BED_COUNT = BED_COLS * BED_ROWS;

export function newGarden() {
  return {
    seasonIndex: 0,
    day: 1,
    year: 1,
    coins: 30,
    seeds: { radish: 4, carrot: 3, tomato: 2, strawberry: 0, sunflower: 0, pumpkin: 0 },
    basket: {},
    beds: Array.from({ length: BED_COUNT }, () => ({ tilled: false, crop: null, age: 0, moisture: 0 })),
    tool: 'hoe',
    selectedSeed: 'radish',
    message: 'Welcome to Sproutwood Garden! Till a bed with the hoe, then plant seeds.',
    over: false,
  };
}

export function seasonName(g) {
  return SEASONS[g.seasonIndex];
}

export function ripeCount(g) {
  let n = 0;
  for (const b of g.beds) if (b.crop && b.age >= cropById(b.crop).days) n++;
  return n;
}

export function basketCount(g) {
  return Object.values(g.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(g) {
  let total = 0;
  for (const [id, n] of Object.entries(g.basket)) total += sellPrice(cropById(id), seasonName(g)) * n;
  return total;
}

export function tillBed(g, i) {
  const b = g.beds[i];
  if (!b) return false;
  if (b.tilled) { g.message = 'That bed is already tilled.'; return false; }
  b.tilled = true;
  g.message = 'Bed tilled — rich dark soil, ready for seeds.';
  return true;
}

export function plantBed(g, i, cropId) {
  const b = g.beds[i];
  const crop = cropById(cropId ?? g.selectedSeed);
  if (!b || !crop) return false;
  if (!b.tilled) { g.message = 'Till the bed with the hoe first.'; return false; }
  if (b.crop) { g.message = 'Something is already growing here.'; return false; }
  if ((g.seeds[crop.id] ?? 0) <= 0) { g.message = `No ${crop.name} seeds left — buy more in the seed shop.`; return false; }
  g.seeds[crop.id]--;
  b.crop = crop.id;
  b.age = 0;
  g.message = `${crop.name} planted! Water it so it can grow.`;
  return true;
}

export function waterBed(g, i) {
  const b = g.beds[i];
  if (!b) return false;
  if (!b.tilled) { g.message = 'Nothing to water — till the bed first.'; return false; }
  if (!b.crop) { g.message = 'Watered bare soil. Plant something first!'; b.moisture = 2; return true; }
  b.moisture = 2;
  g.message = 'Splish! Watered — this bed will grow for two days.';
  return true;
}

export function harvestBed(g, i) {
  const b = g.beds[i];
  if (!b || !b.crop) { g.message = 'Nothing to harvest here.'; return false; }
  const crop = cropById(b.crop);
  if (b.age < crop.days) { g.message = `${crop.name} is not ripe yet — give it ${crop.days - b.age} more day(s).`; return false; }
  g.basket[b.crop] = (g.basket[b.crop] ?? 0) + 1;
  b.crop = null;
  b.age = 0;
  b.moisture = 0;
  g.message = `Harvested a ${crop.name}! Sell it in the basket for ${sellPrice(crop, seasonName(g))} coins.`;
  return true;
}

export function buySeed(g, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (g.coins < crop.cost) { g.message = `Not enough coins for ${crop.name} seeds (${crop.cost} coins).`; return false; }
  g.coins -= crop.cost;
  g.seeds[crop.id] = (g.seeds[crop.id] ?? 0) + 1;
  g.selectedSeed = crop.id;
  g.message = `Bought ${crop.name} seeds. Click a tilled bed to plant them.`;
  return true;
}

export function sellBasket(g) {
  const total = basketValue(g);
  if (total <= 0) { g.message = 'Your basket is empty — harvest ripe crops first.'; return 0; }
  g.coins += total;
  g.basket = {};
  g.message = `Sold the harvest for ${total} coins!`;
  return total;
}

// End the day: watered beds grow one day and dry out by one; dry beds stall.
// Rolling past day 10 moves to the next season; past Autumn starts a new year.
export function endDay(g) {
  for (const b of g.beds) {
    if (b.crop && b.moisture > 0) {
      b.age++;
      b.moisture--;
    }
  }
  g.day++;
  if (g.day > DAYS_PER_SEASON) {
    g.day = 1;
    g.seasonIndex++;
    if (g.seasonIndex >= SEASONS.length) {
      g.seasonIndex = 0;
      g.year++;
      g.message = `Year ${g.year} begins — Spring again! A fresh season to plant.`;
    } else {
      g.message = `${SEASONS[g.seasonIndex]} has arrived! ${seasonBonusLine(g)}`;
    }
  } else {
    const ripe = ripeCount(g);
    g.message = ripe > 0
      ? `Day ${g.day} of ${seasonName(g)}. ${ripe} crop${ripe === 1 ? ' is' : 's are'} ripe — harvest them!`
      : `Day ${g.day} of ${seasonName(g)}. Keep watering so your crops grow.`;
  }
  return g;
}

export function seasonBonusLine(g) {
  const bonus = CROPS.filter((c) => c.bonusSeason === seasonName(g));
  if (bonus.length === 0) return 'No season bonus this season.';
  return `${seasonName(g)} bonus: ${bonus.map((c) => `${c.name} x${c.mult}`).join(', ')}`;
}
