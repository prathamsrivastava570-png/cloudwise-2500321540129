import C from './config.js';
const sum = a => a.reduce((x, y) => x + y, 0);
// integer maths avoids 150*0.7 = 104.999...
const need = (rps, cap) => Math.max(C.minInstances, Math.ceil(rps * 100 / (cap * C.targetPercent)));

export function validate(w = {}) {
  const num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  if (!Array.isArray(w.curve) || w.curve.length !== 24 || !w.curve.every(num)) return 'curve must be 24 numbers, each 0 or more';
  for (const k of ['users', 'storageGB', 'dataOutGB']) if (!num(w[k])) return `${k} must be a number, 0 or more`;
  return null;
}

// New instances serve from the next hour. The day repeats, so run twice and keep day 2.
function simulate(curve, cap, oneAtATime) {
  const needed = curve.map(r => need(r, cap));
  let prev = needed[23], out = [];
  for (let i = 0; i < 48; i++) {
    const h = i % 24, n = needed[h];
    const serving = Math.min(n, prev);
    prev = oneAtATime ? Math.min(n, serving + 1) : n; // instances running (and billed)
    if (i >= 24) out.push({ hour: h, rps: curve[h], needed: n, serving, billed: prev });
  }
  return out;
}

function scaled(curve, price, cap, oneAtATime) {
  const hours = simulate(curve, cap, oneAtATime);
  const peak = Math.max(...hours.map(h => h.needed));
  const used = sum(hours.map(h => h.billed)), fixed = peak * 24;
  return { hours, peak, compute: used * price * C.days,
    wastePercent: +((fixed - used) * 100 / fixed).toFixed(1),
    savedByScaling: (fixed - used) * price * C.days,
    breaches: hours.filter(h => h.serving < h.needed).map(h => h.hour) };
}

export function estimate(w) {
  const storage = w.storageGB * C.storagePerGB, transfer = w.dataOutGB * C.transferPerGB;
  const row = (name, compute, s = storage, t = transfer, note = '') =>
    ({ name, compute: Math.round(compute), storage: s, transfer: t, total: Math.round(compute + s + t), note });
  const sizes = Object.entries(C.vm).map(([size, v]) => ({ size, ...v, ...scaled(w.curve, v.price, v.cap) }));
  const best = sizes.reduce((a, b) => b.compute < a.compute ? b : a);
  const rate = p => p * (1 - C.reservedDiscount) * C.reservedHours;
  const reserved = sizes.map(s => ({ size: s.size, count: s.peak, cost: s.peak * rate(s.price) }))
    .reduce((a, b) => b.cost < a.cost ? b : a);
  const paas = scaled(w.curve, C.paas.price, C.paas.cap, true);
  const servers = Math.max(...w.curve.map(r => need(r, C.onPrem.cap)));
  const costs = [
    row('IaaS on-demand', best.compute, storage, transfer, `${best.size}, auto-scaled`),
    row('IaaS reserved', reserved.cost, storage, transfer, `${reserved.count} × ${reserved.size}`),
    row('PaaS', paas.compute, storage, transfer, 'auto-scaled, one at a time'),
    row('SaaS', w.users * C.saasPerUser, 0, 0, `${w.users} users`),
    row('On-premise', servers * (C.onPrem.capex / C.onPrem.months + C.onPrem.upkeep), 0, 0, `${servers} server(s)`)
  ];
  // Bonus: cheapest reserved base + on-demand peaks, over every size and base count
  let mixed;
  for (const s of sizes) for (let r = 0; r <= s.peak; r++) {
    const cost = Math.round(r * rate(s.price) + sum(s.hours.map(h => Math.max(0, h.billed - r))) * s.price * C.days + storage + transfer);
    if (!mixed || cost < mixed.total) mixed = { size: s.size, reserved: r, total: cost };
  }
  return { costs, mixed, iaas: best, paas, recommendation: recommend(w, costs) };
}

export const RULES = [
  'Data must stay on campus, and peak traffic is at least 3 times the average: hybrid.',
  'Data must stay on campus, otherwise: private.',
  'Resource is shared with other colleges: community.',
  'Otherwise: public.',
  'OS-level control needed, or data on campus: IaaS (SaaS and PaaS run on the provider’s side).',
  'Otherwise, SaaS costs no more than PaaS: SaaS.',
  'Otherwise: PaaS.'
];

function recommend(w, costs) {
  const peak = Math.max(...w.curve), avg = sum(w.curve) / 24;
  const ratio = avg ? +(peak / avg).toFixed(1) : 1;
  let deployment, why;
  if (w.onCampus && ratio >= 3) [deployment, why] = ['Hybrid', `data stays on campus, and peak is ${ratio}× average so stateless compute can burst to public cloud while data remains on campus`];
  else if (w.onCampus) [deployment, why] = ['Private', `data must stay on campus and traffic is fairly steady (peak ${ratio}× average)`];
  else if (w.shared) [deployment, why] = ['Community', 'the system is shared with other colleges that have common needs'];
  else [deployment, why] = ['Public', 'there is no campus-data or sharing constraint, so pay-as-you-go is suitable'];
  const paas = costs[2].total, saas = costs[3].total;
  let service, reason;
  if (w.osControl || w.onCampus) [service, reason] = ['IaaS', w.osControl ? 'you need OS-level control' : 'data on campus needs infrastructure you control'];
  else if (saas <= paas) [service, reason] = ['SaaS', `SaaS (₹${saas}) costs no more than PaaS (₹${paas})`];
  else [service, reason] = ['PaaS', `no OS control is needed and PaaS (₹${paas}) is cheaper than SaaS (₹${saas})`];
  return { service, deployment, reason: `${service} because ${reason}. ${deployment} because ${why}.` };
}
