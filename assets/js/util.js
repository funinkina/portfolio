// Shared utilities used across the site bundle.
// The last call always runs, late if need be, so state never settles on a stale one.
window.throttle = function (fn, wait) {
  var last = 0, timer;
  function run() {
    last = Date.now();
    fn();
  }
  return function () {
    clearTimeout(timer);
    var left = last + wait - Date.now();
    if (left <= 0) run();
    else timer = setTimeout(run, left);
  };
};
