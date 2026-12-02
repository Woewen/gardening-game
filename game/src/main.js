// main.js — entry point for Sproutwood Garden.
// Builds the garden, wires input, stages ?shot= scenes, and redraws the
// canvas every animation frame. No network, no library, plain ES modules.
import { newGarden } from './state.js';
import { drawGarden, W, H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const garden = newGarden();
const pointer = attachInput(canvas, garden);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(garden, shot, pointer);

function frame() {
  drawGarden(ctx, garden, pointer);
  requestAnimationFrame(frame);
}
frame();
