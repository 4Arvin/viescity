// Licznik wejść do gry: bez ciasteczek i danych gracza. Liczy tylko publiczny adres.
// Otwórz grę raz z ?ja, żeby nie liczyć własnych wejść na tym urządzeniu (?licz cofa).
(function () {
  // #s=... = ta sama osoba przeszła przyciskiem na obróconą grę: dalszy ciąg jednej sesji, nie nowe wejście
  var dalej = (/^#s=([0-9a-f]{12})$/.exec(location.hash) || [])[1], pierwsza = dalej || losowy();
  window.VCs = pierwsza;
  function losowy() { return Array.from(crypto.getRandomValues(new Uint8Array(6)), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  try {
    var q = location.search;
    if (/[?&]ja\b/.test(q)) localStorage.setItem('mo-me', '1');
    if (/[?&]licz\b/.test(q)) localStorage.removeItem('mo-me');
    if (localStorage.getItem('mo-me') || location.hostname !== 'viescity.milia-orbit.com') return;
    var app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone;
    var skad = ''; try { skad = document.referrer ? new URL(document.referrer).origin : ''; } catch (e) { }
    if (!dalej) fetch('https://milia-orbit.com/api/hit', { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ g: app ? 'i' : 'b', r: skad, t: pierwsza }) }).catch(function () { });
    czas();
  } catch (e) { }
  // Czas gry: tylko sekundy samej gry (nie menu, pauza, ukryta karta ani 3 minuty bez ruchu).
  // Numer sesji jest losowy, żyje do zamknięcia gry i nie jest nigdzie zapisywany na urządzeniu.
  function czas() {
    var s, wyslane, prog, dzien, id, ruch = Date.now(), b = document.body.classList, dzis = function () { return new Date().toDateString(); };
    function nowa() { s = wyslane = 0; prog = 30; dzien = dzis(); id = id ? losowy() : pierwsza; }
    function wyslij() { if (s > wyslane && navigator.sendBeacon('https://milia-orbit.com/api/hit', JSON.stringify({ t: id, s: s }))) wyslane = s; }
    // Kroki: l = wczytało się menu, g = ruszyła gra, f = błąd wczytywania, x = wyjście w trakcie wczytywania; w = sekundy od otwarcia
    var krok = dalej ? { l: 1, x: 1 } : {}, zaczete = false;
    function etap(e) { if (!krok[e] && navigator.sendBeacon('https://milia-orbit.com/api/hit', JSON.stringify({ t: pierwsza, e: e, w: Math.round(performance.now() / 1000) }))) krok[e] = 1; }
    function kroki() {
      if (zaczete) return;
      if (b.contains('load')) { var lt = document.getElementById('lt'); if (lt && /^Nie uda/.test(lt.textContent)) etap('f'); return; }
      etap('l');
      if (!b.contains('menu')) { etap('g'); zaczete = !!krok.g; }
    }
    function wyjscie() { kroki(); if (b.contains('load')) etap('x'); wyslij(); }
    nowa();
    ['pointerdown', 'pointermove', 'touchmove', 'keydown'].forEach(function (e) { addEventListener(e, function () { ruch = Date.now(); }, { passive: true, capture: true }); });
    setInterval(function () {
      kroki();
      if (document.hidden || b.contains('load') || b.contains('menu') || b.contains('over')) return;
      if (Date.now() - ruch > 180e3 && !Array.from(navigator.getGamepads ? navigator.getGamepads() : []).some(Boolean)) return;
      if (dzis() !== dzien) { wyslij(); nowa(); }
      if (++s >= prog) { wyslij(); prog = s < 60 ? 60 : s < 180 ? s + 60 : s + 300; }
    }, 1000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) wyjscie(); });
    addEventListener('pagehide', wyjscie);
  }
})();
