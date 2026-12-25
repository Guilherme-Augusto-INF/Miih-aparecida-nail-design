/* Anti-flash sem esconder o que já está na tela: só o reveal que nasce
   abaixo da dobra ganha o estado inicial da timeline (.reveal-oculto).
   Bloco visível na primeira pintura fica visível e fora da timeline,
   sem esperar o Theatre adiado. Trava de segurança: se a timeline não
   assumir, libera tudo. */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var raiz = document.documentElement;
  raiz.classList.add("anim-pendente");

  function liberar() {
    raiz.classList.remove("anim-pendente");
    document.querySelectorAll(".reveal-oculto").forEach(function (el) {
      el.classList.remove("reveal-oculto");
    });
  }
  window.__animSeguranca = setTimeout(liberar, 8000);

  function classificar() {
    var dobra = window.innerHeight;
    document.querySelectorAll('[data-anim="reveal"]').forEach(function (el) {
      /* totalmente abaixo da dobra: nasce oculto para a timeline;
         qualquer parte visível (ou já passada): pinta de imediato */
      if (el.getBoundingClientRect().top >= dobra) {
        el.classList.add("reveal-oculto");
      } else {
        el.classList.remove("reveal-oculto");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", classificar, { once: true });
  } else {
    classificar();
  }

  /* girar/redimensionar antes de o Theatre assumir: quem entrou na
     tela não fica preso invisível */
  window.addEventListener("resize", function () {
    if (!raiz.classList.contains("anim-pendente")) return;
    var dobra = window.innerHeight;
    document.querySelectorAll(".reveal-oculto").forEach(function (el) {
      if (el.getBoundingClientRect().top < dobra) el.classList.remove("reveal-oculto");
    });
  }, { passive: true });
})();
