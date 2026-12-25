(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cfg = window.MIH_CONFIG || {};

  function linkWhats(mensagem) {
    return "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(mensagem);
  }

  /* CTAs de WhatsApp: número em ponto único (js/config.js),
     mensagem pré-preenchida por serviço em data-mensagem */
  if (cfg.whatsapp) {
    document.querySelectorAll("[data-whats]").forEach(function (a) {
      var msg = a.getAttribute("data-mensagem") ||
        "Olá, Milena! Vim pelo site e quero agendar um horário.";
      a.href = linkWhats(msg);
    });
  }

  /* formulário de contato: monta a mensagem e abre o WhatsApp,
     sem servidor e sem guardar dado nenhum */
  var form = document.querySelector("[data-form-agendamento]");
  if (form && cfg.whatsapp) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var campoServico = form.querySelector("[name=servico]");
      if (!campoServico.value) {
        campoServico.focus();
        if (campoServico.reportValidity) campoServico.reportValidity();
        return;
      }
      var nome = form.querySelector("[name=nome]").value.trim();
      var servico = campoServico.value;
      var quando = form.querySelector("[name=quando]").value.trim();
      var recado = form.querySelector("[name=recado]").value.trim();
      var linhas = ["Olá, Milena! Vim pelo site e quero agendar um horário."];
      if (nome) linhas.push("Meu nome é " + nome + ".");
      if (servico) linhas.push("Serviço: " + servico + ".");
      if (quando) linhas.push("Dia e horário que prefiro: " + quando + ".");
      if (recado) linhas.push(recado);
      window.open(linkWhats(linhas.join("\n")), "_blank", "noopener");
    });
  }

  /* menu mobile */
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector(".nav");
  if (btn && nav) {
    function fecharMenu() {
      nav.classList.remove("aberto");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Abrir menu");
    }
    btn.addEventListener("click", function () {
      var aberto = nav.classList.toggle("aberto");
      btn.setAttribute("aria-expanded", String(aberto));
      btn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", fecharMenu); });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("aberto") && !nav.contains(e.target) && !btn.contains(e.target)) fecharMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("aberto")) { fecharMenu(); btn.focus(); }
    });
  }

  /* navbar recolhe ao descer e volta ao subir;
     o botão flutuante de WhatsApp fica sempre visível */
  var topo = document.querySelector(".topo");
  if (topo && !reduzido) {
    var ultimoY = window.scrollY, tick = false;
    window.addEventListener("scroll", function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var y = window.scrollY;
        var menuAberto = nav && nav.classList.contains("aberto");
        if (y > 140 && y > ultimoY + 4 && !menuAberto) topo.classList.add("recolhido");
        else if (y < ultimoY - 4 || y <= 140) topo.classList.remove("recolhido");
        ultimoY = y;
      });
    }, { passive: true });
  }

  /* logo na home volta ao topo sem recarregar */
  var logo = document.querySelector(".logo");
  if (logo && document.body.getAttribute("data-pagina") === "inicio") {
    logo.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" });
    });
  }

  /* FAQ acordeão: Esc fecha o item aberto e devolve o foco ao botão */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var botao = item.querySelector("button");
    if (!botao) return;
    botao.addEventListener("click", function () {
      var aberto = item.classList.toggle("aberto");
      botao.setAttribute("aria-expanded", String(aberto));
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var abertos = document.querySelectorAll(".faq-item.aberto");
    if (!abertos.length) return;
    var alvo = null;
    abertos.forEach(function (item) {
      if (item.contains(document.activeElement)) alvo = item;
      item.classList.remove("aberto");
      var botao = item.querySelector("button");
      if (botao) botao.setAttribute("aria-expanded", "false");
    });
    var botaoAlvo = (alvo || abertos[0]).querySelector("button");
    if (botaoAlvo) botaoAlvo.focus();
  });

  /* consentimento: o site não tem rastreador nenhum; a escolha fica
     guardada no aparelho e vale como trava para qualquer medição futura */
  var CHAVE = "mih-consentimento";
  var caixa = document.querySelector(".consentimento");
  if (caixa) {
    var config = caixa.querySelector(".consentimento-config");
    var toggleMedicao = caixa.querySelector("[data-consent-medicao]");
    var btnConfig = caixa.querySelector("[data-consent-config]");
    function ler() {
      try { return JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { return null; }
    }
    function salvar(medicao) {
      try {
        localStorage.setItem(CHAVE, JSON.stringify({
          necessario: true, medicao: !!medicao, data: new Date().toISOString()
        }));
      } catch (e) {}
      caixa.hidden = true;
    }
    var quemAbriu = null;
    function abrir(origem) {
      quemAbriu = origem || null;
      var atual = ler();
      if (toggleMedicao) toggleMedicao.checked = !!(atual && atual.medicao);
      if (config) config.hidden = true;
      if (btnConfig) btnConfig.setAttribute("aria-expanded", "false");
      caixa.hidden = false;
      var primeiro = caixa.querySelector("[data-consent-aceitar]");
      if (primeiro) primeiro.focus();
    }
    if (!ler()) caixa.hidden = false;
    var bAceitar = caixa.querySelector("[data-consent-aceitar]");
    var bRecusar = caixa.querySelector("[data-consent-recusar]");
    var bSalvar = caixa.querySelector("[data-consent-salvar]");
    if (bAceitar) bAceitar.addEventListener("click", function () { salvar(true); });
    if (bRecusar) bRecusar.addEventListener("click", function () { salvar(false); });
    if (btnConfig && config) {
      btnConfig.addEventListener("click", function () {
        var mostrar = config.hidden;
        config.hidden = !mostrar;
        btnConfig.setAttribute("aria-expanded", String(mostrar));
      });
    }
    if (bSalvar) bSalvar.addEventListener("click", function () {
      salvar(toggleMedicao && toggleMedicao.checked);
    });
    document.querySelectorAll("[data-abrir-consentimento]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); abrir(b); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || caixa.hidden) return;
      caixa.hidden = true; /* fecha sem salvar escolha nenhuma */
      if (quemAbriu) quemAbriu.focus();
    });
  }

  /* ano do rodapé */
  document.querySelectorAll("[data-ano]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
