(function () {
  'use strict';
  var root = document.documentElement, ar = root.lang === 'ar', W = window.FK || {};
  // launch offer: when it is over the page falls back to normal prices and links by itself
  if (W.end && Date.now() >= Date.parse(W.end)) {
    root.classList.add('no-offer');
    document.querySelectorAll('a[data-full]').forEach(function (a) { a.href = a.dataset.full; });
    document.querySelectorAll('.now[data-full]').forEach(function (s) { s.textContent = s.dataset.full; });
  }
  function n0(x) { return Math.round(x).toLocaleString('en-US'); }
  function usd(x) { return (x < 0 ? '\u2212$' : '$') + n0(Math.abs(x)); }
  function qty(x, pct) { return pct ? Math.ceil(x * 100 - 1e-9) + '%' : x < 20 ? (Math.ceil(x * 10 - 1e-9) / 10).toString() : n0(Math.ceil(x - 1e-9)); }
  function num(i) { var v = parseFloat(String(i.value).replace(/,/g, '')); return isNaN(v) ? 0 : v; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function fmt(v) { return v >= 1000 ? Number(v).toLocaleString('en-US') : String(v); }
  function tidy(i) { i.addEventListener('blur', function () { if (i.value.trim() !== '') i.value = fmt(num(i)); }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  // home page sheet
  var box = document.getElementById('try');
  if (box) {
    var D = JSON.parse(document.getElementById('try-data').textContent), L = D.t, M = D.m, sel = box.querySelector('select'),
      pr = box.querySelector('#h-price'), fx = box.querySelector('#h-fixed'), pic = document.getElementById('hero-pic');
    var $ = function (q) { return box.querySelector(q); };
    var draw = function () {
      var m = M[sel.value], unit = m.rest * num(pr) + m.oth, need = unit > 0 && m.cm > 0 ? num(fx) / (m.cm * unit) : Infinity;
      if (!isFinite(need) || (m.pct && need > 1)) { $('.num').textContent = m.pct && isFinite(need) ? '100%+' : '\u2013'; $('.why').textContent = L.never; return; }
      $('.num').textContent = qty(need, m.pct);
      $('.why').textContent = fill(need <= m.vol ? L.room : L.short, { v: m.pct ? Math.round(m.vol * 100) + '%' : m.vol < 20 ? m.vol : n0(m.vol), p: Math.round((1 - need / m.vol) * 100) });
    };
    var pick = function () {
      var m = M[sel.value];
      $('#h-pl').textContent = m.pl; pr.value = fmt(m.price); fx.value = fmt(m.fixed); $('.unit').textContent = m.u;
      $('.go').href = m.href; $('.go').textContent = m.go;
      if (pic) { pic.removeAttribute('srcset'); pic.src = 'https://images.unsplash.com/photo-' + m.img + '?auto=format&fit=crop&w=1200&h=1100&q=72'; pic.alt = m.n; }
      draw();
    };
    tidy(pr); tidy(fx); sel.addEventListener('change', pick); pr.addEventListener('input', draw); fx.addEventListener('input', draw);
    if (sel.value !== D.first) pick(); else draw();
  }

  // workbook tabs
  document.querySelectorAll('.book').forEach(function (b) {
    var tabs = [].slice.call(b.querySelectorAll('[role=tab]')), cap = b.parentNode.querySelector('.cap');
    function show(i) {
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = k !== i;
      });
      if (cap) cap.textContent = tabs[i].dataset.cap;
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        var k = (i + d + tabs.length) % tabs.length; show(k); tabs[k].focus();
      });
    });
  });

  // break-even calculator
  document.querySelectorAll('.calc[data-calc]').forEach(function (c) {
    var d = JSON.parse(c.dataset.calc), t = d.t, F = {}, inn = el('div', 'in'), out = el('div', 'out');
    inn.appendChild(el('div', 'hd', t.yours));
    function field(k, label, v, pct) {
      var f = el('div', 'f'), l = el('label', null, label + (pct ? ' (%)' : '')), i = document.createElement('input');
      i.id = 'c-' + k; l.htmlFor = i.id; i.type = 'text'; i.autocomplete = 'off'; i.inputMode = 'decimal'; i.value = pct ? +(v * 100).toFixed(1) : fmt(v); tidy(i);
      i.addEventListener('input', run); f.appendChild(l); f.appendChild(i); inn.appendChild(f); F[k] = { i: i, p: pct };
    }
    function val(k) { return F[k].p ? num(F[k].i) / 100 : num(F[k].i); }
    d.drivers.forEach(function (x, k) { field('d' + k, x.label, x.value, x.pct); });
    field('price', d.price.label, d.price.value, d.price.pct); field('other', t.other, d.other); field('direct', t.direct, d.direct, true);
    field('variable', t.variable, d.variable, true); field('fixed', t.fixed, d.fixed); field('invest', t.invest, d.invest);
    var big = el('div', 'big'), say = el('p', 'say');
    out.appendChild(el('div', 'lbl', t.need)); out.appendChild(big); out.appendChild(el('div', 'lbl', d.unit));
    function res(l) { var r = el('div', 'res'), b = el('b', 'ltr'); r.appendChild(el('span', null, l)); r.appendChild(b); out.appendChild(r); return b; }
    var a1 = res(t.rev), a2 = res(t.profit), a3 = res(t.be), a4 = res(t.pay); out.appendChild(say);
    function mon(x) { return !ar ? x + (x === 1 ? ' month' : ' months') : x === 1 ? 'شهر واحد' : x === 2 ? 'شهران' : (x % 100 >= 3 && x % 100 <= 10) ? x + ' أشهر' : x + ' شهراً'; }
    function run() {
      var q = 1; d.drivers.forEach(function (x, k) { q *= val('d' + k); });
      var rev = q * val('price') + val('other'), cm = 1 - val('direct') - val('variable'), profit = rev * cm - val('fixed'),
        be = cm > 0 ? val('fixed') / cm : Infinity, v = d.drivers[d.vol], need = rev > 0 && isFinite(be) ? val('d' + d.vol) * be / rev : NaN, pay = profit > 0 ? val('invest') / profit : Infinity;
      big.textContent = isNaN(need) ? '\u2013' : qty(need, v.pct);
      a1.textContent = usd(rev); a2.textContent = usd(profit); a2.className = 'ltr ' + (profit >= 0 ? 'good' : 'bad');
      a3.textContent = isFinite(be) ? usd(be) : '\u2013';
      a4.textContent = !isFinite(pay) ? t.no : pay > 120 ? t.long : mon(Math.ceil(pay)); a4.className = isFinite(pay) ? '' : 'bad';
      say.textContent = !isFinite(be) ? t.s0 : rev >= be ? fill(t.s1, { p: Math.round((1 - be / rev) * 100) }) : fill(t.s2, { p: Math.round((be / rev - 1) * 100), m: '\u2066' + usd(be - rev) + '\u2069' });
    }
    c.textContent = ''; c.appendChild(inn); c.appendChild(out); run();
  });

  // close the phone menu after a tap
  document.querySelectorAll('.burger nav a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false; }); });
})();
