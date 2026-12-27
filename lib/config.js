// Page 1 parameters and ABES Cloud rate card. Change values only here.
export default {
  targetPercent: 70, minInstances: 1, hoursPerDay: 24, days: 30,
  vm: { Small: { price: 4, cap: 100 }, Medium: { price: 8, cap: 200 }, Large: { price: 16, cap: 400 } },
  reservedDiscount: 0.4, reservedHours: 720,
  paas: { price: 6, cap: 150 }, saasPerUser: 150,
  onPrem: { capex: 240000, months: 36, upkeep: 3000, cap: 400 },
  storagePerGB: 2, transferPerGB: 5
};
