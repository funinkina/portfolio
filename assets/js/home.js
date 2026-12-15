// Home page: local clock and its card, copy-email, tall sections, section index.
(function () {
  // Local clock beside the location, ticking on the minute. Its hover card says
  // how far ahead of the visitor it is, with the sun (or moon) on a day arc.
  var wrap = document.querySelector('.local-time');
  if (wrap) {
    var clock = wrap.querySelector('time'), card = wrap.querySelector('template');
    var tz = clock.dataset.tz;
    var place = wrap.parentNode.firstChild.textContent.trim();
    var fmt = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz, timeZoneName: 'short'
    });
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
    });
    var render = function (now, label) {
      var p = {};
      parts.formatToParts(now).forEach(function (x) { p[x.type] = x.type === 'weekday' ? x.value : +x.value; });
      var there = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
      var diff = (there - (now - now % 60000)) / 60000 + now.getTimezoneOffset();
      var abs = Math.abs(diff), h = Math.floor(abs / 60), m = abs % 60;
      var span = (h ? h + 'h' : '') + (h && m ? ' ' : '') + (m ? m + 'm' : '');
      var rel = diff ? span + (diff > 0 ? ' ahead of' : ' behind') + ' you' : 'same time as you';
      var hr = p.hour + p.minute / 60, day = hr >= 6 && hr < 18;
      var weekday = p.weekday !== 'Sat' && p.weekday !== 'Sun';
      var mood = hr < 7 || hr >= 23 ? 'probably asleep'
        : weekday && hr >= 10 && hr < 19 ? 'probably at work'
        : 'probably around';
      // sun from 6am (left) to 6pm (right); the moon takes the same arc at night
      var f = ((hr - (day ? 6 : 18) + 24) % 24) / 12, a = Math.PI * (1 - f);
      var cx = (60 + 50 * Math.cos(a)).toFixed(1), cy = (54 - 46 * Math.sin(a)).toFixed(1);
      card.innerHTML = '<div class="hc-clock' + (day ? '' : ' is-night') + '">' +
        '<svg viewBox="0 0 120 60" aria-hidden="true"><path class="arc" d="M10 54 A50 46 0 0 1 110 54"/>' +
        '<line x1="2" y1="54" x2="118" y2="54"/><circle cx="' + cx + '" cy="' + cy + '" r="6"/></svg>' +
        '<div class="hc-head"><div><b>' + label + ' in ' + place + '</b><span>' + rel + '</span></div></div>' +
        '<p class="hc-meta">' + mood + '</p></div>';
    };
    var tick = function () {
      var now = new Date();
      var label = fmt.format(now).replace('GMT+5:30', 'IST').toLowerCase();
      clock.dateTime = now.toISOString();
      clock.textContent = label;
      render(now, label.replace(/ \S+$/, '')); // the card drops the zone name
      setTimeout(tick, 60000 - (now % 60000));
    };
    tick();
    wrap.hidden = false;
  }

  // Email: a plain click copies the address ("copied" for a moment); a modified
  // click, or no clipboard access, still opens the mail app.
  document.querySelectorAll('.home-links a[href^="mailto:"]').forEach(function (a) {
    var label = a.lastChild, text = label.textContent, t = 0;
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !navigator.clipboard) return;
      e.preventDefault();
      navigator.clipboard.writeText(a.href.slice(7)).then(function () {
        label.textContent = 'copied ✓';
        clearTimeout(t);
        t = setTimeout(function () { label.textContent = text; }, 1400);
      }, function () { location.href = a.href; });
    });
  });

  // Sections taller than the screen snap to their top and skip the fade-in/out,
  // so their first and last rows stay readable (an open work row can tip one over).
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.classList.toggle('is-tall', e.target.scrollHeight > innerHeight + 1);
      });
    });
    document.querySelectorAll('.home > section').forEach(function (s) { ro.observe(s); });
    addEventListener('resize', function () {
      document.querySelectorAll('.home > section').forEach(function (s) {
        s.classList.toggle('is-tall', s.scrollHeight > innerHeight + 1);
      });
    });
  }

  // Section index: mark the section crossing the middle of the screen.
  var links = document.querySelectorAll('.section-index a');
  if (links.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    links.forEach(function (a) {
      var s = document.querySelector(a.hash);
      if (s) io.observe(s);
    });
  }
})();
