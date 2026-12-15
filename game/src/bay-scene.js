// Bay scene: one drawn docking bay in perspective — back wall, side
// walls, floor, shelving racks, a crane rail, pipe mains and an airlock
// door — with 48 real objects placed IN the scene at varied sizes:
// lamps hang, signs and panels sit on the wall, valves ride the pipe
// main, big tanks stand on the floor, crates stack in the foreground.
// Same geometry in both panels; only the 12 breaches disagree.
export const PANEL = { y: 118, w: 488, h: 372, leftX: 12, rightX: 524 };

// Hand-placed slots, panel-relative. Back objects are small, foreground
// objects large; no two rows share an x rhythm, so the bay reads as a
// place, never as a grid of badges. kind = what belongs in that spot.
export const SLOTS = [
  // hanging lamps, varied drops from the ceiling beams
  { kind: 'lamp', x: 58, y: 72, s: 0.82 }, { kind: 'lamp', x: 138, y: 60, s: 0.68 },
  { kind: 'lamp', x: 218, y: 76, s: 0.9 }, { kind: 'lamp', x: 298, y: 62, s: 0.7 },
  { kind: 'lamp', x: 378, y: 78, s: 0.92 }, { kind: 'lamp', x: 450, y: 66, s: 0.76 },
  // signs bolted to the back and side walls
  { kind: 'sign', x: 104, y: 118, s: 0.76 }, { kind: 'sign', x: 182, y: 110, s: 0.68 },
  { kind: 'sign', x: 258, y: 120, s: 0.8 }, { kind: 'sign', x: 334, y: 112, s: 0.7 },
  { kind: 'sign', x: 406, y: 120, s: 0.76 }, { kind: 'sign', x: 460, y: 162, s: 0.6 },
  // control panels on the wall and rack ends
  { kind: 'panel', x: 64, y: 168, s: 0.84 }, { kind: 'panel', x: 142, y: 160, s: 0.74 },
  { kind: 'panel', x: 220, y: 170, s: 0.82 }, { kind: 'panel', x: 296, y: 162, s: 0.74 },
  { kind: 'panel', x: 370, y: 170, s: 0.84 }, { kind: 'panel', x: 432, y: 212, s: 0.7 },
  // pipe elbows on the main run and the floor lines
  { kind: 'pipe', x: 96, y: 196, s: 0.9 }, { kind: 'pipe', x: 196, y: 190, s: 0.82 },
  { kind: 'pipe', x: 296, y: 198, s: 0.92 }, { kind: 'pipe', x: 396, y: 192, s: 0.84 },
  { kind: 'pipe', x: 108, y: 306, s: 0.98 }, { kind: 'pipe', x: 384, y: 308, s: 1.0 },
  // valves on the junctions below the main
  { kind: 'valve', x: 140, y: 222, s: 0.8 }, { kind: 'valve', x: 238, y: 216, s: 0.72 },
  { kind: 'valve', x: 338, y: 224, s: 0.82 }, { kind: 'valve', x: 430, y: 258, s: 0.78 },
  { kind: 'valve', x: 58, y: 258, s: 0.8 }, { kind: 'valve', x: 246, y: 256, s: 0.88 },
  // big standing tanks, back row and flanks
  { kind: 'tank', x: 112, y: 252, s: 1.3 }, { kind: 'tank', x: 190, y: 242, s: 1.14 },
  { kind: 'tank', x: 268, y: 254, s: 1.36 }, { kind: 'tank', x: 346, y: 244, s: 1.18 },
  { kind: 'tank', x: 42, y: 312, s: 1.05 }, { kind: 'tank', x: 450, y: 314, s: 1.08 },
  // cable coils on the floor and rack shelves
  { kind: 'coil', x: 150, y: 290, s: 0.88 }, { kind: 'coil', x: 338, y: 292, s: 0.9 },
  { kind: 'coil', x: 176, y: 342, s: 1.0 }, { kind: 'coil', x: 308, y: 344, s: 1.02 },
  { kind: 'coil', x: 84, y: 282, s: 0.8 }, { kind: 'coil', x: 404, y: 284, s: 0.82 },
  // crates stacked in the foreground, one pair two high
  { kind: 'crate', x: 54, y: 336, s: 1.2 }, { kind: 'crate', x: 130, y: 344, s: 1.28 },
  { kind: 'crate', x: 368, y: 336, s: 1.18 }, { kind: 'crate', x: 442, y: 342, s: 1.26 },
  { kind: 'crate', x: 238, y: 324, s: 1.08 }, { kind: 'crate', x: 238, y: 286, s: 0.94 },
];
export const SLOT_KINDS = SLOTS.map((s) => s.kind);

export function cellCenter(panelX, cell) {
  const slot = SLOTS[cell];
  return { x: panelX + slot.x, y: PANEL.y + slot.y };
}
export function cellScale(cell) { return SLOTS[cell].s; }
// A click claims the nearest object whose body it lands on, either panel.
export function cellAtPoint(x, y) {
  let best = -1, bestDist = Infinity;
  for (const panelX of [PANEL.leftX, PANEL.rightX]) {
    SLOTS.forEach((slot, cell) => {
      const dx = x - (panelX + slot.x), dy = y - (PANEL.y + slot.y);
      const dist = Math.hypot(dx, dy);
      if (dist < Math.max(26, 30 * slot.s) && dist < bestDist) {
        best = cell; bestDist = dist;
      }
    });
  }
  return best;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
function poly(ctx, points, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// The room itself: perspective walls and floor, racks, crane, pipe mains,
// airlock door, porthole. Identical in both panels — scenery, not counted
// among the 48 objects, and never where a breach hides.
function drawRoom(ctx, px, live) {
  const top = PANEL.y + 30, bot = PANEL.y + PANEL.h;
  // ceiling, side walls, back wall, floor
  poly(ctx, [[px, top], [px + 488, top], [px + 410, top + 16], [px + 78, top + 16]],
    live ? '#1d2f38' : '#1a2a34');
  poly(ctx, [[px, top], [px + 78, top + 16], [px + 78, top + 238], [px, bot]],
    live ? '#16262f' : '#14222b');
  poly(ctx, [[px + 488, top], [px + 410, top + 16], [px + 410, top + 238], [px + 488, bot]],
    live ? '#14232c' : '#12202a');
  const wall = ctx.createLinearGradient(px, top, px, top + 238);
  wall.addColorStop(0, live ? '#223945' : '#1f333f');
  wall.addColorStop(1, live ? '#182b35' : '#16262f');
  ctx.fillStyle = wall; ctx.fillRect(px + 78, top + 16, 332, 222);
  const floor = ctx.createLinearGradient(px, top + 238, px, bot);
  floor.addColorStop(0, '#24363e'); floor.addColorStop(1, '#16242c');
  poly(ctx, [[px, bot], [px + 78, top + 238], [px + 410, top + 238], [px + 488, bot]],
    floor);
  // wall plate seams and rivets on the back wall
  ctx.strokeStyle = 'rgba(150,190,210,.14)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    line(ctx, px + 78 + i * 55, top + 16, px + 78 + i * 55, top + 238,
      'rgba(150,190,210,.13)', 1);
  }
  line(ctx, px + 78, top + 92, px + 410, top + 92, 'rgba(150,190,210,.13)', 1);
  line(ctx, px + 78, top + 168, px + 410, top + 168, 'rgba(150,190,210,.13)', 1);
  ctx.fillStyle = 'rgba(200,225,235,.35)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.arc(px + 92 + i * 28, top + 24, 1.6, 0, 7); ctx.fill();
  }
  // floor perspective: seams converging on the back wall, walkway paint
  for (let i = 0; i <= 6; i++) {
    line(ctx, px + 78 + i * 55, top + 238, px - 30 + i * 92, bot,
      'rgba(150,190,210,.12)', 1.5);
  }
  for (const [fy, inset] of [[262, 58], [292, 34], [328, 8]]) {
    line(ctx, px + inset, top + fy, px + 488 - inset, top + fy,
      'rgba(150,190,210,.10)', 1.5);
  }
  line(ctx, px + 150, top + 238, px + 96, bot, 'rgba(230,195,74,.35)', 3);
  line(ctx, px + 338, top + 238, px + 392, bot, 'rgba(230,195,74,.35)', 3);
  // ceiling beams and the crane rail with trolley, cable and hook
  for (const bx of [40, 150, 260, 370, 460]) {
    line(ctx, px + bx, top, px + 78 + (bx / 488) * 332, top + 16,
      'rgba(120,160,180,.28)', 4);
  }
  ctx.fillStyle = '#31454f'; ctx.fillRect(px + 6, top + 12, 476, 7);
  ctx.fillStyle = '#e6c34a'; ctx.fillRect(px + 6, top + 12, 476, 2);
  ctx.fillStyle = '#3d5563'; rr(ctx, px + 14, top + 8, 34, 16, 3); ctx.fill();
  ctx.strokeStyle = '#e6c34a'; ctx.lineWidth = 2;
  rr(ctx, px + 14, top + 8, 34, 16, 3); ctx.stroke();
  line(ctx, px + 31, top + 24, px + 31, top + 104, '#9fb8c4', 2);
  ctx.strokeStyle = '#e6c34a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px + 31, top + 112, 7, 0.4, 5.2); ctx.stroke();
  // porthole with stars, high on the back wall between the lamps
  ctx.fillStyle = '#0a1a28';
  ctx.beginPath(); ctx.arc(px + 244, top + 44, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5f7d8c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px + 244, top + 44, 13, 0, 7); ctx.stroke();
  ctx.fillStyle = '#cfe8ff';
  for (const [sx, sy] of [[-6, -4], [3, -7], [7, 2], [-2, 6], [-8, 3]]) {
    ctx.fillRect(px + 244 + sx, top + 44 + sy, 2, 2);
  }
  // airlock door outline behind the tanks, wheel at its centre
  ctx.strokeStyle = 'rgba(160,200,220,.4)'; ctx.lineWidth = 3;
  rr(ctx, px + 212, top + 118, 64, 120, 26); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,200,220,.22)'; ctx.lineWidth = 2;
  rr(ctx, px + 220, top + 126, 48, 104, 20); ctx.stroke();
  ctx.beginPath(); ctx.arc(px + 244, top + 182, 11, 0, 7); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.5;
    line(ctx, px + 244, top + 182, px + 244 + Math.cos(a) * 11,
      top + 182 + Math.sin(a) * 11, 'rgba(160,200,220,.3)', 2);
  }
  // pipe mains: one high run, one at valve height, drops at both ends
  for (const [py, pw] of [[top + 100, 7], [top + 166, 9]]) {
    line(ctx, px + 30, py, px + 458, py, '#3a5566', pw);
    line(ctx, px + 30, py - pw / 3, px + 458, py - pw / 3, '#6d93a8', 2);
    for (const fx of [96, 196, 296, 396]) {
      ctx.fillStyle = '#2b404d'; ctx.fillRect(px + fx - 5, py - pw / 2 - 2, 10, pw + 4);
    }
  }
  line(ctx, px + 30, top + 100, px + 30, top + 250, '#3a5566', 7);
  line(ctx, px + 458, top + 100, px + 458, top + 250, '#3a5566', 7);
  // shelving racks against both side walls: posts and shelf planks,
  // kept to the edges so the planks never slice across the tanks
  for (const rx of [px + 6, px + 424]) {
    ctx.fillStyle = '#2b404d';
    ctx.fillRect(rx, top + 96, 6, 190); ctx.fillRect(rx + 52, top + 96, 6, 190);
    for (const sy of [140, 196, 252]) {
      ctx.fillStyle = '#38505f'; ctx.fillRect(rx - 2, top + sy, 64, 5);
      ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(rx - 2, top + sy, 64, 1.5);
    }
  }
  // hanging cables sagging between the lamp drops, wall vents, and warm
  // pools of lamplight on the floor — depth cues, identical both panels
  ctx.strokeStyle = 'rgba(10,16,20,.65)'; ctx.lineWidth = 2.5;
  for (const [x1, x2] of [[58, 138], [138, 218], [218, 298], [298, 378], [378, 450]]) {
    ctx.beginPath(); ctx.moveTo(px + x1, top + 14);
    ctx.quadraticCurveTo(px + (x1 + x2) / 2, top + 40, px + x2, top + 14);
    ctx.stroke();
  }
  for (const vx of [96, 372]) {
    ctx.fillStyle = '#1a2b34'; ctx.fillRect(px + vx, top + 26, 34, 20);
    ctx.strokeStyle = 'rgba(150,190,210,.35)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(px + vx, top + 26, 34, 20);
    for (let i = 1; i < 4; i++) {
      line(ctx, px + vx + 3, top + 26 + i * 5, px + vx + 31, top + 26 + i * 5,
        'rgba(150,190,210,.3)', 1.5);
    }
  }
  for (const lx of [58, 138, 218, 298, 378, 450]) {
    const pool = ctx.createRadialGradient(px + lx, top + 300, 4, px + lx, top + 300, 62);
    pool.addColorStop(0, 'rgba(255,214,130,.13)');
    pool.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = pool;
    ctx.beginPath(); ctx.ellipse(px + lx, top + 300, 62, 17, 0, 0, 7); ctx.fill();
  }
  // hazard strip along the floor edge
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#c9a227' : '#14181b';
    ctx.save(); ctx.translate(px + i * 31, bot - 9);
    ctx.transform(1, 0, -0.6, 1, 0, 0); ctx.fillRect(0, 0, 18, 7); ctx.restore();
  }
}

// One bay object at its slot scale. Labels print only on breach-relevant
// objects (the 12 breaches and swap partners): the rest of the bay is
// clean drawn kit, so a renumbered tag is a thing you hunt, not noise.
function drawObject(ctx, obj, cx, cy, s) {
  const c = obj.color, dark = shade(c, 0.55), light = shade(c, 1.35);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.beginPath(); ctx.ellipse(0, 21, 23, 5, 0, 0, 7); ctx.fill();
  const tag = (y, fg) => {
    if (!obj.labelled) return;
    ctx.fillStyle = '#10181d'; ctx.fillRect(-15, y, 30, 11);
    ctx.fillStyle = fg; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, y + 8.5);
  };
  if (obj.missing) {
    ctx.strokeStyle = '#8aa0ac'; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
    ctx.strokeRect(-20, -18, 40, 38); ctx.setLineDash([]);
    ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, -14); ctx.quadraticCurveTo(-4, 2, -12, 16);
    ctx.moveTo(12, -16); ctx.quadraticCurveTo(4, 0, 14, 14); ctx.stroke();
    ctx.fillStyle = '#ff8a7a'; ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('GONE', 0, 4);
  } else if (obj.kind === 'crate') {
    ctx.fillStyle = c; ctx.fillRect(-22, -18, 44, 38);
    ctx.fillStyle = light; ctx.fillRect(-22, -18, 44, 8);
    ctx.fillStyle = dark; ctx.fillRect(-22, 12, 44, 8);
    ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.strokeRect(-22, -18, 44, 38);
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-22, -18); ctx.lineTo(22, 20);
    ctx.moveTo(22, -18); ctx.lineTo(-22, 20); ctx.stroke();
    ctx.fillStyle = 'rgba(16,24,29,.85)'; ctx.fillRect(-22, -3, 44, 6);
    tag(-6, '#ffe9a8');
  } else if (obj.kind === 'tank') {
    ctx.fillStyle = c; rr(ctx, -14, -24, 28, 46, 12); ctx.fill();
    ctx.fillStyle = light; rr(ctx, -10, -21, 8, 40, 4); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2.5; rr(ctx, -14, -24, 28, 46, 12); ctx.stroke();
    ctx.fillStyle = dark; ctx.fillRect(-6, -30, 12, 7);
    ctx.fillRect(-14, -6, 28, 4); ctx.fillRect(-14, 10, 28, 4);
    ctx.strokeStyle = '#dfe9ec'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(6, -15, 5, 0, 7); ctx.stroke();
    line(ctx, 6, -15, 9, -18, '#dfe9ec', 1.6);
    tag(-1, '#bff3ff');
  } else if (obj.kind === 'pipe') {
    ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, 15); ctx.lineTo(-7, 15);
    ctx.lineTo(-7, -13); ctx.lineTo(22, -13); ctx.stroke();
    ctx.strokeStyle = light; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-24, 10); ctx.lineTo(-11, 10);
    ctx.lineTo(-11, -17); ctx.lineTo(22, -17); ctx.stroke();
    ctx.fillStyle = dark;
    ctx.fillRect(-14, 7, 14, 16); ctx.fillRect(15, -20, 13, 15);
    ctx.fillStyle = '#dfe9ec';
    for (const [bx, by] of [[-11, 10], [-3, 10], [18, -17], [25, -17]]) {
      ctx.beginPath(); ctx.arc(bx, by, 1.8, 0, 7); ctx.fill();
    }
    tag(2, '#ffffff');
  } else if (obj.kind === 'valve') {
    ctx.fillStyle = dark; ctx.fillRect(-4, -2, 8, 24);
    ctx.fillRect(-11, 18, 22, 5);
    ctx.strokeStyle = c; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(0, -11, 16, 0, 7); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + obj.variant;
      ctx.beginPath(); ctx.moveTo(0, -11);
      ctx.lineTo(Math.cos(a) * 16, -11 + Math.sin(a) * 16); ctx.stroke();
    }
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(0, -11, 5, 0, 7); ctx.fill();
    tag(6, '#ffd9a8');
  } else if (obj.kind === 'lamp') {
    line(ctx, 0, -34, 0, -13, '#39464e', 3);
    const glow = ctx.createRadialGradient(0, 3, 2, 0, 3, 30);
    glow.addColorStop(0, 'rgba(255,230,150,.8)');
    glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 3, 30, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(-17, -4); ctx.lineTo(17, -4); ctx.lineTo(9, -16);
    ctx.lineTo(-9, -16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(0, 3, 8.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.stroke();
    tag(13, '#ffe9a8');
  } else if (obj.kind === 'panel') {
    ctx.fillStyle = '#22323c'; rr(ctx, -22, -20, 44, 41, 4); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 2.5; rr(ctx, -22, -20, 44, 41, 4); ctx.stroke();
    ctx.fillStyle = '#0b2b33'; ctx.fillRect(-17, -15, 34, 16);
    ctx.strokeStyle = '#57e6c9'; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(-16, -7);
    for (let i = 0; i <= 6; i++) {
      ctx.lineTo(-16 + i * 5.3, -7 + Math.sin(i * 1.7 + obj.variant) * 4);
    }
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === obj.variant ? '#ffcf5c' : c;
      ctx.beginPath(); ctx.arc(-14 + i * 9.5, 7, 3.6, 0, 7); ctx.fill();
    }
    tag(11, '#bff3ff');
  } else if (obj.kind === 'coil') {
    ctx.strokeStyle = c; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(0, -14 + i * 9.5, 19 - i, 7, 0, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = light; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, -14, 19, 7, 0, 3.4, 6); ctx.stroke();
    line(ctx, 16, 12, 24, 20, c, 3.5);
    tag(12, '#ffd9a8');
  } else { // sign: a wall plate; unlabelled ones carry a hazard arrow
    ctx.fillStyle = c; rr(ctx, -23, -16, 46, 31, 3); ctx.fill();
    ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 2; rr(ctx, -20, -13, 40, 25, 2); ctx.stroke();
    ctx.fillStyle = dark; ctx.fillRect(-3, 15, 6, 8);
    if (obj.labelled) {
      ctx.fillStyle = '#10181d'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText(obj.label, 0, 0);
      ctx.font = 'bold 7px monospace'; ctx.fillText('BAY 9', 0, 10);
    } else {
      ctx.fillStyle = '#10181d';
      ctx.beginPath();
      ctx.moveTo(-13, -3); ctx.lineTo(5, -3); ctx.lineTo(5, -9);
      ctx.lineTo(15, 0); ctx.lineTo(5, 9); ctx.lineTo(5, 3);
      ctx.lineTo(-13, 3); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawBayPanel(ctx, panelX, title, objects, deckIndex, live) {
  ctx.save();
  rr(ctx, panelX, PANEL.y, PANEL.w, PANEL.h, 8); ctx.clip();
  ctx.fillStyle = '#101e27'; ctx.fillRect(panelX, PANEL.y, PANEL.w, PANEL.h);
  // title bar above the room
  ctx.fillStyle = live ? '#2a2118' : '#16283a';
  ctx.fillRect(panelX, PANEL.y, PANEL.w, 30);
  ctx.fillStyle = live ? '#ffb45e' : '#8fd0ff';
  ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(title, panelX + PANEL.w / 2, PANEL.y + 21);
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = 'bold 9px monospace';
  ctx.fillText(`DECK ${deckIndex + 1}/8 · 48 OBJECTS`,
    panelX + (live ? PANEL.w - 62 : 62), PANEL.y + 20);
  drawRoom(ctx, panelX, live);
  // painter's order: back objects first, foreground stacks over them
  const placed = [...objects].sort((a, b) => SLOTS[a.cell].y - SLOTS[b.cell].y);
  for (const obj of placed) {
    const slot = SLOTS[obj.cell];
    drawObject(ctx, obj, panelX + slot.x, PANEL.y + slot.y, slot.s);
  }
  ctx.restore();
  ctx.strokeStyle = live ? '#e0a458' : '#4f86c6'; ctx.lineWidth = 3;
  rr(ctx, panelX, PANEL.y, PANEL.w, PANEL.h, 8); ctx.stroke();
}

export function drawMarkerRing(ctx, panelX, cell, color, label, pulse) {
  const { x, y } = cellCenter(panelX, cell);
  const r = Math.max(21, Math.min(38, 29 * cellScale(cell))) + pulse;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.shadowColor = color; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x + r * 0.82, y - r * 0.82, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#08131a'; ctx.font = '900 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + r * 0.82, y - r * 0.82 + 4);
  ctx.restore();
}
