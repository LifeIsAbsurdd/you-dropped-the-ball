// cp56: fresh=1 wipes save, storage, caches and service workers before the game boots,
// then strips fresh from the URL so a refresh does not wipe again.
(function () {
  "use strict";
  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { return; }
  if (params.get("fresh") !== "1") return;

  try { localStorage.clear(); } catch (e) {}
  try { sessionStorage.clear(); } catch (e) {}

  function stripFresh() {
    try {
      var u = new URL(location.href);
      u.searchParams.delete("fresh");
      var q = u.searchParams.toString();
      history.replaceState(null, "", u.pathname + (q ? "?" + q : "") + u.hash);
    } catch (e) {}
  }

  var jobs = [];
  try {
    if (window.indexedDB && indexedDB.databases) {
      jobs.push(indexedDB.databases().then(function (dbs) {
        return Promise.all((dbs || []).map(function (db) {
          if (!db || !db.name) return null;
          return new Promise(function (res) {
            var req = indexedDB.deleteDatabase(db.name);
            req.onsuccess = req.onerror = req.onblocked = function () { res(); };
          });
        }));
      }).catch(function () {}));
    }
  } catch (e) {}
  try {
    if (window.caches && caches.keys) {
      jobs.push(caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }).catch(function () {}));
    }
  } catch (e) {}
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
        return Promise.all(regs.map(function (r) { return r.unregister(); }));
      }).catch(function () {}));
    }
  } catch (e) {}

  if (!jobs.length) { stripFresh(); return; }

  // Hold later scripts until async wipes finish, then strip fresh and reload once.
  // The reload has no fresh=1, so it boots normally and cannot wipe again.
  document.open();
  Promise.all(jobs).then(function () {
    stripFresh();
    location.reload();
  }, function () {
    stripFresh();
    location.reload();
  });
})();
