// Single-key navigation shortcuts.
(function () {
  document.addEventListener("keydown", function (e) {
    if (document.activeElement.isContentEditable) {
      return false;
    }
    if (document.activeElement.tagName == "INPUT") {
      return false;
    }
    if (e.altKey || e.ctrlKey || e.shiftKey || e.metaKey) {
      return false;
    }
    if (document.querySelector('.shortcuts-modal.open, dialog[open]')) {
      return false;
    }
    var key = e.key;
    if (key === "h") {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "/";
    } else if (key === "b") {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "/#writing";
    } else if (key === "p") {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "/#projects";
    } else if (key === "t") {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = `https://${location.hostname}/tags`;
    }
    return false;
  });
})();
