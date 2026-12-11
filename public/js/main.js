/* ==================================================================
 * Kindred — main.js
 * Vanilla JavaScript only. One function per feature, guard clauses.
 * ================================================================== */
(function () {
  'use strict';

  /* ---------------- Settings you may want to edit ----------------
   * Main pantry opening hours, used by the open/closed status in the
   * top bar and the "next pantry day" note on the home page.
   * Day numbers: 0 = Sunday … 6 = Saturday. 24-hour times.            */
  var PANTRY_HOURS = '1 16:00-19:00, 2 10:00-13:00, 3 16:00-19:00, 4 10:00-13:00, 6 09:00-12:00';
  var MEALS_PER_DOLLAR = 3;     // used by the donate impact line
  var SOON_MINUTES = 120;       // "opens soon" window

  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ----------------------------------------------------------------
   * Opening-hours helpers
   * ---------------------------------------------------------------- */
  function parseHours(str) {
    var map = {};
    (str || '').split(',').forEach(function (part) {
      var m = part.trim().match(/^(\d)\s+(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/);
      if (!m) return;
      map[+m[1]] = { open: +m[2] * 60 + +m[3], close: +m[4] * 60 + +m[5] };
    });
    return map;
  }

  function fmtTime(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h === 12 && m === 0) return 'noon';
    var ap = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return h + (m ? ':' + String(m).padStart(2, '0') : '') + ap;
  }

  // Returns { state: 'open'|'soon'|'closed', text, next }
  function hoursStatus(map, now) {
    now = now || new Date();
    var day = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();
    var today = map[day];
    if (today && mins >= today.open && mins < today.close) {
      return { state: 'open', text: 'Open now until ' + fmtTime(today.close) };
    }
    if (today && mins < today.open) {
      var soon = today.open - mins <= SOON_MINUTES;
      return { state: soon ? 'soon' : 'closed', text: (soon ? 'Opens soon, ' : 'Closed now, opens ') + 'today at ' + fmtTime(today.open),
        next: 'Today, ' + fmtTime(today.open) + '–' + fmtTime(today.close) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (day + i) % 7;
      if (map[d]) {
        var label = i === 1 ? 'tomorrow' : DAY_NAMES[d];
        return { state: 'closed', text: 'Closed now, opens ' + label + ' at ' + fmtTime(map[d].open),
          next: (i === 1 ? 'Tomorrow' : DAY_NAMES[d]) + ', ' + fmtTime(map[d].open) + '–' + fmtTime(map[d].close) };
      }
    }
    return { state: 'closed', text: 'Closed' };
  }

  /* ----------------------------------------------------------------
   * Mobile nav: close on link tap; sticky header shadow
   * ---------------------------------------------------------------- */
  function initNav() {
    var collapse = document.getElementById('primary-nav');
    if (!collapse) return;
    $$('a', collapse).forEach(function (link) {
      link.addEventListener('click', function () {
        if (!collapse.classList.contains('show') || !window.bootstrap) return;
        var inst = window.bootstrap.Collapse.getInstance(collapse);
        if (inst) inst.hide();
      });
    });
  }

  function initStickyHeader() {
    var header = $('.site-header');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ----------------------------------------------------------------
   * Live open/closed status for the main pantry
   * ---------------------------------------------------------------- */
  function initPantryStatus() {
    var targets = $$('[data-pantry-status]');
    var pills = $$('[data-pantry-pill]');
    var nextEl = $('[data-next-open]');
    if (!targets.length && !pills.length && !nextEl) return;
    var map = parseHours(PANTRY_HOURS);

    function render() {
      var s = hoursStatus(map);
      targets.forEach(function (el) {
        el.classList.remove('is-open', 'is-soon');
        if (s.state !== 'closed') el.classList.add('is-' + s.state);
        var t = $('.status-text', el);
        if (t) t.textContent = s.text;
      });
      pills.forEach(function (el) {
        el.classList.toggle('is-open', s.state === 'open');
        el.textContent = s.state === 'open' ? 'Open now' : (s.state === 'soon' ? 'Opens soon' : 'Closed now');
      });
      if (nextEl) nextEl.textContent = s.state === 'open' ? 'Open right now, until ' + fmtTime(map[new Date().getDay()].close) : (s.next || 'See opening hours');
    }
    render();
    setInterval(render, 60000);
  }

  /* Highlight today in the weekly hours list */
  function initWeekHours() {
    var list = $('[data-week-hours]');
    if (!list) return;
    var row = $('[data-day="' + new Date().getDay() + '"]', list);
    if (row) { row.classList.add('is-today'); row.setAttribute('aria-current', 'date'); }
  }

  /* Per-location status pills on the get-help table */
  function initLocationStatus() {
    $$('tr[data-hours]').forEach(function (row) {
      var pill = $('[data-loc-status]', row);
      if (!pill) return;
      var s = hoursStatus(parseHours(row.getAttribute('data-hours')));
      pill.classList.toggle('is-open', s.state === 'open');
      pill.textContent = s.state === 'open' ? s.text : s.text.replace('Closed now, opens', 'Opens').replace('Opens soon,', 'Opens');
    });
  }

  /* ----------------------------------------------------------------
   * Clipboard helper with a fallback for older browsers
   * ---------------------------------------------------------------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  /* Copy the "running low" list on the home page */
  function initNeedsCopy() {
    var btn = $('[data-copy-needs]');
    var list = $('[data-needs]');
    if (!btn || !list) return;
    var feedback = $('[data-copy-feedback]');
    btn.addEventListener('click', function () {
      var items = $$('.need:not([data-level="ok"])', list).map(function (li) {
        var name = $('.need-name', li).firstChild.textContent.trim();
        var note = $('.need-name small', li);
        return '- ' + name + (note ? ' (' + note.textContent.trim() + ')' : '');
      });
      var text = 'Kindred pantry: most needed this week\n' + items.join('\n');
      copyText(text).then(function () {
        if (feedback) feedback.textContent = 'Copied ' + items.length + ' items. Paste them into your notes or a message.';
      }, function () {
        if (feedback) feedback.textContent = 'Copy didn’t work here. You can select the list and copy it instead.';
      });
    });
  }

  /* ----------------------------------------------------------------
   * Reveal on scroll + count-up numbers
   * ---------------------------------------------------------------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initCounters() {
    var nums = $$('[data-count]');
    if (!nums.length || reduceMotion || !('IntersectionObserver' in window)) return;
    var fmt = new Intl.NumberFormat('en-US');
    function run(el) {
      var target = +el.getAttribute('data-count');
      var suffix = el.getAttribute('data-suffix') || '';
      var start = null, dur = 1400;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt.format(Math.round(target * eased)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------------
   * Form validation (all forms with data-validate)
   * ---------------------------------------------------------------- */
  function fieldValid(field) {
    if (field.type === 'checkbox') return field.checked;
    var v = field.value.trim();
    if (!v) return false;
    var type = field.getAttribute('data-type');
    if (type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (type === 'phone') return v.replace(/\D/g, '').length >= 7;
    return true;
  }

  function wrapOf(field) {
    return field.closest('[data-field]') || field.closest('[data-check-required]') || field.closest('.custom-amount') || field.closest('[class*="col-"]') || field.closest('.mb-3') || field.parentElement;
  }

  function setInvalid(field, bad) {
    var wrap = wrapOf(field);
    if (wrap) wrap.classList.toggle('is-invalid-field', bad);
    field.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }

  function initForms() {
    $$('form[data-validate]').forEach(function (form) {
      var fields = $$('[data-required]', form);
      fields.forEach(function (f) {
        var ev = f.type === 'checkbox' || f.tagName === 'SELECT' ? 'change' : 'input';
        f.addEventListener(ev, function () { if (f.getAttribute('aria-invalid') === 'true') setInvalid(f, !fieldValid(f)); });
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var firstBad = null;
        fields.forEach(function (f) {
          var bad = !fieldValid(f);
          setInvalid(f, bad);
          if (bad && !firstBad) firstBad = f;
        });
        // Extra checks a form can register (e.g. donate amount)
        var extra = form._extraCheck ? form._extraCheck() : null;
        if (extra && !firstBad) firstBad = extra;
        if (firstBad) { firstBad.focus(); return; }

        if (form._beforeSuccess) form._beforeSuccess();
        form.classList.add('is-sent');
        var ok = $('.form-success', form);
        if (ok) { ok.focus({ preventScroll: true }); ok.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); }
        form.reset();
        $$('[aria-invalid]', form).forEach(function (f) { f.removeAttribute('aria-invalid'); });
        if (form._afterReset) form._afterReset();
      });
    });
  }

  /* Number stepper (household size) */
  function initSteppers() {
    $$('[data-stepper]').forEach(function (wrap) {
      var input = $('input', wrap);
      if (!input) return;
      $$('[data-step]', wrap).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var min = +input.min || 1, max = +input.max || 99;
          var v = (+input.value || min) + +btn.getAttribute('data-step');
          input.value = Math.max(min, Math.min(max, v));
          input.dispatchEvent(new Event('change'));
        });
      });
    });
  }

  /* ----------------------------------------------------------------
   * Volunteer: spots, filters, picking a shift, sign-up
   * ---------------------------------------------------------------- */
  function renderSpots(card) {
    var total = +card.getAttribute('data-total');
    var taken = Math.min(total, +card.getAttribute('data-taken'));
    var left = total - taken;
    var dots = $('.spot-dots', card);
    if (dots) {
      var html = '';
      for (var i = 0; i < total; i++) html += '<i' + (i < taken ? ' class="taken"' : '') + '></i>';
      dots.innerHTML = html;
    }
    var label = $('.left', card);
    if (label) label.innerHTML = left === 0 ? 'Full &middot; join waitlist' : left + ' of ' + total + ' spots left';
    card.classList.toggle('is-full', left === 0);
    card.classList.toggle('is-low', left > 0 && left <= Math.max(1, Math.floor(total / 4)));
    var btn = $('[data-pick]', card);
    if (btn && left === 0) { btn.textContent = 'Shift full'; btn.setAttribute('aria-disabled', 'true'); btn.setAttribute('tabindex', '-1'); }
    return left;
  }

  function initShiftSpots() {
    var cards = $$('.shift[data-total]');
    if (!cards.length) return;
    cards.forEach(renderSpots);
    updateSpotsTotal();
  }

  function updateSpotsTotal() {
    var out = $('[data-spots-total]');
    if (!out) return;
    var sum = $$('.shift[data-shift]').reduce(function (a, c) { return a + Math.max(0, c.getAttribute('data-total') - c.getAttribute('data-taken')); }, 0);
    out.textContent = sum;
  }

  function initWeekDates() {
    var days = $$('.cal-day[data-weekday]');
    if (!days.length) return;
    var now = new Date();
    var monday = new Date(now);
    var offset = (now.getDay() + 6) % 7;            // days since Monday
    monday.setDate(now.getDate() - offset);
    var fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
    days.forEach(function (col) {
      var n = +col.getAttribute('data-weekday');
      var d = new Date(monday); d.setDate(monday.getDate() + (n - 1));
      var span = $('[data-date]', col);
      if (span) span.textContent = fmt.format(d);
      if (n === now.getDay()) col.classList.add('is-today');
    });
  }

  function initShiftFilters() {
    var group = $('[data-shift-filters]');
    var cal = $('[data-week-cal]');
    if (!group || !cal) return;
    var openOnly = $('[data-open-only]');
    var count = $('[data-shift-count]');
    var role = 'all';

    function apply() {
      var shown = 0;
      $$('.shift', cal).forEach(function (card) {
        var ok = (role === 'all' || card.getAttribute('data-role') === role) &&
          (!openOnly || !openOnly.checked || !card.classList.contains('is-full'));
        card.hidden = !ok;
        if (ok) shown++;
      });
      $$('.cal-day', cal).forEach(function (day) {
        day.classList.toggle('is-empty', !$$('.shift:not([hidden])', day).length);
      });
      if (count) count.textContent = shown + (shown === 1 ? ' shift' : ' shifts') + ' shown';
    }

    $$('[data-filter]', group).forEach(function (btn) {
      btn.addEventListener('click', function () {
        role = btn.getAttribute('data-filter');
        $$('[data-filter]', group).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        apply();
      });
    });
    if (openOnly) openOnly.addEventListener('change', apply);
    cal._applyFilters = apply;
  }

  function initShiftSignup() {
    var form = $('form[data-signup]');
    var select = $('#v-shift');
    if (!form || !select) return;
    var picked = $('[data-picked-shift]', form);
    var summary = $('[data-signup-summary]', form);
    var lastShift = null;

    function cardFor(id) { return document.getElementById('shift-' + id); }

    function choose(id, scroll) {
      var card = cardFor(id);
      if (!card || card.classList.contains('is-full')) return;
      select.value = id;
      $$('.shift.is-picked').forEach(function (c) { c.classList.remove('is-picked'); });
      card.classList.add('is-picked');
      var role = card.getAttribute('data-role');
      var radio = $('input[name="role"][value="' + role + '"]', form);
      if (radio) radio.checked = true;
      if (picked) { picked.textContent = 'Picked: ' + card.getAttribute('data-label'); picked.classList.add('show'); }
      select.dispatchEvent(new Event('change'));
      if (scroll) {
        document.getElementById('signup').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
        setTimeout(function () { $('#v-name').focus({ preventScroll: true }); }, reduceMotion ? 0 : 500);
      }
    }

    $$('[data-pick]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (btn.getAttribute('aria-disabled') === 'true') return;
        choose(btn.getAttribute('data-pick'), true);
        if (history.replaceState) history.replaceState(null, '', '?shift=' + btn.getAttribute('data-pick') + '#signup');
      });
    });

    select.addEventListener('change', function () {
      if (!select.value) { if (picked) picked.classList.remove('show'); return; }
      if (!cardFor(select.value) || cardFor(select.value).classList.contains('is-picked')) return;
      choose(select.value, false);
    });

    // Preselect from ?shift=id (links from the home page)
    var param = new URLSearchParams(location.search).get('shift');
    if (param) choose(param, false);

    form._beforeSuccess = function () {
      lastShift = cardFor(select.value);
      if (!lastShift) return;
      lastShift.setAttribute('data-taken', +lastShift.getAttribute('data-taken') + 1);
      renderSpots(lastShift);
      updateSpotsTotal();
      var opt = $('option[value="' + select.value + '"]', select);
      if (opt && lastShift.classList.contains('is-full')) { opt.disabled = true; opt.textContent += ' (full)'; }
      var cal = $('[data-week-cal]');
      if (cal && cal._applyFilters) cal._applyFilters();
      var name = $('#v-name').value.trim().split(' ')[0];
      if (summary) summary.textContent = (name ? name + ', you' : 'You') + '’re down for ' + lastShift.getAttribute('data-label') + '. A confirmation email with directions is on its way.';
    };
    form._afterReset = function () {
      $$('.shift.is-picked').forEach(function (c) { c.classList.remove('is-picked'); });
      if (picked) picked.classList.remove('show');
    };
  }

  /* ----------------------------------------------------------------
   * Donate: tabs, amount + monthly impact line, wishlist
   * ---------------------------------------------------------------- */
  function initGiveTabs() {
    var list = $('[data-give-tabs]');
    if (!list) return;
    var tabs = $$('[role="tab"]', list);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (panels[j]) panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i); });
      tab.addEventListener('keydown', function (e) {
        var n = tabs.length, k = e.key;
        if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'Home' || k === 'End') {
          e.preventDefault();
          var next = k === 'Home' ? 0 : k === 'End' ? n - 1 : (i + (k === 'ArrowRight' ? 1 : -1) + n) % n;
          select(next, true);
        }
      });
    });

    // Open the panel that contains a linked anchor (#food, #wishlist, #drop-off…)
    function fromHash() {
      var id = location.hash.slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      panels.forEach(function (p, i) {
        if (p && (p === target || p.contains(target))) {
          select(i);
          requestAnimationFrame(function () { target.scrollIntoView({ behavior: 'auto', block: 'start' }); });
        }
      });
    }
    select(0);
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  function initDonateForm() {
    var form = $('form[data-donate]');
    if (!form) return;
    var monthly = $('[data-monthly]', form);
    var other = $('[data-other-amount]', form);
    var impact = $('[data-impact]', form);
    var btn = $('[data-donate-btn]', form);
    var summary = $('[data-donate-summary]', form);
    var fmt = new Intl.NumberFormat('en-US');

    function amount() {
      var o = other && other.value ? Math.floor(+other.value) : 0;
      if (o > 0) return o;
      var r = $('input[name="amount"]:checked', form);
      return r ? +r.value : 0;
    }

    function render() {
      var a = amount();
      var isMonthly = monthly && monthly.checked;
      if (!impact) return;
      var span = $('span', impact);
      if (!a) { span.textContent = 'Choose an amount to see what it shares.'; return; }
      var meals = a * MEALS_PER_DOLLAR;
      span.innerHTML = isMonthly
        ? 'Your gift of <strong>$' + fmt.format(a) + ' a month</strong> shares about <strong>' + fmt.format(meals * 12) + ' meals</strong> a year.'
        : 'Your gift of <strong>$' + fmt.format(a) + '</strong> shares about <strong>' + fmt.format(meals) + ' meals</strong> with neighbors.';
      if (btn) btn.lastChild.textContent = isMonthly ? ' Continue to monthly gift' : ' Continue to payment';
    }

    $$('input[name="amount"]', form).forEach(function (r) {
      r.addEventListener('change', function () { if (other) other.value = ''; render(); });
    });
    if (other) other.addEventListener('input', function () {
      if (other.value) $$('input[name="amount"]', form).forEach(function (r) { r.checked = false; });
      setInvalid(other, false);
      render();
    });
    if (monthly) monthly.addEventListener('change', render);

    form._extraCheck = function () {
      if (amount() >= 1) return null;
      setInvalid(other, true);
      return other;
    };
    form._beforeSuccess = function () {
      var a = amount();
      var name = $('#d-name', form).value.trim().split(' ')[0];
      if (summary) summary.textContent = (name ? name + ', your ' : 'Your ') + (monthly.checked ? 'monthly gift of $' + fmt.format(a) : 'gift of $' + fmt.format(a)) + ' is ready for checkout.';
    };
    form._afterReset = function () {
      var def = $('input[name="amount"][value="50"]', form);
      if (def) def.checked = true;
      render();
    };
    render();
  }

  function initWishlist() {
    var wrap = $('[data-wishlist]');
    if (!wrap) return;
    var boxes = $$('input[type="checkbox"]', wrap);
    var count = $('[data-wish-count]');
    var word = $('[data-wish-word]');
    var status = $('[data-wish-status]');
    var KEY = 'kindred-wishlist';

    function chosen() { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); }
    function render() {
      var n = chosen().length;
      if (count) count.textContent = n;
      if (word) word.textContent = n === 1 ? 'item' : 'items';
      try { localStorage.setItem(KEY, JSON.stringify(chosen())); } catch (e) { /* storage unavailable */ }
    }
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      boxes.forEach(function (b) { b.checked = saved.indexOf(b.value) > -1; });
    } catch (e) { /* storage unavailable */ }
    boxes.forEach(function (b) { b.addEventListener('change', render); });
    render();

    var copyBtn = $('[data-wish-copy]');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var items = chosen();
      if (!items.length) { if (status) status.textContent = 'Tick a few items first.'; copyBtn.textContent = 'Tick items first'; setTimeout(function () { copyBtn.innerHTML = copyBtn._html; }, 1800); return; }
      var text = 'Kindred pantry shopping list\n' + items.map(function (i) { return '- ' + i; }).join('\n') + '\nDrop-off: 214 Alder Street, Mon–Sat 9am–7pm';
      copyText(text).then(function () {
        if (status) status.textContent = 'Copied ' + items.length + ' items.';
        copyBtn.textContent = 'Copied';
        setTimeout(function () { copyBtn.innerHTML = copyBtn._html; }, 1800);
      });
    });
    if (copyBtn) copyBtn._html = copyBtn.innerHTML;

    var printBtn = $('[data-wish-print]');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
  }

  /* ----------------------------------------------------------------
   * Events: type filter + "Add to calendar" (.ics download)
   * ---------------------------------------------------------------- */
  function initEventFilters() {
    var group = $('[data-event-filters]');
    var grid = $('[data-event-grid]');
    if (!group || !grid) return;
    var empty = $('[data-no-results]');
    var count = $('[data-event-count]');
    $$('[data-filter]', group).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var type = btn.getAttribute('data-filter');
        $$('[data-filter]', group).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        var shown = 0;
        $$('.event', grid).forEach(function (ev) {
          var ok = type === 'all' || ev.getAttribute('data-type') === type;
          ev.hidden = !ok;
          if (ok) { shown++; ev.classList.add('is-in'); }
        });
        if (empty) empty.classList.toggle('show', shown === 0);
        if (count) count.textContent = shown + (shown === 1 ? ' event' : ' events') + ' shown';
      });
    });
  }

  function initCalendarLinks() {
    var btns = $$('[data-ics]');
    if (!btns.length) return;
    function stamp(s) { return s.replace(/[-:]/g, '') + '00'; }
    function esc(s) { return s.replace(/([,;\\])/g, '\\$1'); }
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var title = btn.getAttribute('data-title');
        var ics = [
          'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kindred Community Pantry//Events//EN', 'BEGIN:VEVENT',
          'UID:' + stamp(btn.getAttribute('data-start')) + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '@kindred.example.com',
          'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
          'DTSTART:' + stamp(btn.getAttribute('data-start')),
          'DTEND:' + stamp(btn.getAttribute('data-end')),
          'SUMMARY:' + esc(title),
          'LOCATION:' + esc(btn.getAttribute('data-place') || ''),
          'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        var url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        var a = document.createElement('a');
        a.href = url; a.download = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.ics';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    });
  }

  /* ----------------------------------------------------------------
   * About: SVG bar chart + donut, drawn from data attributes
   * ---------------------------------------------------------------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(name, attrs, text) {
    var el = document.createElementNS(SVGNS, name);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text != null) el.textContent = text;
    return el;
  }

  function initBarChart() {
    $$('[data-bar-chart]').forEach(function (host) {
      var data = host.getAttribute('data-series').split(',').map(function (p) { var kv = p.split(':'); return { k: kv[0], v: +kv[1] }; });
      if (!data.length) return;
      var narrow = host.clientWidth < 520;
      var W = narrow ? 400 : 720, H = narrow ? 230 : 250, padL = 4, padB = 30, padT = 28;
      var max = Math.ceil(Math.max.apply(null, data.map(function (d) { return d.v; })) / 1000) * 1000;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'presentation' });
      for (var g = 0; g <= max; g += 1000) {
        var y = padT + (H - padT - padB) * (1 - g / max);
        svg.appendChild(svgEl('line', { x1: padL, x2: W, y1: y, y2: y, class: 'grid' }));
      }
      var slot = (W - padL) / data.length, bw = Math.min(64, slot * 0.58);
      var fmt = new Intl.NumberFormat('en-US');
      data.forEach(function (d, i) {
        var h = (H - padT - padB) * d.v / max;
        var x = padL + slot * i + (slot - bw) / 2;
        var y = H - padB - h;
        var bar = svgEl('rect', { x: x, y: y, width: bw, height: h, rx: 8, class: 'bar' + (i === data.length - 1 ? ' hl' : '') });
        if (!reduceMotion) bar.style.transitionDelay = (i * 0.06) + 's';
        svg.appendChild(bar);
        svg.appendChild(svgEl('text', { x: x + bw / 2, y: y - 8, 'text-anchor': 'middle', class: 'val' }, fmt.format(d.v)));
        svg.appendChild(svgEl('text', { x: x + bw / 2, y: H - 8, 'text-anchor': 'middle' }, d.k));
      });
      host.appendChild(svg);
      if (reduceMotion || !('IntersectionObserver' in window)) return;
      svg.classList.add('is-waiting');
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        svg.classList.remove('is-waiting');
        io.disconnect();
      }, { threshold: 0.3 });
      io.observe(svg);
    });
  }

  function initDonut() {
    $$('[data-donut]').forEach(function (host) {
      var parts = host.getAttribute('data-series').split(',').map(function (p) { var a = p.split(':'); return { label: a[0], v: +a[1], c: a[2] }; });
      var total = parts.reduce(function (a, p) { return a + p.v; }, 0);
      var r = 70, C = 2 * Math.PI * r, offset = 0;
      var svg = svgEl('svg', { viewBox: '0 0 180 180', class: 'donut', role: 'presentation' });
      svg.appendChild(svgEl('circle', { cx: 90, cy: 90, r: r, fill: 'none', stroke: 'var(--line)', 'stroke-width': 26 }));
      parts.forEach(function (p) {
        var len = C * p.v / total;
        svg.appendChild(svgEl('circle', { cx: 90, cy: 90, r: r, fill: 'none', stroke: p.c, 'stroke-width': 26,
          'stroke-dasharray': Math.max(0, len - 2) + ' ' + (C - Math.max(0, len - 2)), 'stroke-dashoffset': -offset, transform: 'rotate(-90 90 90)' }));
        offset += len;
      });
      svg.appendChild(svgEl('text', { x: 90, y: 88, 'text-anchor': 'middle', 'font-size': 24, fill: 'var(--ink)' }, '$' + host.getAttribute('data-center')));
      svg.appendChild(svgEl('text', { x: 90, y: 110, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)', 'font-family': 'var(--body)' }, 'income'));
      host.appendChild(svg);
    });
  }

  /* ---------------------------------------------------------------- */
  function init() {
    initNav();
    initStickyHeader();
    initPantryStatus();
    initWeekHours();
    initLocationStatus();
    initNeedsCopy();
    initReveal();
    initCounters();
    initSteppers();
    initShiftSpots();
    initWeekDates();
    initShiftFilters();
    initShiftSignup();
    initForms();
    initGiveTabs();
    initDonateForm();
    initWishlist();
    initEventFilters();
    initCalendarLinks();
    initBarChart();
    initDonut();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
