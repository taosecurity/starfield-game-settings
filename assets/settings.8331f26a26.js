(function () {
  var D = JSON.parse(document.getElementById('sgs-data').textContent);
  var ROWS = D.rows, STEP = 200;
  var KIND = { g: ['game setting', 'g'], i: ['INI setting', 'i'], e: ['game setting', 'e'], d: ['game setting', 'e'], k: ['CK only', 'k'], c: ['CK only (INI)', 'c'] };
  function isGame(r) { return r[2] === 'g' || r[2] === 'e' || r[2] === 'd'; }
  var TYPE = { f: 'float', i: 'int', u: 'uint', b: 'bool', s: 'text', a: 'color' };
  var q = document.getElementById('q'), fk = document.getElementById('fk'), ft = document.getElementById('ft'),
      fc = document.getElementById('fc'), fch = document.getElementById('fch');
  var tbody = document.getElementById('tb'), more = document.getElementById('more'), shown = STEP, hits = [];
  var hay = ROWS.map(function (r) { return (r[0] + ' ' + r[1] + ' ' + r[4] + ' ' + r[6] + ' ' + r[5]).toLowerCase(); });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(text, terms) {
    if (!terms.length || !text) return esc(text);
    var low = text.toLowerCase(), out = '', i = 0;
    while (i < text.length) {
      var best = -1, len = 0;
      terms.forEach(function (t) { var j = low.indexOf(t, i); if (j >= 0 && (best < 0 || j < best)) { best = j; len = t.length; } });
      if (best < 0) { out += esc(text.slice(i)); break; }
      out += esc(text.slice(i, best)) + '<mark>' + esc(text.slice(best, best + len)) + '</mark>';
      i = best + len;
    }
    return out;
  }
  function con(r) {
    if (isGame(r)) return '<code title="Click to copy">getgs ' + esc(r[0]) + '</code>';
    if (r[2] === 'i') return '<code title="Click to copy">getini "' + esc(r[0] + ':' + r[1]) + '"</code>';
    return '<em>editor only</em>';
  }
  function row(r, terms) {
    var k = KIND[r[2]], tags = '<span class="tag ' + k[1] + '">' + k[0] + '</span>';
    if (r[2] === 'e') tags += ' <span class="tag e" title="Exists only as a record in Starfield.esm, not built into the game">.esm only</span>';
    if (r[2] === 'd') tags += ' <span class="tag e" title="Exists only as a record in an official DLC plugin (named after the value), not built into the game">DLC only</span>';
    var esm = '';
    if (r[6] || r[5]) {
      esm = '<span>' + hl(r[6], terms) + '</span>';
      if (r[5] || r[7]) esm += '<small>' + hl(r[5], terms) + (r[7] ? ' &middot; <span class="tag ch">changes default</span>' : '') + '</small>';
    }
    return '<tr><td class="n">' + hl(r[0], terms) + '</td><td>' + hl(r[1], terms) + '</td><td>' + tags + '</td><td>' + (TYPE[r[3]] || '') +
      '</td><td class="v">' + hl(r[4], terms) + '</td><td class="v">' + esm + '</td><td class="con">' + con(r) + '</td></tr>';
  }
  function filter() {
    var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean), k = fk.value, t = ft.value, c = fc.value, ch = fch.checked;
    hits = [];
    for (var n = 0; n < ROWS.length; n++) {
      var r = ROWS[n];
      if (k === 'game' && !isGame(r)) continue;
      if (k === 'ini' && r[2] !== 'i') continue;
      if (k === 'ck' && r[2] !== 'k' && r[2] !== 'c') continue;
      if (k === 'esm' && !r[5]) continue;
      if (t && r[3] !== t) continue;
      if (c && (r[1] || '(none)') !== c) continue;
      if (ch && !r[7]) continue;
      var h = hay[n], ok = true;
      for (var j = 0; j < terms.length; j++) if (h.indexOf(terms[j]) < 0) { ok = false; break; }
      if (ok) hits.push(r);
    }
    shown = STEP; draw(terms);
  }
  function draw(terms) {
    terms = terms || q.value.toLowerCase().split(/\s+/).filter(Boolean);
    tbody.innerHTML = hits.slice(0, shown).map(function (r) { return row(r, terms); }).join('');
    document.getElementById('count').textContent = hits.length.toLocaleString() + (hits.length === 1 ? ' setting' : ' settings');
    document.getElementById('nomatch').hidden = hits.length > 0;
    var left = hits.length - shown;
    more.hidden = left <= 0;
    document.getElementById('morebtn').textContent = 'Show ' + Math.min(STEP, left).toLocaleString() + ' more';
    document.getElementById('morenote').textContent = left > 0 ? 'Showing ' + shown.toLocaleString() + ' of ' + hits.length.toLocaleString() + '. Search or filter to narrow it down.' : '';
  }
  document.getElementById('qclear').addEventListener('click', function () { q.value = ''; q.dispatchEvent(new Event('input')); q.focus(); });
  document.getElementById('morebtn').addEventListener('click', function () { shown += STEP; draw(); });
  document.getElementById('allbtn').addEventListener('click', function () { shown = hits.length; draw(); });
  var cats = {};
  ROWS.forEach(function (r) { var c = r[1] || '(none)'; cats[c] = (cats[c] || 0) + 1; });
  Object.keys(cats).sort(function (a, b) {
    if (a === b) return 0;
    if (a === '(none)') return -1;
    if (b === '(none)') return 1;
    var la = a.toLowerCase(), lb = b.toLowerCase();
    return la < lb ? -1 : la > lb ? 1 : a < b ? -1 : 1;
  })
    .forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = (c === '(none)' ? 'No category (MAIN)' : c) + ' (' + cats[c] + ')'; fc.appendChild(o); });
  [q, fk, ft, fc, fch].forEach(function (el) { el.addEventListener(el === q ? 'input' : 'change', function () { filter(); }); });
  // Five menu links share href="#list". The house menu script (SPY, below) lights only the "All settings" link (class sec);
  // this code shows the link the reader chose last as lit instead, and holds the All settings link back (class hold).
  var listLinks = [].slice.call(document.querySelectorAll('.toc a[href="#list"]'));
  var allLink = document.querySelector('.toc a[href="#list"][data-kind=""]'), listLink = allLink;
  function syncList() {
    var on = allLink.classList.contains('active');
    listLinks.forEach(function (x) {
      if (x === allLink) return;
      var lit = on && x === listLink;
      x.classList.toggle('active', lit);
      if (lit) x.setAttribute('aria-current', 'location'); else x.removeAttribute('aria-current');
    });
    allLink.classList.toggle('hold', on && listLink !== allLink);
    if (on && listLink !== allLink) allLink.removeAttribute('aria-current');
  }
  if ('MutationObserver' in window) new MutationObserver(syncList).observe(allLink, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('[data-kind]').forEach(function (a) {
    a.addEventListener('click', function () {
      var m = a.closest('.toc') ? a : document.querySelector('.toc a[href="#list"][data-kind="' + a.dataset.kind + '"]' + (a.dataset.changed === '1' ? '[data-changed="1"]' : ':not([data-changed])'));
      if (m) { listLink = m; syncList(); }
      fk.value = a.dataset.kind; fch.checked = a.dataset.changed === '1'; ft.value = ''; fc.value = ''; filter(); });
  });
  document.querySelectorAll('[data-q]').forEach(function (a) {
    a.addEventListener('click', function () { q.value = a.dataset.q; fk.value = ''; ft.value = ''; fc.value = ''; fch.checked = false; filter(); });
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === '/' && document.activeElement !== q) { ev.preventDefault(); q.focus(); } });
  var toast = document.getElementById('toast');
  tbody.addEventListener('click', function (ev) {
    var c = ev.target.closest('td.con code'); if (!c) return;
    function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { toast.classList.remove('on'); }, 1800); }
    function failed() {
      var rg = document.createRange(); rg.selectNodeContents(c); var s = getSelection(); s.removeAllRanges(); s.addRange(rg);
      say('Copy was blocked. The command is selected: press Ctrl+C.');
    }
    try { navigator.clipboard.writeText(c.textContent).then(function () { say('Copied: ' + c.textContent); }, failed); } catch (e) { failed(); }
  });
  document.querySelectorAll('details.fold').forEach(function (d) {
    var hint = d.querySelector('.ovhint');
    function setHint() { hint.textContent = d.open ? 'click to hide' : 'click to show ' + d.dataset.what; }
    try { if (localStorage.getItem(d.dataset.key) === 'closed') d.open = false; } catch (e) {}
    setHint();
    d.addEventListener('toggle', function () { setHint(); try { localStorage.setItem(d.dataset.key, d.open ? 'open' : 'closed'); } catch (e) {} });
    var link = document.querySelector('.toc a[href="#' + d.parentNode.id + '"]');
    if (link) link.addEventListener('click', function () { d.open = true; });
  });
  // Links can preset the filters: ?q=jump&kind=game&changed=1
  try {
    var ps = new URLSearchParams(location.search);
    if (ps.get('q')) q.value = ps.get('q');
    if (ps.get('kind')) fk.value = ps.get('kind');
    if (ps.get('changed') === '1') fch.checked = true;
  } catch (e) {}
  filter();
})();
// On a narrow screen the menu is a block above the page and the sticky search bar wraps taller, so a jumped-to section sits lower
// (scroll margin 220px). The kit's menu highlight (spy.js, which starts after this script) counts a section as in view once its top
// is within data-spy-line px of the window's top (default 100); give it 260 there so the section a menu link jumps to lights up.
(function () {
  var toc = document.querySelector('.toc');
  if (toc && window.matchMedia('(max-width: 860px)').matches) toc.setAttribute('data-spy-line', '260');
})();
