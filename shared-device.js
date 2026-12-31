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
    if (window.saved) window.saved.clear();
    sessionStorage.removeItem('emsOpen');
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

// Shows what a page looked like last time straight away, then checks for changes behind the scenes.
// What is kept belongs to one code: it is wiped on sign out, on a different code and on a refusal.
window.saved = (function () {
  var PREFIX = 'emsSaved:';
  function clear() {
    Object.keys(localStorage).forEach(function (k) { if (k.indexOf(PREFIX) === 0) localStorage.removeItem(k); });
  }
  // show(data) may run twice; offline() runs only when there was nothing saved to show.
  function load(api, name, body, code, show, offline) {
    var old = null;
    try { old = JSON.parse(localStorage.getItem(PREFIX + name)); } catch (e) {}
    if (old && old.code !== code) { clear(); old = null; }
    if (old) show(JSON.parse(old.text));
    fetch(api, { method: 'POST', body: body, credentials: 'omit' })
      .then(function (r) { return r.text(); })
      .then(function (text) {
        var data = JSON.parse(text);
        // Signed out or switched to someone else while this was on its way.
        if (localStorage.getItem('emsFormsCode') && localStorage.getItem('emsFormsCode') !== code) return;
        if (!data.ok) { clear(); show(data); return; }
        try { localStorage.setItem(PREFIX + name, JSON.stringify({ code: code, text: text })); } catch (e) {}
        if (!old || old.text !== text) show(data);
      })
      .catch(function () { if (!old) offline(); });
  }
  return { load: load, clear: clear };
})();
