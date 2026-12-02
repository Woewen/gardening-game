// crops.js — the six crops of Sproutwood Garden and the growth rules.
// Every crop pays off on its own schedule: quick radishes for fast coins,
// slow pumpkins for a big autumn payout. A crop sold in its bonus season
// earns its multiplier, so the season calendar is a real planting choice.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 2, cost: 2, value: 6, bonusSeason: null, mult: 1, color: '#e2543e', leaf: '#3f9e4d', emoji: '🥕' },
  { id: 'carrot', name: 'Carrot', days: 3, cost: 3, value: 10, bonusSeason: 'Autumn', mult: 1.5, color: '#ef7d1a', leaf: '#4da34d', emoji: '🥕' },
  { id: 'strawberry', name: 'Strawberry', days: 3, cost: 5, value: 18, bonusSeason: 'Spring', mult: 1.5, color: '#e83e6b', leaf: '#3f9e4d', emoji: '🍓' },
  { id: 'tomato', name: 'Tomato', days: 4, cost: 6, value: 22, bonusSeason: 'Summer', mult: 1.5, color: '#d9382b', leaf: '#2f7d3a', emoji: '🍅' },
  { id: 'sunflower', name: 'Sunflower', days: 4, cost: 6, value: 26, bonusSeason: 'Summer', mult: 1.5, color: '#f2b705', leaf: '#3f8f3a', emoji: '🌻' },
  { id: 'pumpkin', name: 'Pumpkin', days: 6, cost: 10, value: 40, bonusSeason: 'Autumn', mult: 2, color: '#e8862a', leaf: '#2f7d3a', emoji: '🎃' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const DAYS_PER_SEASON = 10;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ripe'];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

// Sell price of one crop in the given season: bonus seasons pay the multiplier.
export function sellPrice(crop, season) {
  if (crop.bonusSeason && crop.bonusSeason === season) return Math.round(crop.value * crop.mult);
  return crop.value;
}

// Visible growth stage 0..4 for a planted bed: 4 means ripe and ready.
export function growthStage(age, days) {
  if (age >= days) return 4;
  return Math.min(3, Math.floor((age / days) * 4));
}
