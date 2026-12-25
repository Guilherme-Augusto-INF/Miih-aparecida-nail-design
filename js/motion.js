/* Timeline única Theatre.js por página: entrada dos blocos (reveal)
   e parallax leve, coreografados pela rolagem (scrub). */
(function () {
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function liberar() {
    clearTimeout(window.__animSeguranca);
    document.documentElement.classList.remove("anim-pendente");
    document.querySelectorAll(".reveal-oculto").forEach(function (el) {
      el.classList.remove("reveal-oculto");
    });
  }
  if (reduzido || !window.Theatre || !window.Theatre.getProject) { liberar(); return; }

  var DUR = 6;
  function kf(id, pos, val, ultimo) {
    return { id: id, position: pos, value: val, handles: [0.22, 1, 0.36, 1], connectedRight: !ultimo, type: "bezier" };
  }
  function trilha(nome, chave, quadros) {
    var t = {};
    t[chave] = { type: "BasicKeyframedTrack", __debugName: nome, keyframes: quadros };
    return t;
  }

  var alturaDoc = document.documentElement.scrollHeight;
  var alturaTela = window.innerHeight;
  var rolavel = Math.max(1, alturaDoc - alturaTela);
  function fracao(el) {
    var topo = el.getBoundingClientRect().top + window.scrollY;
    var f = (topo - alturaTela * 0.88) / rolavel;
    return Math.min(0.96, Math.max(0, f));
  }

  var itens = [];
  /* só entra na timeline quem nasceu abaixo da dobra (.reveal-oculto,
     marcado pelo boot.js); bloco já visível não é escondido nem animado */
  document.querySelectorAll('[data-anim="reveal"].reveal-oculto').forEach(function (el, i) {
    itens.push({ el: el, nome: "E" + i, inicio: fracao(el) * (DUR - 0.55), parallax: 0 });
  });
  document.querySelectorAll('[data-anim="parallax"]').forEach(function (el, i) {
    itens.push({ el: el, nome: "P" + i, inicio: 0, parallax: 1 });
  });
  if (!itens.length) { liberar(); return; }

  var tracks = {};
  itens.forEach(function (it) {
    if (it.parallax) {
      var py = trilha(it.nome + ":y", "y", [kf("a", 0, 0), kf("b", DUR * 0.3, -26, true)]);
      tracks[it.nome] = { trackData: py, trackIdByPropPath: { '["y"]': "y" } };
    } else {
      var ini = it.inicio, fim = Math.min(DUR, ini + 0.55);
      var y = trilha(it.nome + ":y", "y", [kf("a", 0, 28), kf("b", ini, 28), kf("c", fim, 0), kf("d", DUR, 0, true)]);
      var o = trilha(it.nome + ":opacity", "opacity", [kf("a", 0, 0), kf("b", ini, 0), kf("c", fim, 1), kf("d", DUR, 1, true)]);
      tracks[it.nome] = { trackData: Object.assign(y, o), trackIdByPropPath: { '["y"]': "y", '["opacity"]': "opacity" } };
    }
  });

  try {
    var projeto = window.Theatre.getProject("StudioMihAparecida", {
      state: { sheetsById: { Pagina: { staticOverrides: { byObject: tracks } } } }
    });
    var folha = projeto.sheet("Pagina");
    itens.forEach(function (it) {
      if (it.parallax) {
        var objP = folha.object(it.nome, { y: 0 });
        objP.onValuesChange(function (v) { it.el.style.transform = "translateY(" + v.y + "px)"; });
      } else {
        var obj = folha.object(it.nome, { y: 28, opacity: 0 });
        obj.onValuesChange(function (v) {
          it.el.classList.remove("reveal-oculto");
          it.el.style.transform = "translateY(" + v.y + "px)";
          it.el.style.opacity = String(v.opacity);
        });
      }
    });
    liberar();
    var ticking = false;
    function atualizar() {
      ticking = false;
      var p = Math.min(1, Math.max(0, window.scrollY / rolavel));
      folha.sequence.position = 0.55 + p * (DUR - 0.55);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(atualizar); }
    }, { passive: true });
    window.addEventListener("resize", function () {
      alturaDoc = document.documentElement.scrollHeight;
      alturaTela = window.innerHeight;
      rolavel = Math.max(1, alturaDoc - alturaTela);
      atualizar();
    });
    atualizar();
  } catch (e) {
    liberar();
  }
})();
