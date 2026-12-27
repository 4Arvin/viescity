// Aktualizacje gry. Ten plik dokłada wydaj.py, nie jest częścią samej gry.
// Przeglądarka: sprawdza wersja.txt i proponuje odświeżenie. Aplikacja: pliki pobiera powłoka, tu jest tylko komunikat.
(function () {
  var me = document.currentScript, kod = Number(me.dataset.kod), app = window.VCApp, gotowa = false, apk = false, potem = 0, box;
  var naEkranie = function () { var c = document.body.classList; return (c.contains('menu') || c.contains('over')) && !c.contains('asking'); };
  function wczytaj() { app ? app.wczytaj() : location.reload(); }
  function pokaz() {
    if (!gotowa && !apk) return;
    var widac = naEkranie() && Date.now() > potem;
    if (!box) {
      if (!widac) return;
      box = document.createElement('div');
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;z-index:99;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:10px;align-items:center;max-width:94vw;padding:8px 8px 8px 16px;border-radius:14px;background:#1b0f2e;border:2px solid #ffc21a;color:#fff;font:600 15px/1.25 system-ui,sans-serif';
      var t = document.createElement('span'), tak = document.createElement('button'), nie = document.createElement('button');
      t.textContent = gotowa ? 'Jest nowa wersja gry. Postępy zostają.' : 'Jest nowa wersja aplikacji.';
      tak.textContent = gotowa ? 'WCZYTAJ' : 'POBIERZ'; nie.textContent = 'Później';
      tak.style.cssText = 'border:0;border-radius:10px;padding:10px 14px;background:#ffc21a;color:#1b0f2e;font:800 15px system-ui,sans-serif;cursor:pointer';
      nie.style.cssText = 'border:0;border-radius:10px;padding:10px;background:none;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer';
      tak.onclick = function () { gotowa ? wczytaj() : app.pobierz(); };
      nie.onclick = function () { potem = Date.now() + 30 * 60e3; box.remove(); box = null; };
      box.append(t, tak, nie); document.body.append(box);
    }
    box.style.display = widac ? 'flex' : 'none';
  }
  // Wołane przez aplikację, gdy nowe pliki są już w telefonie.
  window.vcNowa = function () { if (document.body.classList.contains('load')) return wczytaj(); gotowa = true; pokaz(); };
  window.vcNoweApk = function () { apk = true; pokaz(); };
  setInterval(pokaz, 1000);
  if (app) { app.jestem(); return; }
  if (!/^https?:$/.test(location.protocol)) return;
  var ostatnio = Date.now();
  function sprawdz() {
    if (gotowa || document.hidden || Date.now() - ostatnio < 5 * 60e3) return;
    ostatnio = Date.now();
    fetch('wersja.txt', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (s) {
      var m = /^kod=(\d+)$/m.exec(s); if (m && Number(m[1]) > kod) { gotowa = true; pokaz(); }
    }).catch(function () { });
  }
  setInterval(sprawdz, 60e3); document.addEventListener('visibilitychange', sprawdz);
})();
