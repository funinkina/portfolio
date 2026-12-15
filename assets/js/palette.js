// ⌘K / Ctrl+K palette over the list footer.html renders: every word typed must
// appear in an item's title, tags or section. Arrows move, Enter opens.
(function () {
  var dlg = document.getElementById("palette");
  if (!dlg || !dlg.showModal) return;
  var input = dlg.querySelector("input"), empty = dlg.querySelector(".palette-empty");
  var items = Array.prototype.slice.call(dlg.querySelectorAll("a"));
  var shown = items, sel = 0;

  function select(i) {
    if (shown[sel]) shown[sel].parentElement.removeAttribute("aria-selected");
    sel = (i + shown.length) % shown.length;
    if (!shown[sel]) return input.removeAttribute("aria-activedescendant");
    var li = shown[sel].parentElement;
    li.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", li.id);
    li.scrollIntoView({ block: "nearest" });
  }

  function filter() {
    var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    shown = items.filter(function (a) {
      var hit = words.every(function (w) { return a.dataset.k.indexOf(w) >= 0; });
      a.parentElement.hidden = !hit;
      return hit;
    });
    empty.hidden = shown.length > 0;
    sel = 0;
    items.forEach(function (a) { a.parentElement.removeAttribute("aria-selected"); });
    select(0);
  }

  function open() {
    if (dlg.open) return;
    input.value = "";
    filter();
    dlg.showModal();
    input.focus();
  }

  document.addEventListener("keydown", function (e) {
    if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey) {
      e.preventDefault();
      dlg.open ? dlg.close() : open();
    }
  });
  input.addEventListener("input", filter);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      select(sel + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter" && shown[sel]) {
      e.preventDefault();
      dlg.close();
      shown[sel].click();
    }
  });
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) dlg.close(); // backdrop
    else if (e.target.closest("a")) dlg.close(); // same-page hashes
  });
  dlg.addEventListener("pointermove", function (e) {
    var i = shown.indexOf(e.target.closest("a"));
    if (i >= 0 && i !== sel) select(i);
  });
  document.querySelectorAll(".footer-shortcuts kbd").forEach(function (k) {
    if (k.textContent === "⌘K") k.parentElement.addEventListener("click", open);
  });
})();
