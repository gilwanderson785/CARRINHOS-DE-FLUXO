/* ==========================================================================
   Lógica do Painel de Aditivos — SESA/CE
   ========================================================================== */

const COLUNAS_STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

const ETAPAS_INFO = {
  1:  { nome: "1 - SUPERINTENDÊNCIA", unidade: "Superintendência", corClass: "bg-super" },
  2:  { nome: "2 - SEADE",            unidade: "SESA/SEADE",       corClass: "bg-seade" },
  3:  { nome: "3 - COCGE",            unidade: "SESA/COCGE",       corClass: "bg-cocge" },
  4:  { nome: "4 - ISGH (E-mail)",    unidade: "ISGH (E-mail)",    corClass: "is-isgh" },
  5:  { nome: "5 - COCGE",            unidade: "SESA/COCGE",       corClass: "bg-cocge" },
  6:  { nome: "6 - COGEO",            unidade: "SESA/COGEO",       corClass: "bg-cogeo" },
  7:  { nome: "7 - COCGE",            unidade: "SESA/COCGE",       corClass: "bg-cocge" },
  8:  { nome: "8 - SUPERINTENDÊNCIA", unidade: "Superintendência", corClass: "bg-super" },
  9:  { nome: "9 - COCGE",            unidade: "SESA/COCGE",       corClass: "bg-cocge" },
  10: { nome: "10 - COGCO",           unidade: "SESA/COGCO",       corClass: "bg-cogco" },
  11: { nome: "11 - SPJUR",           unidade: "SESA/SPJUR",       corClass: "bg-spjur" },
  12: { nome: "12 - SEAFI",           unidade: "SESA/SEAFI",       corClass: "bg-seafi" },
  13: { nome: "13 - COCGE",           unidade: "SESA/COCGE",       corClass: "bg-cocge" },
  14: { nome: "14 - SEPGI",           unidade: "SESA/SEPGI",       corClass: "bg-sepgi" },
  15: { nome: "15 - SPJUR",           unidade: "SESA/SPJUR",       corClass: "bg-spjur" },
  16: { nome: "16 - COCGE",           unidade: "SESA/COCGE",       corClass: "bg-cocge" },
  17: { nome: "17 - ISGH (E-mail)",   unidade: "ISGH (E-mail)",    corClass: "is-isgh" },
  18: { nome: "18 - SEAFI",           unidade: "SESA/SEAFI",       corClass: "bg-seafi" },
  19: { nome: "19 - COGCO",           unidade: "SESA/COGCO",       corClass: "bg-cogco" },
  20: { nome: "20 - SPJUR",           unidade: "SESA/SPJUR",       corClass: "bg-spjur" },
  21: { nome: "21 - CASA CIVIL",      unidade: "CASA CIVIL",       corClass: "bg-casaciv" },
};

function normalizarEtapaLegada(etapa, unidade) {
  const n = Number(etapa);
  const u = String(unidade || "").toUpperCase();
  // Compatibilidade com registros salvos antes da inclusão da etapa 19 (COGCO)
  if (n === 20 && u.includes("CASA CIVIL")) return 21;
  if (n === 19 && (u.includes("SPJUR") || u.includes("COJUR") || u.includes("CELAC"))) return 20;
  return n;
}

const ROTULOS_TIPO_MOVIMENTO = {
  AVANCO_ISGH:         "Envio ao ISGH",
  AVANCO_ISGH_RETORNO: "Retorno do ISGH",
  RETORNO_ISGH_5_4:    "Devolução p/ ISGH",
  RETORNO_ISGH_18_17:  "Devolução p/ ISGH",
  RETORNO:             "Retorno de Etapa",
  AVANCO:              "Avanço de Etapa",
  MANUAL:              "Movimentação",
  SUITE:               "Consulta SUITE",
};

// Carga padrão dos 16 processos (com NUP = atualização automática via SUITE; sem NUP = atualização manual)
let PROCESSOS = [
  { num: 1,  sigla: "HUC",  titulo: "Aditivo de supressão do HUC",         nup: "24001.074236/2026-88",  etapaAtual: 9,  unidadeAtual: "SESA/COCGE",       permanencia: "Aguardando SUITE",   statusNivel: "normal",   corBox: "#1d24e8", corCarro: "#1d24e8", corCarroSec: "#60a5fa", ultimaNota: null },
  { num: 2,  sigla: "UPAs", titulo: "Aditivo de supressão UPAs",           nup: "24001.095818/2026-06",  etapaAtual: 12, unidadeAtual: "SESA/SEAFI",       permanencia: "Aguardando SUITE",   statusNivel: "normal",   corBox: "#06b6d4", corCarro: "#22d3ee", corCarroSec: "#a5f3fc", ultimaNota: null },
  { num: 3,  sigla: "HGWA", titulo: "Aditivo de supressão HGWA",           nup: "24001.095810/2026-31",  etapaAtual: 14, unidadeAtual: "SESA/SEPGI",       permanencia: "Aguardando SUITE",   statusNivel: "normal",   corBox: "#65c41f", corCarro: "#65c41f", corCarroSec: "#bef264", ultimaNota: null },
  { num: 4,  sigla: "HRVJ", titulo: "Aditivo de aporte HRVJ",              nup: "24001.097527/2026-44",  etapaAtual: 14, unidadeAtual: "SESA/SEPGI",       permanencia: "Aguardando SUITE",   statusNivel: "normal",   corBox: "#f95716", corCarro: "#f95716", corCarroSec: "#fdba74", ultimaNota: null },
  { num: 5,  sigla: "HRSC", titulo: "Aditivo de aporte HRSC",              nup: "24001.097257/2026-71",  etapaAtual: 14, unidadeAtual: "SESA/SEPGI",       permanencia: "Aguardando SUITE",   statusNivel: "normal",   corBox: "#a81884", corCarro: "#a81884", corCarroSec: "#f0abfc", ultimaNota: null },
  { num: 6,  sigla: "HRN",  titulo: "Aditivo de aporte HRN",               nup: "24001.097269/2026-04",  etapaAtual: 14, unidadeAtual: "SESA/SEPGI",       permanencia: "Aguardando SUITE",   statusNivel: "normal",   corBox: "#f5a614", corCarro: "#f5a614", corCarroSec: "#fde047", ultimaNota: null },
  { num: 7,  sigla: "HRC",  titulo: "Aditivo de aporte HRC",               nup: "24001.097647/2026-41",  etapaAtual: 14, unidadeAtual: "SESA/SEPGI",       permanencia: "Aguardando SUITE",   statusNivel: "normal",   corBox: "#f59e0b", corCarro: "#f59e0b", corCarroSec: "#fde68a", ultimaNota: null },
  { num: 8,  sigla: "HRVJ", titulo: "Aditivo de prorrogação HRVJ",         nup: "24001.103592/2026-16",  etapaAtual: 4,  unidadeAtual: "ISGH (E-mail)",    permanencia: "03 dias 21h 15m",    statusNivel: "warning",  corBox: "#e11d1d", corCarro: "#e11d1d", corCarroSec: "#fca5a5", ultimaNota: null },
  { num: 9,  sigla: "HRSC", titulo: "Aditivo de prorrogação HRSC",         nup: "24001.104383/2026-90",  etapaAtual: 1,  unidadeAtual: "Superintendência", permanencia: "02 dias 18h 03m",    statusNivel: "normal",   corBox: "#1d24e8", corCarro: "#1d24e8", corCarroSec: "#60a5fa", ultimaNota: null },
  { num: 10, sigla: "HRN",  titulo: "Aditivo de prorrogação HRN",          nup: "24001.103372/2026-92",  etapaAtual: 4,  unidadeAtual: "ISGH (E-mail)",    permanencia: "03 dias 21h 10m",    statusNivel: "warning",  corBox: "#0f3d1e", corCarro: "#0f3d1e", corCarroSec: "#4ade80", ultimaNota: null },
  { num: 11, sigla: "UPAs", titulo: "Aditivo de prorrogação UPAs",         nup: "24001.102427/2026-47",  etapaAtual: 4,  unidadeAtual: "ISGH (E-mail)",    permanencia: "08 dias 00h 59m",    statusNivel: "critical", corBox: "#e11d68", corCarro: "#e11d68", corCarroSec: "#f9a8d4", ultimaNota: null },
  { num: 12, sigla: "CCC",  titulo: "Aditivo de prorrogação CCC",          nup: "24001.102426/2026-01",  etapaAtual: 4,  unidadeAtual: "ISGH (E-mail)",    permanencia: "08 dias 01h 03m",    statusNivel: "critical", corBox: "#1e3a8a", corCarro: "#1e3a8a", corCarroSec: "#93c5fd", ultimaNota: null },
  { num: 13, sigla: "HELV", titulo: "Aditivo de prorrogação HELV",         nup: "24001.102424/2026-11",  etapaAtual: 4,  unidadeAtual: "ISGH (E-mail)",    permanencia: "08 dias 01h 00m",    statusNivel: "critical", corBox: "#6d28d9", corCarro: "#6d28d9", corCarroSec: "#c4b5fd", ultimaNota: null },
  { num: 14, sigla: "HGWA", titulo: "Aditivo de prorrogação HGWA",         nup: "24001.101977/2026-49",  etapaAtual: 4,  unidadeAtual: "ISGH (E-mail)",    permanencia: "09 dias 14h 54m",    statusNivel: "critical", corBox: "#eab308", corCarro: "#eab308", corCarroSec: "#fef08a", ultimaNota: null },
  { num: 15, sigla: "HRC",  titulo: "Aditivo de prorrogação HRC",          nup: "24001.102890/2026-99",  etapaAtual: 4,  unidadeAtual: "ISGH (E-mail)",    permanencia: "03 dias 21h 11m",    statusNivel: "warning",  corBox: "#0284c7", corCarro: "#0284c7", corCarroSec: "#7dd3fc", ultimaNota: null },
  { num: 16, sigla: "HELV", titulo: "Aditivo de alteração de perfil HELV", nup: "",                      etapaAtual: 18, unidadeAtual: "SESA/SEAFI",       permanencia: "Atualização manual", statusNivel: "normal",   corBox: "#9333ea", corCarro: "#9333ea", corCarroSec: "#d8b4fe", ultimaNota: null },
];

let historicoLocal = [];
let servidorAtivo = false;
let nuvemAtiva = false;
let firebaseBaseUrl = "";
let ultimaAtualizacaoNuvem = "";
let intervaloSyncNuvem = null;

// Estado controlado do modal de movimentação e do controle rápido
const modalState = {
  tipoMovimento: "MANUAL",
  etapaFixa: null,
};

let carrinhoControleRapido = null;

/* ==========================================================================
   Motor de Animações GSAP (Core, Timeline, Flip, Utils e Performance)
   ========================================================================== */

const gsapMotion = {
  ativo: false,
  flipAtivo: false,
  introExecutada: false,
  mediaReduced: null,
  etapasRenderizadas: new Map(),
  elementosCarrinho: new Map(),
  timersDestaqueColuna: new Map(),
  tlQuickBar: null,
  tlsModal: new Map(),
  calcDuracaoMovimento: null,
  clampInclinacao: null,
  normalizarEtapa: null,
};

function prefereMovimentoReduzido() {
  return Boolean(gsapMotion.mediaReduced && gsapMotion.mediaReduced.matches);
}

function podeAnimar() {
  return gsapMotion.ativo && !prefereMovimentoReduzido();
}

function podeAnimarFlip() {
  return gsapMotion.ativo && gsapMotion.flipAtivo && !prefereMovimentoReduzido();
}

function inicializarMotorAnimacao() {
  if (typeof window.matchMedia === "function") {
    gsapMotion.mediaReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  }

  if (typeof window.gsap === "undefined") {
    return;
  }

  gsapMotion.ativo = true;
  document.documentElement.classList.add("has-gsap");

  if (typeof window.Flip !== "undefined") {
    gsap.registerPlugin(Flip);
    gsapMotion.flipAtivo = true;
  }

  gsap.defaults({
    duration: 0.45,
    ease: "power2.out",
  });

  // Funções reutilizáveis criadas com gsap.utils (evita recriação em cada movimento)
  gsapMotion.calcDuracaoMovimento = gsap.utils.pipe(
    (delta) => Math.abs(delta),
    gsap.utils.clamp(1, 20),
    gsap.utils.mapRange(1, 20, 0.42, 0.84)
  );
  gsapMotion.clampInclinacao = gsap.utils.clamp(-4.2, 4.2);
  gsapMotion.normalizarEtapa = gsap.utils.normalize(1, COLUNAS_STEPS.length);

  // Estado inicial oculto via autoAlpha nos elementos flutuantes gerenciados pelo GSAP
  ["movimentoModal", "historicoModal"].forEach((id) => {
    const overlay = document.getElementById(id);
    if (overlay && !overlay.classList.contains("open")) {
      gsap.set(overlay, { autoAlpha: 0 });
    }
  });
  const quickBar = document.getElementById("carQuickBar");
  if (quickBar && !quickBar.classList.contains("open")) {
    gsap.set(quickBar, { autoAlpha: 0, y: 20, scale: 0.95 });
  }
}

function executarIntroTimeline() {
  if (gsapMotion.introExecutada || !podeAnimar()) {
    gsapMotion.introExecutada = true;
    return;
  }
  gsapMotion.introExecutada = true;

  const headerPills = gsap.utils.toArray(".brand-pills .pill-label");
  const headerTexts = gsap.utils.toArray(".page-title, .page-subtitle");
  const headerBtns = gsap.utils.toArray(".header-actions .btn");
  const stepNums = gsap.utils.toArray(".th-step-num");
  const unitTags = gsap.utils.toArray(".th-unit-tag");
  const rows = gsap.utils.toArray("#gridBody .tr-process");
  const cars = gsap.utils.toArray("#gridBody .f1-car-wrapper");
  const cards = gsap.utils.toArray("#statusCardsContainer .status-card");

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
  });

  tl.addLabel("header", 0)
    .from(".top-header", {
      y: -14,
      opacity: 0,
      duration: 0.46,
      clearProps: "transform,opacity",
    }, "header")
    .from(headerPills, {
      y: -8,
      opacity: 0,
      duration: 0.34,
      stagger: 0.06,
      clearProps: "transform,opacity",
    }, "header+=0.08")
    .from(headerTexts, {
      y: 12,
      opacity: 0,
      duration: 0.42,
      stagger: 0.07,
      clearProps: "transform,opacity",
    }, "header+=0.10")
    .from(headerBtns, {
      y: -8,
      scale: 0.95,
      opacity: 0,
      duration: 0.36,
      stagger: 0.05,
      clearProps: "transform,opacity",
    }, "header+=0.14");

  tl.addLabel("track", "header+=0.20")
    .from(".track-panel", {
      y: 16,
      opacity: 0,
      duration: 0.46,
      clearProps: "transform,opacity",
    }, "track")
    .from(stepNums, {
      y: -6,
      opacity: 0,
      duration: 0.28,
      stagger: { amount: 0.26, from: "start" },
      clearProps: "transform,opacity",
    }, "track+=0.06")
    .from(unitTags, {
      opacity: 0,
      duration: 0.26,
      stagger: { amount: 0.24, from: "start" },
      clearProps: "opacity",
    }, "track+=0.09")
    .from(rows, {
      x: -10,
      opacity: 0,
      duration: 0.34,
      stagger: { amount: 0.28, from: "start" },
      clearProps: "transform,opacity",
    }, "track+=0.10");

  if (cars.length > 0) {
    tl.addLabel("cars", "track+=0.26")
      .from(cars, {
        x: -22,
        scale: 0.84,
        opacity: 0,
        duration: 0.46,
        ease: "back.out(1.45)",
        stagger: { amount: 0.32, from: "start" },
        clearProps: "transform,opacity",
      }, "cars");
  }

  tl.addLabel("cards", "track+=0.34")
    .from(".section-header", {
      y: 12,
      opacity: 0,
      duration: 0.38,
      clearProps: "transform,opacity",
    }, "cards")
    .from(cards, {
      y: 16,
      opacity: 0,
      duration: 0.40,
      stagger: { amount: 0.32, from: "start" },
      clearProps: "transform,opacity",
    }, "cards+=0.06")
    .from(".legend-row", {
      y: 10,
      opacity: 0,
      duration: 0.34,
      clearProps: "transform,opacity",
    }, "cards+=0.24");
}

function destacarColunaDestino(stepNum) {
  const th = document.querySelector(`.th-step-num[data-col="${stepNum}"]`);
  if (!th) return;

  const timerAnterior = gsapMotion.timersDestaqueColuna.get(stepNum);
  if (timerAnterior) timerAnterior.kill();

  th.classList.add("is-dest-highlight");
  if (podeAnimar()) {
    gsap.killTweensOf(th);
    gsap.fromTo(
      th,
      { scale: 0.92 },
      { scale: 1, duration: 0.34, ease: "back.out(1.8)", clearProps: "transform" }
    );
  }

  const timer = gsap.delayedCall(0.95, () => {
    th.classList.remove("is-dest-highlight");
    gsapMotion.timersDestaqueColuna.delete(stepNum);
  });
  gsapMotion.timersDestaqueColuna.set(stepNum, timer);
}

function animarAnelChegadaCelula(cell) {
  if (!cell || !podeAnimar()) return;
  const inner = cell.querySelector(".cell-stage-inner") || cell;
  inner.querySelectorAll(".cell-arrival-ring").forEach((el) => {
    gsap.killTweensOf(el);
    el.remove();
  });

  const ring = document.createElement("span");
  ring.className = "cell-arrival-ring";
  ring.setAttribute("aria-hidden", "true");
  inner.appendChild(ring);

  gsap.fromTo(
    ring,
    { scale: 0.72, opacity: 0.95 },
    {
      scale: 1.08,
      opacity: 0,
      duration: 0.65,
      ease: "power2.out",
      onComplete: () => ring.remove(),
    }
  );
}

function animarMovimentacoesCarrinhos(movimentos, flipState) {
  if (!podeAnimar() || !movimentos.length) return;

  const maiorSalto = movimentos.reduce((acc, m) => Math.max(acc, Math.abs(m.delta)), 1);
  const duracaoFlip = gsapMotion.calcDuracaoMovimento
    ? gsapMotion.calcDuracaoMovimento(maiorSalto)
    : 0.52;

  const movedCarEls = movimentos
    .map((m) => gsapMotion.elementosCarrinho.get(m.proc.num))
    .filter(Boolean);

  if (flipState && podeAnimarFlip() && movedCarEls.length > 0) {
    movedCarEls.forEach((el) => {
      el.style.zIndex = "30";
    });
    Flip.from(flipState, {
      targets: movedCarEls,
      duration: duracaoFlip,
      ease: "power3.inOut",
      simple: true,
      stagger: movedCarEls.length > 1 ? 0.045 : 0,
      onComplete: () => {
        movedCarEls.forEach((el) => {
          el.style.zIndex = "";
        });
      },
    });
  }

  movimentos.forEach((mov, idx) => {
    const carEl = gsapMotion.elementosCarrinho.get(mov.proc.num);
    const svgEl = carEl ? carEl.querySelector(".car-svg") : null;
    const duracaoItem = gsapMotion.calcDuracaoMovimento
      ? gsapMotion.calcDuracaoMovimento(mov.delta)
      : duracaoFlip;
    const atraso = movimentos.length > 1 ? idx * 0.045 : 0;

    // Animação esportiva no SVG interno (não conflita com o x/y do Flip no wrapper)
    if (svgEl) {
      gsap.killTweensOf(svgEl);
      const tilt = gsapMotion.clampInclinacao
        ? gsapMotion.clampInclinacao(mov.delta > 0 ? -3.4 : 3.4)
        : (mov.delta > 0 ? -3.4 : 3.4);

      const tlCar = gsap.timeline({ delay: atraso });
      tlCar
        .to(svgEl, {
          rotation: tilt,
          scaleX: 1.07,
          scaleY: 0.94,
          y: -2,
          duration: duracaoItem * 0.45,
          ease: "power2.out",
        })
        .to(svgEl, {
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          y: 0,
          duration: Math.max(0.28, duracaoItem * 0.55),
          ease: "back.out(1.9)",
          clearProps: "transform",
        });
    }

    // Destaque na célula e coluna de destino sincronizado com o pouso do carrinho
    const targetCell = document.getElementById(`cell-${mov.proc.num}-${mov.para}`);
    gsap.delayedCall(atraso + duracaoItem * 0.55, () => {
      animarAnelChegadaCelula(targetCell);
      destacarColunaDestino(mov.para);
    });

    // Pulso suave na pílula de Etapa Atual
    const pill = document.querySelector(`#split-bottom-${mov.proc.num} .stage-pill`);
    if (pill) {
      gsap.killTweensOf(pill);
      gsap.fromTo(
        pill,
        { scale: 0.86, opacity: 0.45 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.36,
          delay: atraso + 0.08,
          ease: "back.out(1.6)",
          clearProps: "transform,opacity",
        }
      );
    }

    // Garante visibilidade horizontal suave quando apenas 1 carrinho se move
    if (movimentos.length === 1 && targetCell) {
      const trackScroll = document.getElementById("trackScroll");
      if (trackScroll && trackScroll.scrollWidth > trackScroll.clientWidth) {
        const cellRect = targetCell.getBoundingClientRect();
        const scrollRect = trackScroll.getBoundingClientRect();
        if (cellRect.left < scrollRect.left + 280 || cellRect.right > scrollRect.right - 24) {
          targetCell.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
        }
      }
    }
  });
}

function vincularMicrointeracoesCarrinho(carEl) {
  const getSvg = () => carEl.querySelector(".car-svg");

  carEl.addEventListener("pointerenter", () => {
    if (!podeAnimar()) return;
    const svg = getSvg();
    if (!svg) return;
    gsap.to(svg, {
      y: -3,
      scale: 1.14,
      rotation: -1.6,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  carEl.addEventListener("pointerleave", () => {
    if (!podeAnimar()) return;
    const svg = getSvg();
    if (!svg) return;
    gsap.to(svg, {
      y: 0,
      scale: 1,
      rotation: 0,
      duration: 0.24,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  carEl.addEventListener("pointerdown", () => {
    if (!podeAnimar()) return;
    const svg = getSvg();
    if (!svg) return;
    gsap.to(svg, {
      scale: 0.94,
      y: 0,
      duration: 0.10,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  carEl.addEventListener("pointerup", () => {
    if (!podeAnimar()) return;
    const svg = getSvg();
    if (!svg) return;
    gsap.to(svg, {
      scale: 1.12,
      y: -3,
      duration: 0.22,
      ease: "back.out(2.2)",
      overwrite: "auto",
    });
  });
}

function registrarMicrointeracoes() {
  // Delegação eficiente para botões (.btn) — cobre também botões dinâmicos do ISGH
  document.addEventListener("pointerover", (event) => {
    if (!podeAnimar()) return;
    const btn = event.target.closest(".btn");
    if (!btn || btn.disabled || btn.contains(event.relatedTarget)) return;
    gsap.to(btn, {
      y: -1.5,
      duration: 0.18,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  document.addEventListener("pointerout", (event) => {
    if (!podeAnimar()) return;
    const btn = event.target.closest(".btn");
    if (!btn || btn.contains(event.relatedTarget)) return;
    gsap.to(btn, {
      y: 0,
      scale: 1,
      duration: 0.20,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (!podeAnimar()) return;
    const btn = event.target.closest(".btn");
    if (!btn || btn.disabled) return;
    gsap.to(btn, {
      scale: 0.96,
      y: 0,
      duration: 0.10,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  document.addEventListener("pointerup", (event) => {
    if (!podeAnimar()) return;
    const btn = event.target.closest(".btn");
    if (!btn || btn.disabled) return;
    gsap.to(btn, {
      scale: 1,
      y: -1.5,
      duration: 0.22,
      ease: "back.out(2.2)",
      overwrite: "auto",
    });
  });
}

function animarAbrirModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (!overlay) return;

  const card = overlay.querySelector(".modal-card");
  overlay.classList.add("open");

  if (!podeAnimar() || !card) {
    if (gsapMotion.ativo) {
      gsap.set(overlay, { autoAlpha: 1 });
      if (card) gsap.set(card, { clearProps: "transform,opacity" });
    }
    return;
  }

  const tlAnterior = gsapMotion.tlsModal.get(modalId);
  if (tlAnterior) tlAnterior.kill();
  gsap.killTweensOf([overlay, card]);

  const tl = gsap.timeline();
  tl.fromTo(
    overlay,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.22, ease: "power2.out" },
    0
  ).fromTo(
    card,
    { y: 18, scale: 0.94, opacity: 0 },
    {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.34,
      ease: "power3.out",
      clearProps: "transform",
    },
    0.04
  );

  gsapMotion.tlsModal.set(modalId, tl);
}

function animarFecharModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (!overlay) return;

  const card = overlay.querySelector(".modal-card");
  if (!podeAnimar() || !card || !overlay.classList.contains("open")) {
    overlay.classList.remove("open");
    if (gsapMotion.ativo) {
      gsap.set(overlay, { autoAlpha: 0 });
    }
    return;
  }

  const tlAnterior = gsapMotion.tlsModal.get(modalId);
  if (tlAnterior) tlAnterior.kill();
  gsap.killTweensOf([overlay, card]);

  const tl = gsap.timeline({
    onComplete: () => {
      overlay.classList.remove("open");
    },
  });

  tl.to(card, {
    y: 12,
    scale: 0.96,
    opacity: 0,
    duration: 0.20,
    ease: "power2.in",
  }, 0).to(
    overlay,
    { autoAlpha: 0, duration: 0.22, ease: "power2.in" },
    0.02
  );

  gsapMotion.tlsModal.set(modalId, tl);
}

function finalizarAnimacoesParaCaptura() {
  if (!gsapMotion.ativo) return;

  // Completa imediatamente tweens na esteira para evitar carrinhos ou linhas fora do lugar no PNG
  const trackPanel = document.querySelector(".track-panel");
  if (!trackPanel) return;

  const alvos = trackPanel.querySelectorAll(".f1-car-wrapper, .car-svg, .tr-process, .stage-pill, .th-step-num, .th-unit-tag");
  gsap.getTweensOf(alvos).forEach((t) => t.progress(1).kill());
  gsap.set(alvos, { clearProps: "transform,opacity,zIndex" });

  trackPanel.querySelectorAll(".cell-arrival-ring").forEach((el) => {
    gsap.killTweensOf(el);
    el.remove();
  });
  trackPanel.querySelectorAll(".th-step-num.is-dest-highlight").forEach((el) => {
    el.classList.remove("is-dest-highlight");
  });
}

/* ==========================================================================
   Utilitários
   ========================================================================== */

function escaparHtml(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function obterEtapaAnterior(etapaAtual) {
  const idx = COLUNAS_STEPS.indexOf(etapaAtual);
  if (idx <= 0) return COLUNAS_STEPS[0];
  return COLUNAS_STEPS[idx - 1];
}

function obterProximaEtapa(etapaAtual) {
  const idx = COLUNAS_STEPS.indexOf(etapaAtual);
  if (idx === -1 || idx >= COLUNAS_STEPS.length - 1) return COLUNAS_STEPS[COLUNAS_STEPS.length - 1];
  return COLUNAS_STEPS[idx + 1];
}

function obterUnidadePorEtapa(etapa) {
  return ETAPAS_INFO[etapa]?.unidade || "SESA";
}

function mostrarToast(mensagem, tipo = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast ${tipo === "success" ? "is-success" : tipo === "error" ? "is-error" : ""}`;
  toast.textContent = mensagem;
  container.appendChild(toast);

  if (podeAnimar()) {
    gsap.fromTo(
      toast,
      { x: 24, autoAlpha: 0, scale: 0.96 },
      { x: 0, autoAlpha: 1, scale: 1, duration: 0.30, ease: "power3.out" }
    );
    gsap.delayedCall(3.8, () => {
      if (!toast.isConnected) return;
      gsap.to(toast, {
        x: 20,
        autoAlpha: 0,
        duration: 0.24,
        ease: "power2.in",
        onComplete: () => toast.remove(),
      });
    });
    return;
  }

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 3800);
}

function atualizarHorarioSync(texto) {
  const el = document.getElementById("syncTime");
  if (el) el.textContent = `Última atualização: ${texto}`;
}

function formatarHorarioAtual() {
  return `Hoje às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
}

/* ==========================================================================
   Conexão com o Servidor e Persistência
   ========================================================================== */

function obterFirebaseBaseUrl() {
  const bruto = (window.PAINEL_CONFIG && window.PAINEL_CONFIG.firebaseDbUrl) || "";
  return String(bruto).trim().replace(/\/+$/, "");
}

async function verificarSistema() {
  const dot = document.getElementById("statusDot");
  const texto = document.getElementById("statusTexto");

  try {
    const resp = await fetch("/api/status", { cache: "no-store" });
    if (resp.ok) {
      const data = await resp.json();
      if (data.online) {
        servidorAtivo = true;
        nuvemAtiva = false;
        dot.classList.remove("is-offline");
        texto.textContent = "Sistema funcionando";
        await carregarProcessosDoServidor();
        return;
      }
    }
  } catch {
    // Sem servidor Python no mesmo domínio — tenta sincronização em nuvem (Firebase)
  }

  firebaseBaseUrl = obterFirebaseBaseUrl();
  if (firebaseBaseUrl) {
    try {
      const ok = await carregarEstadoNuvem(true);
      if (ok) {
        servidorAtivo = false;
        nuvemAtiva = true;
        dot.classList.remove("is-offline");
        texto.textContent = "Sincronizado na nuvem";
        iniciarSincronizacaoAutomaticaNuvem();
        return;
      }
    } catch (err) {
      console.warn("Falha ao conectar ao banco na nuvem:", err);
    }
  }

  servidorAtivo = false;
  nuvemAtiva = false;
  dot.classList.add("is-offline");
  texto.textContent = "Modo local (sem servidor)";
  carregarEstadoLocal();
  renderizarTudo();
}

async function carregarEstadoNuvem(semearSeVazio = false) {
  if (!firebaseBaseUrl) return false;

  const resp = await fetch(`${firebaseBaseUrl}/painel/v2.json`, { cache: "no-store" });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }

  const dados = await resp.json();

  if (!dados || !dados.processos) {
    if (semearSeVazio) {
      const processosIniciais = {};
      PROCESSOS.forEach((p) => {
        processosIniciais[String(p.num)] = {
          num: p.num,
          etapaAtual: p.etapaAtual,
          unidadeAtual: p.unidadeAtual,
          permanencia: p.permanencia,
          statusNivel: p.statusNivel,
          ultimaNota: p.ultimaNota || null,
        };
      });
      const agoraIso = new Date().toISOString();
      await fetch(`${firebaseBaseUrl}/painel/v2.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          processos: processosIniciais,
          meta: {
            ultimaAtualizacao: agoraIso,
            ultimaAtualizacaoTexto: formatarHorarioAtual(),
          },
        }),
      });
      ultimaAtualizacaoNuvem = agoraIso;
    }
    renderizarTudo();
    return true;
  }

  const mapa = dados.processos;
  const correcoesNuvem = [];
  PROCESSOS.forEach((proc) => {
    const item = Array.isArray(mapa) ? mapa[proc.num] : mapa[String(proc.num)];
    if (!item) return;
    const etapaNorm = normalizarEtapaLegada(item.etapaAtual, item.unidadeAtual);
    if (ETAPAS_INFO[etapaNorm]) {
      proc.etapaAtual = etapaNorm;
      proc.unidadeAtual = item.unidadeAtual || obterUnidadePorEtapa(etapaNorm);
      if (item.permanencia) proc.permanencia = item.permanencia;
      if (item.statusNivel) proc.statusNivel = item.statusNivel;
      proc.ultimaNota = item.ultimaNota || null;

      if (etapaNorm !== Number(item.etapaAtual)) {
        correcoesNuvem.push(
          fetch(`${firebaseBaseUrl}/painel/v2/processos/${proc.num}.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              num: proc.num,
              etapaAtual: proc.etapaAtual,
              unidadeAtual: obterUnidadePorEtapa(proc.etapaAtual),
              permanencia: proc.permanencia,
              statusNivel: proc.statusNivel,
              ultimaNota: proc.ultimaNota || null,
            }),
          }).catch(() => {})
        );
      }
    }
  });
  if (correcoesNuvem.length > 0) {
    Promise.all(correcoesNuvem);
  }

  if (dados.meta) {
    ultimaAtualizacaoNuvem = dados.meta.ultimaAtualizacao || "";
    if (dados.meta.ultimaAtualizacaoTexto) {
      atualizarHorarioSync(dados.meta.ultimaAtualizacaoTexto);
    }
  }

  renderizarTudo();
  return true;
}

async function salvarMovimentacaoNuvem(proc, etapaOrigem, novaEtapa, tipoMov, just, prot) {
  const agoraIso = new Date().toISOString();
  const agoraTexto = formatarHorarioAtual();
  const nota =
    (novaEtapa === 4 || novaEtapa === 17) && just
      ? { texto: just, protocolo: prot, dataHora: new Date().toLocaleString("pt-BR") }
      : null;

  const payloadProc = {
    num: proc.num,
    etapaAtual: novaEtapa,
    unidadeAtual: obterUnidadePorEtapa(novaEtapa),
    permanencia: proc.permanencia,
    statusNivel: proc.statusNivel,
    ultimaNota: nota,
  };

  const respProc = await fetch(`${firebaseBaseUrl}/painel/v2/processos/${proc.num}.json`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payloadProc),
  });

  if (!respProc.ok) {
    throw new Error("Não foi possível salvar na nuvem. Verifique as regras do Firebase.");
  }

  const entradaHistorico = {
    processo_numero: proc.num,
    sigla: proc.sigla,
    etapa_origem: etapaOrigem,
    etapa_destino: novaEtapa,
    tipo_movimento: tipoMov,
    justificativa: just,
    protocolo: prot,
    data_hora: new Date().toLocaleString("pt-BR"),
    criado_em: agoraIso,
  };

  await Promise.all([
    fetch(`${firebaseBaseUrl}/painel/v2/historico.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entradaHistorico),
    }),
    fetch(`${firebaseBaseUrl}/painel/v2/meta.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ultimaAtualizacao: agoraIso,
        ultimaAtualizacaoTexto: agoraTexto,
      }),
    }),
  ]);

  ultimaAtualizacaoNuvem = agoraIso;
}

async function verificarAtualizacoesNuvem() {
  if (!nuvemAtiva || !firebaseBaseUrl) return;
  try {
    const resp = await fetch(`${firebaseBaseUrl}/painel/v2/meta.json`, { cache: "no-store" });
    if (!resp.ok) return;
    const meta = await resp.json();
    if (meta && meta.ultimaAtualizacao && meta.ultimaAtualizacao !== ultimaAtualizacaoNuvem) {
      await carregarEstadoNuvem(false);
    }
  } catch {
    // Ignora falha transitória de rede durante polling silencioso
  }
}

function iniciarSincronizacaoAutomaticaNuvem() {
  if (intervaloSyncNuvem) clearInterval(intervaloSyncNuvem);
  const segundos = Math.max(5, Number((window.PAINEL_CONFIG && window.PAINEL_CONFIG.autoRefreshSegundos) || 10));
  intervaloSyncNuvem = setInterval(verificarAtualizacoesNuvem, segundos * 1000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      verificarAtualizacoesNuvem();
    }
  });
}

async function carregarHistoricoNuvem() {
  if (!firebaseBaseUrl) return [];
  const resp = await fetch(`${firebaseBaseUrl}/painel/v2/historico.json`, { cache: "no-store" });
  if (!resp.ok) return [];
  const dados = await resp.json();
  if (!dados) return [];
  return Object.values(dados)
    .sort((a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")))
    .slice(0, 100);
}

async function carregarProcessosDoServidor() {
  try {
    const resp = await fetch("/api/processos", { cache: "no-store" });
    if (!resp.ok) return;
    const rows = await resp.json();
    if (!Array.isArray(rows) || rows.length === 0) return;

    let maisRecente = "";
    rows.forEach((r) => {
      const p = PROCESSOS.find((item) => item.num === r.numero);
      if (!p) return;

      const etapaNorm = normalizarEtapaLegada(r.etapa_atual, r.unidade_atual);
      p.etapaAtual = ETAPAS_INFO[etapaNorm] ? etapaNorm : p.etapaAtual;
      p.unidadeAtual = r.unidade_atual || obterUnidadePorEtapa(p.etapaAtual);
      p.responsavel = r.responsavel || p.responsavel;
      p.permanencia = r.permanencia || p.permanencia;
      p.statusNivel = r.status_nivel || p.statusNivel;

      if (r.ultima_justificativa && (p.etapaAtual === 4 || p.etapaAtual === 17) && r.ultima_etapa_registrada === p.etapaAtual) {
        p.ultimaNota = {
          texto: r.ultima_justificativa,
          protocolo: r.ultimo_protocolo || "",
          dataHora: r.ultima_movimentacao_em || "",
        };
      } else {
        p.ultimaNota = null;
      }

      if (r.ultima_atualizacao && r.ultima_atualizacao > maisRecente) {
        maisRecente = r.ultima_atualizacao;
      }
    });

    if (maisRecente) {
      atualizarHorarioSync(maisRecente);
    }
    renderizarTudo();
  } catch (err) {
    console.warn("Erro ao carregar processos:", err);
  }
}

function carregarEstadoLocal() {
  try {
    const salvo = localStorage.getItem("sesa_aditivos_estado_v3");
    if (salvo) {
      const dados = JSON.parse(salvo);
      dados.forEach((item) => {
        const proc = PROCESSOS.find((p) => p.num === item.num);
        const etapaNorm = normalizarEtapaLegada(item.etapaAtual, item.unidadeAtual);
        if (proc && ETAPAS_INFO[etapaNorm]) {
          proc.etapaAtual = etapaNorm;
          proc.unidadeAtual = obterUnidadePorEtapa(etapaNorm);
          proc.ultimaNota = item.ultimaNota || null;
        }
      });
    }
    const histSalvo = localStorage.getItem("sesa_aditivos_historico_v3");
    if (histSalvo) {
      historicoLocal = JSON.parse(histSalvo);
    }
  } catch (err) {
    console.warn(err);
  }
}

function salvarEstadoLocal(num, etapaOrigem, etapaDestino, tipoMov, just, prot) {
  try {
    const dados = PROCESSOS.map((p) => ({
      num: p.num,
      etapaAtual: p.etapaAtual,
      ultimaNota: p.ultimaNota,
    }));
    localStorage.setItem("sesa_aditivos_estado_v3", JSON.stringify(dados));

    historicoLocal.unshift({
      processo_numero: num,
      etapa_origem: etapaOrigem,
      etapa_destino: etapaDestino,
      tipo_movimento: tipoMov,
      justificativa: just,
      protocolo: prot,
      data_hora: new Date().toLocaleString("pt-BR"),
    });
    localStorage.setItem("sesa_aditivos_historico_v3", JSON.stringify(historicoLocal.slice(0, 60)));
  } catch (err) {
    console.warn(err);
  }
}

async function registrarMovimentacao(proc, novaEtapa, tipoMov, just, prot) {
  const etapaOrigem = proc.etapaAtual;

  if (servidorAtivo) {
    const resp = await fetch("/api/processos/mover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        numero: proc.num,
        novaEtapa,
        tipoMovimento: tipoMov,
        justificativa: just,
        protocolo: prot,
      }),
    });

    if (!resp.ok) {
      const erro = await resp.json().catch(() => ({}));
      throw new Error(erro.error || "Não foi possível salvar a movimentação.");
    }
  } else if (nuvemAtiva) {
    await salvarMovimentacaoNuvem(proc, etapaOrigem, novaEtapa, tipoMov, just, prot);
  }

  proc.etapaAtual = novaEtapa;
  proc.unidadeAtual = obterUnidadePorEtapa(novaEtapa);
  proc.ultimaNota =
    (novaEtapa === 4 || novaEtapa === 17) && just
      ? { texto: just, protocolo: prot, dataHora: new Date().toLocaleString("pt-BR") }
      : null;

  salvarEstadoLocal(proc.num, etapaOrigem, novaEtapa, tipoMov, just, prot);
  atualizarHorarioSync(formatarHorarioAtual());
  renderizarTudo();
}

async function moverDireto(procNum, novaEtapa, tipoMov, just = "") {
  const proc = PROCESSOS.find((p) => p.num === procNum);
  if (!proc) return;

  try {
    await registrarMovimentacao(proc, novaEtapa, tipoMov, just, "");
    mostrarToast(`Carrinho ${proc.num} (${proc.sigla}) movido para ${ETAPAS_INFO[novaEtapa].nome}.`, "success");
  } catch (err) {
    mostrarToast(err.message || "Erro ao movimentar carrinho.", "error");
  }
}

/* ==========================================================================
   Renderização da Grade e Cards
   ========================================================================== */

function gerarSvgCarroF1(numero, corPrimaria, corSecundaria) {
  return `
    <svg class="car-svg" viewBox="0 0 100 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="2" y="4" width="7" height="24" rx="2" fill="${corPrimaria}" stroke="#000000" stroke-width="1.5"/>
      <path d="M 6 12 L 18 20 L 18 25 L 6 20 Z" fill="${corPrimaria}" stroke="#000000" stroke-width="1.2"/>
      <rect x="1" y="2" width="14" height="4.5" rx="1.5" fill="${corPrimaria}" stroke="#000000" stroke-width="1.5"/>
      <path d="M 12 28 L 22 28 C 26 22, 32 16, 42 16 L 55 18 C 66 22, 78 28, 88 32 L 96 34 L 96 38 L 84 38 C 82 32, 72 32, 70 38 L 32 38 C 30 30, 16 30, 14 38 L 10 38 Z" fill="${corPrimaria}" stroke="#000000" stroke-width="1.8" />
      <ellipse cx="46" cy="24" rx="13" ry="8.5" fill="#ffffff" stroke="#000000" stroke-width="1.5"/>
      <text x="46" y="28" font-family="'Space Grotesk', Arial, sans-serif" font-weight="700" font-size="${String(numero).length > 1 ? "10.5" : "12"}" fill="#000000" text-anchor="middle">${numero}</text>
      <path d="M 40 16 L 46 8 L 52 16 Z" fill="${corSecundaria}" stroke="#000000" stroke-width="1"/>
      <path d="M 88 32 L 98 34 L 98 39 L 88 38 Z" fill="${corPrimaria}" stroke="#000000" stroke-width="1.2"/>
      <rect x="94" y="32" width="5" height="8" rx="1.5" fill="${corSecundaria}" stroke="#000000" stroke-width="1"/>
      <circle cx="23" cy="35" r="10" fill="#1e293b" stroke="#000000" stroke-width="2"/>
      <circle cx="23" cy="35" r="5" fill="#dfdece" stroke="#000000" stroke-width="1.5"/>
      <circle cx="76" cy="36" r="8" fill="#1e293b" stroke="#000000" stroke-width="2"/>
      <circle cx="76" cy="36" r="4" fill="#dfdece" stroke="#000000" stroke-width="1.5"/>
    </svg>
  `;
}

function construirGrade() {
  const tbody = document.getElementById("gridBody");
  tbody.innerHTML = "";
  gsapMotion.elementosCarrinho.clear();
  gsapMotion.etapasRenderizadas.clear();

  PROCESSOS.forEach((proc) => {
    const tr = document.createElement("tr");
    tr.className = "tr-process";
    tr.id = `row-proc-${proc.num}`;

    const cellsTd = COLUNAS_STEPS.map((stepNum) => {
      const extraClass = stepNum === 4 || stepNum === 17 ? "isgh-manual-cell" : "";
      return `<td class="td-cell ${extraClass}" id="cell-${proc.num}-${stepNum}"><div class="cell-stage-inner"></div></td>`;
    }).join("");

    tr.innerHTML = `
      <td class="td-process-label">
        <div class="process-label-content">
          <div class="process-num-box" style="background-color: ${proc.corBox};">${proc.num}</div>
          <div class="process-title-text">
            <span class="process-title-main">${escaparHtml(proc.titulo)}</span>
            <span class="process-title-nup">${proc.nup ? `NUP: ${escaparHtml(proc.nup)}` : "Atualização manual"}</span>
          </div>
        </div>
      </td>
      <td class="td-flow-split">
        <div class="flow-split-wrapper">
          <div class="flow-split-bottom" id="split-bottom-${proc.num}"></div>
        </div>
      </td>
      ${cellsTd}
    `;

    tbody.appendChild(tr);
  });
}

function obterOuCriarElementoCarrinho(proc) {
  let car = gsapMotion.elementosCarrinho.get(proc.num);
  if (car) return car;

  car = document.createElement("button");
  car.type = "button";
  car.className = "f1-car-wrapper";
  car.id = `car-${proc.num}`;
  car.dataset.flipId = `car-${proc.num}`;
  car.title = `Carrinho ${proc.num} (${proc.sigla}) — Clique para retornar ou avançar`;
  car.setAttribute("aria-label", `Retornar ou avançar carrinho ${proc.num} ${proc.sigla}`);
  car.innerHTML = gerarSvgCarroF1(proc.num, proc.corCarro, proc.corCarroSec);
  car.onclick = (e) => {
    e.stopPropagation();
    abrirControleRapido(proc.num);
  };

  vincularMicrointeracoesCarrinho(car);
  gsapMotion.elementosCarrinho.set(proc.num, car);
  return car;
}

function sincronizarSelecaoCarrinho() {
  gsapMotion.elementosCarrinho.forEach((carEl, num) => {
    carEl.classList.toggle("is-selected", carrinhoControleRapido === num);
  });
}

function atualizarPosicoesCarrinhos({ animar = true } = {}) {
  // 1. Leitura em lote: identifica carrinhos que mudaram de etapa e captura estado Flip
  const movimentos = [];
  PROCESSOS.forEach((proc) => {
    const etapaAnterior = gsapMotion.etapasRenderizadas.get(proc.num);
    if (etapaAnterior !== undefined && etapaAnterior !== proc.etapaAtual) {
      movimentos.push({
        proc,
        de: etapaAnterior,
        para: proc.etapaAtual,
        delta: proc.etapaAtual - etapaAnterior,
      });
    }
  });

  let flipState = null;
  if (animar && movimentos.length > 0 && podeAnimarFlip()) {
    const carrinhosMovidos = movimentos
      .map((m) => gsapMotion.elementosCarrinho.get(m.proc.num))
      .filter((el) => el && el.isConnected);

    if (carrinhosMovidos.length > 0) {
      gsap.killTweensOf(carrinhosMovidos);
      flipState = Flip.getState(carrinhosMovidos);
    }
  }

  // 2. Escrita em lote no DOM: atualiza trilhas, move nós reutilizados dos carrinhos e badges
  PROCESSOS.forEach((proc) => {
    COLUNAS_STEPS.forEach((stepNum) => {
      const cell = document.getElementById(`cell-${proc.num}-${stepNum}`);
      if (!cell) return;

      cell.classList.toggle("trail-visited", stepNum < proc.etapaAtual);
      cell.classList.toggle("current-active-cell", stepNum === proc.etapaAtual);

      const inner = cell.querySelector(".cell-stage-inner");
      if (inner && stepNum !== proc.etapaAtual) {
        const tagAntiga = inner.querySelector(".isgh-tag");
        if (tagAntiga) tagAntiga.remove();
      }
    });

    const targetCell = document.getElementById(`cell-${proc.num}-${proc.etapaAtual}`);
    if (targetCell) {
      const targetInner = targetCell.querySelector(".cell-stage-inner") || targetCell;
      const car = obterOuCriarElementoCarrinho(proc);

      if (car.parentElement !== targetInner) {
        targetInner.appendChild(car);
      }

      const tagExistente = targetInner.querySelector(".isgh-tag");
      if (proc.etapaAtual === 17) {
        if (!tagExistente) {
          const tag = document.createElement("div");
          tag.className = "isgh-tag";
          tag.textContent = "No ISGH";
          targetInner.appendChild(tag);
        }
      } else if (tagExistente) {
        tagExistente.remove();
      }
    }

    const splitBottom = document.getElementById(`split-bottom-${proc.num}`);
    if (splitBottom) {
      const corClass = ETAPAS_INFO[proc.etapaAtual]?.corClass || "";
      const unidadeCurta = proc.unidadeAtual.replace("SESA/", "");
      splitBottom.innerHTML = `<span class="stage-pill ${corClass}">Etapa ${proc.etapaAtual}:<br>${escaparHtml(unidadeCurta)}</span>`;
    }

    gsapMotion.etapasRenderizadas.set(proc.num, proc.etapaAtual);
  });

  sincronizarSelecaoCarrinho();

  // 3. Executa a transição fluida via Flip + timeline esportiva após as escritas
  if (animar && movimentos.length > 0) {
    animarMovimentacoesCarrinhos(movimentos, flipState);
  }

  return movimentos;
}

function construirCardsSituacao(movidosSet = null) {
  const container = document.getElementById("statusCardsContainer");
  container.innerHTML = "";

  PROCESSOS.forEach((proc) => {
    const isIsgh = proc.etapaAtual === 4 || proc.etapaAtual === 17;
    const foiMovido = Boolean(movidosSet && movidosSet.has(proc.num));
    let cardClass = "status-card";
    if (proc.statusNivel === "critical") cardClass += " critical";
    else if (proc.statusNivel === "warning") cardClass += " warning";
    if (isIsgh) cardClass += " isgh-active";
    if (foiMovido) cardClass += " is-just-moved";

    const timeClass = `status-card-time ${proc.statusNivel === "critical" ? "critical" : proc.statusNivel === "warning" ? "warning" : ""}`;
    const nomeEtapa = ETAPAS_INFO[proc.etapaAtual]?.nome || `Etapa ${proc.etapaAtual}`;
    const progresso = Math.max(
      0.05,
      gsapMotion.normalizarEtapa
        ? gsapMotion.normalizarEtapa(proc.etapaAtual)
        : proc.etapaAtual / COLUNAS_STEPS.length
    );

    const notaHtml = proc.ultimaNota
      ? `
        <div class="status-card-note">
          <strong>ISGH (E-mail):</strong> ${escaparHtml(proc.ultimaNota.texto)}
          ${proc.ultimaNota.protocolo || proc.ultimaNota.dataHora
            ? `<br><small>${escaparHtml([proc.ultimaNota.dataHora, proc.ultimaNota.protocolo].filter(Boolean).join(" • "))}</small>`
            : ""}
        </div>
      `
      : "";

    const acoesExtras = [
      proc.etapaAtual === 3
        ? `<button type="button" class="btn btn-secondary btn-sm" onclick="moverDireto(${proc.num}, 4, 'AVANCO_ISGH')">Enviar ISGH (4)</button>`
        : "",
      proc.etapaAtual === 4
        ? `<button type="button" class="btn btn-primary btn-sm" onclick="moverDireto(${proc.num}, 5, 'AVANCO_ISGH_RETORNO')">Concluído ➔ COCGE (5)</button>`
        : "",
      proc.etapaAtual === 17
        ? `<button type="button" class="btn btn-primary btn-sm" onclick="moverDireto(${proc.num}, 18, 'AVANCO_ISGH_RETORNO')">Concluído ➔ SEAFI (18)</button>`
        : "",
    ].join("");

    const textoSetorAnalise = isIsgh
      ? "Em análise para o ISGH"
      : `Setor em análise: ${proc.unidadeAtual}`;

    const card = document.createElement("article");
    card.className = cardClass;
    card.dataset.procNum = String(proc.num);
    card.innerHTML = `
      <div class="status-card-num" style="background-color: ${proc.corBox};">${proc.num}</div>
      <div class="status-card-info">
        <div class="status-card-header">
          <span class="status-card-title">${escaparHtml(proc.titulo)}</span>
          <span class="${timeClass}">${escaparHtml(proc.permanencia)}</span>
        </div>
        <div class="status-card-meta">
          ${proc.nup ? `NUP: <strong>${escaparHtml(proc.nup)}</strong>` : "<strong>Atualização manual</strong>"} • <strong>${escaparHtml(nomeEtapa)}</strong>
        </div>
        <div class="status-card-resp">
          ${escaparHtml(textoSetorAnalise)}
        </div>
        <div class="status-card-progress" aria-hidden="true">
          <div class="status-card-progress-fill" style="background-color: ${proc.corBox}; transform: scaleX(${progresso.toFixed(3)});"></div>
        </div>
        ${notaHtml}
        <div class="status-card-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="abrirModalMovimentoGenerico(${proc.num})">
            Movimentar
          </button>
          ${acoesExtras}
        </div>
      </div>
    `;

    container.appendChild(card);

    if (foiMovido && podeAnimar()) {
      const fill = card.querySelector(".status-card-progress-fill");
      gsap.fromTo(
        card,
        { scale: 0.985 },
        { scale: 1, duration: 0.34, ease: "power2.out", clearProps: "transform" }
      );
      if (fill) {
        gsap.fromTo(
          fill,
          { scaleX: Math.max(0.05, progresso - 0.08) },
          { scaleX: progresso, duration: 0.45, ease: "power2.out" }
        );
      }
      gsap.delayedCall(1.1, () => card.classList.remove("is-just-moved"));
    }
  });
}

function renderizarTudo({ animarCarrinhos = true } = {}) {
  const movimentos = atualizarPosicoesCarrinhos({ animar: animarCarrinhos });
  const movidosSet = movimentos.length > 0 ? new Set(movimentos.map((m) => m.proc.num)) : null;
  construirCardsSituacao(movidosSet);
  atualizarControleRapido();
}

/* ==========================================================================
   Controle Rápido do Carrinho (Retornar / Avançar em qualquer etapa)
   ========================================================================== */

function abrirControleRapido(procNum) {
  const bar = document.getElementById("carQuickBar");
  const jaEstavaAberto = Boolean(bar && bar.classList.contains("open"));
  const trocouCarrinho = carrinhoControleRapido !== procNum;

  carrinhoControleRapido = procNum;
  atualizarControleRapido();
  sincronizarSelecaoCarrinho();

  if (!bar) return;
  bar.classList.add("open");
  bar.setAttribute("aria-hidden", "false");

  if (!podeAnimar()) {
    if (gsapMotion.ativo) gsap.set(bar, { autoAlpha: 1, y: 0, scale: 1 });
    return;
  }

  if (gsapMotion.tlQuickBar) gsapMotion.tlQuickBar.kill();

  if (!jaEstavaAberto) {
    const botoes = bar.querySelectorAll(".car-quick-actions .btn");
    gsap.killTweensOf([bar, ...botoes]);
    const tl = gsap.timeline();
    tl.fromTo(
      bar,
      { y: 24, scale: 0.94, autoAlpha: 0 },
      { y: 0, scale: 1, autoAlpha: 1, duration: 0.34, ease: "back.out(1.35)" },
      0
    ).fromTo(
      botoes,
      { y: 8, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.24,
        stagger: 0.04,
        ease: "power2.out",
        clearProps: "transform,opacity",
      },
      0.08
    );
    gsapMotion.tlQuickBar = tl;
  } else if (trocouCarrinho) {
    const badge = document.getElementById("quickCarNum");
    const stage = document.getElementById("quickCarStage");
    gsap.fromTo(
      [badge, stage],
      { scale: 0.9, opacity: 0.6 },
      { scale: 1, opacity: 1, duration: 0.24, ease: "back.out(1.8)", clearProps: "transform,opacity" }
    );
  }
}

function atualizarControleRapido() {
  if (!carrinhoControleRapido) return;
  const proc = PROCESSOS.find((p) => p.num === carrinhoControleRapido);
  if (!proc) return;

  const numEl = document.getElementById("quickCarNum");
  const stageEl = document.getElementById("quickCarStage");
  const etapaAnteriorTexto = stageEl.textContent;

  numEl.textContent = proc.num;
  numEl.style.backgroundColor = proc.corBox;

  document.getElementById("quickCarTitle").textContent = proc.titulo;
  const nomeEtapa = ETAPAS_INFO[proc.etapaAtual]?.nome || `Etapa ${proc.etapaAtual}`;
  const novoTextoEtapa = `Atual: ${nomeEtapa}`;
  stageEl.textContent = novoTextoEtapa;

  if (podeAnimar() && etapaAnteriorTexto && etapaAnteriorTexto !== novoTextoEtapa) {
    gsap.fromTo(
      stageEl,
      { x: -6, opacity: 0.45 },
      { x: 0, opacity: 1, duration: 0.24, ease: "power2.out", clearProps: "transform,opacity" }
    );
  }

  const idx = COLUNAS_STEPS.indexOf(proc.etapaAtual);
  const btnRet = document.getElementById("btnQuickRetornar");
  const btnAv = document.getElementById("btnQuickAvancar");

  if (idx > 0) {
    const prevStep = COLUNAS_STEPS[idx - 1];
    btnRet.disabled = false;
    btnRet.textContent = `← Retornar (${prevStep})`;
  } else {
    btnRet.disabled = true;
    btnRet.textContent = "← Início";
  }

  if (idx >= 0 && idx < COLUNAS_STEPS.length - 1) {
    const nextStep = COLUNAS_STEPS[idx + 1];
    btnAv.disabled = false;
    btnAv.textContent = `Avançar (${nextStep}) →`;
  } else {
    btnAv.disabled = true;
    btnAv.textContent = "Fim →";
  }
}

function fecharControleRapido() {
  carrinhoControleRapido = null;
  sincronizarSelecaoCarrinho();

  const bar = document.getElementById("carQuickBar");
  if (!bar) return;

  bar.setAttribute("aria-hidden", "true");

  if (!podeAnimar() || !bar.classList.contains("open")) {
    bar.classList.remove("open");
    if (gsapMotion.ativo) gsap.set(bar, { autoAlpha: 0 });
    return;
  }

  if (gsapMotion.tlQuickBar) gsapMotion.tlQuickBar.kill();
  gsap.killTweensOf(bar);
  gsapMotion.tlQuickBar = gsap.to(bar, {
    y: 16,
    scale: 0.96,
    autoAlpha: 0,
    duration: 0.20,
    ease: "power2.in",
    onComplete: () => {
      bar.classList.remove("open");
    },
  });
}

async function moverPassoRapido(direcao) {
  if (!carrinhoControleRapido) return;
  const proc = PROCESSOS.find((p) => p.num === carrinhoControleRapido);
  if (!proc) return;

  const novaEtapa = direcao < 0 ? obterEtapaAnterior(proc.etapaAtual) : obterProximaEtapa(proc.etapaAtual);
  if (novaEtapa === proc.etapaAtual) return;

  const tipoMov = direcao < 0 ? "RETORNO" : "AVANCO";
  await moverDireto(proc.num, novaEtapa, tipoMov);
}

function abrirModalDoControleRapido() {
  const num = carrinhoControleRapido;
  fecharControleRapido();
  if (num) abrirModalMovimentoGenerico(num);
}

/* ==========================================================================
   Modal de Movimentação (Unificado: Retorno, Avanço e Atalhos ISGH)
   ========================================================================== */

const SVG_CHECK_ICON = `
  <svg class="cselect-check" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M4.5 10.5L8.2 14.2L15.5 6.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

function fecharTodosCustomSelects(excetoId = null) {
  document.querySelectorAll(".cselect.is-open").forEach((el) => {
    if (excetoId && el.id === excetoId) return;
    el.classList.remove("is-open");
    const menu = el.querySelector(".cselect-menu");
    if (menu && gsapMotion.ativo) {
      gsap.killTweensOf(menu);
      gsap.set(menu, { clearProps: "transform,opacity,visibility" });
    }
    const trigger = el.querySelector(".cselect-trigger");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  });
}

function toggleCustomSelect(id) {
  const root = document.getElementById(id);
  if (!root || root.dataset.disabled === "true") return;

  const vaiAbrir = !root.classList.contains("is-open");
  fecharTodosCustomSelects(vaiAbrir ? id : null);

  root.classList.toggle("is-open", vaiAbrir);
  const trigger = root.querySelector(".cselect-trigger");
  if (trigger) trigger.setAttribute("aria-expanded", String(vaiAbrir));

  const menu = root.querySelector(".cselect-menu");
  if (vaiAbrir) {
    if (menu && podeAnimar()) {
      gsap.killTweensOf(menu);
      gsap.fromTo(
        menu,
        { y: -8, scale: 0.97, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 0.22, ease: "power2.out" }
      );
    }
    const selecionado = root.querySelector(".cselect-option.is-selected");
    if (selecionado) {
      selecionado.scrollIntoView({ block: "nearest" });
    }
  } else if (menu && gsapMotion.ativo) {
    gsap.killTweensOf(menu);
    gsap.set(menu, { clearProps: "transform,opacity,visibility" });
  }
}

function renderizarConteudoProcessoSelect(p) {
  return `
    <span class="cselect-car-badge" style="background-color: ${escaparHtml(p.corBox)};">${p.num}</span>
    <span class="cselect-proc-info">
      <span class="cselect-proc-sigla">${escaparHtml(p.sigla)}</span>
      <span class="cselect-stage-pill">Etapa ${p.etapaAtual}</span>
      <span class="cselect-proc-nup">${p.nup ? escaparHtml(p.nup) : "Manual"}</span>
    </span>
  `;
}

function renderizarConteudoEtapaSelect(etapaDestino, etapaAtual) {
  const isRetorno = etapaDestino < etapaAtual;
  const badgeClass = isRetorno ? "is-return" : "is-advance";
  const badgeTexto = isRetorno ? "↩ Retornar" : "➔ Avançar";
  return `
    <span class="cselect-dir-pill ${badgeClass}">${badgeTexto}</span>
    <span class="cselect-etapa-nome">${escaparHtml(ETAPAS_INFO[etapaDestino].nome)}</span>
  `;
}

function selecionarProcessoCustom(procNum) {
  const proc = PROCESSOS.find((p) => p.num === procNum);
  if (!proc) return;

  document.getElementById("selectProcesso").value = String(proc.num);
  document.getElementById("cselectProcessoValue").innerHTML = renderizarConteudoProcessoSelect(proc);

  document.querySelectorAll("#cselectProcessoMenu .cselect-option").forEach((btn) => {
    const ativo = Number(btn.dataset.value) === proc.num;
    btn.classList.toggle("is-selected", ativo);
    btn.setAttribute("aria-selected", String(ativo));
  });

  fecharTodosCustomSelects();
  aoTrocarProcessoModal();
}

function selecionarEtapaCustom(etapaDestino, etapaAtual) {
  if (!ETAPAS_INFO[etapaDestino]) return;

  document.getElementById("selectEtapaDestino").value = String(etapaDestino);
  document.getElementById("cselectEtapaDestinoValue").innerHTML = renderizarConteudoEtapaSelect(
    etapaDestino,
    etapaAtual
  );

  document.querySelectorAll("#cselectEtapaDestinoMenu .cselect-option").forEach((btn) => {
    const ativo = Number(btn.dataset.value) === etapaDestino;
    btn.classList.toggle("is-selected", ativo);
    btn.setAttribute("aria-selected", String(ativo));
  });

  fecharTodosCustomSelects();
}

function popularSelectProcessos(procNumSelecionado = null, travar = false) {
  const inputProc = document.getElementById("selectProcesso");
  const root = document.getElementById("cselectProcesso");
  const trigger = document.getElementById("cselectProcessoTrigger");
  const valueEl = document.getElementById("cselectProcessoValue");
  const menuEl = document.getElementById("cselectProcessoMenu");

  const selecionado =
    PROCESSOS.find((p) => p.num === procNumSelecionado) || PROCESSOS[0];

  inputProc.value = selecionado ? String(selecionado.num) : "";
  root.dataset.disabled = String(Boolean(travar));
  trigger.disabled = Boolean(travar);

  if (selecionado) {
    valueEl.innerHTML = renderizarConteudoProcessoSelect(selecionado);
  }

  menuEl.innerHTML = PROCESSOS.map((p) => {
    const isSel = selecionado && p.num === selecionado.num;
    return `
      <button
        type="button"
        class="cselect-option ${isSel ? "is-selected" : ""}"
        role="option"
        aria-selected="${isSel}"
        data-value="${p.num}"
        onclick="selecionarProcessoCustom(${p.num})"
      >
        <span class="cselect-option-main">${renderizarConteudoProcessoSelect(p)}</span>
        ${SVG_CHECK_ICON}
      </button>
    `;
  }).join("");
}

function popularSelectEtapas(etapaAtual, etapaSugerida = null, travar = false) {
  const inputDestino = document.getElementById("selectEtapaDestino");
  const root = document.getElementById("cselectEtapaDestino");
  const trigger = document.getElementById("cselectEtapaDestinoTrigger");
  const valueEl = document.getElementById("cselectEtapaDestinoValue");
  const menuEl = document.getElementById("cselectEtapaDestinoMenu");

  const opcoes = COLUNAS_STEPS.filter((s) => s !== etapaAtual);

  const destinoPadrao =
    etapaSugerida && etapaSugerida !== etapaAtual && opcoes.includes(etapaSugerida)
      ? etapaSugerida
      : opcoes.includes(obterEtapaAnterior(etapaAtual))
        ? obterEtapaAnterior(etapaAtual)
        : opcoes[0];

  inputDestino.value = destinoPadrao !== undefined ? String(destinoPadrao) : "";
  root.dataset.disabled = String(Boolean(travar));
  trigger.disabled = Boolean(travar);

  if (destinoPadrao !== undefined) {
    valueEl.innerHTML = renderizarConteudoEtapaSelect(destinoPadrao, etapaAtual);
  }

  menuEl.innerHTML = opcoes
    .map((s) => {
      const isSel = s === destinoPadrao;
      return `
        <button
          type="button"
          class="cselect-option ${isSel ? "is-selected" : ""}"
          role="option"
          aria-selected="${isSel}"
          data-value="${s}"
          onclick="selecionarEtapaCustom(${s}, ${etapaAtual})"
        >
          <span class="cselect-option-main">${renderizarConteudoEtapaSelect(s, etapaAtual)}</span>
          ${SVG_CHECK_ICON}
        </button>
      `;
    })
    .join("");
}

function aoTrocarProcessoModal() {
  const procNum = parseInt(document.getElementById("selectProcesso").value, 10);
  const proc = PROCESSOS.find((p) => p.num === procNum);
  if (!proc) return;

  if (modalState.etapaFixa) {
    popularSelectEtapas(proc.etapaAtual, modalState.etapaFixa, true);
  } else {
    popularSelectEtapas(proc.etapaAtual, obterEtapaAnterior(proc.etapaAtual), false);
  }
}

function abrirModalMovimento(procNum, etapaDestino, tipo) {
  const proc = PROCESSOS.find((p) => p.num === procNum);
  if (!proc) return;

  modalState.tipoMovimento = tipo;
  modalState.etapaFixa = etapaDestino;

  popularSelectProcessos(procNum, true);
  popularSelectEtapas(proc.etapaAtual, etapaDestino, true);

  const kicker = document.getElementById("movimentoModalKicker");
  const titulo = document.getElementById("movimentoModalTitulo");
  const note = document.getElementById("movimentoModalNote");
  const textJust = document.getElementById("inputJustificativa");
  const inputProt = document.getElementById("inputProtocolo");
  const hoje = new Date().toLocaleDateString("pt-BR");

  if (tipo === "RETORNO_ISGH_5_4") {
    kicker.textContent = "Retorno Rápido • 5 ➔ 4";
    titulo.textContent = `Devolver ${proc.sigla} ao ISGH`;
    note.textContent = "Devolução da COCGE para o ISGH via e-mail para correção ou complementação de documentos.";
    textJust.value = "Documentação devolvida pela COCGE ao ISGH via e-mail para retificação e complementação.";
    inputProt.value = `E-mail de devolução ao ISGH em ${hoje}`;
  } else if (tipo === "RETORNO_ISGH_18_17") {
    kicker.textContent = "Retorno Rápido • 18 ➔ 17";
    titulo.textContent = `Devolver ${proc.sigla} ao ISGH`;
    note.textContent = "Devolução da SEAFI para reanálise do ISGH via e-mail.";
    textJust.value = "Processo retornado da SEAFI para reanálise e manifestação do ISGH.";
    inputProt.value = `Despacho / E-mail SEAFI-ISGH em ${hoje}`;
  } else if (tipo === "AVANCO_ISGH") {
    kicker.textContent = "Envio Manual • Etapa 4";
    titulo.textContent = `Enviar ${proc.sigla} ao ISGH`;
    note.textContent = "Registre a solicitação de documentação complementar enviada ao ISGH por e-mail.";
    textJust.value = "Solicitada documentação complementar ao ISGH via e-mail institucional. Aguardando retorno.";
    inputProt.value = `E-mail enviado ao ISGH em ${hoje}`;
  } else if (tipo === "AVANCO_ISGH_RETORNO") {
    kicker.textContent = `Retorno Recebido • Etapa ${etapaDestino}`;
    titulo.textContent = `Avançar ${proc.sigla} na Esteira`;
    note.textContent = `Confirme o recebimento dos documentos do ISGH para avançar para ${ETAPAS_INFO[etapaDestino].nome}.`;
    textJust.value = "Documentação recebida do ISGH por e-mail; processo devolvido à esteira interna.";
    inputProt.value = `E-mail ISGH recebido em ${hoje}`;
  } else {
    kicker.textContent = "Movimentação";
    titulo.textContent = `Movimentar ${proc.sigla}`;
    note.textContent = "Confirme a etapa de destino e informe a justificativa.";
    textJust.value = "Movimentação registrada para continuidade da tramitação.";
    inputProt.value = `Registro em ${hoje}`;
  }

  animarAbrirModal("movimentoModal");
}

function abrirModalMovimentoGenerico(procNum = null) {
  const procInicial = procNum ? PROCESSOS.find((p) => p.num === procNum) : PROCESSOS[0];
  if (!procInicial) return;

  modalState.tipoMovimento = "MANUAL";
  modalState.etapaFixa = null;

  popularSelectProcessos(procInicial.num, false);
  popularSelectEtapas(procInicial.etapaAtual, obterEtapaAnterior(procInicial.etapaAtual), false);

  document.getElementById("movimentoModalKicker").textContent = "Controle da Esteira";
  document.getElementById("movimentoModalTitulo").textContent = "Movimentar Carrinho";
  document.getElementById("movimentoModalNote").textContent =
    "Selecione o processo e a nova etapa (retorno ou avanço). A movimentação ficará salva no histórico.";
  document.getElementById("inputJustificativa").value = "";
  document.getElementById("inputProtocolo").value = "";

  animarAbrirModal("movimentoModal");
}

function fecharModalMovimento() {
  fecharTodosCustomSelects();
  animarFecharModal("movimentoModal");
}

async function confirmarMovimentacao() {
  const procNum = parseInt(document.getElementById("selectProcesso").value, 10);
  const novaEtapa = parseInt(document.getElementById("selectEtapaDestino").value, 10);
  const just = document.getElementById("inputJustificativa").value.trim();
  const prot = document.getElementById("inputProtocolo").value.trim();

  const proc = PROCESSOS.find((p) => p.num === procNum);
  if (!proc) return;

  let tipo = modalState.tipoMovimento;
  if (tipo === "MANUAL") {
    tipo = novaEtapa < proc.etapaAtual ? "RETORNO" : "AVANCO";
  }

  try {
    await registrarMovimentacao(proc, novaEtapa, tipo, just, prot);
    fecharModalMovimento();
    mostrarToast(`Carrinho ${proc.num} (${proc.sigla}) movido para ${ETAPAS_INFO[novaEtapa].nome}.`, "success");
  } catch (err) {
    mostrarToast(err.message || "Erro ao registrar movimentação.", "error");
  }
}

/* ==========================================================================
   Modal de Histórico
   ========================================================================== */

async function abrirHistoricoModal() {
  const tbody = document.getElementById("historyTableBody");
  tbody.innerHTML = "<tr><td colspan='5' style='text-align:center; padding: 20px;'>Carregando histórico...</td></tr>";
  animarAbrirModal("historicoModal");

  let lista = [];
  if (servidorAtivo) {
    try {
      const resp = await fetch("/api/historico", { cache: "no-store" });
      if (resp.ok) lista = await resp.json();
    } catch {
      lista = historicoLocal;
    }
  } else if (nuvemAtiva) {
    try {
      lista = await carregarHistoricoNuvem();
    } catch {
      lista = historicoLocal;
    }
  } else {
    lista = historicoLocal;
  }

  if (!lista || lista.length === 0) {
    tbody.innerHTML =
      "<tr><td colspan='5' style='text-align:center; color: var(--color-text-muted-dark); padding: 24px;'>Nenhuma movimentação registrada até o momento.</td></tr>";
    return;
  }

  tbody.innerHTML = lista
    .map((h) => {
      const tipo = h.tipo_movimento || "MANUAL";
      const rotulo = ROTULOS_TIPO_MOVIMENTO[tipo] || "Movimentação";
      const isRetorno = tipo.includes("RETORNO");
      const sigla = h.sigla ? ` (${escaparHtml(h.sigla)})` : "";

      return `
        <tr>
          <td style="white-space:nowrap;">${escaparHtml(h.data_hora)}</td>
          <td><strong>#${escaparHtml(h.processo_numero)}${sigla}</strong></td>
          <td style="white-space:nowrap;">Etapa ${escaparHtml(h.etapa_origem ?? "-")} ➔ <strong>Etapa ${escaparHtml(h.etapa_destino)}</strong></td>
          <td><span class="history-badge ${isRetorno ? "is-return" : ""}">${escaparHtml(rotulo)}</span></td>
          <td>
            ${h.justificativa ? escaparHtml(h.justificativa) : "<span style='color: var(--color-text-muted-dark);'>—</span>"}
            ${h.protocolo ? `<br><small style="color: var(--color-text-muted-dark);">${escaparHtml(h.protocolo)}</small>` : ""}
          </td>
        </tr>
      `;
    })
    .join("");

  if (podeAnimar()) {
    // Limita o stagger às primeiras 20 linhas visíveis para manter 60fps em históricos longos
    const linhasVisiveis = gsap.utils.toArray("tr", tbody).slice(0, 20);
    if (linhasVisiveis.length > 0) {
      gsap.from(linhasVisiveis, {
        x: -10,
        opacity: 0,
        duration: 0.28,
        stagger: 0.025,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }
  }
}

function fecharHistoricoModal() {
  animarFecharModal("historicoModal");
}

/* ==========================================================================
   Consulta ao SUITE (sob demanda ao clicar no botão)
   ========================================================================== */

const SUITE_API_URL = "https://suite.prod.papel-zero.suite.ce.gov.br";
const ETAPAS_MANUAIS_ISGH = new Set([4, 17]);

function extrairChaveSetorSuite(statusTexto) {
  const t = String(statusTexto || "").toLowerCase();
  // Casa Civil: no SUITE aparece como "CC" (ex.: "CC", "CC/COJUR", "CC/GAB"), "Casa Civil" ou "CASACIV".
  // Verificada primeiro para evitar que setores internos da Casa Civil caiam em setores da SESA.
  if (
    t.includes("casa civil") ||
    t.includes("casaciv") ||
    /(^|[\/\s\-()])cc([\/\s\-()]|$)/.test(t)
  ) {
    return "CASA_CIVIL";
  }
  // Superintendência Regional (ex.: SESA/SEADE/SRFOR): o último segmento do caminho
  // define o setor real. Sem isso, o "SEADE" do caminho fazia o carrinho voltar à coluna 2.
  // Regionais: SRFOR, SRNOR, SRCEN, SRLES, SRSUL
  if (/(^|[\/\s])(srfor|srnor|srcen|srles|srsul)(\s|\/|$)/.test(t) || /\/\s*superintend[^\/]*\s*$/.test(t)) return "SUPERINTENDENCIA";
  if (t.includes("cocge")) return "COCGE";
  if (t.includes("cogeo")) return "COGEO";
  if (t.includes("cogco")) return "COGCO";
  if (t.includes("celac") || t.includes("cojur") || t.includes("spjur") || t.includes("proger") || t.includes("jurid")) return "SPJUR";
  if (t.includes("seafi")) return "SEAFI";
  if (t.includes("sepgi")) return "SEPGI";
  if (t.includes("seade")) return "SEADE";
  if (t.includes("superintend") || t.includes("gabsec")) return "SUPERINTENDENCIA";
  return null;
}

function extrairHistoricoSetoresSuite(history) {
  if (!Array.isArray(history)) return [];
  const setores = [];
  for (const entry of history) {
    const s = extrairChaveSetorSuite(entry && entry.status);
    if (s && (setores.length === 0 || setores[setores.length - 1] !== s)) {
      setores.push(s);
    }
  }
  return setores;
}

function resolverEtapaSuite(history, etapaAtual) {
  const atual = Number(etapaAtual) || 1;
  const setores = extrairHistoricoSetoresSuite(history);

  if (setores.length === 0) {
    return { etapa: atual, unidade: obterUnidadePorEtapa(atual), preservadoIsgh: false };
  }

  const atualSuite = setores[0];
  const anteriorSuite = setores.length > 1 ? setores[1] : null;

  // -------------------------------------------------------------
  // REGRA EXPLÍCITA: Casa Civil (CC) -> Etapa 21
  // -------------------------------------------------------------
  // Independente do carrinho e do setor anterior (após sair da SEAFI ou de
  // qualquer outro setor), ao constar "CC" / Casa Civil no SUITE -> Etapa 21.
  if (atualSuite === "CASA_CIVIL") {
    return { etapa: 21, unidade: obterUnidadePorEtapa(21), preservadoIsgh: false };
  }

  // -------------------------------------------------------------
  // REGRA ESPECIAL: Retenção manual do ISGH (Etapa 4 e Etapa 17)
  // -------------------------------------------------------------
  // Se o carrinho está no ISGH (etapa 4 ou 17) e no Suite o processo
  // continua na COCGE, ele DEVE permanecer no ISGH.
  // Só avança se o Suite indicar que já foi para outro setor.
  if (atual === 4) {
    if (atualSuite === "COCGE") {
      return { etapa: 4, unidade: obterUnidadePorEtapa(4), preservadoIsgh: true };
    }
  }

  if (atual === 17) {
    if (atualSuite === "COCGE") {
      return { etapa: 17, unidade: obterUnidadePorEtapa(17), preservadoIsgh: true };
    }
  }

  // -------------------------------------------------------------
  // RESOLUÇÃO CRUZADA DETERMINÍSTICA (SETOR ATUAL + ANTERIOR + ETAPA ATUAL)
  // -------------------------------------------------------------
  switch (atualSuite) {
    case "COCGE":
      // A COCGE aparece nas etapas 3, 5, 7, 9, 13 e 16.
      // 1. Regra explícita: Se o setor anterior no Suite foi a SEAFI -> Etapa 13!
      if (anteriorSuite === "SEAFI") {
        return { etapa: 13, unidade: obterUnidadePorEtapa(13), preservadoIsgh: false };
      }

      // 2. Se veio da SPJUR (etapa 15) para a COCGE -> Etapa 16!
      if (anteriorSuite === "SPJUR") {
        return { etapa: 16, unidade: obterUnidadePorEtapa(16), preservadoIsgh: false };
      }

      // 3. Se veio da COGEO (etapa 6) para a COCGE -> Etapa 7!
      if (anteriorSuite === "COGEO") {
        return { etapa: 7, unidade: obterUnidadePorEtapa(7), preservadoIsgh: false };
      }

      // 4. Se veio da Superintendência (etapa 8) para a COCGE -> Etapa 9!
      if (anteriorSuite === "SUPERINTENDENCIA") {
        return { etapa: 9, unidade: obterUnidadePorEtapa(9), preservadoIsgh: false };
      }

      // 5. Se veio da COGCO (etapa 10) retornando para a COCGE -> Etapa 9!
      if (anteriorSuite === "COGCO") {
        return { etapa: 9, unidade: obterUnidadePorEtapa(9), preservadoIsgh: false };
      }

      // 6. Se veio da SEADE (início do fluxo, etapa 2) ou sem histórico anterior:
      if (anteriorSuite === "SEADE" || !anteriorSuite) {
        // Se o carrinho já foi movido para a Etapa 5 (após ISGH), mantém na 5
        if (atual === 5) {
          return { etapa: 5, unidade: obterUnidadePorEtapa(5), preservadoIsgh: false };
        }
        // Se já está na Etapa 4 (ISGH), preserva na 4
        if (atual === 4) {
          return { etapa: 4, unidade: obterUnidadePorEtapa(4), preservadoIsgh: true };
        }
        return { etapa: 3, unidade: obterUnidadePorEtapa(3), preservadoIsgh: false };
      }

      // Se já está em uma das etapas da COCGE válidas, mantém na posição atual
      if ([3, 5, 7, 9, 13, 16].includes(atual)) {
        return { etapa: atual, unidade: obterUnidadePorEtapa(atual), preservadoIsgh: false };
      }

      return { etapa: 3, unidade: obterUnidadePorEtapa(3), preservadoIsgh: false };

    case "SPJUR": {
      // A SPJUR aparece nas etapas 11, 15 e 20 (inclui COJUR / CELAC / SPJUR).
      // Regra explícita: Se o carrinho já está na Etapa 15 e no Suite aparece na COJUR/SPJUR, mantém na Etapa 15!
      if (atual === 15) {
        return { etapa: 15, unidade: obterUnidadePorEtapa(15), preservadoIsgh: false };
      }

      // Regra explícita: Para confirmar SPJUR na etapa 15, valida se o setor anterior no Suite era a SEPGI (etapa 14)!
      if (anteriorSuite === "SEPGI") {
        return { etapa: 15, unidade: obterUnidadePorEtapa(15), preservadoIsgh: false };
      }

      // Se veio da SEAFI (etapa 18) para a SPJUR -> Etapa 20!
      if (anteriorSuite === "SEAFI") {
        return { etapa: 20, unidade: obterUnidadePorEtapa(20), preservadoIsgh: false };
      }

      // Se veio da COGCO: se já passou pela SEAFI na 2ª fase (etapa 19) -> Etapa 20; senão (etapa 10) -> Etapa 11!
      if (anteriorSuite === "COGCO") {
        const passouPelaSeafi = setores.slice(1).includes("SEAFI");
        const aposSegundaFase =
          atual >= 18 ||
          setores.slice(2).includes("SEAFI") ||
          (passouPelaSeafi && setores.slice(1).includes("SEPGI"));
        if (passouPelaSeafi && aposSegundaFase) {
          return { etapa: 20, unidade: obterUnidadePorEtapa(20), preservadoIsgh: false };
        }
        return { etapa: 11, unidade: obterUnidadePorEtapa(11), preservadoIsgh: false };
      }

      // Fallbacks contextuais pelo posicionamento na esteira:
      if (atual >= 18) {
        return { etapa: 20, unidade: obterUnidadePorEtapa(20), preservadoIsgh: false };
      }
      if (atual >= 14) {
        return { etapa: 15, unidade: obterUnidadePorEtapa(15), preservadoIsgh: false };
      }
      return { etapa: 11, unidade: obterUnidadePorEtapa(11), preservadoIsgh: false };
    }

    case "SEAFI":
      // A SEAFI aparece nas etapas 12 e 18.
      if (anteriorSuite === "COCGE" && atual >= 15) {
        return { etapa: 18, unidade: obterUnidadePorEtapa(18), preservadoIsgh: false };
      }
      if (atual >= 16) {
        return { etapa: 18, unidade: obterUnidadePorEtapa(18), preservadoIsgh: false };
      }
      return { etapa: 12, unidade: obterUnidadePorEtapa(12), preservadoIsgh: false };

    case "COGEO":
      return { etapa: 6, unidade: obterUnidadePorEtapa(6), preservadoIsgh: false };

    case "COGCO": {
      // A COGCO aparece nas etapas 10 e 19.
      // Regra explícita (independente do processo): o carrinho só pode ir para a Etapa 19 (COGCO)
      // quando tiver passado pela SEAFI.
      const passouPelaSeafi = setores.slice(1).includes("SEAFI");
      const veioDaSeafi = anteriorSuite === "SEAFI";
      const aposSegundaFase = veioDaSeafi || atual >= 18 || setores.slice(1).includes("SEPGI");
      if (passouPelaSeafi && aposSegundaFase) {
        return { etapa: 19, unidade: obterUnidadePorEtapa(19), preservadoIsgh: false };
      }
      return { etapa: 10, unidade: obterUnidadePorEtapa(10), preservadoIsgh: false };
    }

    case "SEPGI":
      return { etapa: 14, unidade: obterUnidadePorEtapa(14), preservadoIsgh: false };

    case "CASA_CIVIL":
      return { etapa: 21, unidade: obterUnidadePorEtapa(21), preservadoIsgh: false };

    case "SEADE":
      return { etapa: 2, unidade: obterUnidadePorEtapa(2), preservadoIsgh: false };

    case "SUPERINTENDENCIA":
      if (anteriorSuite === "COCGE" || atual >= 6) {
        return { etapa: 8, unidade: obterUnidadePorEtapa(8), preservadoIsgh: false };
      }
      return { etapa: 1, unidade: obterUnidadePorEtapa(1), preservadoIsgh: false };

    default:
      return { etapa: atual, unidade: obterUnidadePorEtapa(atual), preservadoIsgh: false };
  }
}

function formatarPermanenciaSuite(itemHistorico) {
  let diffMs = null;
  if (itemHistorico && typeof itemHistorico.permanency === "number" && itemHistorico.permanency > 0) {
    diffMs = itemHistorico.permanency;
  } else if (itemHistorico && itemHistorico.date) {
    const dt = new Date(itemHistorico.date);
    if (!Number.isNaN(dt.getTime())) {
      diffMs = Math.max(0, Date.now() - dt.getTime());
    }
  }
  if (diffMs === null) return null;

  const totalMin = Math.floor(diffMs / 60000);
  const dias = Math.floor(totalMin / (60 * 24));
  const horas = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;

  const diasStr = String(dias).padStart(2, "0");
  const horasStr = String(horas).padStart(2, "0");
  const minsStr = String(mins).padStart(2, "0");

  let nivel = "normal";
  if (dias >= 7) nivel = "critical";
  else if (dias >= 3) nivel = "warning";

  return {
    texto: `${diasStr} dias ${horasStr}h ${minsStr}m`,
    nivel,
  };
}

async function consultarProcessoNoSuite(proc) {
  const digits = String(proc.nup || "").replace(/\D/g, "");
  if (!digits) return null;

  const respBusca = await fetch(`${SUITE_API_URL}/process/search/filters`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json;charset=UTF-8",
    },
    body: JSON.stringify({
      nup: digits,
      page: 1,
      order_by: { date: "desc" },
      paginator_count: 5,
    }),
  });

  if (!respBusca.ok) throw new Error(`Busca HTTP ${respBusca.status}`);
  const dadosBusca = await respBusca.json();
  const resultados = dadosBusca && Array.isArray(dadosBusca.results) ? dadosBusca.results : [];
  if (resultados.length === 0) return null;

  const pid = resultados[0].id;
  const respHist = await fetch(`${SUITE_API_URL}/process/public-history/${pid}/`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!respHist.ok) throw new Error(`Histórico HTTP ${respHist.status}`);
  const dadosHist = await respHist.json();
  const history = dadosHist && Array.isArray(dadosHist.history) ? dadosHist.history : [];
  if (history.length === 0) return null;

  const ultimo = history[0];
  const { etapa, unidade, preservadoIsgh } = resolverEtapaSuite(history, proc.etapaAtual);
  const perm = formatarPermanenciaSuite(ultimo);

  return {
    etapa,
    unidade,
    preservadoIsgh,
    statusBruto: ultimo.status || "",
    permanencia: perm ? perm.texto : proc.permanencia,
    statusNivel: perm ? perm.nivel : proc.statusNivel,
  };
}

async function sincronizarSuiteDiretoNoNavegador() {
  let atualizados = 0;
  let preservados = 0;
  let manuais = 0;
  let falhas = 0;

  const tarefas = PROCESSOS.map(async (proc) => {
    if (!proc.nup || !String(proc.nup).trim()) {
      manuais += 1;
      return;
    }

    try {
      const info = await consultarProcessoNoSuite(proc);
      if (!info) {
        falhas += 1;
        return;
      }

      if (info.preservadoIsgh) {
        preservados += 1;
      }

      const etapaAnterior = proc.etapaAtual;
      proc.etapaAtual = info.etapa;
      proc.unidadeAtual = info.unidade;
      proc.permanencia = info.permanencia;
      proc.statusNivel = info.statusNivel;

      if (nuvemAtiva) {
        const agoraIso = new Date().toISOString();
        await fetch(`${firebaseBaseUrl}/painel/v2/processos/${proc.num}.json`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            num: proc.num,
            etapaAtual: proc.etapaAtual,
            unidadeAtual: proc.unidadeAtual,
            permanencia: proc.permanencia,
            statusNivel: proc.statusNivel,
            ultimaNota: proc.ultimaNota || null,
          }),
        });

        if (etapaAnterior !== info.etapa) {
          await fetch(`${firebaseBaseUrl}/painel/v2/historico.json`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              processo_numero: proc.num,
              sigla: proc.sigla,
              etapa_origem: etapaAnterior,
              etapa_destino: info.etapa,
              tipo_movimento: "SUITE",
              justificativa: info.statusBruto || "Atualizado via SUITE",
              protocolo: proc.nup,
              data_hora: new Date().toLocaleString("pt-BR"),
              criado_em: agoraIso,
            }),
          });
        }
      }

      atualizados += 1;
    } catch (err) {
      falhas += 1;
      console.warn(`[SUITE] Falha ao consultar ${proc.nup}:`, err);
    }
  });

  await Promise.all(tarefas);

  if (atualizados > 0) {
    const agoraIso = new Date().toISOString();
    const agoraTexto = formatarHorarioAtual();

    if (nuvemAtiva) {
      await fetch(`${firebaseBaseUrl}/painel/v2/meta.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ultimaAtualizacao: agoraIso,
          ultimaAtualizacaoTexto: agoraTexto,
        }),
      });
      ultimaAtualizacaoNuvem = agoraIso;
    }

    try {
      const dados = PROCESSOS.map((p) => ({
        num: p.num,
        etapaAtual: p.etapaAtual,
        ultimaNota: p.ultimaNota,
      }));
      localStorage.setItem("sesa_aditivos_estado_v3", JSON.stringify(dados));
    } catch {
      // Ignora erro de storage local
    }

    atualizarHorarioSync(agoraTexto);
    renderizarTudo();
  }

  return { atualizados, preservados, manuais, falhas };
}

async function atualizarViaSuite() {
  const btn = document.getElementById("btnAtualizarSuite");
  const label = document.getElementById("labelAtualizar");

  btn.disabled = true;
  btn.classList.add("is-loading");
  label.textContent = "Consultando...";

  try {
    let resultado;
    if (servidorAtivo) {
      const resp = await fetch("/api/processos/atualizar-suite", { method: "POST" });
      if (!resp.ok) throw new Error("Falha ao consultar o SUITE.");
      resultado = await resp.json();
      await carregarProcessosDoServidor();
      atualizarHorarioSync(formatarHorarioAtual());
    } else {
      resultado = await sincronizarSuiteDiretoNoNavegador();
    }

    if (resultado.atualizados > 0 && resultado.falhas === 0) {
      mostrarToast(`SUITE consultado: ${resultado.atualizados} processo(s) atualizado(s).`, "success");
    } else if (resultado.atualizados > 0) {
      mostrarToast(
        `Consulta parcial: ${resultado.atualizados} atualizado(s), ${resultado.falhas} não respondeu(ram).`,
        "info"
      );
    } else if (resultado.preservados === PROCESSOS.length) {
      mostrarToast("Todos os processos estão em etapa manual do ISGH e foram preservados.", "info");
    } else {
      mostrarToast("Não foi possível obter resposta do SUITE no momento. Tente novamente em instantes.", "error");
    }
  } catch (err) {
    mostrarToast(err.message || "Erro ao consultar o SUITE.", "error");
  } finally {
    btn.disabled = false;
    btn.classList.remove("is-loading");
    label.textContent = "Consultar SUITE";
  }
}

/* ==========================================================================
   Exportação: Baixar Imagem do Painel
   ========================================================================== */

async function baixarImagemPainel() {
  const btn = document.getElementById("btnBaixarImagem");
  const label = document.getElementById("labelBaixarImagem");
  const painel = document.querySelector(".track-panel");
  const trackScroll = document.getElementById("trackScroll");
  const tabela = document.getElementById("gridTable");
  const alvo = painel || tabela;

  if (!alvo) {
    mostrarToast("Painel dos carrinhos não encontrado.", "error");
    return;
  }

  if (typeof html2canvas !== "function") {
    mostrarToast("Aguarde a biblioteca de imagem carregar...", "info");
    return;
  }

  const textoOriginal = label ? label.textContent : "Baixar Imagem";
  if (btn) {
    btn.disabled = true;
    btn.classList.add("is-loading");
  }
  if (label) label.textContent = "Gerando...";

  const scrollLeftAnterior = trackScroll ? trackScroll.scrollLeft : 0;
  const scrollTopAnterior = trackScroll ? trackScroll.scrollTop : 0;

  try {
    finalizarAnimacoesParaCaptura();
    if (trackScroll) {
      trackScroll.scrollLeft = 0;
      trackScroll.scrollTop = 0;
    }
    if (painel) painel.classList.add("is-capturing");

    const canvas = await html2canvas(alvo, {
      scale: 2,
      backgroundColor: "#dfdece",
      useCORS: true,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      windowWidth: Math.max((tabela ? tabela.scrollWidth : alvo.scrollWidth) + 80, 1800),
    });

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    const dataAtual = new Date();
    const dataStr = dataAtual.toISOString().slice(0, 10);
    const horaStr = dataAtual.toTimeString().slice(0, 5).replace(":", "h");
    link.download = `painel-aditivos-carrinhos-${dataStr}-${horaStr}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();

    mostrarToast("Imagem do painel baixada com sucesso!", "success");
  } catch (err) {
    console.error("Erro ao gerar imagem do painel:", err);
    mostrarToast("Não foi possível gerar a imagem do painel.", "error");
  } finally {
    if (painel) painel.classList.remove("is-capturing");
    if (trackScroll) {
      trackScroll.scrollLeft = scrollLeftAnterior;
      trackScroll.scrollTop = scrollTopAnterior;
    }
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("is-loading");
    }
    if (label) label.textContent = textoOriginal;
  }
}

/* ==========================================================================
   Eventos Globais e Inicialização
   ========================================================================== */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (document.querySelector(".cselect.is-open")) {
      fecharTodosCustomSelects();
      return;
    }
    fecharModalMovimento();
    fecharHistoricoModal();
    fecharControleRapido();
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".cselect")) {
    fecharTodosCustomSelects();
  }

  const bar = document.getElementById("carQuickBar");
  if (!bar || !bar.classList.contains("open")) return;
  if (!bar.contains(event.target) && !event.target.closest(".f1-car-wrapper")) {
    fecharControleRapido();
  }
});

["movimentoModal", "historicoModal"].forEach((id) => {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      if (id === "movimentoModal") fecharModalMovimento();
      else if (id === "historicoModal") fecharHistoricoModal();
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  inicializarMotorAnimacao();
  construirGrade();
  renderizarTudo({ animarCarrinhos: false });
  executarIntroTimeline();
  registrarMicrointeracoes();
  verificarSistema();
});
