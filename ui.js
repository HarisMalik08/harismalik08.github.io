// Comfort features layered on every calculator. The calculators work without this file.
(function () {
  // 250000 -> "2.5 lakh", the way amounts are read in Pakistan.
  function words(n) {
    const f = v => +v.toFixed(2);
    if (n >= 1e7) return 'Rs ' + f(n / 1e7) + ' crore';
    if (n >= 1e5) return 'Rs ' + f(n / 1e5) + ' lakh';
    if (n >= 1e3) return 'Rs ' + f(n / 1e3) + ' thousand';
    return '';
  }

  document.querySelectorAll('input[type=number]').forEach(input => {
    input.addEventListener('focus', () => input.select()); // typing replaces the old figure
    const after = [];
    // keep the screen-reader name to the question, not the hint and buttons added below
    input.setAttribute('aria-label', input.parentNode.firstChild.textContent.trim());
    if (input.hasAttribute('data-money')) {
      const hint = document.createElement('output');
      const show = () => { hint.textContent = words(+input.value || 0); };
      input.addEventListener('input', show); show();
      after.push(hint);
    }
    if (input.dataset.chips) {
      const row = document.createElement('span');
      row.className = 'chips';
      input.dataset.chips.split(',').forEach(v => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = input.hasAttribute('data-money') ? words(+v).replace('Rs ', '') : v;
        b.onclick = () => { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); };
        row.appendChild(b);
      });
      after.push(row);
    }
    input.after(...after);
  });

  const slip = document.querySelector('.slip'), out = document.getElementById('out');
  if (!slip || !out) return;

  const total = () => {
    const cells = out.querySelectorAll('tr.total td');
    return cells.length ? cells[0].textContent + ': ' + cells[1].textContent : '';
  };

  const share = document.createElement('a');
  share.className = 'button share';
  share.target = '_blank';
  share.rel = 'noopener';
  share.textContent = document.documentElement.lang === 'ur' ? 'واٹس ایپ پر بھیجیں' : 'Share on WhatsApp';
  slip.appendChild(share);

  // On phones the result sits below the form, so keep the total in view while typing.
  const bar = document.createElement('button');
  bar.type = 'button';
  bar.className = 'bar';
  bar.onclick = () => slip.scrollIntoView({ block: 'center' });
  document.body.appendChild(bar);

  function refresh() {
    const rows = [...out.rows].map(r => r.cells[0].textContent + ': ' + r.cells[r.cells.length - 1].textContent);
    const text = document.querySelector('h1').textContent + '\n' + (total() || rows.join('\n')) + '\n' +
      document.querySelector('link[rel=canonical]').href;
    share.href = 'https://wa.me/?text=' + encodeURIComponent(text);
    bar.textContent = total();
    bar.hidden = !total();
  }
  new MutationObserver(refresh).observe(out, { childList: true, subtree: true });
  refresh();
  new IntersectionObserver(e => bar.classList.toggle('away', e[0].isIntersecting)).observe(slip);
})();
