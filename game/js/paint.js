// The Last Light of Gull Rock — the painter: every scene, character, hotspot,
// dialogue box and inventory slot is drawn on one canvas, with no image files.
// Palette: dusk blues against warm amber firelight and lamp light, so the lamp is
// always the focal point of its scene.
import { SCENES } from './scenes.js';
import { ITEMS, carriedItems } from './state.js';

const W = 1280;
const H = 720;
const SCENE_H = 600;
const STRIP_Y = 600;

// -- small drawing helpers ----------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '400') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function woodPlanks(ctx, y0, y1, tone) {
  ctx.fillStyle = tone;
  ctx.fillRect(0, y0, W, y1 - y0);
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.lineWidth = 2;
  for (let y = y0 + 26; y < y1; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.25)';
  for (let x = 90; x < W; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x - 24, y1);
    ctx.stroke();
  }
}

// -- scene backgrounds ----------------------------------------------------------

function paintCottage(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#3d2f24');
  wall.addColorStop(0.6, '#4a382a');
  wall.addColorStop(1, '#33261c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE_H);
  // Window: the dusk sea outside, the scene's cool counterpoint.
  ctx.fillStyle = '#101c33';
  roundRect(ctx, 690, 130, 130, 170, 8);
  ctx.fill();
  const sea = ctx.createLinearGradient(0, 200, 0, 300);
  sea.addColorStop(0, '#e08a4c');
  sea.addColorStop(0.5, '#7a5a78');
  sea.addColorStop(1, '#1d2f52');
  ctx.fillStyle = sea;
  ctx.fillRect(698, 138, 114, 154);
  ctx.fillStyle = '#f7e3b0';
  ctx.beginPath();
  ctx.arc(750, 190, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(755, 138);
  ctx.lineTo(755, 292);
  ctx.moveTo(698, 215);
  ctx.lineTo(812, 215);
  ctx.stroke();
  // Fireplace, the warm focal point, with a living fire.
  const flicker = Math.sin(state.time * 7) * 4 + Math.sin(state.time * 13) * 2;
  ctx.fillStyle = '#5d4a3a';
  ctx.fillRect(70, 300, 130, 220);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(92, 360, 86, 130);
  glow(ctx, 135, 430, 120 + flicker * 3, 'rgba(255, 140, 40, A)', 0.5);
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath();
  ctx.moveTo(110, 490);
  ctx.quadraticCurveTo(118, 430 + flicker, 135, 410);
  ctx.quadraticCurveTo(152, 430 - flicker, 160, 490);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(122, 490);
  ctx.quadraticCurveTo(128, 450, 135, 438);
  ctx.quadraticCurveTo(143, 450, 148, 490);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b543d';
  ctx.fillRect(60, 292, 150, 14);
  // Bookshelf with the glinting spectacles.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(500, 200, 150, 220);
  ctx.fillStyle = '#7a5c40';
  for (let s = 0; s < 3; s++) {
    ctx.fillRect(508, 220 + s * 66, 134, 8);
    for (let b = 0; b < 8; b++) {
      ctx.fillStyle = ['#8a4a3a', '#4a6a7a', '#7a6a3a', '#5a4a7a'][b % 4];
      ctx.fillRect(512 + b * 16, 228 + s * 66 - 34, 12, 34);
    }
  }
  if (!state.flags.spectaclesFound) {
    const glint = 0.5 + 0.5 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(255, 240, 180, ${0.5 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(596, 240, 5 + glint * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Armchair.
  ctx.fillStyle = '#6a3a34';
  roundRect(ctx, 790, 400, 110, 120, 16);
  ctx.fill();
  ctx.fillStyle = '#7d463e';
  roundRect(ctx, 800, 370, 90, 60, 14);
  ctx.fill();
  // Drawer chest and shelf.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(970, 380, 90, 140);
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(978, 392, 74, 52);
  ctx.fillRect(978, 452, 74, 52);
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(1100, 260, 120, 12);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(1118, 228, 26, 32);
  ctx.beginPath();
  ctx.moveTo(1144, 232);
  ctx.lineTo(1162, 240);
  ctx.lineTo(1144, 244);
  ctx.closePath();
  ctx.fill();
  // Rug and floor.
  woodPlanks(ctx, 520, SCENE_H, '#3a2a1c');
  ctx.fillStyle = '#7a3040';
  ctx.beginPath();
  ctx.ellipse(640, 580, 260, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 580, 220, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintDock(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#1a2440');
  sky.addColorStop(0.55, '#4a4a72');
  sky.addColorStop(1, '#c97a4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 380);
  // Low sun, sinking into the sea.
  glow(ctx, 1020, 330, 150, 'rgba(255, 170, 80, A)', 0.6);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(1020, 330, 34, 0, Math.PI * 2);
  ctx.fill();
  // Sea with a glittering path.
  const sea = ctx.createLinearGradient(0, 380, 0, 520);
  sea.addColorStop(0, '#2a3a5e');
  sea.addColorStop(1, '#141f38');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, W, 140);
  ctx.strokeStyle = 'rgba(255, 200, 120, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 400 + i * 22;
    ctx.beginPath();
    ctx.moveTo(940 - i * 22, y);
    ctx.lineTo(1100 + i * 22, y);
    ctx.stroke();
  }
  // Distant lighthouse silhouette on its rock, dark — the problem in one shape.
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.moveTo(120, 380);
  ctx.lineTo(150, 300);
  ctx.lineTo(210, 300);
  ctx.lineTo(240, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(168, 210, 24, 92);
  ctx.fillRect(160, 196, 40, 16);
  // Gulls.
  ctx.strokeStyle = '#e8e2d0';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const gx = 1040 + i * 40;
    const gy = 200 + i * 26 + Math.sin(state.time * 2 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy);
    ctx.quadraticCurveTo(gx - 3, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 7, gx + 10, gy);
    ctx.stroke();
  }
  // Dock boards and posts.
  woodPlanks(ctx, 520, SCENE_H, '#4a3826');
  ctx.fillStyle = '#33261a';
  for (const px of [150, 480, 820, 1150]) ctx.fillRect(px, 500, 18, 100);
  // Rowboat, bobbing.
  const bob = Math.sin(state.time * 1.4) * 4;
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.moveTo(150, 500 + bob);
  ctx.quadraticCurveTo(230, 540 + bob, 310, 500 + bob);
  ctx.lineTo(300, 522 + bob);
  ctx.quadraticCurveTo(230, 552 + bob, 160, 522 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.beginPath();
  ctx.moveTo(180, 506 + bob);
  ctx.lineTo(280, 506 + bob);
  ctx.stroke();
  // Crates.
  ctx.fillStyle = '#6a4a28';
  ctx.fillRect(390, 470, 70, 60);
  ctx.fillRect(405, 415, 60, 55);
  ctx.strokeStyle = '#3a2812';
  ctx.lineWidth = 2;
  ctx.strokeRect(390, 470, 70, 60);
  ctx.strokeRect(405, 415, 60, 55);
  // Fishing net draped over a barrel.
  ctx.fillStyle = '#5d4a3a';
  ctx.beginPath();
  ctx.ellipse(620, 520, 46, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9b890';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(580 + i * 18, 492);
    ctx.lineTo(590 + i * 14, 548);
    ctx.stroke();
  }
  // Lantern post, dark — its glass is sooty.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(774, 330, 10, 190);
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(756, 300, 46, 34);
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.arc(779, 317, 8, 0, Math.PI * 2);
  ctx.fill();
}

function paintLampRoom(ctx, state) {
  const night = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  night.addColorStop(0, '#0a1226');
  night.addColorStop(1, '#1a2440');
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, W, SCENE_H);
  // Stars.
  ctx.fillStyle = 'rgba(240, 240, 255, 0.8)';
  const stars = [[90, 90], [220, 60], [350, 120], [520, 70], [760, 90], [900, 60], [1080, 110], [1180, 70], [60, 220], [1220, 200]];
  for (const [sx, sy] of stars) {
    ctx.fillRect(sx, sy, 2, 2);
  }
  // Sea window: the dark bay waiting for light.
  ctx.fillStyle = '#060a18';
  roundRect(ctx, 110, 200, 150, 190, 8);
  ctx.fill();
  ctx.fillStyle = '#1d2f52';
  ctx.fillRect(118, 208, 134, 174);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  ctx.fillRect(150, 330, 60, 2);
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(185, 208);
  ctx.lineTo(185, 382);
  ctx.moveTo(118, 295);
  ctx.lineTo(252, 295);
  ctx.stroke();
  // Iron floor and the great lamp: the focal point.
  ctx.fillStyle = '#232a38';
  ctx.fillRect(0, 520, W, 80);
  ctx.strokeStyle = '#141a26';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x + 32, 600);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a4256';
  ctx.fillRect(560, 470, 160, 60);
  ctx.fillStyle = '#2a3242';
  ctx.fillRect(580, 420, 120, 52);
  const lit = state.flags.lampLit;
  const flicker = lit ? Math.sin(state.time * 9) * 3 : 0;
  if (lit) glow(ctx, 640, 330, 260, 'rgba(255, 200, 90, A)', 0.55);
  // The lamp's glass and flame, with mullions so it reads as a lantern.
  ctx.fillStyle = lit ? '#ffe9a8' : '#8a94a8';
  ctx.beginPath();
  ctx.ellipse(640, 330, 62, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a2233';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(612, 262);
  ctx.lineTo(612, 398);
  ctx.moveTo(668, 262);
  ctx.lineTo(668, 398);
  ctx.stroke();
  ctx.fillStyle = '#1a2233';
  ctx.beginPath();
  ctx.moveTo(578, 330);
  ctx.lineTo(702, 330);
  ctx.lineTo(686, 258);
  ctx.lineTo(594, 258);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.moveTo(626, 380);
    ctx.quadraticCurveTo(632, 330 + flicker, 640, 312);
    ctx.quadraticCurveTo(648, 330 - flicker, 654, 380);
    ctx.closePath();
    ctx.fill();
  }
  // The beam, sweeping the night once the lamp burns.
  if (lit) {
    const angle = -0.5 + 0.45 * Math.sin(state.time * 0.5);
    ctx.save();
    ctx.translate(640, 330);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(620, -70);
    ctx.lineTo(620, 70);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Crank, lens and logbook.
  ctx.fillStyle = '#4a4030';
  ctx.beginPath();
  ctx.arc(420, 500, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241c10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(420, 500, 34, 0, Math.PI * 2);
  ctx.stroke();
  if (state.flags.crankInstalled) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(420, 500);
    ctx.lineTo(452, 466);
    ctx.lineTo(468, 478);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#14100a';
    ctx.fillRect(414, 494, 12, 12);
  }
  ctx.fillStyle = 'rgba(180, 200, 230, 0.35)';
  ctx.beginPath();
  ctx.ellipse(860, 380, 44, 66, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a6a8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(860, 380, 44, 66, 0.25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7a5c40';
  ctx.fillRect(990, 490, 66, 44);
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(996, 496, 54, 32);
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(1000, 504 + i * 8);
    ctx.lineTo(1046, 504 + i * 8);
    ctx.stroke();
  }
}

// -- characters -----------------------------------------------------------------

function drawWren(ctx, state) {
  const w = state.wren;
  const bob = w.walking ? Math.abs(Math.sin(w.bob)) * 4 : 0;
  const x = w.x;
  const y = w.y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak: the silhouette that reads at a glance.
  ctx.fillStyle = '#2a6a6a';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-18, -52, -8, -62);
  ctx.lineTo(8, -62);
  ctx.quadraticCurveTo(18, -52, 14, 0);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#245a5a';
  ctx.beginPath();
  ctx.arc(0, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3, -64, 8, 0, Math.PI * 2);
  ctx.fill();
  // Amber scarf, the one warm note.
  ctx.fillStyle = '#e0a030';
  ctx.fillRect(-10, -56, 20, 6);
  ctx.fillRect(8, -56, 5, 14);
  // Legs, stepping while walking.
  ctx.strokeStyle = '#1c2a2a';
  ctx.lineWidth = 5;
  const step = w.walking ? Math.sin(w.bob) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(-4 + step, 0);
  ctx.moveTo(4, -4);
  ctx.lineTo(4 - step, 0);
  ctx.stroke();
  ctx.restore();
}

function drawMaren(ctx, state) {
  const x = 300;
  const y = 566;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 40, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Seated shawl, grey as gull wings.
  ctx.fillStyle = '#6a6a72';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-32, -46, -12, -56);
  ctx.lineTo(12, -56);
  ctx.quadraticCurveTo(32, -46, 26, 0);
  ctx.closePath();
  ctx.fill();
  // Head, bun and spectacles once returned.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.arc(0, -72, 9, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -76, 4, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.spectaclesGiven) {
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-4, -62, 4, 0, Math.PI * 2);
    ctx.arc(4, -62, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Knitting in her lap.
  ctx.fillStyle = '#8a4a3a';
  ctx.fillRect(-14, -22, 28, 10);
  ctx.restore();
}

function drawBram(ctx, state) {
  const x = 950;
  const y = 560;
  const sway = Math.sin(state.time * 1.2) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Striped fisherman's shirt, cap and beard.
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.quadraticCurveTo(-18, -44, -8, -52);
  ctx.lineTo(8, -52);
  ctx.quadraticCurveTo(18, -44, 15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a4a7a';
  for (let i = 0; i < 3; i++) ctx.fillRect(-16, -44 + i * 12, 32, 5);
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -58, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5c40';
  ctx.beginPath();
  ctx.arc(0, -52, 9, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#2a4a7a';
  ctx.beginPath();
  ctx.ellipse(0, -66, 13, 5, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#1c2a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-5, -4);
  ctx.lineTo(-5, 0);
  ctx.moveTo(5, -4);
  ctx.lineTo(5, 0);
  ctx.stroke();
  ctx.restore();
}

// -- item icons (drawn, never emoji) --------------------------------------------

function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#f2ead8';
  ctx.fillStyle = '#d8b23a';
  if (id === 'spectacles') {
    ctx.beginPath();
    ctx.arc(-8 * s, 0, 8 * s, 0, Math.PI * 2);
    ctx.arc(8 * s, 0, 8 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -3 * s);
    ctx.stroke();
  } else if (id === 'oilCan') {
    ctx.fillRect(-10 * s, -4 * s, 16 * s, 16 * s);
    ctx.beginPath();
    ctx.moveTo(6 * s, -2 * s);
    ctx.lineTo(14 * s, -10 * s);
    ctx.lineTo(14 * s, -6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6a1a';
    ctx.fillRect(-4 * s, -10 * s, 6 * s, 6 * s);
  } else if (id === 'matches') {
    ctx.fillStyle = '#8a4a3a';
    ctx.fillRect(-11 * s, -6 * s, 22 * s, 12 * s);
    ctx.strokeStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.moveTo(-6 * s, -3 * s);
    ctx.lineTo(6 * s, -3 * s);
    ctx.moveTo(-6 * s, 3 * s);
    ctx.lineTo(6 * s, 3 * s);
    ctx.stroke();
  } else if (id === 'candle' || id === 'litCandle') {
    ctx.fillStyle = '#e8ddc0';
    ctx.fillRect(-4 * s, -2 * s, 8 * s, 16 * s);
    if (id === 'litCandle') {
      ctx.fillStyle = '#ff9a2e';
      ctx.beginPath();
      ctx.moveTo(0, -16 * s);
      ctx.quadraticCurveTo(5 * s, -8 * s, 0, -4 * s);
      ctx.quadraticCurveTo(-5 * s, -8 * s, 0, -16 * s);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#2a2118';
      ctx.beginPath();
      ctx.moveTo(0, -2 * s);
      ctx.lineTo(0, -7 * s);
      ctx.stroke();
    }
  } else if (id === 'pocketWatch') {
    ctx.beginPath();
    ctx.arc(0, 2 * s, 10 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.arc(0, 2 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2118';
    ctx.beginPath();
    ctx.moveTo(0, 2 * s);
    ctx.lineTo(0, -4 * s);
    ctx.moveTo(0, 2 * s);
    ctx.lineTo(5 * s, 4 * s);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-2 * s, -12 * s, 4 * s, 4 * s);
  } else if (id === 'brassKey') {
    ctx.strokeStyle = '#e8c860';
    ctx.beginPath();
    ctx.arc(-8 * s, 0, 6 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2 * s, 0);
    ctx.lineTo(12 * s, 0);
    ctx.moveTo(8 * s, 0);
    ctx.lineTo(8 * s, 5 * s);
    ctx.moveTo(12 * s, 0);
    ctx.lineTo(12 * s, 5 * s);
    ctx.stroke();
  } else if (id === 'crankHandle') {
    ctx.beginPath();
    ctx.moveTo(-10 * s, 8 * s);
    ctx.lineTo(-10 * s, -6 * s);
    ctx.lineTo(8 * s, -6 * s);
    ctx.lineTo(8 * s, 2 * s);
    ctx.stroke();
    ctx.fillStyle = '#8a6a1a';
    ctx.beginPath();
    ctx.arc(8 * s, 4 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// -- overlays: hotspots, dialogue, inventory -------------------------------------

function drawHotspotMarkers(ctx, state) {
  const scene = SCENES[state.scene];
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
  const all = [
    ...scene.hotspots.map((h) => ({ ...h, kind: 'hotspot' })),
    ...scene.npcs.map((n) => ({ id: n.id, x: n.x, y: n.y - 70, r: 40, label: n.name, verb: n.label, kind: 'npc' })),
    ...scene.exits.map((e) => ({ ...e, r: 34, verb: e.label, kind: 'exit' })),
  ];
  for (let i = 0; i < all.length; i++) {
    const h = all[i];
    const active = state.hover === h.id || state.focus === i;
    ctx.save();
    ctx.globalAlpha = active ? 1 : 0.55 + pulse * 0.3;
    ctx.strokeStyle = active ? '#ffd76a' : '#f7e3b0';
    ctx.lineWidth = active ? 3 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * 0.28 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = active ? '#ffd76a' : '#f7e3b0';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (active) {
      const label = `${h.label} — ${h.verb}`;
      ctx.font = '15px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      const lx = Math.max(8, Math.min(W - w - 8, h.x - w / 2));
      const ly = h.y - h.r - 34;
      ctx.fillStyle = 'rgba(10, 16, 30, 0.88)';
      roundRect(ctx, lx, ly, w, 26, 8);
      ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, label, lx + 10, ly + 18, 15, '#f7e3b0');
    }
  }
}

function drawDialogueBox(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const line = d.lines[d.index];
  // The box sits at the top, below the top bar, so the characters and the floor
  // stay visible while the player reads.
  ctx.fillStyle = 'rgba(12, 10, 6, 0.92)';
  roundRect(ctx, 90, 48, 1100, 132, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, d.speaker, 120, 82, 17, '#ffd76a', 'left', '700');
  const wrapped = wrapLine(ctx, line, 1040, 20);
  wrapped.forEach((row, i) => text(ctx, row, 120, 112 + i * 26, 20, '#f2ead8'));
  const more = d.index < d.lines.length - 1 ? 'Click to continue ▸' : 'Click to close ✕';
  text(ctx, more, 1160, 162, 14, '#c9a227', 'right');
}

function wrapLine(ctx, line, maxWidth, size) {
  ctx.font = `${size}px Georgia, serif`;
  const words = line.split(' ');
  const rows = [];
  let row = '';
  for (const word of words) {
    const next = row === '' ? word : `${row} ${word}`;
    if (ctx.measureText(next).width > maxWidth && row !== '') {
      rows.push(row);
      row = word;
    } else row = next;
  }
  if (row !== '') rows.push(row);
  return rows;
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, STRIP_Y, W, H - STRIP_Y);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(0, STRIP_Y, W, 2);
  text(ctx, 'Wren’s satchel', 24, STRIP_Y + 34, 16, '#c9b890', 'left', '700');
  const items = carriedItems(state);
  const slotW = 108;
  const startX = 190;
  items.forEach((item, i) => {
    const x = startX + i * slotW;
    const y = STRIP_Y + 14;
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? '#3a2f1a' : '#241d14';
    roundRect(ctx, x, y, 96, 84, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : '#5a4a30';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 48, y + 32, 1.5);
    text(ctx, item.name, x + 48, y + 72, 13, selected ? '#ffd76a' : '#e8ddc0', 'center');
  });
  for (let i = items.length; i < 8; i++) {
    const x = startX + i * slotW;
    ctx.strokeStyle = 'rgba(90, 74, 48, 0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    roundRect(ctx, x, STRIP_Y + 14, 96, 84, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const hint = state.selected
    ? `Holding: ${ITEMS[state.selected].name} — click a spot to use it, or click it again to put it away.`
    : 'Click an object to hold it up, then click a spot to use it.';
  text(ctx, hint, 1256, STRIP_Y + 34, 13, '#8a7a5a', 'right');
  if (state.toast !== '' && state.time < state.toastUntil) {
    ctx.font = '16px Georgia, serif';
    const w = ctx.measureText(state.toast).width + 28;
    ctx.fillStyle = 'rgba(10, 16, 30, 0.9)';
    roundRect(ctx, (W - w) / 2, STRIP_Y - 44, w, 32, 10);
    ctx.fill();
    ctx.strokeStyle = '#5a6a8a';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, state.toast, W / 2, STRIP_Y - 22, 16, '#e8ecf5', 'center');
  }
}

function drawTopBar(ctx, state) {
  const scene = SCENES[state.scene];
  ctx.fillStyle = 'rgba(10, 16, 30, 0.72)';
  ctx.fillRect(0, 0, W, 40);
  text(ctx, scene.title, 24, 27, 18, '#f7e3b0', 'left', '700');
  text(ctx, state.objective, 1256, 27, 15, '#c9d6ea', 'right');
}

// -- screens ---------------------------------------------------------------------

function drawTitle(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1a2440');
  sky.addColorStop(0.55, '#4a4a72');
  sky.addColorStop(1, '#c97a4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(980, 200, 30, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 980, 200, 130, 'rgba(255, 170, 80, A)', 0.5);
  const sea = ctx.createLinearGradient(0, 470, 0, H);
  sea.addColorStop(0, '#2a3a5e');
  sea.addColorStop(1, '#141f38');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 470, W, 250);
  // Gull Rock and its dark lighthouse.
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.moveTo(480, 560);
  ctx.lineTo(540, 330);
  ctx.lineTo(700, 330);
  ctx.lineTo(760, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(586, 170, 68, 164);
  ctx.fillRect(574, 146, 92, 26);
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.ellipse(620, 560, 320, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // A small figure on the dock, looking up.
  ctx.fillStyle = '#2a6a6a';
  ctx.beginPath();
  ctx.moveTo(300, 560);
  ctx.quadraticCurveTo(296, 510, 306, 500);
  ctx.lineTo(318, 500);
  ctx.quadraticCurveTo(328, 510, 324, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(312, 494, 8, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'The Last Light', 640, 120, 64, '#f7e3b0', 'center', '700');
  text(ctx, 'of Gull Rock', 640, 180, 64, '#ffd76a', 'center', '700');
  text(ctx, 'A point and click adventure — the lamp has been dark three nights, and the tide is turning.', 640, 232, 19, '#e8ecf5', 'center');
  ctx.fillStyle = 'rgba(10, 16, 30, 0.8)';
  roundRect(ctx, 520, 620, 240, 52, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Click to begin', 640, 654, 22, '#ffd76a', 'center', '700');
}

function drawEnding(ctx, state) {
  ctx.fillStyle = '#0a1226';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(240, 240, 255, 0.8)';
  const stars = [[90, 90], [220, 60], [350, 120], [520, 70], [760, 90], [900, 60], [1080, 110], [1180, 70]];
  for (const [sx, sy] of stars) ctx.fillRect(sx, sy, 2, 2);
  // The beam sweeps the sea.
  const angle = -0.6 + 0.5 * Math.sin(state.time * 0.4);
  ctx.save();
  ctx.translate(640, 300);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 640, 0);
  beam.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
  beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(640, -90);
  ctx.lineTo(640, 90);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glow(ctx, 640, 300, 200, 'rgba(255, 200, 90, A)', 0.6);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(640, 300, 54, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(620, 360, 40, 240);
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
  text(ctx, 'The light is lit.', 640, 140, 52, '#f7e3b0', 'center', '700');
  text(ctx, 'Gull Rock shines again — and the ships out on the dark water turn home.', 640, 190, 20, '#e8ecf5', 'center');
  text(ctx, `Wren lit the lamp in ${minutes}:${seconds}, in ${state.clicks} clicks.`, 640, 660, 18, '#c9d6ea', 'center');
  text(ctx, 'Click to play again', 640, 690, 16, '#ffd76a', 'center');
}

// -- the frame -------------------------------------------------------------------

/** Draw one whole frame: title, play, or ending. */
export function draw(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
    return;
  }
  if (state.screen === 'ending') {
    drawEnding(ctx, state);
    return;
  }
  const scene = SCENES[state.scene];
  if (state.scene === 'cottage') paintCottage(ctx, state);
  else if (state.scene === 'dock') paintDock(ctx, state);
  else paintLampRoom(ctx, state);
  // The floor the characters stand on is the scene's walk line.
  if (state.scene === 'cottage') drawMaren(ctx, state);
  if (state.scene === 'dock') drawBram(ctx, state);
  drawWren(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawTopBar(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
}

/** The on-screen targets in one list, in the order Tab cycles them. */
export function cycleTargets(state) {
  const scene = SCENES[state.scene];
  return [
    ...scene.hotspots.map((h) => ({ ...h, kind: 'hotspot' })),
    ...scene.npcs.map((n) => ({ id: n.id, x: n.x, y: n.y - 70, r: 40, label: n.name, verb: n.label, kind: 'npc' })),
    ...scene.exits.map((e) => ({ ...e, r: 34, verb: e.label, kind: 'exit' })),
  ];
}
