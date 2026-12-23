// Theme button. Choosing what the system already uses clears the choice, so the
// site goes back to following the system.
(function () {
  var button = document.querySelector(".theme-toggle");
  if (!button) return;
  button.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try {
      if (matchMedia("(prefers-color-scheme: " + next + ")").matches) localStorage.removeItem("theme-choice");
      else localStorage.setItem("theme-choice", next);
    } catch (e) { return; }
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(applyTheme);
    else applyTheme();
  });
})();
