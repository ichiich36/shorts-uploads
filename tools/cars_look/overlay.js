// 2D layer on top of the 3D picture: chips, callouts with leader lines, read-outs. Same look in every part.
import { clamp, V } from './stage.js';
import { tpmsIcon } from './props.js';
export const COL = { white: '#f1f5f9', yellow: '#fde047', green: '#4ade80', red: '#f84848', orange: '#fb923c', blue: '#60a5fa', cyan: '#38bdf8', amber: '#ffb020', teal: '#2dd4bf' };
const FONT = 'Inter, sans-serif', DARK = 'rgba(9,14,26,0.86)';
export const k01 = (t, t0, d = 0.25) => clamp((t - t0) / d);
export const pop = (t, t0, d = 0.35) => t < t0 ? 0 : Math.max(0, 1 - (t - t0) / d);
export class Overlay {
  // Labels are placed on a 980 wide grid: (0..980, 0..940) is the middle of the full-screen picture, free of header, captions and app buttons.
  constructor(W, H) { this.s = W / 980; this.oy = H / 2 - 470 * this.s; const c = document.createElement('canvas'); c.width = W; c.height = H; Object.assign(this, { W, H, canvas: c, g: c.getContext('2d') }); }
  begin(src) { this.raw(g => g.drawImage(src, 0, 0, this.W, this.H)); }
  raw(fn) { const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; fn(g); g.setTransform(this.s, 0, 0, this.s, 0, this.oy); }      // draw in real pixels (split screens)
  url() { return this.canvas.toDataURL('image/jpeg', 0.95); }
  at(obj, cam, p = V(0, 0, 0)) { const q = p.clone().applyMatrix4(obj.matrixWorld).project(cam); return [(q.x + 1) / 2 * this.W / this.s, ((1 - q.y) / 2 * this.H - this.oy) / this.s]; }
  text(s, x, y, size, col = COL.white, k = 1, align = 'center', weight = 900) { if (k <= 0.01) return; const g = this.g; g.save(); g.globalAlpha = k; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = size * 0.3; g.shadowOffsetY = 2; g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
  // rounded label centred on (x, y); p = pop 0..1; to = [x, y] draws a leader line to a part
  chip(s, x, y, col, k = 1, p = 0, size = 34, to = null) {
    if (k <= 0.01) return; const g = this.g; g.save(); g.globalAlpha = k; g.font = `800 ${size}px ${FONT}`; const w = g.measureText(s).width + size * 1.1, h = size * 1.75, e = 1 + 0.12 * p;
    if (to) { g.strokeStyle = col; g.lineWidth = 4; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(...to); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(...to, 9, 0, 7); g.fill(); g.fillStyle = '#0a0e18'; g.beginPath(); g.arc(...to, 4, 0, 7); g.fill(); g.shadowBlur = 0; }
    g.translate(x, y); g.scale(e, e); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 4; g.fillStyle = DARK; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * 0.28); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; g.strokeStyle = col; g.lineWidth = 4; g.stroke(); g.fillStyle = COL.white; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 2); g.restore(); }
  // small panel with label/value rows, top left at (x, y)
  panel(rows, x, y, k = 1, w = 330) { if (k <= 0.01) return; const g = this.g, lh = 48; g.save(); g.globalAlpha = k; g.fillStyle = DARK; g.beginPath(); g.roundRect(x, y, w, rows.length * lh + 22, 16); g.fill();
    rows.forEach(([a, b, col], i) => { const yy = y + 11 + lh * (i + 0.5) + 1; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `700 25px ${FONT}`; g.fillStyle = '#a9b6c8'; g.fillText(a, x + 20, yy); g.textAlign = 'right'; g.font = `900 32px ${FONT}`; g.fillStyle = col ?? COL.white; g.fillText(b, x + w - 20, yy); }); g.restore(); }
  lamp(x, y, s, on, k = 1) { if (k <= 0.01) return; const g = this.g, r = 82 * s; g.save(); g.globalAlpha = k; g.fillStyle = DARK; g.beginPath(); g.roundRect(x - r, y - r, 2 * r, 2 * r, 22 * s); g.fill(); g.lineWidth = 4; g.strokeStyle = on > 0.5 ? COL.amber : '#4a5261'; g.stroke(); g.shadowColor = '#ffa812'; g.shadowBlur = 34 * s * on; tpmsIcon(g, x, y - 2 * s, 0.72 * s, on > 0.5 ? '#ffb528' : '#5a6272', 12); g.restore(); }
  // rounded marker frame around a number (centre, width, height)
  frame(x, y, w, h, col, a = 1, lw = 8) { if (a <= 0.004) return; const c = this.g; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h * 0.42); c.stroke(); c.restore(); }
  ring(x, y, r, col, k, w = 5) { if (k <= 0.01) return; const g = this.g; g.save(); g.globalAlpha = k; g.strokeStyle = col; g.lineWidth = w; g.shadowColor = col; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); }
}
