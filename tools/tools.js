/* Page behaviour. Each block runs only on the page that has its elements. */
(() => {
  const $ = (id) => document.getElementById(id);
  const all = (s) => [...document.querySelectorAll(s)];
  const make = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text ?? ""; if (cls) e.className = cls; return e; };
  const rows = (table, list) => table.replaceChildren(...list.map(([a, b]) => { const tr = make("tr"); tr.append(make("td", a), make("td", b)); return tr; }));
  let last = "";
  const printSlip = (key) => {
    const s = $("slip");
    if (key === last) return;
    last = key;
    s.classList.remove("printed");
    void s.offsetWidth;
    s.classList.add("printed");
  };

  // Share, copy and print the current slip
  if ($("share")) {
    const text = () => $("slip").innerText.trim() + "\n" + location.href.split("#")[0];
    $("share").onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(text()), "_blank", "noopener");
    $("copy").onclick = () => navigator.clipboard.writeText(text()).then(() => { $("copy").textContent = "Copied"; setTimeout(() => ($("copy").textContent = "Copy result"), 1500); });
    $("print").onclick = () => window.print();
  }

  // EU parcel duty
  if ($("eu")) {
    const run = () => {
      const chosen = all("#kinds [aria-pressed=true]").map((b) => b.textContent);
      const types = chosen.length + Math.max(0, Math.floor(+$("other").value || 0));
      const value = +$("value").value || 0;
      const r = Logic.euDuty({ types, value, date: $("date").value, fromInsideEU: $("origin").value === "eu" });
      const why = {
        inside: "Goods sent from inside the EU are not imports, so this duty does not apply.",
        early: "The duty started on 1 July 2026. A purchase before that date is outside it.",
        ended: "The flat duty runs only until 1 July 2028. Normal customs duties apply after that.",
        over150: "Above €150 the flat €3 does not apply. Normal customs duties apply instead, which depend on the goods.",
        empty: "Tap what was in your parcel.",
      };
      $("total").textContent = r.applies ? "€" + r.duty.toFixed(2) : r.reason === "over150" || r.reason === "empty" ? "–" : "€0.00";
      $("say").textContent = r.applies ? `${types} kind${types > 1 ? "s" : ""} of goods × €3. Quantity does not change it.` : why[r.reason];
      const lines = r.applies ? chosen.map((c) => [c, "€3.00"]) : [];
      if (r.applies && +$("other").value > 0) lines.push([`Other kinds (${Math.floor(+$("other").value)})`, "€" + 3 * Math.floor(+$("other").value) + ".00"]);
      rows($("lines"), lines);
      const paid = $("paid").value === "" ? null : +$("paid").value;
      let verdict = "";
      if (paid !== null && r.applies) {
        verdict = paid > r.duty
          ? `You paid €${(paid - r.duty).toFixed(2)} more than the €3 duty alone. That extra can be VAT, a carrier or postal handling fee or a national fee. Ask the seller or carrier for an itemised breakdown.`
          : "What you paid is not above the €3 duty figure.";
      }
      $("verdict").textContent = verdict;
      printSlip([types, value, r.reason, paid].join());
    };
    all("#kinds button").forEach((b) => (b.onclick = () => { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); run(); }));
    $("eu").addEventListener("input", run);
    run();
  }

  // Medicaid hours log, saved only in this browser
  if ($("med")) {
    const KEY = "hours-log-v1";
    let data = { entries: [], months: {} };
    try { data = JSON.parse(localStorage.getItem(KEY)) || data; } catch { /* start fresh */ }
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(data)); $("saved").textContent = ""; }
      catch { $("saved").textContent = "Your browser is not saving data, so print or download before you close this page."; }
    };
    const today = new Date();
    const iso = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $("month").value = iso.slice(0, 7);
    $("day").value = iso;
    const run = () => {
      const m = $("month").value, info = data.months[m] || {};
      const entries = data.entries.filter((e) => e.date.startsWith(m));
      const s = Logic.monthStatus({ entries, income: info.income || 0, halfTime: info.halfTime });
      $("total").textContent = `${+s.hours.toFixed(1)} of 80 hours`;
      $("bar").style.width = (s.met ? 100 : Math.min(100, (s.hours / 80) * 100)) + "%";
      $("say").textContent = { school: "Met by at least half-time school.", income: "Met by monthly income of $580 or more.", hours: "Met: 80 hours reached.", "": `${+s.hoursLeft.toFixed(1)} hours to go this month, or show $580 in income.` }[s.met];
      $("say").className = s.met ? "good" : "";
      $("list").replaceChildren(...entries.sort((a, b) => a.date.localeCompare(b.date)).map((e) => {
        const tr = make("tr"), del = make("button", "Remove", "soft"), cell = make("td");
        del.type = "button";
        del.onclick = () => { data.entries.splice(data.entries.indexOf(e), 1); save(); run(); };
        cell.append(del);
        tr.append(make("td", `${e.date} · ${e.kind}${e.where ? " · " + e.where : ""}`), make("td", e.hours + " h"), cell);
        return tr;
      }));
      printSlip(m + s.hours + s.met);
    };
    const loadMonth = () => { const i = data.months[$("month").value] || {}; $("income").value = i.income || ""; $("half").checked = !!i.halfTime; run(); };
    $("month").onchange = loadMonth;
    const saveMonth = () => { data.months[$("month").value] = { income: +$("income").value || 0, halfTime: $("half").checked }; save(); run(); };
    $("income").oninput = saveMonth;
    $("half").onchange = saveMonth;
    $("med").onsubmit = (ev) => {
      ev.preventDefault();
      const hours = +$("hours").value;
      if (!$("day").value || !(hours > 0 && hours <= 24)) { $("saved").textContent = "Enter a date and between 0.25 and 24 hours."; return; }
      data.entries.push({ date: $("day").value, hours, kind: $("kind").value, where: $("where").value.trim() });
      $("month").value = $("day").value.slice(0, 7);
      $("hours").value = "";
      save();
      loadMonth();
    };
    $("csv").onclick = () => {
      const safe = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const text = ["date,activity,organisation,hours", ...data.entries.map((e) => [e.date, e.kind, e.where, e.hours].map(safe).join(","))].join("\n");
      const a = make("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
      a.download = "my-hours.csv";
      a.click();
    };
    const exempt = () => {
      const n = all("#exempt input:checked").length;
      $("exempt-say").textContent = n ? "You may be exempt or already count as meeting the rule. Tell your state Medicaid office and ask what proof it needs." : "Nothing ticked: plan to log your hours or income each month, and check with your state.";
    };
    $("exempt").onchange = exempt;
    exempt();
    loadMonth();
  }

  // Pakistan: the same units with and without the protected rate
  if ($("bijli")) {
    const rs = (n) => "Rs " + Math.round(n).toLocaleString("en-US");
    const bill = (units, category, kw) => Calc.electricityBill({ units, category, kw, surcharge: category === "protected" && units <= 200 ? 0.43 : 3.23, adjustment: 0, duty: 1.5, gst: 18, filer: true });
    const run = () => {
      const units = Math.max(0, +$("units").value || 0), kw = Math.max(0, +$("kw").value || 0);
      const now = bill(units, "protected", kw).total, without = bill(units, "unprotected", kw).total;
      if (units <= 200) {
        $("total").textContent = "+" + rs(Math.max(0, without - now));
        $("say").textContent = "a month, if this home lost the protected rate";
        rows($("lines"), [["Protected bill today", rs(now)], ["Same units, unprotected", rs(without)], ["Difference over 12 months", rs(12 * Math.max(0, without - now))]]);
      } else {
        $("total").textContent = rs(without);
        $("say").textContent = "Above 200 units the home is already billed as unprotected.";
        rows($("lines"), []);
      }
      printSlip("b" + units + "/" + kw);
      const b = Logic.unitBudget({ last: +$("r0").value, now: +$("r1").value, days: +$("days").value, cycle: 30, target: 200 });
      $("budget").textContent = $("r0").value === "" || $("r1").value === "" ? "" :
        !b ? "Check the readings: today's reading must not be lower than the last one, and days must be 1 to 30." :
        `Used ${b.used} units. At this pace you will finish near ${b.projected}. ` + (b.spare < 0 ? "You are already past 200." : b.left ? `To stay at 200, use no more than ${b.perDay.toFixed(1)} units a day for ${b.left} days.` : "This is the last day of the month.");
    };
    $("bijli").addEventListener("input", run);
    run();
  }

  // Photo resizer
  if ($("photo")) {
    const PRESETS = { fpsc: [30, 413, 531], ppsc: [25, 413, 531], ppsccnic: [25, 1016, 638], sign: [20, 300, 100], custom: [50, 413, 531] };
    const view = $("view");
    let img = null, turn = 0, dx = 0, dy = 0, drag = null, url = null, job = 0;
    const size = () => ({ w: Math.min(2000, Math.max(60, +$("w").value || 0)), h: Math.min(2000, Math.max(30, +$("h").value || 0)), kb: Math.max(5, +$("kb").value || 0) });
    const paint = (c, w, h) => {
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, w, h);
      if (!img) return;
      const side = turn % 2 === 1, iw = side ? img.height : img.width, ih = side ? img.width : img.height;
      const s = Math.max(w / iw, h / ih) * +$("zoom").value;
      const clamp = (v, m) => Math.max(-m, Math.min(m, v));
      g.save();
      g.imageSmoothingQuality = "high";
      g.translate(w / 2 + clamp(dx * w, Math.abs(iw * s - w) / 2), h / 2 + clamp(dy * h, Math.abs(ih * s - h) / 2));
      g.rotate((turn * Math.PI) / 2);
      g.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s);
      g.restore();
    };
    const redraw = () => { const { w, h } = size(); view.width = w; view.height = h; paint(view, w, h); $("result").hidden = true; $("waiting").hidden = false; job++; };
    const encode = (w, h, q) => new Promise((ok, no) => { const c = make("canvas"); c.width = w; c.height = h; paint(c, w, h); c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), "image/jpeg", q); });
    $("preset").onchange = () => { [$("kb").value, $("w").value, $("h").value] = PRESETS[$("preset").value]; redraw(); };
    ["kb", "w", "h"].forEach((id) => ($(id).onchange = redraw));
    $("file").onchange = () => {
      const f = $("file").files[0];
      if (!f) return;
      const next = new Image(), src = URL.createObjectURL(f);
      next.onload = () => { URL.revokeObjectURL(src); img = next; turn = 0; dx = 0; dy = 0; $("zoom").value = 1; $("editor").hidden = false; $("error").textContent = ""; redraw(); };
      next.onerror = () => { URL.revokeObjectURL(src); $("error").textContent = "This file could not be opened. Use a JPG or PNG picture."; };
      next.src = src;
    };
    $("zoom").oninput = redraw;
    $("rotate").onclick = () => { turn = (turn + 1) % 4; dx = 0; dy = 0; redraw(); };
    view.onpointerdown = (e) => { drag = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); };
    view.onpointermove = (e) => {
      if (!drag) return;
      const box = view.getBoundingClientRect();
      dx += (e.clientX - drag[0]) / box.width;
      dy += (e.clientY - drag[1]) / box.height;
      drag = [e.clientX, e.clientY];
      redraw();
    };
    view.onpointerup = view.onpointercancel = () => (drag = null);
    $("go").onclick = async () => {
      const { w, h, kb } = size(), mine = ++job;
      const r = await fitUnderLimit(encode, w, h, kb * 1000);
      if (mine !== job) return;
      if (!r) { $("error").textContent = "This picture cannot be made that small. Raise the KB limit."; return; }
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(r.blob);
      $("out-img").src = url;
      $("total").textContent = (r.blob.size / 1000).toFixed(1) + " KB";
      $("say").textContent = `${r.width} × ${r.height} pixels, JPG` + (r.width < w ? ". Pixels were reduced to fit, so check the text is readable." : "");
      $("save").href = url;
      $("save").download = $("preset").value + ".jpg";
      $("result").hidden = false;
      $("waiting").hidden = true;
      printSlip(url);
    };
  }
})();
