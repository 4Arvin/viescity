// Licznik wejść do gry: bez ciasteczek i danych gracza. Liczy tylko publiczny adres.
// Otwórz grę raz z ?ja, żeby nie liczyć własnych wejść na tym urządzeniu (?licz cofa).
(function () {
  try {
    var q = location.search;
    if (/[?&]ja\b/.test(q)) localStorage.setItem('mo-me', '1');
    if (/[?&]licz\b/.test(q)) localStorage.removeItem('mo-me');
    if (localStorage.getItem('mo-me') || location.hostname !== 'viescity.milia-orbit.com') return;
    var app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone;
    var skad = ''; try { skad = document.referrer ? new URL(document.referrer).origin : ''; } catch (e) { }
    fetch('https://milia-orbit.com/api/hit', { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ g: app ? 'i' : 'b', r: skad }) }).catch(function () { });
  } catch (e) { }
})();
