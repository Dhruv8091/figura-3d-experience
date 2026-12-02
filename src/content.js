// All on-screen copy is taken from FIGURA_Investor_Pitch_Final_11_Slides.pptx.
import { screenBG, goldRule, card, cardRow, SERIF, SANS, C, text, drawLogo, rrect, goldGrad } from './panels.js';

function head(ctx, W, u, pad, title, sub, { tSize = 54, y = 108 } = {}) {
  let yy = text(ctx, title, pad, y * u, { size: tSize * u, family: SERIF, color: C.ivory, maxW: W - pad * 2 });
  goldRule(ctx, pad, yy + 8 * u, 120 * u, u);
  if (sub) yy = text(ctx, sub, pad, yy + 24 * u, { size: 22 * u, color: C.ivoryDim, maxW: W - pad * 2 });
  return yy;
}

// ---- Exterior monolith ---------------------------------------------------
export const monolithTitle = (ctx, W, H, u) => {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0F3A2D'); g.addColorStop(1, '#041611');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,164,74,0.6)'; ctx.lineWidth = 3 * u; ctx.strokeRect(30 * u, 30 * u, W - 60 * u, H - 60 * u);
  text(ctx, 'INVESTOR PRESENTATION', W / 2, 110 * u, { size: 26 * u, color: C.gold, spacing: 8 * u, align: 'center' });
  drawLogo(ctx, W / 2 - 150 * u, 230 * u, 300 * u);
  text(ctx, 'FIGURA', W / 2 + 14 * u, 600 * u, { size: 150 * u, family: SERIF, color: C.gold2, spacing: 26 * u, align: 'center' });
  text(ctx, 'An Art of making Luxury', W / 2, 790 * u, { size: 52 * u, family: SERIF, style: 'italic', color: C.ivory, align: 'center' });
  goldRule(ctx, W / 2 - 160 * u, 900 * u, 320 * u, u * 1.5);
  text(ctx, 'Tailored luxury packaging', W / 2, 960 * u, { size: 50 * u, color: C.ivory, align: 'center' });
  text(ctx, '2027 expansion pitch', W / 2, 1035 * u, { size: 50 * u, color: C.ivoryDim, align: 'center' });
  text(ctx, 'QUALITY  •  SUSTAINABLE  •  LUXURY', W / 2, 1220 * u, { size: 30 * u, color: C.gold, spacing: 6 * u, align: 'center' });
};
export const monolithThanks = (ctx, W, H, u) => {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0F3A2D'); g.addColorStop(1, '#041611');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,164,74,0.6)'; ctx.lineWidth = 3 * u; ctx.strokeRect(30 * u, 30 * u, W - 60 * u, H - 60 * u);
  drawLogo(ctx, W / 2 - 130 * u, 170 * u, 260 * u);
  text(ctx, 'THANK', W / 2 + 10 * u, 560 * u, { size: 160 * u, family: SERIF, color: C.gold2, spacing: 20 * u, align: 'center' });
  text(ctx, 'YOU', W / 2 + 10 * u, 740 * u, { size: 160 * u, family: SERIF, color: C.gold2, spacing: 20 * u, align: 'center' });
  text(ctx, 'An Art of making Luxury', W / 2, 960 * u, { size: 50 * u, family: SERIF, style: 'italic', color: C.ivory, align: 'center' });
  goldRule(ctx, W / 2 - 160 * u, 1070 * u, 320 * u, u * 1.5);
  text(ctx, 'Questions & Discussion', W / 2, 1130 * u, { size: 54 * u, color: C.ivory, align: 'center' });
};

// ---- Façade sign ------------------------------------------------------------
export const facadeSign = (ctx, W, H, u) => {
  ctx.fillStyle = '#fff';
  const s = H * 0.78; const total = s * 0.95 + 40 * u + 560 * u; const x0 = W / 2 - total / 2;
  drawLogo(ctx, x0, H * 0.11, s, '#fff');
  text(ctx, 'FIGURA', x0 + s + 40 * u, H * 0.5, { size: H * 0.62, family: SERIF, color: '#fff', spacing: 30 * u, baseline: 'middle' });
};

// ---- Reception ---------------------------------------------------------------
export const receptionGold = (ctx, W, H, u) => {
  drawLogo(ctx, W / 2 - 70 * u, 20 * u, 140 * u, '#fff');
  text(ctx, 'FIGURA', W / 2 + 12 * u, 180 * u, { size: 92 * u, family: SERIF, color: '#fff', spacing: 30 * u, align: 'center' });
  text(ctx, 'An Art of making Luxury', W / 2, 300 * u, { size: 34 * u, family: SERIF, style: 'italic', color: '#fff', align: 'center' });
  ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 60 * u, 362 * u, 120 * u, 2 * u);
};
export const receptionPrint = (ctx, W, H, u) => {
  text(ctx, 'WHO WE ARE', W / 2, 10 * u, { size: 20 * u, color: C.gold2, spacing: 8 * u, align: 'center' });
  const y = text(ctx, 'Our purpose: make packaging part of the premium brand experience.', W / 2, 46 * u, { size: 34 * u, family: SERIF, color: C.ivory, align: 'center', maxW: W * 0.8, lh: 1.25 });
  text(ctx, 'Tailored luxury packaging   •   Quality  •  Sustainable  •  Luxury', W / 2, y + 14 * u, { size: 18 * u, color: C.ivoryMute, align: 'center', spacing: 2 * u });
};

export const doorSign = (label) => (ctx, W, H, u) => {
  ctx.fillStyle = '#0A2A20'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,164,74,0.7)'; ctx.lineWidth = 3 * u; ctx.strokeRect(8 * u, 8 * u, W - 16 * u, H - 16 * u);
  text(ctx, label.toUpperCase(), W / 2, H / 2 + 2 * u, { size: H * 0.36, color: C.gold2, spacing: 10 * u, align: 'center', baseline: 'middle' });
};

// ---- Boardroom -----------------------------------------------------------------
export const visionMission = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Boardroom  ·  Who we are' });
  head(ctx, W, u, pad, 'Who we are', 'Our purpose: make packaging part of the premium brand experience.');
  const y = 255 * u;
  cardRow(ctx, pad, y, W - pad * 2, H - y - pad, 30 * u, u, [
    { label: 'Vision', title: 'To redefine luxury packaging by making sustainable design the standard for premium brands.', titleSize: 30, accent: true },
    { label: 'Mission', title: 'To create customized, sustainable luxury packaging for beauty, fragrance and jewellery brands, helping them elevate their products while staying true to their identity.', titleSize: 30 }
  ]);
};
export const orgChart = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Boardroom  ·  Organisation' });
  head(ctx, W, u, pad, 'Organisation & operating model', 'Six roles, with design owned internally and production outsourced.', { tSize: 44 });
  const box = (cx, cy, w, label, accent) => {
    const h = 50 * u; ctx.fillStyle = accent ? 'rgba(201,164,74,0.18)' : 'rgba(244,240,230,0.05)'; rrect(ctx, cx - w / 2, cy - h / 2, w, h, 8 * u); ctx.fill();
    ctx.strokeStyle = accent ? C.gold : 'rgba(201,164,74,0.5)'; ctx.lineWidth = 1.5 * u; rrect(ctx, cx - w / 2, cy - h / 2, w, h, 8 * u); ctx.stroke();
    text(ctx, label, cx, cy, { size: 21 * u, color: C.ivory, align: 'center', baseline: 'middle' });
  };
  const line = (x0, y0, x1, y1) => { ctx.strokeStyle = 'rgba(201,164,74,0.55)'; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  const cx = W / 2, y1 = 246 * u, y2 = 320 * u, y3 = 394 * u;
  const m = [cx - 190 * u, cx + 190 * u], e = [cx - 300 * u, cx, cx + 300 * u];
  line(cx, y1 + 25 * u, cx, y1 + 37 * u); line(m[0], y1 + 37 * u, m[1], y1 + 37 * u); m.forEach(x => line(x, y1 + 37 * u, x, y2 - 25 * u));
  m.forEach(x => line(x, y2 + 25 * u, x, y2 + 37 * u)); line(e[0], y2 + 37 * u, e[2], y2 + 37 * u); e.forEach(x => line(x, y2 + 37 * u, x, y3 - 25 * u));
  box(cx, y1, 260 * u, 'CEO / Founder', true);
  box(m[0], y2, 340 * u, 'Marketing & Finance Manager'); box(m[1], y2, 340 * u, 'Product & Design Manager');
  box(e[0], y3, 270 * u, 'Sales Executive'); box(e[1], y3, 270 * u, 'Finance Executive'); box(e[2], y3, 290 * u, 'Design & Product Executive');
  // operating flow
  const steps = ['Design & specification', 'Partner production', 'Quality inspection', 'Delivery'];
  const fy = H - pad - 46 * u, fw = (W - pad * 2) / 4;
  steps.forEach((s, i) => {
    const x = pad + i * fw; ctx.fillStyle = i === 0 ? 'rgba(201,164,74,0.85)' : 'rgba(201,164,74,0.16)';
    ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x + fw - 18 * u, fy); ctx.lineTo(x + fw - 2 * u, fy + 22 * u); ctx.lineTo(x + fw - 18 * u, fy + 44 * u); ctx.lineTo(x, fy + 44 * u); ctx.lineTo(x + (i ? 16 * u : 0), fy + 22 * u); ctx.closePath(); ctx.fill();
    text(ctx, s, x + fw / 2, fy + 22 * u, { size: 18 * u, color: i === 0 ? '#06201A' : C.ivory, align: 'center', baseline: 'middle', weight: '600' });
  });
};

export const growthStrategy = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Boardroom  ·  Strategy' });
  head(ctx, W, u, pad, '2027 growth strategy', 'Win repeat B2B orders through samples, service and reliable execution.');
  const ly = 262 * u, gap = 28 * u, cw = (W - pad * 2 - gap * 2) / 3;
  ctx.fillStyle = 'rgba(201,164,74,0.5)'; ctx.fillRect(pad, ly, W - pad * 2, 2 * u);
  for (let i = 0; i < 3; i++) {
    const x = pad + i * (cw + gap);
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x + 14 * u, ly + 1 * u, 9 * u, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,74,0.35)'; ctx.lineWidth = 6 * u; ctx.beginPath(); ctx.arc(x + 14 * u, ly + 1 * u, 16 * u, 0, Math.PI * 2); ctx.stroke();
  }
  cardRow(ctx, pad, ly + 34 * u, W - pad * 2, H - ly - 34 * u - pad, gap, u, [
    { label: 'Q1', title: 'Validate', body: 'Interview 20 buyers; qualify 3 suppliers; develop sample kits.', titleSize: 34, bodySize: 22 },
    { label: 'Q2–Q3', title: 'Acquire', body: 'Target 60 qualified leads; use referrals, LinkedIn and direct outreach.', titleSize: 34, bodySize: 22 },
    { label: 'Q4', title: 'Retain', body: 'Reach 20 active accounts; secure repeat orders and review margins.', titleSize: 34, bodySize: 22, accent: true }
  ]);
};
export const goalsTitle = (ctx, W, H, u) => {
  ctx.fillStyle = 'rgba(6,32,26,0.95)'; rrect(ctx, 0, 0, W, H, 10 * u); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,74,0.6)'; ctx.lineWidth = 1.5 * u; rrect(ctx, 2, 2, W - 4, H - 4, 10 * u); ctx.stroke();
  text(ctx, 'Departmental goals', 30 * u, H / 2, { size: 46 * u, family: SERIF, color: C.ivory, baseline: 'middle' });
  text(ctx, 'Measurable targets to support the 2027 plan.', W - 30 * u, H / 2, { size: 24 * u, color: C.ivoryDim, baseline: 'middle', align: 'right' });
};
export const goalCard = (role, goal) => (ctx, W, H, u) => {
  ctx.fillStyle = '#06201A'; rrect(ctx, 0, 0, W, H, 14 * u); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,74,0.65)'; ctx.lineWidth = 2 * u; rrect(ctx, 2, 2, W - 4, H - 4, 14 * u); ctx.stroke();
  ctx.fillStyle = C.gold; ctx.fillRect(0, 48 * u, 6 * u, 60 * u);
  text(ctx, role.toUpperCase(), 44 * u, 50 * u, { size: 30 * u, color: C.gold2, spacing: 4 * u, maxW: W - 80 * u });
  text(ctx, goal, 44 * u, 150 * u, { size: 52 * u, family: SERIF, color: C.ivory, maxW: W - 90 * u, lh: 1.25 });
};
export const GOALS = [
  ['CEO / Founder', '20 active B2B accounts; monthly performance review'],
  ['Marketing & Finance', '60 qualified leads; 15% operating margin target'],
  ['Sales Executive', '20 active accounts; track conversion and repeat orders'],
  ['Finance Executive', 'Monthly cash forecast; 35% gross margin target'],
  ['Product & Design Manager', '3 qualified suppliers; 95% on-time delivery target'],
  ['Design & Product Executive', '6 sample concepts; target under 3% defect rate']
];

// Waterfall chart for the boardroom screen. p (0..1) animates the bars in sequence.
const FIN = [['Revenue', 0, 120, 'pos'], ['Direct costs', 42, 120, 'neg'], ['Gross profit', 0, 42, 'pos'], ['Operating expenses', 18, 42, 'neg'], ['Operating profit', 0, 18, 'total']];
export const financeChart = (p = 1) => (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Boardroom  ·  Finance' });
  head(ctx, W, u, pad, '2027 financial outlook', 'Illustrative base case  •  ₹ lakh  •  not historical results', { tSize: 44, y: 100 });
  const ease = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  // chart frame
  const cx0 = pad, cx1 = pad + 610 * u, top = 292 * u, base = 428 * u;
  const vy = v => base - v * (base - top) / 120;
  // gridlines
  ctx.font = `${Math.round(12 * u)}px ${SANS}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (const g of [0, 40, 80, 120]) {
    ctx.fillStyle = g ? 'rgba(244,240,230,0.08)' : 'rgba(201,164,74,0.6)'; ctx.fillRect(cx0 + 30 * u, vy(g), cx1 - cx0 - 30 * u, (g ? 1 : 1.6) * u);
    ctx.fillStyle = 'rgba(244,240,230,0.45)'; ctx.fillText(String(g), cx0 + 22 * u, vy(g));
  }
  const slot = (cx1 - cx0 - 30 * u) / FIN.length, bw = 70 * u;
  FIN.forEach(([name, lo, hi, kind], i) => {
    const e = ease(p * 5.2 - i * 0.95);
    const x = cx0 + 30 * u + slot * i + (slot - bw) / 2;
    let y0, y1;
    if (kind === 'neg') { y0 = vy(hi); y1 = vy(hi - (hi - lo) * e); } else { y1 = base; y0 = vy(lo + (hi - lo) * e); }
    if (e > 0.001) {
      if (kind === 'neg') {
        ctx.fillStyle = 'rgba(244,240,230,0.16)'; rrect(ctx, x, y0, bw, Math.max(1, y1 - y0), 4 * u); ctx.fill();
        ctx.strokeStyle = 'rgba(244,240,230,0.55)'; ctx.lineWidth = 1.4 * u; rrect(ctx, x, y0, bw, Math.max(1, y1 - y0), 4 * u); ctx.stroke();
      } else {
        const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, kind === 'total' ? '#F0D690' : '#D9B55E'); g.addColorStop(1, '#8F6F2A');
        ctx.fillStyle = g; rrect(ctx, x, y0, bw, Math.max(1, y1 - y0), 4 * u); ctx.fill();
      }
    }
    // connector to next bar
    if (i < FIN.length - 1 && e > 0.98) {
      const lvl = kind === 'neg' ? lo : hi; const nx = x + slot;
      ctx.save(); ctx.setLineDash([4 * u, 4 * u]); ctx.strokeStyle = 'rgba(201,164,74,0.6)'; ctx.lineWidth = 1.2 * u;
      ctx.beginPath(); ctx.moveTo(x + bw, vy(lvl)); ctx.lineTo(nx, vy(lvl)); ctx.stroke(); ctx.restore();
    }
    // value label
    const a = Math.max(0, Math.min(1, (e - 0.55) / 0.45));
    if (a > 0) {
      ctx.globalAlpha = a;
      text(ctx, (kind === 'neg' ? '−' : '') + (hi - lo), x + bw / 2, (kind === 'neg' ? vy(hi) : vy(hi)) - 34 * u, { size: 24 * u, family: SERIF, color: kind === 'neg' ? C.ivoryDim : C.gold2, align: 'center' });
      ctx.globalAlpha = 1;
    }
    // category label
    text(ctx, name, x + bw / 2, base + 10 * u, { size: 14 * u, color: C.ivoryDim, align: 'center', maxW: slot - 6 * u, lh: 1.2 });
  });
  // KPI column
  const kx = pad + 650 * u, kw = W - pad - kx; const ka = Math.max(0, Math.min(1, (p - 0.55) / 0.35));
  ctx.globalAlpha = ka;
  const tile = (y, h, big, label) => {
    ctx.fillStyle = 'rgba(244,240,230,0.05)'; rrect(ctx, kx, y, kw, h, 8 * u); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,74,0.45)'; ctx.lineWidth = 1.4 * u; rrect(ctx, kx, y, kw, h, 8 * u); ctx.stroke();
    text(ctx, big, kx + 20 * u, y + 12 * u, { size: 40 * u, family: SERIF, color: C.gold2 });
    text(ctx, label, kx + 20 * u, y + 62 * u, { size: 15 * u, color: C.ivoryDim });
  };
  tile(262 * u, 88 * u, '35%', 'Gross margin');
  tile(362 * u, 88 * u, '15%', 'Operating margin');
  ctx.globalAlpha = 1;
  ctx.globalAlpha = ka;
  text(ctx, 'REVENUE BASIS', kx, 206 * u, { size: 12 * u, color: C.gold, spacing: 3 * u });
  text(ctx, '20 accounts × 6 orders × ₹1 lakh', kx, 226 * u, { size: 16 * u, color: C.ivory, maxW: kw });
  ctx.globalAlpha = 1;
};
export const barLabel = () => () => {};
export const investment = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Boardroom  ·  Investment' });
  head(ctx, W, u, pad, 'The investment opportunity', null, { tSize: 50 });
  // left: the ask
  const lx = pad, lw = 330 * u;
  ctx.font = `${Math.round(104 * u)}px ${SERIF}`; const numW = ctx.measureText('₹30').width;
  text(ctx, '₹30', lx, 196 * u, { size: 104 * u, family: SERIF, color: C.gold2 });
  text(ctx, 'lakh', lx + numW + 10 * u, 258 * u, { size: 32 * u, family: SERIF, color: C.gold2 });
  text(ctx, 'Seeking ₹30 lakh in growth capital; investment terms open to negotiation.', lx, 326 * u, { size: 20 * u, color: C.ivory, maxW: lw, lh: 1.35 });
  // right: allocation
  const rows = [['Working capital & inventory', 10], ['Product development & samples', 6], ['Marketing & acquisition', 5], ['Design technology', 4], ['Recruitment & training', 3], ['Contingency', 2]];
  const x0 = pad + 380 * u, x1 = W - pad, bw = x1 - x0; let y = 196 * u;
  text(ctx, 'USE OF FUNDS', x0, y - 22 * u, { size: 12 * u, color: C.gold, spacing: 3 * u });
  rows.forEach(([n, v]) => {
    text(ctx, n, x0, y, { size: 17 * u, color: C.ivory });
    text(ctx, `₹${v}L`, x1, y, { size: 17 * u, color: C.gold2, align: 'right', weight: '600' });
    ctx.fillStyle = 'rgba(244,240,230,0.08)'; rrect(ctx, x0, y + 24 * u, bw, 8 * u, 4 * u); ctx.fill();
    ctx.fillStyle = goldGrad(ctx, x0, 0, x0 + bw, 0); rrect(ctx, x0, y + 24 * u, bw * v / 10, 8 * u, 4 * u); ctx.fill();
    y += 38 * u;
  });
  // footer
  const fy = H - pad - 34 * u;
  ctx.fillStyle = 'rgba(201,164,74,0.12)'; rrect(ctx, pad, fy, W - pad * 2, 34 * u, 6 * u); ctx.fill();
  text(ctx, 'Fund the capacity to serve 20 active accounts without heavy factory investment.', W / 2, fy + 17 * u, { size: 17 * u, color: C.ivory, align: 'center', baseline: 'middle' });
};
// ---- Design lab ------------------------------------------------------------------
function icon(ctx, kind, x, y, s, u) {
  ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 2.2 * u; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  if (kind === 0) { ctx.arc(x + s * 0.38, y + s * 0.42, s * 0.3, 0, Math.PI * 2); ctx.moveTo(x + s * 0.6, y + s * 0.65); ctx.lineTo(x + s * 0.5, y + s * 0.95); ctx.lineTo(x + s * 0.35, y + s * 0.72); }
  if (kind === 1) { ctx.moveTo(x, y + s * 0.3); ctx.lineTo(x + s * 0.5, y); ctx.lineTo(x + s, y + s * 0.3); ctx.lineTo(x + s * 0.5, y + s * 0.6); ctx.closePath(); ctx.moveTo(x, y + s * 0.3); ctx.lineTo(x, y + s * 0.7); ctx.lineTo(x + s * 0.5, y + s); ctx.lineTo(x + s, y + s * 0.7); ctx.lineTo(x + s, y + s * 0.3); ctx.moveTo(x + s * 0.5, y + s * 0.6); ctx.lineTo(x + s * 0.5, y + s); }
  if (kind === 2) { for (let i = 0; i < 3; i++) { ctx.moveTo(x + s * 0.1, y + s * (0.2 + i * 0.3)); ctx.lineTo(x + s * 0.9, y + s * (0.2 + i * 0.3)); ctx.moveTo(x + s * 0.65, y + s * (0.08 + i * 0.3)); ctx.lineTo(x + s * 0.9, y + s * (0.2 + i * 0.3)); } }
  if (kind === 3) { ctx.arc(x + s * 0.5, y + s * 0.5, s * 0.44, 0, Math.PI * 2); ctx.moveTo(x + s * 0.28, y + s * 0.52); ctx.lineTo(x + s * 0.44, y + s * 0.68); ctx.lineTo(x + s * 0.74, y + s * 0.36); }
  ctx.stroke(); ctx.restore();
}
export const labScreen = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Design & development lab' });
  head(ctx, W, u, pad, 'Concept to sample, designed in-house', 'Design is owned internally — design & specification is the first step of the operating model.', { tSize: 46 });
  const svc = ['Design consultation', 'Prototyping', 'Production coordination', 'Quality checks'];
  const y = 274 * u, gap = 18 * u, cw = (W - pad * 2 - gap * 3) / 4, ch = 96 * u;
  text(ctx, 'SERVICES', pad, y - 24 * u, { size: 14 * u, color: C.gold, spacing: 4 * u });
  svc.forEach((s, i) => {
    const x = pad + i * (cw + gap);
    ctx.fillStyle = 'rgba(244,240,230,0.05)'; rrect(ctx, x, y, cw, ch, 10 * u); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,74,0.4)'; ctx.lineWidth = 1.5 * u; rrect(ctx, x, y, cw, ch, 10 * u); ctx.stroke();
    icon(ctx, i, x + 16 * u, y + (ch - 44 * u) / 2, 44 * u, u);
    const two = s.includes(' ');
    text(ctx, s, x + 72 * u, y + ch / 2 - (two ? 12 * u : 0), { size: 18 * u, color: C.ivory, baseline: 'middle', maxW: cw - 82 * u, lh: 1.3 });
  });
  const sy = y + ch + 26 * u, sw = (W - pad * 2 - gap * 2) / 3;
  [['6', 'sample concepts', 'Design & Product Executive target'], ['3', 'qualified suppliers', 'Product & Design Manager target'], ['Q1', 'sample kits', '2027 Validate phase']].forEach(([big, a, b], i) => {
    const x = pad + i * (sw + gap);
    ctx.fillStyle = 'rgba(201,164,74,0.08)'; rrect(ctx, x, sy, sw, 78 * u, 8 * u); ctx.fill();
    ctx.font = `${Math.round(44 * u)}px ${SERIF}`; const bwid = ctx.measureText(big).width;
    text(ctx, big, x + 16 * u, sy + 14 * u, { size: 44 * u, family: SERIF, color: C.gold2 });
    const tx = x + 16 * u + bwid + 14 * u;
    text(ctx, a, tx, sy + 16 * u, { size: 19 * u, color: C.ivory, maxW: x + sw - tx - 10 * u });
    text(ctx, b, tx, sy + 44 * u, { size: 13 * u, color: C.ivoryMute, maxW: x + sw - tx - 10 * u });
  });
};
export const protoCard = (ctx, W, H, u) => {
  ctx.fillStyle = 'rgba(6,32,26,0.95)'; rrect(ctx, 0, 0, W, H, 18 * u); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,74,0.7)'; ctx.lineWidth = 3 * u; rrect(ctx, 3, 3, W - 6, H - 6, 18 * u); ctx.stroke();
  text(ctx, 'PROTOTYPING', 60 * u, 60 * u, { size: 36 * u, color: C.gold, spacing: 8 * u });
  text(ctx, 'From flat dieline to finished sample', 60 * u, 125 * u, { size: 66 * u, family: SERIF, color: C.ivory, maxW: W - 120 * u, lh: 1.15 });
  text(ctx, '2027 Q1 • Validate — develop sample kits for buyer interviews.', 60 * u, 330 * u, { size: 38 * u, color: C.ivoryDim, maxW: W - 120 * u });
  text(ctx, 'Concept visualisation', 60 * u, H - 80 * u, { size: 28 * u, style: 'italic', color: C.ivoryMute });
};
export const monitorArt = (seed) => (ctx, W, H, u) => {
  ctx.fillStyle = '#F7F5EF'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = seed % 2 ? '#0B2F24' : '#B08A36'; ctx.lineWidth = 3 * u;
  const cx = W / 2, cy = H / 2, s = H * 0.22;
  // dieline (cross layout)
  ctx.strokeRect(cx - s / 2, cy - s / 2, s, s); ctx.strokeRect(cx - s / 2, cy - s * 1.5, s, s); ctx.strokeRect(cx - s / 2, cy + s / 2, s, s);
  ctx.strokeRect(cx - s * 1.5, cy - s / 2, s, s); ctx.strokeRect(cx + s / 2, cy - s / 2, s, s);
  ctx.setLineDash([8 * u, 8 * u]); ctx.strokeStyle = '#C9A44A'; ctx.strokeRect(cx - s * 1.2, cy - s * 1.2, s * 2.4, s * 2.4); ctx.setLineDash([]);
  drawLogo(ctx, cx - s * 0.2, cy - s * 0.2, s * 0.4);
  ctx.fillStyle = '#0B2F24'; ctx.fillRect(0, 0, W, 34 * u);
  ctx.fillStyle = '#C9A44A'; ctx.fillRect(14 * u, 12 * u, 80 * u, 10 * u);
};

// ---- Factory -----------------------------------------------------------------------
export const STAGES = ['Board cutting', 'Wrapping', 'Foil stamping', 'Assembly', 'Quality inspection'];
export const factoryScreen = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Concept visualisation' });
  text(ctx, 'Manufacturing line', pad, 92 * u, { size: 50 * u, family: SERIF, color: C.ivory });
  text(ctx, 'Materials: traceable paperboard, fabrics and finishes.', pad, 158 * u, { size: 18 * u, color: C.ivoryDim });
  const y = 206 * u, sw = (W - pad * 2) / STAGES.length, bh = H - y - pad;
  STAGES.forEach((s, i) => {
    const x = pad + i * sw;
    ctx.fillStyle = i === 4 ? 'rgba(201,164,74,0.22)' : 'rgba(244,240,230,0.05)'; rrect(ctx, x + 6 * u, y, sw - 22 * u, bh, 8 * u); ctx.fill();
    text(ctx, String(i + 1).padStart(2, '0'), x + 22 * u, y + 14 * u, { size: 16 * u, color: C.gold, spacing: 2 * u });
    text(ctx, s, x + 22 * u, y + 40 * u, { size: 20 * u, family: SERIF, color: C.ivory, maxW: sw - 52 * u, lh: 1.2 });
    if (i < 4) { ctx.fillStyle = C.gold; const ax = x + sw - 12 * u, ay = y + bh / 2; ctx.beginPath(); ctx.moveTo(ax - 4 * u, ay - 8 * u); ctx.lineTo(ax + 6 * u, ay); ctx.lineTo(ax - 4 * u, ay + 8 * u); ctx.fill(); }
  });
};
export const stageTag = (i) => (ctx, W, H, u) => {
  ctx.fillStyle = 'rgba(6,32,26,0.92)'; rrect(ctx, 0, 0, W, H, 40 * u); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,74,0.85)'; ctx.lineWidth = 4 * u; rrect(ctx, 3, 3, W - 6, H - 6, 40 * u); ctx.stroke();
  ctx.font = `${Math.round(96 * u)}px ${SERIF}`; const nw = ctx.measureText('00').width;
  text(ctx, String(i + 1).padStart(2, '0'), 44 * u, H / 2, { size: 96 * u, family: SERIF, color: C.gold2, baseline: 'middle' });
  // fit the stage name on one line
  const x = 44 * u + nw + 34 * u, maxW = W - x - 40 * u; let size = 84 * u;
  ctx.font = `${Math.round(size)}px ${SANS}`; while (ctx.measureText(STAGES[i]).width > maxW && size > 30 * u) { size -= 2 * u; ctx.font = `${Math.round(size)}px ${SANS}`; }
  text(ctx, STAGES[i], x, H / 2, { size, color: C.ivory, baseline: 'middle' });
};
export const qcScreen = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Quality control' });
  text(ctx, 'Quality inspection', pad, 120 * u, { size: 64 * u, family: SERIF, color: C.ivory });
  text(ctx, 'Internal quality checks before every delivery.', pad, 205 * u, { size: 30 * u, color: C.ivoryDim, maxW: W - pad * 2 });
  text(ctx, '< 3%', pad, 300 * u, { size: 140 * u, family: SERIF, color: C.gold2 });
  text(ctx, 'target defect rate', pad + 330 * u, 360 * u, { size: 32 * u, color: C.ivory });
  text(ctx, 'Consistent, repeatable quality', pad + 330 * u, 405 * u, { size: 26 * u, color: C.ivoryMute });
  ctx.fillStyle = 'rgba(244,240,230,0.06)'; rrect(ctx, pad, H - pad - 40 * u, W - pad * 2, 14 * u, 7 * u); ctx.fill();
  ctx.fillStyle = goldGrad(ctx, pad, 0, W - pad, 0); rrect(ctx, pad, H - pad - 40 * u, (W - pad * 2) * 0.97, 14 * u, 7 * u); ctx.fill();
};

// ---- Dispatch ----------------------------------------------------------------------
export const dispatchScreen = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Packaging & dispatch' });
  text(ctx, 'Packed, stocked, delivered', pad, 108 * u, { size: 54 * u, family: SERIF, color: C.ivory });
  text(ctx, 'Quality inspection  →  Delivery', pad, 182 * u, { size: 26 * u, color: C.gold2 });
  text(ctx, '95%', pad, 260 * u, { size: 130 * u, family: SERIF, color: C.gold2 });
  text(ctx, 'on-time delivery target', pad + 270 * u, 300 * u, { size: 30 * u, color: C.ivory });
  text(ctx, 'Dependable lead times for brand buyers', pad + 270 * u, 344 * u, { size: 23 * u, color: C.ivoryMute });
  ctx.fillStyle = 'rgba(201,164,74,0.12)'; rrect(ctx, pad, H - pad - 70 * u, W - pad * 2, 70 * u, 8 * u); ctx.fill();
  text(ctx, 'Working capital & inventory  ·  ₹10L of the ₹30L raise', W / 2, H - pad - 35 * u, { size: 25 * u, color: C.ivory, align: 'center', baseline: 'middle' });
};
export const supplierScreen = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Supply network' });
  head(ctx, W, u, pad, 'Supplier strategy & scalability', 'Hybrid model: internal design, external specialist production and internal quality checks.', { tSize: 48 });
  const y = 250 * u;
  cardRow(ctx, pad, y, W - pad * 2, H - y - pad, 26 * u, u, [
    { label: '01', title: 'Material sourcing', body: 'Qualify independent suppliers for traceable paperboard, fabrics and finishes.', titleSize: 30, bodySize: 21 },
    { label: '02', title: 'Production network', body: 'Use specialist converters and finishing vendors; target dual sourcing and volume pricing.', titleSize: 30, bodySize: 21 },
    { label: '03', title: '2027 alliances', body: 'Pursue framework agreements, backup vendors and agency referrals. No signed alliances claimed.', titleSize: 30, bodySize: 21 }
  ]);
};
// ---- Showroom ------------------------------------------------------------------------
export const showroomHeadline = (ctx, W, H, u) => {
  text(ctx, 'PRODUCTS & SERVICES', W / 2, 8 * u, { size: 16 * u, color: '#fff', spacing: 7 * u, align: 'center' });
  text(ctx, 'Two collections, one standard of quality.', W / 2, 44 * u, { size: 44 * u, family: SERIF, color: '#fff', align: 'center' });
};
export const showroomServices = (ctx, W, H, u) => {
  text(ctx, 'Concept renders  •  Services: design consultation, prototyping, production coordination and quality checks.', W / 2, H / 2, { size: H * 0.42, color: C.ivoryDim, align: 'center', baseline: 'middle' });
};
export const plinthLabel = (name, line) => (ctx, W, H, u) => {
  ctx.fillStyle = '#082319'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,164,74,0.8)'; ctx.lineWidth = 4 * u; ctx.strokeRect(14 * u, 14 * u, W - 28 * u, H - 28 * u);
  text(ctx, name.toUpperCase(), W / 2, H * 0.24, { size: H * 0.26, family: SERIF, color: C.gold2, spacing: 10 * u, align: 'center' });
  text(ctx, line, W / 2, H * 0.6, { size: H * 0.17, color: C.ivory, align: 'center' });
};
export const collectionPlaque = (name, sub) => (ctx, W, H, u) => {
  ctx.fillStyle = 'rgba(6,32,26,0.9)'; rrect(ctx, 0, 0, W, H, 20 * u); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 4 * u; rrect(ctx, 3, 3, W - 6, H - 6, 20 * u); ctx.stroke();
  drawLogo(ctx, W / 2 - 40 * u, 50 * u, 80 * u);
  text(ctx, name.toUpperCase(), W / 2, 170 * u, { size: 76 * u, family: SERIF, color: C.gold2, spacing: 12 * u, align: 'center' });
  text(ctx, 'COLLECTION', W / 2, 270 * u, { size: 40 * u, color: C.ivory, spacing: 14 * u, align: 'center' });
  text(ctx, sub, W / 2, 350 * u, { size: 38 * u, color: C.ivoryDim, align: 'center', maxW: W - 80 * u });
};
function avatar(ctx, cx, cy, r, u, initials) {
  ctx.save(); ctx.fillStyle = 'rgba(201,164,74,0.15)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 2 * u; ctx.stroke();
  text(ctx, initials, cx, cy + 2 * u, { size: r * 0.75, family: SERIF, color: C.gold2, align: 'center', baseline: 'middle' });
  ctx.restore();
}
export const personaScreen = (ctx, W, H, u) => {
  const pad = screenBG(ctx, W, H, u, { eyebrow: 'Showroom  ·  Customers' });
  head(ctx, W, u, pad, 'Who buys from FIGURA?', 'Premium B2B customers across jewellery, beauty, fragrance, gifting and lifestyle.');
  const y = 252 * u, gap = 28 * u, cw = (W - pad * 2 - gap) / 2, ch = H - y - pad - 34 * u;
  const P = [
    ['RM', 'Rhea Mehta • 35', 'Jewellery founder, Mumbai', 'Needs distinctive unboxing, consistent quality and responsible materials.', 'Trigger: collection launch.'],
    ['PB', 'Premium brand buyer', 'Procurement / brand lead', 'Needs dependable lead times, clear quotes and repeatable quality.', 'Trigger: seasonal campaign.']
  ];
  P.forEach(([ini, n, r, need, trig], i) => {
    const x = pad + i * (cw + gap);
    ctx.fillStyle = 'rgba(244,240,230,0.045)'; rrect(ctx, x, y, cw, ch, 10 * u); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,74,0.4)'; ctx.lineWidth = 1.5 * u; rrect(ctx, x, y, cw, ch, 10 * u); ctx.stroke();
    avatar(ctx, x + 58 * u, y + 52 * u, 32 * u, u, ini);
    text(ctx, n, x + 108 * u, y + 22 * u, { size: 28 * u, family: SERIF, color: C.ivory });
    text(ctx, r, x + 108 * u, y + 60 * u, { size: 18 * u, color: C.gold2 });
    const yy = text(ctx, need, x + 28 * u, y + 100 * u, { size: 19 * u, color: C.ivoryDim, maxW: cw - 56 * u });
    text(ctx, trig, x + 28 * u, yy + 8 * u, { size: 18 * u, color: C.gold, style: 'italic' });
  });
  text(ctx, 'Illustrative personas; not verified market research.', pad, H - pad - 20 * u, { size: 17 * u, color: C.ivoryMute, style: 'italic' });
};

export const screenIdle = (ctx, W, H, u) => {
  // quiet backdrop while the holographic goal cards are in front: no text behind them
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0A2E23'); g.addColorStop(1, '#04150F'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,164,74,0.35)'; ctx.lineWidth = 1.6 * u; ctx.strokeRect(16 * u, 16 * u, W - 32 * u, H - 32 * u);
};
