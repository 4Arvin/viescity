// Instalacja gry z przeglądarki i gra bez internetu. Dokłada wydaj.py; w aplikacji z APK nic nie robi.
(function () {
  if (window.VCApp || !/^https?:$/.test(location.protocol)) return;
  var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua), wApce = /FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly|; wv\)/.test(ua);
  var jest = ['fullscreen', 'standalone'].some(function (m) { return matchMedia('(display-mode:' + m + ')').matches; }) && !document.fullscreenElement || navigator.standalone === true;
  var pytanie = null, guzik, okno, zaprasza = /[?&]instaluj\b/.test(location.search), sw = navigator.serviceWorker;
  function menu() { return document.body.classList.contains('menu'); }
  function pobierzWszystko() {
    if (!sw || (navigator.connection && navigator.connection.saveData)) return;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    var t, czekaj = function () { if (document.body.classList.contains('load')) return; sw.ready.then(function (r) { r.active && r.active.postMessage('wszystko'); }); };
    sw.addEventListener('message', function (e) { if (e.data && e.data.vc === 1) clearInterval(t); });
    t = setInterval(czekaj, 20e3); setTimeout(czekaj, 3e3);
  }
  if (sw) sw.register('sw.js', { updateViaCache: 'none' }).catch(function () { });
  if (jest) return pobierzWszystko();
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pytanie = e; rysuj(); });
  window.addEventListener('appinstalled', function () { pytanie = null; jest = true; if (guzik) guzik.remove(); zamknij(); pobierzWszystko(); });
  function zamknij() { if (okno) okno.remove(); okno = null; }
  function zapytaj() { var p = pytanie; pytanie = null; zamknij(); p.prompt(); }
  function pokaz() {
    if (pytanie) return zapytaj();
    zamknij(); okno = document.createElement('section'); okno.className = 'page dim'; okno.style.cssText = 'display:flex;z-index:98'; okno.setAttribute('role', 'dialog'); okno.setAttribute('aria-label', 'Instalacja gry');
    var kroki = wApce ? ['Jesteś w przeglądarce wbudowanej w inną aplikację.', 'Dotknij menu w rogu i wybierz „Otwórz w ' + (ios ? 'Safari' : 'Chrome') + '”.', 'Tam dotknij „Zainstaluj” jeszcze raz.']
      : ios ? ['Otwórz tę stronę w Safari.', 'Dotknij ikony „Udostępnij”.', 'Wybierz „Do ekranu początkowego”, a potem „Dodaj”.']
      : ['Otwórz menu przeglądarki (trzy kropki albo trzy kreski).', 'Wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.', 'Potwierdź. Ikona VieśCity pojawi się na telefonie.'];
    okno.innerHTML = '<div class="card"><h2>Zainstaluj grę</h2><ol style="margin:0 0 14px;padding-left:22px;line-height:1.5"></ol><p>Bez pobierania pliku. Po pierwszym uruchomieniu gra zapisze się w telefonie (ok. 120 MB), więc najlepiej zrób to na Wi-Fi.</p><div class="row"><button class="main">GOTOWE</button></div></div>';
    kroki.forEach(function (k) { var li = document.createElement('li'); li.textContent = k; okno.querySelector('ol').append(li); });
    okno.querySelector('button').onclick = zamknij; document.body.append(okno);
  }
  function rysuj() {
    if (jest || !(pytanie || android || ios)) return;
    var rzad = document.querySelector('#menu .row.small'); if (!rzad) return;
    if (!guzik) { guzik = document.createElement('button'); guzik.id = 'instaluj'; guzik.textContent = 'Zainstaluj'; guzik.onclick = pokaz; rzad.prepend(guzik); }
    if (zaprasza && pytanie && okno) { okno.querySelector('ol').remove(); var b = okno.querySelector('button'); b.textContent = 'ZAINSTALUJ'; b.onclick = zapytaj; }
  }
  var t = setInterval(function () { if (!menu()) return; clearInterval(t); rysuj(); if (zaprasza && guzik) { var p = pytanie; pytanie = null; pokaz(); pytanie = p; rysuj(); } }, 300);
})();
