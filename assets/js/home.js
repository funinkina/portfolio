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
    var render = function (now, label, zone) {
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
      card.innerHTML = '<div class="hc-clock">' + sky(hr, now) +
        '<div class="hc-clock-time"><b>' + label + '</b><span>' + zone + '</span></div>' +
        '<p class="hc-text">' + place + ' · ' + rel + '</p>' +
        '<p class="hc-meta">' + mood + (hr >= 6 && hr < 18 ? '' : ' · ' + moonName(now)) + '</p></div>';
    };

    // Moon age as a fraction of the synodic month (0 new, .5 full), from a known new moon.
    var moonPhase = function (now) {
      var f = ((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1;
      return f < 0 ? f + 1 : f;
    };
    var moonName = function (now) {
      var f = moonPhase(now);
      return f < .03 || f > .97 ? 'new moon' : Math.abs(f - .5) < .03 ? 'full moon'
        : (f < .5 ? 'waxing ' : 'waning ') + (Math.abs(f - .5) > .25 ? 'crescent' : 'gibbous');
    };
    // Lit part of the disc: the outer half-circle on the lit side, closed by the
    // terminator, an ellipse whose width follows the phase.
    var moonPath = function (f, x, y, r) {
      var rx = Math.abs(Math.cos(2 * Math.PI * f)) * r, waxing = f < .5;
      var crescent = Math.abs(f - .5) > .25;
      return 'M' + x + ' ' + (y - r) + 'A' + r + ' ' + r + ' 0 0 ' + (waxing ? 1 : 0) + ' ' + x + ' ' + (y + r) +
        'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (waxing === crescent ? 0 : 1) + ' ' + x + ' ' + (y - r) + 'Z';
    };

    // A small sky for the hour: gradient by time of day, the sun (6am-6pm) or the
    // moon riding a low arc across it, stars at night.
    var SKY = { night: ['#0b1026', '#24315c'], dawn: ['#2b3c6e', '#eaa58c'], day: ['#7db4e4', '#dcedf8'], dusk: ['#3b3d78', '#ef946e'] };
    var STARS = [[18, 14], [42, 30], [63, 9], [88, 24], [112, 12], [137, 33], [158, 8], [181, 20], [205, 11], [226, 29], [30, 46], [196, 44]];
    var sky = function (hr, now) {
      var phase = hr < 5 || hr >= 20 ? 'night' : hr < 7 ? 'dawn' : hr < 17 ? 'day' : 'dusk';
      var up = hr >= 6 && hr < 18, f = ((hr - (up ? 6 : 18) + 24) % 24) / 12;
      var at = function (t) { return [(-8 + t * 256).toFixed(1), (84 - 60 * Math.sin(Math.PI * t)).toFixed(1)]; };
      var trail = '', i, b = at(f);
      for (i = 0; i <= 24; i++) trail += (i ? 'L' : 'M') + at(i / 24).join(' ');
      var g = SKY[phase], out = '<svg class="hc-sky" viewBox="0 0 240 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs><linearGradient id="hc-sky-g" x2="0" y2="1"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></linearGradient>' +
        '<filter id="hc-glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs>' +
        '<rect width="240" height="92" fill="url(#hc-sky-g)"/>';
      if (!up) STARS.forEach(function (s, k) {
        out += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + (k % 3 ? .7 : 1.1) + '" fill="#fff" opacity="' + (k % 2 ? .45 : .8) + '"/>';
      });
      out += '<path d="' + trail + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="1 4" stroke-linecap="round"/>';
      if (up) {
        out += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="14" fill="#ffd36b" opacity=".55" filter="url(#hc-glow)"/>' +
          '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="8" fill="#fff1c2" stroke="#ffcf5c" stroke-width="2"/>';
      } else {
        out += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="13" fill="#fff" opacity=".18" filter="url(#hc-glow)"/>' +
          '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="8" fill="#fff" opacity=".12"/>' +
          '<path d="' + moonPath(moonPhase(now), +b[0], +b[1], 8) + '" fill="#f6f1de"/>';
      }
      return out + '<rect y="80" width="240" height="12" fill="#000" opacity=".12"/></svg>';
    };
    var tick = function () {
      var now = new Date();
      var label = fmt.format(now).replace('GMT+5:30', 'IST').toLowerCase();
      clock.dateTime = now.toISOString();
      clock.textContent = label;
      render(now, label.replace(/ \S+$/, ''), label.split(' ').pop()); // time and zone apart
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
