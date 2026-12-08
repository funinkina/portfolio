// Snowfall overlay. Flakes take --text-3 so they read in both themes.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(c);
  var ctx = c.getContext('2d');
  var root = document.documentElement;
  var flakes = [], w, h, color;

  function setColor() { color = getComputedStyle(root).getPropertyValue('--text-3').trim(); }
  new MutationObserver(setColor).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  setColor();

  function flake(top) {
    return { x: Math.random() * w, y: top ? -5 : Math.random() * h, r: 0.8 + Math.random() * 2,
      vy: 0.3 + Math.random() * 0.7, phase: Math.random() * 6.28, a: 0.3 + Math.random() * 0.5 };
  }

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(w * h / 12000);
    while (flakes.length < n) flakes.push(flake(false));
    flakes.length = n;
  }
  addEventListener('resize', resize);
  resize();

  function tick(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * f.r;
      f.x += Math.sin(t / 1500 + f.phase) * 0.3;
      if (f.y > h + 5) flakes[i] = f = flake(true);
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.28);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
