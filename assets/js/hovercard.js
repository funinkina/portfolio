// Hover cards: [data-card] elements carry a <template class="hc">; one shared
// box shows it while the pointer stays over the element: beside the home column when
// the window has room there, else beside the cursor.
// Keyboard focus pins the card under the element. Touch-only devices: tapping a
// card outside a link opens it as a popup (work rows add their full details and
// don't expand); links still navigate.
(function () {
  var touch = matchMedia("(hover: none)").matches;
  var box = document.createElement("div");
  box.className = "hovercard" + (touch ? " is-popup" : "");
  box.id = "hovercard";
  if (!touch) box.setAttribute("aria-hidden", "true"); // read through aria-describedby; touch popups stay readable
  document.body.append(box);
  var cur = null, want = null, pinned = null, described = null;
  var x = 0, y = 0, raf = 0, timer = 0, GAP = 16, EDGE = 8;
  var px = null, py = null; // where the box is drawn: it eases toward the cursor
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fill(el) {
    box.replaceChildren(el.querySelector(":scope > template.hc").content.cloneNode(true));
    var more = touch && el.matches(".work summary") && el.parentElement.querySelector(".work-more ul");
    if (more) box.append(more.cloneNode(true));
  }

  // wide windows: [left, top] beside the home column, level with the row, so the card covers nothing
  function dock(w, h) {
    var home = !touch && cur.closest(".home");
    var l = home ? home.getBoundingClientRect().right + 24 : Infinity;
    if (l + w > innerWidth - EDGE) return null;
    return [l, Math.max(EDGE, Math.min(cur.getBoundingClientRect().top - 10, innerHeight - EDGE - h))];
  }

  function place() {
    raf = 0;
    if (!cur) return;
    var w = box.offsetWidth, h = box.offsetHeight, l, t, side = dock(w, h);
    if (pinned && side) {
      l = side[0]; t = side[1];
    } else if (pinned) { // below the element, else above it, else pinned to the top (it scrolls)
      var r = pinned.getBoundingClientRect();
      l = touch ? 0 : Math.min(r.left, innerWidth - EDGE - w);
      t = r.bottom + EDGE;
      if (t + h > innerHeight - EDGE) t = Math.max(EDGE, r.top - EDGE - h);
      if (t + h > innerHeight - EDGE) t = EDGE;
    } else {
      l = x + GAP; t = y + GAP;
      if (l + w > innerWidth - EDGE) l = x - GAP - w; // flip left near the right edge
      if (t + h > innerHeight - EDGE) t = y - GAP - h; // flip up near the bottom
      l = Math.max(EDGE, l); t = Math.max(EDGE, t);
      if (side) { l = side[0]; t = side[1]; }
      if (px === null || calm) { px = l; py = t; }
      else { px += (l - px) * 0.35; py += (t - py) * 0.35; }
      if (Math.abs(l - px) + Math.abs(t - py) > 0.5) raf = requestAnimationFrame(place);
      box.style.translate = px + "px " + py + "px";
      return scrub();
    }
    px = null;
    box.style.translate = (touch ? 0 : Math.max(EDGE, l)) + "px " + Math.max(EDGE, t) + "px";
  }

  // [data-scrub]: the cursor's position across the element picks one photo of the card's grid
  function scrub() {
    var grid = cur.hasAttribute("data-scrub") && box.querySelector(".sc-photos");
    if (!grid) return;
    var r = cur.getBoundingClientRect(), imgs = grid.children;
    var i = Math.min(imgs.length - 1, Math.max(0, Math.floor((x - r.left) / r.width * imgs.length)));
    grid.classList.add("is-scrub");
    for (var k = 0; k < imgs.length; k++) imgs[k].classList.toggle("is-cur", k === i);
    grid.style.setProperty("--i", i);
  }

  function show(el, anchor, target) {
    clearTimeout(timer);
    want = el;
    if (described) described.removeAttribute("aria-describedby");
    described = null;
    pinned = anchor || null;
    if (target) (described = target).setAttribute("aria-describedby", "hovercard");
    if (el === cur && el) return place();
    cur = el;
    if (!el) return px = null, box.classList.remove("is-on");
    fill(el);
    box.scrollTop = 0;
    place(); // position before fading in, so it never flashes at the old spot
    box.classList.add("is-on");
  }
  function hide() { show(null); }

  // keyboard: Tab onto a card (or a link inside one) pins it under that element
  document.addEventListener("focusin", function (e) {
    var el = e.target.closest("[data-card]");
    if (el && e.target.matches(":focus-visible") && !el.closest("details[open]")) show(el, e.target, e.target);
    else if (pinned) hide();
  });
  document.addEventListener("focusout", function () { if (pinned && !touch) hide(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
  addEventListener("pagehide", hide);

  if (touch) {
    document.addEventListener("click", function (e) {
      if (box.contains(e.target)) return;
      var el = e.target.closest("[data-card]");
      if (!el || e.target.closest("a")) return hide(); // links still navigate
      if (el.matches(".work summary")) e.preventDefault(); // no expand/collapse
      if (el === cur) return hide();
      show(el, el);
    });
    addEventListener("scroll", function (e) { if (!box.contains(e.target)) hide(); }, { passive: true, capture: true });
    return;
  }

  // mouse: a short intent delay before the first card, then swap instantly while one is open
  document.addEventListener("pointermove", function (e) {
    x = e.clientX; y = e.clientY;
    var el = e.target.closest && e.target.closest("[data-card]");
    if (el && el.closest("details[open]")) el = null; // an expanded work row already shows its details
    if (pinned && !el) return; // keep a keyboard-pinned card while the mouse wanders
    if (el !== want) {
      want = el;
      clearTimeout(timer);
      if (!el || cur) show(el);
      else timer = setTimeout(function () { show(want); }, 80);
    }
    if (cur && !pinned && !raf) raf = requestAnimationFrame(place);
  }, { passive: true });

  document.documentElement.addEventListener("mouseleave", hide); // pointer left the window
  document.addEventListener("pointerdown", hide); // keep it out of view-transition snapshots
  addEventListener("scroll", function () { pinned ? place() : hide(); }, { passive: true }); // a keyboard pin follows its element
  document.addEventListener("toggle", hide, true);
})();
