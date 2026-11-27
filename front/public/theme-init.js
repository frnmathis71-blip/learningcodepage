// Lit le thème choisi (clair/sombre) avant l'affichage de la page.
// Fichier externe (et non <script> en ligne) pour respecter la CSP stricte.
try {
  var t = localStorage.getItem('lc:v1:theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {}
