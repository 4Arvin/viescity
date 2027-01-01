// Aktualizacje gry. Ten plik dokłada wydaj.py, nie jest częścią samej gry.
// Przeglądarka: sprawdza wersja.txt i proponuje odświeżenie. Aplikacja: pliki pobiera powłoka, tu jest tylko komunikat.
(function () {
  var me = document.currentScript, kod = Number(me.dataset.kod), app = window.VCApp, gotowa = false, apk = false, potem = 0, box, napis = '', czeka = 0, postep = -1;
  var naEkranie = function () { var c = document.body.classList; return (c.contains('menu') || c.contains('over')) && !c.contains('asking'); };
  function wczytaj() { app ? app.wczytaj() : location.reload(); }
  function pokaz() {
    var chce = gotowa ? 'nowa' : postep >= 0 ? 'postep' : czeka ? 'czeka' : apk ? 'apk' : '';
    if (box && napis !== chce) { box.remove(); box = null; }
    if (!chce) return;
    var widac = naEkranie() && Date.now() > potem;
    if (!box) {
      if (!widac) return;
      napis = chce;
      box = document.createElement('div');
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;z-index:99;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:10px;align-items:center;max-width:94vw;padding:8px 8px 8px 16px;border-radius:14px;background:#1b0f2e;border:2px solid #ffc21a;color:#fff;font:600 15px/1.25 system-ui,sans-serif';
      var t = document.createElement('span'), tak = document.createElement('button'), nie = document.createElement('button');
      t.textContent = { nowa: 'Jest nowa wersja gry. Postępy zostają.', czeka: 'Jest nowa wersja gry, ' + czeka + ' MB. Czeka na Wi-Fi.', postep: '', apk: 'Jest nowa wersja aplikacji.' }[chce];
      tak.textContent = { nowa: 'WCZYTAJ', czeka: 'POBIERZ TERAZ', apk: 'POBIERZ', postep: '' }[chce]; nie.textContent = 'Później';
      tak.style.cssText = 'border:0;border-radius:10px;padding:10px 14px;background:#ffc21a;color:#1b0f2e;font:800 15px system-ui,sans-serif;cursor:pointer';
      nie.style.cssText = 'border:0;border-radius:10px;padding:10px;background:none;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer';
      tak.onclick = function () { chce === 'nowa' ? wczytaj() : chce === 'czeka' ? app.pobierzTeraz() : app.pobierz(); };
      nie.onclick = function () { potem = Date.now() + 30 * 60e3; box.remove(); box = null; };
      box.append(t); if (chce !== 'postep') box.append(tak, nie); else box.style.padding = '12px 18px';
      document.body.append(box);
    }
    if (chce === 'postep') box.firstChild.textContent = 'Pobieram nową wersję gry: ' + postep + '%';
    box.style.display = widac ? 'flex' : 'none';
  }
  // Wołane przez aplikację, gdy nowe pliki są już w telefonie.
  window.vcNowa = function () { if (document.body.classList.contains('load')) return wczytaj(); gotowa = true; postep = -1; czeka = 0; pokaz(); };
  window.vcPostep = function (p) { postep = p; czeka = 0; pokaz(); };
  window.vcCzeka = function (mb) { czeka = mb; postep = -1; pokaz(); };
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
