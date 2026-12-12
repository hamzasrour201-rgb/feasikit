(function () {
  function fmt(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  document.querySelectorAll('.calc').forEach(function (box) {
    var d = JSON.parse(box.dataset.calc);
    var inp = el('div', 'calc-in'), out = el('div', 'calc-out');
    var fields = {};
    function field(key, label, value, pct) {
      var row = el('div', 'fld');
      var id = 'c_' + key;
      row.appendChild(el('label', null, label + (pct ? ' (%)' : '')));
      row.firstChild.setAttribute('for', id);
      var i = document.createElement('input');
      i.type = 'number'; i.id = id; i.step = 'any'; i.value = pct ? +(value * 100).toFixed(2) : value; i.inputMode = 'decimal';
      i.addEventListener('input', run);
      row.appendChild(i); inp.appendChild(row);
      fields[key] = { i: i, pct: pct };
    }
    function val(key) { var f = fields[key]; var v = parseFloat(f.i.value); if (isNaN(v)) v = 0; return f.pct ? v / 100 : v; }
    inp.appendChild(el('h3', null, 'Your numbers'));
    inp.appendChild(el('div', 'grp', d.stream));
    d.drivers.forEach(function (x, k) { field('d' + k, x.label, x.value, x.pct); });
    field('price', d.price.label, d.price.value, d.price.pct);
    inp.appendChild(el('div', 'grp', 'Everything else (per month)'));
    field('other', 'Other revenue', d.other, false);
    field('direct', 'Direct costs, % of revenue', d.direct, true);
    field('variable', 'Variable expenses, % of revenue', d.variable, true);
    field('fixed', 'Payroll + fixed overheads', d.fixed, false);
    field('invest', 'Total start-up investment', d.invest, false);
    out.appendChild(el('h3', null, 'A typical month'));
    function res(label) { var r = el('div', 'res'); r.appendChild(el('span', null, label)); var b = el('b', null, '–'); r.appendChild(b); out.appendChild(r); return b; }
    var rRev = res('Monthly revenue'), rProfit = res('Monthly operating profit'), rBe = res('Break-even revenue / month'),
        rUnit = res('Break-even ' + d.unit), rPay = res('Payback period');
    var bar = el('div', 'bar'), fill = el('i'); bar.appendChild(fill); out.appendChild(bar);
    var barl = el('div', 'barl', '<span>0</span><span>break-even</span>'); out.appendChild(barl);
    var verdict = el('div', 'verdict'); out.appendChild(verdict);
    function run() {
      var mult = 1; d.drivers.forEach(function (x, k) { mult *= val('d' + k); });
      var main = mult * val('price'), rev = main + val('other');
      var cm = 1 - val('direct') - val('variable');
      var profit = rev * cm - val('fixed');
      var be = cm > 0 ? val('fixed') / cm : Infinity;
      rRev.textContent = fmt(rev);
      rProfit.textContent = (profit < 0 ? '−' : '') + fmt(Math.abs(profit)); rProfit.className = profit >= 0 ? 'good' : 'bad';
      rBe.textContent = isFinite(be) ? fmt(be) : 'n/a';
      var rest = 1; d.drivers.forEach(function (x, k) { if (k > 0) rest *= val('d' + k); });
      var per = rest * val('price');
      var need = (isFinite(be) && per > 0) ? (be - val('other')) / per : NaN;
      rUnit.textContent = isNaN(need) ? 'n/a' : (d.drivers[0].pct ? (need * 100).toFixed(1) + '%' : (need < 20 ? need.toFixed(1) : Math.ceil(need).toLocaleString('en-US')));
      var pay = profit > 0 ? val('invest') / profit : Infinity;
      rPay.textContent = isFinite(pay) ? (pay > 120 ? '10+ years' : Math.ceil(pay) + ' months') : 'never';
      rPay.className = isFinite(pay) && pay <= 48 ? 'good' : (isFinite(pay) ? '' : 'bad');
      var ratio = isFinite(be) && be > 0 ? Math.min(1, rev / be) : 0;
      fill.style.width = (ratio * 100).toFixed(1) + '%';
      fill.style.background = rev >= be ? '#5EEAD4' : '#FCA5A5';
      if (!isFinite(be)) verdict.textContent = 'Costs that scale with sales are above 100% of revenue, so no volume can break even. Lower direct or variable costs.';
      else if (rev >= be) verdict.textContent = 'You are ' + ((rev / be - 1) * 100).toFixed(0) + '% above break-even. Sales could fall ' + ((1 - be / rev) * 100).toFixed(0) + '% before this business makes a loss.';
      else verdict.textContent = 'You are ' + ((1 - rev / be) * 100).toFixed(0) + '% below break-even. You need ' + fmt(be - rev) + ' more revenue a month, or lower fixed costs.';
    }
    box.appendChild(inp); box.appendChild(out); run();
  });
  document.querySelectorAll('a[href="#buy-pending"]').forEach(function (a) {
    a.addEventListener('click', function (ev) { ev.preventDefault(); alert('Checkout is being set up — please check back shortly.'); });
  });
})();
