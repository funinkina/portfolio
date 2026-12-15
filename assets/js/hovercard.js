// Hover cards: [data-card] elements carry a <template class="hc">; one shared
// box shows it beside the cursor while the pointer stays over the element.
// Touch-only devices: work rows don't expand; a tap opens the card with the
// row's full details as a popup instead.
(function () {
  var hover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var touch = matchMedia("(hover: none)").matches;
  if (!hover && !touch) return;
  var box = document.createElement("div");
  box.className = "hovercard";
  document.body.append(box);
  var cur = null, x = 0, y = 0, raf = 0, GAP = 16, EDGE = 8;

  function fill(el) {
    box.replaceChildren(el.querySelector(":scope > template.hc").content.cloneNode(true));
  }

  if (touch) {
    box.classList.add("is-popup");
    var close = function () { cur = null; box.classList.remove("is-on"); };
    document.addEventListener("click", function (e) {
      var row = e.target.closest(".work summary");
      if (box.contains(e.target)) return;
      if (!row || e.target.closest("a")) return close(); // company links still navigate
      e.preventDefault(); // no expand/collapse
      if (row === cur) return close();
      cur = row;
      fill(row);
      var more = row.parentElement.querySelector(".work-more ul");
      if (more) box.append(more.cloneNode(true));
      box.scrollTop = 0;
      box.classList.add("is-on");
      var r = row.getBoundingClientRect(), h = box.offsetHeight;
      var t = r.bottom + EDGE;
      if (t + h > innerHeight - EDGE) t = Math.max(EDGE, r.top - EDGE - h); // above the row
      if (t + h > innerHeight - EDGE) t = EDGE; // taller than both: pin to top, it scrolls
      box.style.translate = "0 " + t + "px";
    });
    addEventListener("scroll", function (e) { if (!box.contains(e.target)) close(); }, { passive: true, capture: true });
    addEventListener("pagehide", close);
    return;
  }

  box.setAttribute("aria-hidden", "true");

  function place() {
    raf = 0;
    var w = box.offsetWidth, h = box.offsetHeight;
    var l = x + GAP, t = y + GAP;
    if (l + w > innerWidth - EDGE) l = x - GAP - w; // flip left near the right edge
    if (t + h > innerHeight - EDGE) t = y - GAP - h; // flip up near the bottom
    box.style.translate = Math.max(EDGE, l) + "px " + Math.max(EDGE, t) + "px";
  }

  function show(el) {
    if (el === cur) return;
    cur = el;
    if (!el) return box.classList.remove("is-on");
    fill(el);
    place(); // position before fading in, so it never flashes at the old spot
    box.classList.add("is-on");
  }

  document.addEventListener("pointermove", function (e) {
    x = e.clientX; y = e.clientY;
    var el = e.target.closest && e.target.closest("[data-card]");
    // an expanded work row already shows its details
    show(el && !el.closest("details[open]") ? el : null);
    if (cur && !raf) raf = requestAnimationFrame(place);
  }, { passive: true });

  function hide() { show(null); }
  document.documentElement.addEventListener("mouseleave", hide); // pointer left the window
  document.addEventListener("pointerdown", hide); // keep it out of view-transition snapshots
  addEventListener("pagehide", hide);
  addEventListener("scroll", hide, { passive: true });
  document.addEventListener("toggle", hide, true);
})();
