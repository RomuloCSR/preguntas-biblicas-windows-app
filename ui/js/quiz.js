/* Preguntas Biblicas (apps 1.0) - single screen (Inicio, Por libro, Pregunta y respuesta, Resultado).
   Spanish twin of the Bible Quiz apps: same logic, texts from the Preguntas Biblicas site.
   Routes in the address (#inicio, #livros, #quiz/geral, #quiz/at, #quiz/nt, #quiz/livro-40),
   so the Android Back button works inside the WebView.
   Progress saved in localStorage; if it does not exist, it stays only in memory.
   Parameters only for screenshots and tests (not used by the apps):
     ?q=MAT-002   shows this question     ?resp=certa|errada   answers it right away
     ?dica=1      opens the hint          ?tema=claro|escuro   (see tema.js)
   With any of them, nothing is saved. */
(function () {
  "use strict";

  var D = window.QUIZ_DADOS;
  var S = window.QuizSorteio;
  var LETRAS = ["A", "B", "C"];
  var CHAVE = "preguntas-biblicas-app-progreso-v1";
  var CHAVE_FEITOS = "preguntas-biblicas-app-hechos-v1";
  var CHAVE_TEMA = "preguntas-biblicas-app-modo";
  var CHAVE_COR = "preguntas-biblicas-app-color";
  var LINK_ANDROID = "https://github.com/RomuloCSR/preguntas-biblicas-celular-android-apk";
  var LINK_WINDOWS = "https://github.com/RomuloCSR/preguntas-biblicas-windows-app";
  var LINK_LINUX = "https://github.com/RomuloCSR/preguntas-biblicas-linux-app";
  var LINK_SITE = "https://www.biblialivre.app.br/preguntas-biblicas/";
  var PAYPAL = "rocosari@gmail.com";
  var ONDE = "Sabiduría y Conocimiento";

  function $(id) { return document.getElementById(id); }

  /* Visible focus only for keyboard users. */
  var raiz = document.documentElement;
  function marcarToque() { raiz.classList.add("toque"); }
  document.addEventListener("pointerdown", marcarToque, true);
  document.addEventListener("touchstart", marcarToque, true);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Tab" || ev.key.indexOf("Arrow") === 0 || ev.key === "Enter" || ev.key === " ") raiz.classList.remove("toque");
  }, true);

  /* ---------- Screenshot parameters ---------- */
  var params = {};
  location.search.replace(/^\?/, "").split("&").forEach(function (par) {
    if (!par) return;
    var kv = par.split("=");
    try { params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ""); } catch (e) { /* ignored */ }
  });
  var demo = !!(params.q || params.resp || params.dica || params.tema || params.cor || params.sobre || params.fim || params.indicar || params.feitos);

  /* ---------- Storage (with an in-memory fallback) ---------- */
  var memoria = {};
  var armazem = {
    ler: function (k) {
      if (demo) return memoria[k] || null;
      try { return window.localStorage.getItem(k); } catch (e) { return memoria[k] || null; }
    },
    gravar: function (k, v) {
      memoria[k] = v;
      if (demo) return;
      try { window.localStorage.setItem(k, v); } catch (e) { /* no localStorage: stays in memory */ }
    }
  };

  /* ---------- Data ---------- */
  var porId = {};
  var livroDe = {};
  var modos = { geral: [], at: [], nt: [] };
  D.livros.forEach(function (l) {
    modos["livro-" + l.num] = [];
    l.perguntas.forEach(function (q) {
      porId[q.id] = q;
      livroDe[q.id] = l;
      modos.geral.push(q.id);
      modos[l.testamento === "AT" ? "at" : "nt"].push(q.id);
      modos["livro-" + l.num].push(q.id);
    });
  });

  function milhar(n) { return n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); } /* espanol: 1338, 12.345 (como el sitio) */
  function plural(n, um, varios) { return milhar(n) + " " + (n === 1 ? um : varios); }

  function nomeModo(m) {
    if (m === "geral") return "General";
    if (m === "at") return "Antiguo Testamento";
    if (m === "nt") return "Nuevo Testamento";
    var l = D.livros[parseInt(m.slice(6), 10) - 1];
    return l ? l.nome : "";
  }

  /* ---------- Progress ---------- */
  var progresso = {};
  try { progresso = JSON.parse(armazem.ler(CHAVE) || "{}") || {}; } catch (e) { progresso = {}; }
  function salvar() { armazem.gravar(CHAVE, JSON.stringify(progresso)); }

  /* ---------- Finished books (best score of each) ----------
     { "65": 6, "40": 24 }. ?feitos=65:6,40:24 in the URL only for screenshots and tests. */
  var feitos = {};
  try { feitos = JSON.parse(armazem.ler(CHAVE_FEITOS) || "{}") || {}; } catch (e) { feitos = {}; }
  if (params.feitos) params.feitos.split(",").forEach(function (p) {
    var kv = p.split(":");
    if (kv[0]) feitos[kv[0]] = parseInt(kv[1], 10) || 0;
  });
  function salvarFeitos() { armazem.gravar(CHAVE_FEITOS, JSON.stringify(feitos)); }

  /* ---------- Home and book list ---------- */
  $("subGeral").textContent = "Toda la Biblia · " + plural(modos.geral.length, "pregunta", "preguntas");
  $("subAT").textContent = "Génesis a Malaquías · " + plural(modos.at.length, "pregunta", "preguntas");
  $("subNT").textContent = "Mateo a Apocalipsis · " + plural(modos.nt.length, "pregunta", "preguntas");
  $("sobreTotal").textContent = milhar(D.total) + " preguntas de los 66 libros, con pista y el versículo.";

  $("qtdAT").textContent = "39 libros";
  $("qtdNT").textContent = "27 libros";
  D.livros.forEach(function (l) {
    var a = document.createElement("a");
    a.className = "livro";
    a.href = "#quiz/livro-" + l.num;
    var n = document.createElement("span");
    n.className = "livro-nome";
    n.textContent = l.nome;
    var c = document.createElement("span");
    c.className = "livro-qtd";
    c.textContent = plural(l.perguntas.length, "pregunta", "preguntas");
    var f = document.createElement("span");
    f.className = "livro-feito";
    f.id = "feito-" + l.num;
    f.hidden = true;
    a.appendChild(n);
    a.appendChild(c);
    a.appendChild(f);
    $(l.testamento === "AT" ? "livrosAT" : "livrosNT").appendChild(a);
  });

  /* Small mark on finished books: "✓ 6/6" (best score). */
  function marcarFeitos() {
    D.livros.forEach(function (l) {
      var el = $("feito-" + l.num);
      var melhor = feitos[l.num];
      if (melhor === undefined) { el.hidden = true; return; }
      el.textContent = "✓ " + melhor + "/" + l.perguntas.length;
      el.setAttribute("aria-label", "terminado, mejor resultado " + melhor + " de " + l.perguntas.length);
      el.hidden = false;
    });
  }
  marcarFeitos();

  /* ---------- Next challenge (always bigger) ----------
     After a book: another 30-question book of the same Testament, not finished yet (random).
     If none: the whole Testament. After OT or NT: All. After All: well done, play All again. */
  function sugerirDesafio(m) {
    if (m === "geral") {
      return { texto: "¡Muy bien! Usted recorrió toda la Biblia. ¿Qué tal seguir y acertar todavía más?", botao: "Jugar General otra vez ›", modo: "geral" };
    }
    if (m === "at" || m === "nt") {
      return { texto: "Próximo desafío: ¿qué tal el modo General, con " + milhar(modos.geral.length) + " preguntas de toda la Biblia?", botao: "Acepte el desafío ›", modo: "geral" };
    }
    var atual = D.livros[parseInt(m.slice(6), 10) - 1];
    var opcoes = D.livros.filter(function (b) {
      return b.num !== atual.num && b.testamento === atual.testamento &&
        b.perguntas.length === 30 && feitos[b.num] === undefined;
    });
    if (opcoes.length) {
      var b = opcoes[Math.floor(Math.random() * opcoes.length)];
      return { texto: "Próximo desafío: ¿qué tal " + b.nome + ", con " + b.perguntas.length + " preguntas?", botao: "Acepte el desafío ›", modo: "livro-" + b.num };
    }
    var t = atual.testamento === "AT" ? "at" : "nt";
    return { texto: "Próximo desafío: ¿qué tal todo el " + nomeModo(t) + ", con " + milhar(modos[t].length) + " preguntas?", botao: "Acepte el desafío ›", modo: t };
  }
  window.QuizTeste = { sugerir: sugerirDesafio, feitos: feitos };

  /* ---------- Screens ---------- */
  var telas = ["telaInicio", "telaLivros", "telaQuiz", "telaFim"];
  function mostrar(id) {
    telas.forEach(function (t) { $(t).hidden = (t !== id); });
    $("onde").textContent = ONDE;
    if (id !== "telaQuiz") $("barraProxima").hidden = true;
    window.scrollTo(0, 0);
  }

  /* ---------- Verse numbers ----------
     When the text has more than one verse (e.g. "Genesis 13:8-9"), each number becomes
     a small superscript number. Only the numbers expected by the reference, in order; the text does not change. */
  function numerosDaRef(ref) {
    var m = /:([\d,\s\-–]+)\s*$/.exec(ref || "");
    if (!m) return [];
    var lista = [];
    m[1].split(",").forEach(function (parte) {
      var ab = parte.split(/[-–]/);
      var a = parseInt(ab[0], 10), b = parseInt(ab[ab.length - 1], 10);
      if (isNaN(a)) return;
      if (isNaN(b) || b < a || b - a > 60) b = a;
      for (var n = a; n <= b; n++) lista.push(n);
    });
    return lista;
  }
  function montarVersos(el, texto, ref) {
    el.innerHTML = "";
    var nums = numerosDaRef(ref);
    if (nums.length < 2) { el.textContent = texto; return; }
    var pos = 0, partes = [];
    nums.forEach(function (n) {
      var re = new RegExp("(^|\\s)(" + n + ")\\s", "g");
      re.lastIndex = pos;
      var achou = re.exec(texto);
      if (!achou) return;
      var ini = achou.index + achou[1].length;
      partes.push({ ini: ini, fim: re.lastIndex, n: n });
      pos = re.lastIndex;
    });
    if (partes.length < 2) { el.textContent = texto; return; }
    var cursor = 0;
    partes.forEach(function (p) {
      if (p.ini > cursor) el.appendChild(document.createTextNode(texto.slice(cursor, p.ini)));
      var sup = document.createElement("sup");
      sup.className = "vn";
      sup.textContent = String(p.n);
      el.appendChild(sup);
      cursor = p.fim;
    });
    el.appendChild(document.createTextNode(texto.slice(cursor)));
  }

  /* ---------- Quiz ---------- */
  var modoAtual = null;
  var sorteio = null;
  var perguntaAtual = null;
  var respondida = false;
  var recomecar = false;
  var desafio = null;

  function abrirModo(m) {
    if (!modos[m]) { location.hash = "#inicio"; return; }
    modoAtual = m;
    sorteio = new S.Sorteio(modos[m], progresso[m]);
    if (params.fim) {
      /* screenshots only: pretend the round ended with this many right answers */
      sorteio.estado.pos = sorteio.estado.ordem.length;
      sorteio.estado.aberta = false;
      sorteio.estado.acertos = Math.min(parseInt(params.fim, 10) || 0, sorteio.estado.ordem.length);
    }
    if (sorteio.acabou() && !params.q) {
      if (!recomecar) { mostrarFim(); return; }
      sorteio.proximo(); /* challenge accepted on a finished mode: start again */
      sorteio.estado.aberta = false;
      sorteio.estado.pos = 0;
    }
    recomecar = false;
    mostrar("telaQuiz");
    var id = (sorteio.estado.aberta && sorteio.atual()) ? sorteio.atual() : sorteio.proximo();
    if (params.q && porId[params.q]) id = params.q;
    guardar();
    desenharPergunta(id);
    if (params.resp) {
      var certa = LETRAS.indexOf(porId[id].correct);
      var escolha = params.resp === "certa" ? certa : (certa + 1) % 3;
      var botoes = $("opcoes").children;
      for (var i = 0; i < botoes.length; i++) {
        if (parseInt(botoes[i].getAttribute("data-original"), 10) === escolha) { responder(botoes[i], false); break; }
      }
    } else if (params.dica) {
      alternarDica();
    }
  }

  function guardar() { progresso[modoAtual] = sorteio.estado; salvar(); }

  function desenharPergunta(id) {
    var q = porId[id];
    var l = livroDe[id];
    perguntaAtual = q;
    respondida = false;
    var e = sorteio.estado;
    $("indicador").textContent = nomeModo(modoAtual) + " · " + milhar(e.pos) + " de " + milhar(e.ordem.length);
    atualizarPlacar();
    var aviso = $("aviso");
    if (sorteio.recomecou) {
      aviso.textContent = "Usted ya vio las " + milhar(e.ordem.length) + " preguntas de este modo. Se mezclaron de nuevo.";
      aviso.hidden = false;
    } else {
      aviso.hidden = true;
    }
    var lp = $("livroDaPergunta");
    if (modoAtual.indexOf("livro-") === 0) { lp.hidden = true; } else { lp.textContent = "Libro: " + l.nome; lp.hidden = false; }
    $("pergunta").textContent = q.question;

    var caixa = $("opcoes");
    caixa.innerHTML = "";
    S.embaralhar([0, 1, 2]).forEach(function (original, pos) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "opcao";
      b.setAttribute("data-original", String(original));
      var letra = document.createElement("span");
      letra.className = "letra";
      letra.setAttribute("aria-hidden", "true");
      letra.textContent = LETRAS[pos];
      var texto = document.createElement("span");
      texto.className = "opcao-texto";
      texto.textContent = q.options[original];
      var marca = document.createElement("span");
      marca.className = "marca-resp";
      marca.setAttribute("aria-hidden", "true");
      b.setAttribute("aria-label", LETRAS[pos] + ": " + q.options[original]);
      b.appendChild(letra);
      b.appendChild(texto);
      b.appendChild(marca);
      b.addEventListener("click", function () { responder(b, true); });
      caixa.appendChild(b);
    });

    $("textoDica").textContent = "Pista: lea " + q.verse;
    $("btnDica").hidden = false;
    $("btnDica").setAttribute("aria-expanded", "false");
    $("caixaDica").hidden = true;
    $("dicaRef").textContent = q.verse;
    montarVersos($("dicaTexto"), q.text, q.verse);
    $("resultado").hidden = true;
    $("barraProxima").hidden = true;
  }

  function atualizarPlacar() {
    $("placar").textContent = "Aciertos: " + milhar(sorteio.estado.acertos) + " de " + milhar(sorteio.respondidas());
  }

  /* ---------- Final score ---------- */
  function mostrarFim() {
    var e = sorteio.estado;
    var nome = nomeModo(modoAtual);
    var livro = modoAtual.indexOf("livro-") === 0;
    mostrar("telaFim");
    $("fimModo").textContent = nome;
    $("fimAcertos").textContent = milhar(e.acertos);
    $("fimTotal").textContent = milhar(e.ordem.length);
    $("fimFrase").textContent = nome + ": acertó " + milhar(e.acertos) + " de " + milhar(e.ordem.length) + ".";
    var parte = e.ordem.length ? e.acertos / e.ordem.length : 0;
    $("fimMsg").textContent = parte >= 0.9 ? "¡Excelente! Siga leyendo la Biblia." :
      parte >= 0.6 ? "¡Muy bien! La lectura nos ayuda a crecer en conocimiento." :
      "¡Buen comienzo! Lea los versículos de las pistas y juegue otra vez.";
    var outro = $("btnOutro");
    if (livro) { outro.textContent = "Elegir otro libro"; outro.href = "#livros"; }
    else { outro.textContent = "Volver al inicio"; outro.href = "#inicio"; }
    if (livro) {
      var num = modoAtual.slice(6);
      if (feitos[num] === undefined || e.acertos > feitos[num]) feitos[num] = e.acertos;
      salvarFeitos();
      marcarFeitos();
    }
    desafio = sugerirDesafio(modoAtual);
    $("fimDesafio").textContent = desafio.texto;
    $("btnDesafio").textContent = desafio.botao;
    $("btnDeNovo").hidden = (desafio.modo === modoAtual);
    $("fimTitulo").focus();
  }

  $("btnDesafio").addEventListener("click", function () {
    if (!desafio) return;
    if (desafio.modo === modoAtual) { $("btnDeNovo").click(); return; }
    recomecar = true;
    location.hash = "#quiz/" + desafio.modo;
  });

  $("btnDeNovo").addEventListener("click", function () {
    params.q = params.resp = params.dica = params.fim = "";
    var id = sorteio.proximo(); /* round finished: shuffle again and reset the score */
    guardar();
    mostrar("telaQuiz");
    desenharPergunta(id);
    $("pergunta").focus();
  });

  function alternarDica() {
    var cx = $("caixaDica");
    cx.hidden = !cx.hidden;
    $("btnDica").setAttribute("aria-expanded", cx.hidden ? "false" : "true");
  }

  function responder(botao, focar) {
    if (respondida) return;
    respondida = true;
    var q = perguntaAtual;
    var certa = LETRAS.indexOf(q.correct);
    var escolha = parseInt(botao.getAttribute("data-original"), 10);
    var acertou = escolha === certa;
    var letraCerta = "";
    var botoes = $("opcoes").children;
    for (var i = 0; i < botoes.length; i++) {
      var b = botoes[i];
      var orig = parseInt(b.getAttribute("data-original"), 10);
      b.disabled = true;
      if (orig === certa) {
        b.className += " certa";
        b.lastChild.textContent = "✓";
        letraCerta = LETRAS[i];
      } else if (b === botao) {
        b.className += " errada";
        b.lastChild.textContent = "✗";
      }
    }
    sorteio.estado.aberta = false;
    if (acertou) sorteio.estado.acertos += 1;
    atualizarPlacar();
    guardar();

    var v = $("veredito");
    v.className = "veredito " + (acertou ? "ok" : "erro");
    v.textContent = acertou ? "✓ ¡Muy bien! Es la respuesta correcta." : "✗ Esta vez no. La respuesta correcta es la letra " + letraCerta + ".";
    $("respRef").textContent = "\uD83D\uDCD6 " + q.verse;
    montarVersos($("respTexto"), q.text, q.verse);
    $("respAprendizado").textContent = q.lesson;
    $("btnDica").hidden = true;
    $("caixaDica").hidden = true;
    $("resultado").hidden = false;
    $("btnProxima").innerHTML = sorteio.acabou() ? "Ver el resultado &#8250;" : "Siguiente pregunta &#8250;";
    $("barraProxima").hidden = false;
    if (focar) v.focus({ preventScroll: true });
  }

  $("btnDica").addEventListener("click", alternarDica);
  $("btnProxima").addEventListener("click", function () {
    params.q = params.resp = params.dica = "";
    if (sorteio.acabou()) { mostrarFim(); return; }
    var id = sorteio.proximo();
    guardar();
    desenharPergunta(id);
    window.scrollTo(0, 0);
    $("pergunta").focus();
  });

  /* ---------- Routes ---------- */
  function rota() {
    var h = location.hash.replace(/^#/, "");
    if (h === "livros") { modoAtual = null; marcarFeitos(); mostrar("telaLivros"); return; }
    if (h.indexOf("quiz/") === 0) { abrirModo(h.slice(5)); return; }
    modoAtual = null;
    mostrar("telaInicio");
  }
  window.addEventListener("hashchange", rota);

  /* Android Back button (the app calls QuizVoltar()): closes About; from a book question goes
     back to the book list; from the other screens goes Home; on Home returns "sair" (exit). */
  window.QuizVoltar = function () {
    if (!$("sobre").hidden) { fecharSobre(); return "ok"; }
    var h = location.hash.replace(/^#/, "");
    if (h === "" || h === "inicio") return "sair";
    var destino = h.indexOf("quiz/livro-") === 0 ? "#livros" : "#inicio";
    location.replace(location.href.split("#")[0] + destino);
    return "ok";
  };
  $("btnInicio").addEventListener("click", function () {
    if (location.hash && location.hash !== "#inicio") location.hash = "#inicio"; else rota();
  });

  /* ---------- Light/dark mode ---------- */
  var LUA = '<svg class="simbolo" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.6 14.9A8.8 8.8 0 0 1 9.1 3.4a9 9 0 1 0 11.5 11.5Z"/></svg>';
  var SOL = '<svg class="simbolo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8"/></svg>';
  function rotuloTema() {
    var escuro = raiz.getAttribute("data-modo") === "escuro";
    var b = $("btnTema");
    b.innerHTML = escuro ? SOL : LUA;
    b.setAttribute("aria-label", escuro ? "Modo claro" : "Modo oscuro");
  }
  $("btnTema").addEventListener("click", function () {
    var novo = raiz.getAttribute("data-modo") === "escuro" ? "claro" : "escuro";
    raiz.setAttribute("data-modo", novo);
    armazem.gravar(CHAVE_TEMA, novo);
    rotuloTema();
  });
  rotuloTema();

  /* ---------- Color (Default, Blue, Wine, Green) ---------- */
  var CORES = ["padrao", "azul", "vinho", "verde"];
  var NOMES_COR = { padrao: "Predeterminado", azul: "Azul", vinho: "Vino", verde: "Verde" };
  function rotuloCor() {
    var cor = raiz.getAttribute("data-cor") || "padrao";
    $("btnCor").setAttribute("aria-label", "Cambiar el color (ahora: " + NOMES_COR[cor] + ")");
  }
  $("btnCor").addEventListener("click", function () {
    var atual = raiz.getAttribute("data-cor");
    var nova = CORES[(CORES.indexOf(atual) + 1) % CORES.length];
    raiz.setAttribute("data-cor", nova);
    armazem.gravar(CHAVE_COR, nova);
    rotuloCor();
  });
  rotuloCor();

  /* ---------- About ---------- */
  var antesDoSobre = null;
  function abrirSobre() {
    antesDoSobre = document.activeElement;
    $("sobre").hidden = false;
    $("btnFecharSobre").focus();
  }
  function fecharSobre() {
    $("sobre").hidden = true;
    if (antesDoSobre && antesDoSobre.focus) antesDoSobre.focus();
  }
  $("btnSobre").addEventListener("click", abrirSobre);
  $("btnFecharSobre").addEventListener("click", fecharSobre);
  $("sobre").addEventListener("click", function (ev) { if (ev.target === $("sobre")) fecharSobre(); });
  document.addEventListener("keydown", function (ev) {
    if ((ev.key === "Escape" || ev.key === "Esc") && !$("sobre").hidden) fecharSobre();
  });
  if (params.sobre) abrirSobre();

  /* ---------- Recommend the app ----------
     APK: bridge QuizApp.compartilhar (Android share sheet: WhatsApp, Telegram, email).
     Browser with navigator.share (phone): system share sheet.
     Computer: copies the text and says "Copied". */
  function textoIndicar() {
    return "Preguntas Bíblicas - Sabiduría y Conocimiento\n" +
      milhar(D.total) + " preguntas de los 66 libros de la Biblia, con pista y el versículo.\n" +
      "Texto bíblico: Reina-Valera 1909, ortografía actualizada (dominio público).\n" +
      "Gratis, sin anuncios y funciona sin internet.\n\n" +
      "Descargue aquí:\n" +
      "Android (celular): " + LINK_ANDROID + "\n" +
      "Windows (computadora): " + LINK_WINDOWS + "\n" +
      "Linux (computadora): " + LINK_LINUX + "\n\n" +
      "Juegue en el sitio: " + LINK_SITE + "\n\n" +
      "Donativos voluntarios al ministerio por PayPal: " + PAYPAL;
  }
  window.QuizIndicarTexto = textoIndicar;
  var tempoAviso = null;
  var COPIADO = "¡Copiado! Péguelo en WhatsApp, en un correo o donde prefiera.";
  function avisar(msg) {
    var a = $("aviso-copiado");
    a.textContent = msg;
    a.hidden = false;
    clearTimeout(tempoAviso);
    tempoAviso = setTimeout(function () { a.hidden = true; }, 2600);
  }
  function copiarTexto(t) {
    function reserva() {
      var area = document.createElement("textarea");
      area.value = t;
      area.setAttribute("readonly", "");
      area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      avisar(ok ? COPIADO : "No se pudo copiar.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { avisar(COPIADO); }, reserva);
    } else {
      reserva();
    }
  }
  function indicar() {
    var t = textoIndicar();
    if (window.QuizApp && window.QuizApp.compartilhar) { window.QuizApp.compartilhar(t); return; }
    if (navigator.share && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
      navigator.share({ title: "Preguntas Bíblicas", text: t }).catch(function () { /* cancelled */ });
      return;
    }
    copiarTexto(t);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".js-indicar"), function (b) {
    b.addEventListener("click", indicar);
  });
  if (params.indicar) avisar(COPIADO);

  rota();
})();
