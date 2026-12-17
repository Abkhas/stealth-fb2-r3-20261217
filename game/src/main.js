// Entry point: find the canvas, read ?shot=, boot.
import { boot } from './loop.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
boot(canvas, { shot });
window.__TIDELIGHT__ = { shot, ready: true };
