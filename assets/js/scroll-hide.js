// Marks the page while it scrolls down; menu.css hides the phone buttons on that.
(function () {
  var last = scrollY;
  addEventListener("scroll", function () {
    if (Math.abs(scrollY - last) < 8) return; // jitter
    document.documentElement.classList.toggle("is-reading", scrollY > last && scrollY > 120);
    last = scrollY;
  }, { passive: true });
})();
