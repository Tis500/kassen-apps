/* Der Link zur Kasse steht nie in dieser Seite. Er wird einmal am Geraet eingegeben und nur dort gespeichert (localStorage).
   Erlaubt sind nur Links der Form https://claude.ai/artifact/<Kennung>. */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var KEY = 'kassen-apps.' + document.body.dataset.app;
  var lies = function (t) {
    var m = /^https:\/\/claude\.ai\/artifact\/([A-Za-z0-9]{16,40})(?:[?#].*)?$/.exec(String(t || '').trim());
    return m ? 'https://claude.ai/artifact/' + m[1] : '';
  };
  var link = '';
  try { link = lies(localStorage.getItem(KEY)); } catch (e) {}
  var app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  var apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var frage = null, start = 0;
  function zeige(einrichten) {
    $('einr').hidden = !einrichten; $('fertig').hidden = einrichten; $('fehler').hidden = true;
    if (link) $('auf').href = link; else $('auf').removeAttribute('href');
    $('tipp').textContent = einrichten || app ? '' : apple ? 'Als App: in Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.' : 'Als App: im Chrome-Menü (drei Punkte) auf „Zum Startbildschirm hinzufügen“ tippen, dann „Installieren“.';
  }
  $('einr').addEventListener('submit', function (e) {
    e.preventDefault();
    var neu = lies($('link').value), f = $('fehler');
    f.hidden = false;
    if (!neu) { f.textContent = 'Das ist kein Link zu einer Kasse. Er beginnt mit https://claude.ai/artifact/'; return; }
    try { localStorage.setItem(KEY, neu); } catch (x) { f.textContent = 'Der Link konnte nicht gespeichert werden. Bitte nicht im Inkognito-Modus öffnen.'; return; }
    link = neu; zeige(false);
  });
  $('neu').addEventListener('click', function () { clearTimeout(start); $('link').value = link; zeige(true); });
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); frage = e; $('inst').hidden = false; });
  $('inst').addEventListener('click', function () { if (!frage) return; frage.prompt(); frage = null; $('inst').hidden = true; });
  addEventListener('appinstalled', function () { $('inst').hidden = true; $('tipp').textContent = 'Fertig. Die App liegt jetzt auf deinem Startbildschirm.'; });
  zeige(!link);
  /* Als App: kurz warten, damit "Link ändern" erreichbar bleibt, dann zur Kasse. Knöpfe bleiben als Rückweg sichtbar. */
  if (app && link) { $('tipp').textContent = 'Die Kasse wird geöffnet …'; start = setTimeout(function () { $('tipp').textContent = ''; location.replace(link); }, 1200); }
})();
