// shots.js — staged screenshot scenes for Sproutwood Garden.
// ?shot=cover|plant|harvest|autumn builds a fixed, deterministic garden so
// each screenshot shows the game at its best. No randomness anywhere.
import { cropById } from './crops.js';

function stageBed(g, i, cropId, age, moisture) {
  const b = g.beds[i];
  b.tilled = true;
  b.crop = cropId;
  b.age = age;
  b.moisture = moisture;
  if ((g.seeds[cropId] ?? 0) > 0) g.seeds[cropId]--;
}

export function applyShot(g, name, pointer) {
  if (name === 'plant') {
    // Day 1: freshly tilled beds, hoe in hand, seeds ready to go.
    g.seasonIndex = 0; g.day = 1; g.coins = 30;
    for (let i = 0; i < 8; i++) g.beds[i].tilled = true;
    g.tool = 'hoe';
    g.selectedSeed = 'radish';
    g.message = 'Day 1 of Spring — till the beds, then plant your first seeds!';
    return;
  }
  if (name === 'harvest') {
    // Summer Day 6: a garden full of ripe crops and a full basket.
    g.seasonIndex = 1; g.day = 6; g.coins = 48;
    const ripe = ['tomato', 'tomato', 'sunflower', 'sunflower', 'strawberry', 'strawberry', 'carrot', 'radish'];
    ripe.forEach((c, k) => stageBed(g, k, c, cropById(c).days, 1));
    stageBed(g, 8, 'tomato', 2, 2);
    stageBed(g, 9, 'sunflower', 2, 2);
    stageBed(g, 10, 'pumpkin', 3, 2);
    stageBed(g, 11, 'carrot', 1, 1);
    g.basket = { tomato: 3, strawberry: 2, carrot: 2, radish: 4 };
    g.tool = 'harvest';
    g.message = 'Summer Day 6 — so many ripe crops! Harvest them into your basket.';
    return;
  }
  if (name === 'autumn') {
    // Autumn Day 3: big pumpkins growing, carrots ripe for the autumn bonus.
    g.seasonIndex = 2; g.day = 3; g.coins = 86;
    stageBed(g, 0, 'pumpkin', 6, 0);
    stageBed(g, 1, 'pumpkin', 5, 1);
    stageBed(g, 2, 'pumpkin', 4, 2);
    stageBed(g, 3, 'pumpkin', 3, 2);
    stageBed(g, 6, 'pumpkin', 2, 2);
    stageBed(g, 7, 'carrot', 3, 0);
    stageBed(g, 8, 'carrot', 3, 0);
    stageBed(g, 9, 'carrot', 2, 1);
    stageBed(g, 12, 'radish', 2, 0);
    stageBed(g, 13, 'radish', 1, 2);
    g.basket = { pumpkin: 1, carrot: 2 };
    g.tool = 'water';
    g.message = 'Autumn Day 3 — pumpkins love autumn (x2)! Keep them watered.';
    return;
  }
  // Default: cover — Spring Day 4, crops at every stage, can in hand.
  g.seasonIndex = 0; g.day = 4; g.coins = 42;
  stageBed(g, 0, 'radish', 2, 0);
  stageBed(g, 1, 'radish', 1, 2);
  stageBed(g, 2, 'carrot', 2, 1);
  stageBed(g, 3, 'carrot', 1, 2);
  stageBed(g, 4, 'strawberry', 3, 0);
  stageBed(g, 5, 'strawberry', 1, 2);
  stageBed(g, 6, 'tomato', 3, 1);
  stageBed(g, 7, 'tomato', 1, 2);
  stageBed(g, 8, 'sunflower', 4, 0);
  stageBed(g, 9, 'sunflower', 2, 1);
  stageBed(g, 10, 'pumpkin', 3, 2);
  stageBed(g, 11, 'pumpkin', 1, 2);
  stageBed(g, 12, 'radish', 2, 0);
  stageBed(g, 13, 'carrot', 3, 0);
  g.beds[14].tilled = true;
  g.beds[15].tilled = true;
  g.basket = { radish: 2, carrot: 1 };
  g.tool = 'water';
  g.message = 'Spring Day 4 — water the thirsty beds and watch everything grow!';
  if (pointer) { pointer.x = 560; pointer.y = 210; pointer.inside = true; }
}
