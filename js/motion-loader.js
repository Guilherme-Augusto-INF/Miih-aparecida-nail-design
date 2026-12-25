/* Theatre.js entra adiado: só na primeira interação ou logo após o load,
   para nunca travar a primeira pintura. */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var feito = false;
  function carregar() {
    if (feito) return;
    feito = true;
    var v = document.createElement("script");
    v.src = "js/vendor-theatre.js?v=3";
    v.onload = function () {
      var m = document.createElement("script");
      m.src = "js/motion.js?v=3";
      document.body.appendChild(m);
    };
    v.onerror = function () {
      document.documentElement.classList.remove("anim-pendente");
    };
    document.body.appendChild(v);
  }
  ["scroll", "pointerdown", "touchstart", "keydown"].forEach(function (e) {
    window.addEventListener(e, carregar, { once: true, passive: true });
  });
  function agendar() { setTimeout(carregar, 900); }
  if (document.readyState === "complete") agendar();
  else window.addEventListener("load", agendar, { once: true });
})();
