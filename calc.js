// All rates live here. When the government changes one, edit it here and run: node --test
(function (root) {
  // Salaried slabs as [from, fixed tax, rate on the amount above "from"]
  const TAX = {
    // Finance Act 2026, Gazette of Pakistan, 26 June 2026. No surcharge on salary.
    '2026-27': {
      slabs: [[0, 0, 0], [600000, 0, .01], [1200000, 6000, .11], [2200000, 116000, .20],
        [3200000, 316000, .25], [4100000, 541000, .29], [5600000, 976000, .32], [7000000, 1424000, .35]],
      surcharge: null
    },
    '2025-26': {
      slabs: [[0, 0, 0], [600000, 0, .01], [1200000, 6000, .11], [2200000, 116000, .23],
        [3200000, 346000, .30], [4100000, 616000, .35]],
      surcharge: { above: 10000000, rate: .09 }
    }
  };

  function salarySlab(income, year) {
    const slabs = TAX[year].slabs;
    let s = slabs[0];
    for (const row of slabs) if (income > row[0]) s = row;
    return { from: s[0], base: s[1], rate: s[2] };
  }

  function salaryTax(income, year) {
    const s = salarySlab(income, year);
    let tax = s.base + Math.max(0, income - s.from) * s.rate;
    const extra = TAX[year].surcharge;
    if (extra && income > extra.above) tax *= 1 + extra.rate;
    return tax;
  }

  // Residential A-1 tariff, S.R.O. 279(I)/2026 dated 12 February 2026.
  // [units up to, Rs per unit, fixed charge Rs per kW per month]
  const POWER = {
    lifeline: [[50, 3.95, 0], [100, 7.74, 0]],
    protected: [[100, 10.54, 200], [200, 13.01, 300]],
    unprotected: [[100, 22.44, 275], [200, 28.91, 300], [300, 33.10, 350], [400, 36.46, 400],
      [500, 38.95, 500], [600, 40.22, 675], [700, 41.85, 675], [Infinity, 47.20, 675]]
  };

  function electricityBill(o) {
    const units = Math.max(0, o.units);
    let category = o.category;
    const limit = POWER[category][POWER[category].length - 1][0];
    if (units > limit) category = 'unprotected';

    const table = POWER[category];
    const i = table.findIndex(row => units <= row[0]);
    const rate = table[i][1];
    // Only protected homes keep the one previous slab's cheaper rate.
    const lines = (category === 'protected' && i > 0)
      ? [{ units: table[0][0], rate: table[0][1] }, { units: units - table[0][0], rate }]
      : [{ units, rate }];

    const energy = lines.reduce((sum, l) => sum + l.units * l.rate, 0);
    const fixed = table[i][2] * o.kw;
    const surcharge = category === 'lifeline' ? 0 : units * o.surcharge;
    const adjustment = units * o.adjustment;
    const duty = (energy + fixed) * o.duty / 100;
    const gst = Math.max(0, energy + fixed + surcharge + adjustment + duty) * o.gst / 100;
    const beforeIncomeTax = energy + fixed + surcharge + adjustment + duty + gst;
    const incomeTax = (!o.filer && beforeIncomeTax >= 25000) ? beforeIncomeTax * .075 : 0;
    return { category, lines, energy, fixed, surcharge, adjustment, duty, gst, incomeTax,
      total: beforeIncomeTax + incomeTax };
  }

  function zakat(o) {
    const net = Math.max(0, o.assets - o.debts);
    const payable = net > 0 && net >= o.nisab;
    return { net, payable, due: payable ? net * .025 : 0 };
  }

  // Equal monthly instalment on a reducing balance.
  function instalment(principal, yearlyRate, months) {
    const r = yearlyRate / 1200;
    return r ? principal * r / (1 - Math.pow(1 + r, -months)) : principal / months;
  }

  // "marla" is the size of one marla in square feet; it differs by area.
  function toSqft(value, unit, marla) {
    return value * { sqft: 1, sqyd: 9, marla, kanal: 20 * marla, acre: 43560 }[unit];
  }

  function toTola(value, unit) {
    return value / { tola: 1, gram: 11.6638, masha: 12, ratti: 96 }[unit];
  }

  const api = { TAX, POWER, salarySlab, salaryTax, electricityBill, zakat, instalment, toSqft, toTola };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Calc = api;
})(this);
