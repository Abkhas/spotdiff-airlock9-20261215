// Bay scene: draws one docking bay as 48 real objects on six shelves —
// crates, tanks, pipes, valves, lamps, panels, coils and signs — so a
// difference is a thing in the world, never a badge on an empty circle.
export const PANEL = { y: 118, w: 488, h: 372, leftX: 12, rightX: 524 };
export const CELL = { w: PANEL.w / 8, h: (PANEL.h - 30) / 6 };
export function cellCenter(panelX, cell) {
  const col = cell % 8, row = Math.floor(cell / 8);
  return { x: panelX + col * CELL.w + CELL.w / 2, y: PANEL.y + 30 + row * CELL.h + CELL.h / 2 };
}
export function cellAtPoint(x, y) {
  for (const panelX of [PANEL.leftX, PANEL.rightX]) {
    if (x >= panelX && x < panelX + PANEL.w && y >= PANEL.y + 30 && y < PANEL.y + PANEL.h) {
      const col = Math.floor((x - panelX) / CELL.w);
      const row = Math.floor((y - PANEL.y - 30) / CELL.h);
      return row * 8 + col;
    }
  }
  return -1;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function drawObject(ctx, obj, cx, cy) {
  const c = obj.color, dark = shade(c, 0.55), light = shade(c, 1.35);
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(0, 21, 22, 5, 0, 0, 7); ctx.fill();
  if (obj.missing) {
    ctx.strokeStyle = '#5a6b74'; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
    ctx.strokeRect(-20, -18, 40, 38); ctx.setLineDash([]);
    ctx.strokeStyle = '#c94f4f'; ctx.beginPath();
    ctx.moveTo(-14, -14); ctx.quadraticCurveTo(-4, 2, -12, 16);
    ctx.moveTo(12, -16); ctx.quadraticCurveTo(4, 0, 14, 14); ctx.stroke();
    ctx.fillStyle = '#ff8a7a'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText('GONE', 0, 4);
  } else if (obj.kind === 'crate') {
    ctx.fillStyle = c; ctx.fillRect(-21, -17, 42, 36);
    ctx.fillStyle = light; ctx.fillRect(-21, -17, 42, 7);
    ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.strokeRect(-21, -17, 42, 36);
    ctx.beginPath(); ctx.moveTo(-21, -17); ctx.lineTo(21, 19);
    ctx.moveTo(21, -17); ctx.lineTo(-21, 19); ctx.stroke();
    ctx.fillStyle = '#10181d'; ctx.fillRect(-14, -5, 28, 11);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, 3);
  } else if (obj.kind === 'tank') {
    ctx.fillStyle = c; rr(ctx, -13, -20, 26, 40, 11); ctx.fill();
    ctx.fillStyle = light; rr(ctx, -9, -18, 7, 36, 4); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; rr(ctx, -13, -20, 26, 40, 11); ctx.stroke();
    ctx.fillStyle = dark; ctx.fillRect(-5, -25, 10, 6);
    ctx.fillStyle = '#10181d'; ctx.fillRect(-12, -2, 24, 11);
    ctx.fillStyle = '#bff3ff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, 6);
    ctx.strokeStyle = '#dfe9ec'; ctx.beginPath(); ctx.arc(0, -12, 5, 0, 7); ctx.stroke();
  } else if (obj.kind === 'pipe') {
    ctx.strokeStyle = c; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, 14); ctx.lineTo(-6, 14); ctx.lineTo(-6, -12); ctx.lineTo(20, -12); ctx.stroke();
    ctx.strokeStyle = light; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(-9, 10); ctx.lineTo(-9, -15); ctx.lineTo(20, -15); ctx.stroke();
    ctx.fillStyle = dark; ctx.fillRect(-12, 6, 12, 15); ctx.fillRect(14, -19, 11, 14);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 4, 8);
  } else if (obj.kind === 'valve') {
    ctx.fillStyle = dark; ctx.fillRect(-4, -4, 8, 24);
    ctx.strokeStyle = c; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -9, 15, 0, 7); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + obj.variant;
      ctx.beginPath(); ctx.moveTo(0, -9);
      ctx.lineTo(Math.cos(a) * 15, -9 + Math.sin(a) * 15); ctx.stroke();
    }
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(0, -9, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#10181d'; ctx.fillRect(-14, 13, 28, 10);
    ctx.fillStyle = '#ffd9a8'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, 20);
  } else if (obj.kind === 'lamp') {
    ctx.strokeStyle = '#39464e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, -12); ctx.stroke();
    const glow = ctx.createRadialGradient(0, 2, 2, 0, 2, 27);
    glow.addColorStop(0, 'rgba(255,230,150,.75)'); glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 2, 27, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(-16, -4); ctx.lineTo(16, -4); ctx.lineTo(9, -15); ctx.lineTo(-9, -15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(0, 3, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, 22);
  } else if (obj.kind === 'panel') {
    ctx.fillStyle = '#22323c'; rr(ctx, -21, -19, 42, 39, 4); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 2.5; rr(ctx, -21, -19, 42, 39, 4); ctx.stroke();
    ctx.fillStyle = '#0b2b33'; ctx.fillRect(-16, -14, 32, 15);
    ctx.strokeStyle = '#57e6c9'; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(-15, -6);
    for (let i = 0; i <= 6; i++) ctx.lineTo(-15 + i * 5, -6 + Math.sin(i * 1.7 + obj.variant) * 4);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === obj.variant ? '#ffcf5c' : c;
      ctx.beginPath(); ctx.arc(-13 + i * 9, 8, 3.4, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#bff3ff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, 18);
  } else if (obj.kind === 'coil') {
    ctx.strokeStyle = c; ctx.lineWidth = 4.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(0, -13 + i * 9, 18 - i, 6.5, 0, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = light; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, -13, 18, 6.5, 0, 3.4, 6); ctx.stroke();
    ctx.fillStyle = '#10181d'; ctx.fillRect(-14, 12, 28, 10);
    ctx.fillStyle = '#ffd9a8'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, 19);
  } else {
    ctx.fillStyle = c; rr(ctx, -22, -16, 44, 30, 3); ctx.fill();
    ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 2; rr(ctx, -19, -13, 38, 24, 2); ctx.stroke();
    ctx.fillStyle = '#10181d'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText(obj.label, 0, 1);
    ctx.font = 'bold 7px monospace'; ctx.fillText('BAY 9', 0, 10);
    ctx.fillStyle = dark; ctx.fillRect(-3, 14, 6, 9);
  }
  ctx.restore();
}

export function drawBayPanel(ctx, panelX, title, objects, deckIndex, live) {
  ctx.save();
  const wall = ctx.createLinearGradient(panelX, PANEL.y, panelX, PANEL.y + PANEL.h);
  wall.addColorStop(0, live ? '#1a2b33' : '#16242e');
  wall.addColorStop(1, '#0c171f');
  ctx.fillStyle = wall; rr(ctx, panelX, PANEL.y, PANEL.w, PANEL.h, 8); ctx.fill();
  ctx.strokeStyle = live ? '#e0a458' : '#4f86c6'; ctx.lineWidth = 3;
  rr(ctx, panelX, PANEL.y, PANEL.w, PANEL.h, 8); ctx.stroke();
  // wall ribs, shelf lines and a hazard floor strip
  ctx.strokeStyle = 'rgba(140,180,200,.13)'; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(panelX + i * CELL.w, PANEL.y + 30);
    ctx.lineTo(panelX + i * CELL.w, PANEL.y + PANEL.h); ctx.stroke();
  }
  for (let r = 0; r < 6; r++) {
    const y = PANEL.y + 30 + (r + 1) * CELL.h - 3;
    ctx.fillStyle = '#2b3d47'; ctx.fillRect(panelX + 4, y, PANEL.w - 8, 4);
    ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(panelX + 4, y, PANEL.w - 8, 1);
  }
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#c9a227' : '#14181b';
    ctx.save(); ctx.translate(panelX + i * 31, PANEL.y + PANEL.h - 9);
    ctx.transform(1, 0, -0.6, 1, 0, 0); ctx.fillRect(0, 0, 18, 7); ctx.restore();
  }
  ctx.fillStyle = live ? '#ffb45e' : '#8fd0ff';
  ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(title, panelX + PANEL.w / 2, PANEL.y + 21);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = 'bold 9px monospace';
  ctx.fillText(`DECK ${deckIndex + 1}/8 · 48 OBJECTS`, panelX + (live ? PANEL.w - 66 : 66), PANEL.y + 20);
  for (const obj of objects) {
    const { x, y } = cellCenter(panelX, obj.cell);
    drawObject(ctx, obj, x, y);
  }
  ctx.restore();
}

export function drawMarkerRing(ctx, panelX, cell, color, label, pulse) {
  const { x, y } = cellCenter(panelX, cell);
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.shadowColor = color; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.arc(x, y, 27 + pulse, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x + 24, y - 24, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#08131a'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + 24, y - 20);
  ctx.restore();
}
