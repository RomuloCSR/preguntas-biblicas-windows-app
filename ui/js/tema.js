/* Applies the color (Default, Blue, Wine, Green) and the mode (light/dark) before drawing the page
   (avoids flicker). Order: ?cor=... and ?tema=... in the URL (screenshots only) > saved choice >
   default / device preference. Values stay in Portuguese (padrao, claro...), same as the Quiz Biblico CSS. */
(function () {
  "use strict";
  var CORES = ["padrao", "azul", "vinho", "verde"];
  function ler(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  var raiz = document.documentElement;

  var modo = null;
  var m = /[?&]tema=(claro|escuro)/.exec(location.search);
  if (m) modo = m[1];
  if (!modo) modo = ler("preguntas-biblicas-app-modo");
  if (modo !== "claro" && modo !== "escuro") {
    modo = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "escuro" : "claro";
  }

  var cor = null;
  var c = /[?&]cor=(padrao|azul|vinho|verde)/.exec(location.search);
  if (c) cor = c[1];
  if (!cor) cor = ler("preguntas-biblicas-app-color");
  if (CORES.indexOf(cor) < 0) cor = "padrao";

  raiz.setAttribute("data-modo", modo);
  raiz.setAttribute("data-cor", cor);
  raiz.className += " js";
})();
