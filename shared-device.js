// Truck iPads: a member's own code signs out after 30 idle minutes and the truck's code takes over again.
// A device counts as a truck iPad once a truck code has signed in on it.
(function () {
  var IDLE = 30 * 60 * 1000;
  function truck() { return localStorage.getItem('emsTruckCode'); }
  // True while anyone other than the truck is using a truck iPad.
  function visiting() { return truck() && localStorage.getItem('emsFormsCode') !== truck(); }
  function touched() { localStorage.setItem('emsLastActive', String(Date.now())); }
  function check() {
    if (!visiting() || Date.now() - Number(localStorage.getItem('emsLastActive') || 0) < IDLE) return false;
    localStorage.setItem('emsFormsCode', truck());
    location.replace('./');
    return true;
  }
  check();
  ['pointerdown', 'keydown', 'input', 'scroll'].forEach(function (name) {
    document.addEventListener(name, function () { if (!check()) touched(); }, true);
  });
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  setInterval(check, 10000);
  window.sharedDevice = { truck: truck, visiting: visiting, touched: touched };
})();
