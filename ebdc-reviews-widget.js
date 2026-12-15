/*!
 * Engaged BDC review widget v1
 * Shows a dealership's latest Google reviews, loaded from a JSON feed that refreshes daily.
 * Usage: <div class="ebdc-reviews" data-src="https://YOUR-HOST/reviews/STORE.json"></div>
 *        Optional data-theme="kia": black accents and square corners.
 *        <script src="https://YOUR-HOST/ebdc-reviews-widget.js" defer></script>
 */
(function () {
  'use strict';
  var NAVY = '#1F3A5F', INK = '#111827', MUTED = '#4B5563', LINE = '#E5E7EB', GOLD = '#B45309', SOFT = '#F9FAFB';
  var R = { card: '12px', box: '8px', pill: '999px' };
  var THEMES = { kia: { NAVY: '#000000', GOLD: '#000000', SOFT: '#F3F3F3', R: { card: '0', box: '0', pill: '0' } } };
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var PAGE = 12;

  function el(tag, style, text) {
    var e = document.createElement(tag);
    if (style) e.setAttribute('style', style);
    if (text != null) e.textContent = text;
    return e;
  }
  function fmtDate(d) {
    var p = d.split('-');
    return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0];
  }
  function stars(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
  function textBlock(text, limit) {
    var wrap = el('div', 'font-size:16px;line-height:1.6;color:#374151;');
    var full = el('p', 'margin:0;white-space:pre-line;', text);
    if (text.length <= limit) { wrap.appendChild(full); return wrap; }
    var cut = text.slice(0, limit - 20);
    cut = cut.slice(0, cut.lastIndexOf(' ')) + '…';
    var short = el('p', 'margin:0;white-space:pre-line;', cut);
    var btn = el('button', 'margin-top:4px;padding:10px 0;min-height:44px;background:none;border:0;color:' + NAVY + ';font:inherit;font-size:15px;font-weight:bold;text-decoration:underline;cursor:pointer;', 'Read full review');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    full.style.display = 'none';
    btn.addEventListener('click', function () {
      var open = full.style.display === 'none';
      full.style.display = open ? '' : 'none';
      short.style.display = open ? 'none' : '';
      btn.textContent = open ? 'Show less' : 'Read full review';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    wrap.appendChild(short); wrap.appendChild(full); wrap.appendChild(btn);
    return wrap;
  }
  function card(r, store) {
    var c = el('article', 'border:1px solid ' + LINE + ';border-radius:' + R.card + ';padding:18px 20px;margin:0 0 14px;background:#FFFFFF;');
    var top = el('div', 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:14px;color:' + MUTED + ';');
    var who = el('span');
    who.appendChild(el('strong', 'color:' + INK + ';', r.n));
    who.appendChild(document.createTextNode(' · ' + (r.p === 'Service' ? store.serviceLabel : 'Google review')));
    top.appendChild(who);
    var when = el('time', '', fmtDate(r.d)); when.setAttribute('datetime', r.d);
    top.appendChild(when);
    c.appendChild(top);
    var s = el('div', 'margin:6px 0 8px;font-size:18px;color:' + GOLD + ';letter-spacing:2px;', stars(r.s));
    s.setAttribute('role', 'img'); s.setAttribute('aria-label', r.s + ' out of 5 stars');
    c.appendChild(s);
    c.appendChild(textBlock(r.t, 320));
    if (r.r) {
      var det = el('details', 'margin-top:10px;font-size:14px;line-height:1.55;color:' + MUTED + ';background:' + SOFT + ';border-radius:' + R.box + ';padding:10px 12px;');
      det.appendChild(el('summary', 'cursor:pointer;font-weight:bold;color:' + INK + ';min-height:24px;', 'Response from ' + store.name));
      det.appendChild(el('p', 'margin:6px 0 0;white-space:pre-line;', r.r));
      c.appendChild(det);
    }
    return c;
  }
  function pill(label, active, onClick) {
    var b = el('button', 'margin:0 8px 8px 0;min-height:44px;padding:0 18px;border-radius:' + R.pill + ';font:inherit;font-size:14px;font-weight:bold;cursor:pointer;' +
      (active ? 'background:' + NAVY + ';color:#FFFFFF;border:1px solid ' + NAVY + ';' : 'background:#FFFFFF;color:#374151;border:1px solid #D1D5DB;'), label);
    b.type = 'button';
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
    b.addEventListener('click', onClick);
    return b;
  }

  function mount(root) {
    var src = root.getAttribute('data-src');
    if (!src || root.getAttribute('data-ebdc-ready')) return;
    root.setAttribute('data-ebdc-ready', '1');
    var th = THEMES[root.getAttribute('data-theme')];
    if (th) { NAVY = th.NAVY; GOLD = th.GOLD; SOFT = th.SOFT; R = th.R; }
    var fallback = root.innerHTML;
    var status = el('p', 'font-size:15px;color:' + MUTED + ';', 'Loading the latest reviews…');
    root.innerHTML = ''; root.appendChild(status);

    fetch(src, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      var store = data.store || {};
      store.serviceLabel = store.serviceLabel || 'Google review · Service';
      var all = (data.reviews || []).slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
      var hasService = all.some(function (r) { return r.p === 'Service'; });
      var state = { profile: 'All', shown: PAGE };
      root.innerHTML = '';
      var bar = el('div', 'margin:0 0 6px;');
      var note = el('p', 'margin:0 0 14px;font-size:14px;color:' + MUTED + ';');
      var list = el('div');
      var more = el('button', 'display:block;margin:8px auto 0;min-height:44px;padding:0 24px;border-radius:' + R.box + ';border:1px solid ' + NAVY + ';background:#FFFFFF;color:' + NAVY + ';font:inherit;font-size:15px;font-weight:bold;cursor:pointer;', 'Load more reviews');
      more.type = 'button';
      if (hasService) root.appendChild(bar);
      root.appendChild(note); root.appendChild(list); root.appendChild(more);

      function render() {
        var rows = all.filter(function (r) { return state.profile === 'All' || r.p === state.profile; });
        bar.innerHTML = '';
        [['All', 'All reviews'], ['Dealership', 'Sales & dealership'], ['Service', store.serviceTab || 'Service']].forEach(function (p) {
          bar.appendChild(pill(p[1], state.profile === p[0], function () { state.profile = p[0]; state.shown = PAGE; render(); }));
        });
        note.textContent = 'Showing ' + Math.min(state.shown, rows.length) + ' of ' + rows.length.toLocaleString() +
          ' written Google reviews, newest first' + (data.updated ? ' · updated ' + fmtDate(data.updated) : '') + '.';
        list.innerHTML = '';
        rows.slice(0, state.shown).forEach(function (r) { list.appendChild(card(r, store)); });
        more.style.display = rows.length > state.shown ? 'block' : 'none';
      }
      more.addEventListener('click', function () { state.shown += PAGE; render(); });
      render();
    }).catch(function () {
      root.innerHTML = fallback;
    });
  }

  function init() {
    var roots = document.querySelectorAll('.ebdc-reviews[data-src]');
    for (var i = 0; i < roots.length; i++) mount(roots[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
