/* Rules behind the tools, kept apart from the pages so they can be tested. */
(function (root) {
  // EU temporary duty: EUR 3 per tariff classification, consignments up to EUR 150, 1 Jul 2026 to 1 Jul 2028.
  function euDuty(o) {
    if (o.fromInsideEU) return { applies: false, reason: "inside" };
    if (o.date && o.date < "2026-07-01") return { applies: false, reason: "early" };
    if (o.date && o.date >= "2028-07-01") return { applies: false, reason: "ended" };
    if (o.value > 150) return { applies: false, reason: "over150" };
    if (!o.types) return { applies: false, reason: "empty" };
    return { applies: true, duty: 3 * o.types };
  }

  // Medicaid community engagement: 80 hours in a month, or $580 income, or at least half-time school.
  function monthStatus(o) {
    const hours = o.entries.reduce((t, e) => t + e.hours, 0);
    const met = o.halfTime ? "school" : o.income >= 580 ? "income" : hours >= 80 ? "hours" : "";
    return { hours, met, hoursLeft: met ? 0 : Math.max(0, 80 - hours) };
  }

  // Project a month's electricity units from two meter readings.
  function unitBudget(o) {
    const used = o.now - o.last;
    if (!(used >= 0) || !(o.days >= 1) || !(o.cycle >= o.days)) return null;
    const left = o.cycle - o.days, spare = o.target - used;
    return { used, projected: Math.round(used / o.days * o.cycle), spare, perDay: left ? Math.max(0, spare) / left : 0, left };
  }

  const api = { euDuty, monthStatus, unitBudget };
  if (typeof module !== "undefined") module.exports = api;
  else root.Logic = api;
})(this);
