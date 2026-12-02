// test-logic.mjs — Node logic test for Sproutwood Garden (no browser needed).
// Covers till/plant/water/endDay/harvest/sell and the season rollover.
import { newGarden, tillBed, plantBed, waterBed, harvestBed, buySeed, sellBasket, endDay, ripeCount, basketValue, seasonName } from './game/src/state.js';
import { sellPrice, cropById } from './game/src/crops.js';

let checks = 0;
function ok(cond, label) {
  checks++;
  if (!cond) { console.error(`FAIL: ${label}`); process.exitCode = 1; }
  else console.log(`ok ${checks} - ${label}`);
}

const g = newGarden();
ok(g.coins === 30, 'start with 30 coins');
ok(g.seeds.radish === 4 && g.seeds.carrot === 3 && g.seeds.tomato === 2, 'start seeds radish 4 / carrot 3 / tomato 2');
ok(seasonName(g) === 'Spring' && g.day === 1, 'start Spring Day 1');

ok(plantBed(g, 0, 'radish') === false, 'cannot plant untilled bed');
ok(tillBed(g, 0) === true, 'till bed 0');
ok(tillBed(g, 0) === false, 'cannot till twice');
ok(plantBed(g, 0, 'radish') === true, 'plant radish in bed 0');
ok(g.seeds.radish === 3, 'planting spends one seed');
ok(plantBed(g, 0, 'carrot') === false, 'cannot plant an occupied bed');

endDay(g);
ok(g.beds[0].age === 0, 'dry bed does not grow overnight');
ok(g.day === 2, 'day advances to 2');
ok(waterBed(g, 0) === true && g.beds[0].moisture === 2, 'one watering sets moisture to 2');
endDay(g);
ok(g.beds[0].age === 1 && g.beds[0].moisture === 1, 'watered bed grows one day, moisture drops to 1');
endDay(g);
ok(g.beds[0].age === 2 && g.beds[0].moisture === 0, 'second day of growth uses the last moisture');
ok(ripeCount(g) === 1, 'radish (2d) is ripe after two watered days');

ok(harvestBed(g, 1) === false, 'cannot harvest an empty bed');
ok(harvestBed(g, 0) === true, 'harvest the ripe radish');
ok(g.basket.radish === 1 && g.beds[0].crop === null, 'radish lands in the basket, bed is empty');
ok(basketValue(g) === 6, 'basket value is 6 coins for one radish');
ok(sellBasket(g) === 6 && g.coins === 36, 'selling adds 6 coins (30 + 6)');
ok(sellBasket(g) === 0, 'selling an empty basket pays 0');

ok(buySeed(g, 'pumpkin') === true && g.coins === 26 && g.seeds.pumpkin === 1, 'buy a pumpkin seed for 10 coins');
g.coins = 5;
ok(buySeed(g, 'pumpkin') === false, 'cannot buy a seed without enough coins');
g.coins = 26;

ok(sellPrice(cropById('carrot'), 'Autumn') === 15, 'carrot sells for 15 in Autumn (10 x 1.5)');
ok(sellPrice(cropById('carrot'), 'Spring') === 10, 'carrot sells for 10 outside Autumn');
ok(sellPrice(cropById('pumpkin'), 'Autumn') === 80, 'pumpkin sells for 80 in Autumn (40 x 2)');

// Season rollover: day 10 of Spring -> Summer day 1.
const g2 = newGarden();
for (let d = 0; d < 9; d++) endDay(g2);
ok(g2.day === 10 && seasonName(g2) === 'Spring', 'after 9 endDays it is Spring Day 10');
endDay(g2);
ok(g2.day === 1 && seasonName(g2) === 'Summer', 'day 10 rolls over to Summer Day 1');
// Full year: 10 more days -> Autumn, then 10 more -> Spring Year 2.
for (let d = 0; d < 10; d++) endDay(g2);
ok(seasonName(g2) === 'Autumn' && g2.day === 1, 'after Summer comes Autumn Day 1');
for (let d = 0; d < 10; d++) endDay(g2);
ok(seasonName(g2) === 'Spring' && g2.year === 2, 'after Autumn the year turns over to Spring Year 2');

console.log(`\nlogic test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'all passed'}`);
