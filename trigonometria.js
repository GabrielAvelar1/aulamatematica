// trigonometria.js — Gerador de questões de Razões Trigonométricas (sen, cos, tg) com respostas inteiras

(function () {
  const ROUND_SIZE = 10;
  const STORAGE_KEY = "entendendo_numeros_trig_v1";

  const ANGLE_TABLE = {
    30: { sen: "0,5", cos: "0,87", tg: "0,58" },
    45: { sen: "0,71", cos: "0,71", tg: "1" },
    60: { sen: "0,87", cos: "0,5", tg: "1,73" },
    37: { sen: "0,6", cos: "0,8", tg: "0,75" },
    53: { sen: "0,8", cos: "0,6", tg: "1,33" }
  };

  // Banco de questões exatas: todas dão resultado inteiro exato!
  // unknownRole: "opp" (CO), "adj" (CA) ou "hyp" (H)
  const BANK_LEVEL_1 = [
    // x no numerador (cateto): basta multiplicar
    { angle: 30, ratio: "sen", ratioVal: 0.5, ratioStr: "0,5", givenRole: "hyp", givenVal: 12, unknownRole: "opp", answer: 6 },
    { angle: 30, ratio: "sen", ratioVal: 0.5, ratioStr: "0,5", givenRole: "hyp", givenVal: 16, unknownRole: "opp", answer: 8 },
    { angle: 30, ratio: "sen", ratioVal: 0.5, ratioStr: "0,5", givenRole: "hyp", givenVal: 20, unknownRole: "opp", answer: 10 },
    { angle: 30, ratio: "sen", ratioVal: 0.5, ratioStr: "0,5", givenRole: "hyp", givenVal: 28, unknownRole: "opp", answer: 14 },
    { angle: 60, ratio: "cos", ratioVal: 0.5, ratioStr: "0,5", givenRole: "hyp", givenVal: 10, unknownRole: "adj", answer: 5 },
    { angle: 60, ratio: "cos", ratioVal: 0.5, ratioStr: "0,5", givenRole: "hyp", givenVal: 18, unknownRole: "adj", answer: 9 },
    { angle: 60, ratio: "cos", ratioVal: 0.5, ratioStr: "0,5", givenRole: "hyp", givenVal: 24, unknownRole: "adj", answer: 12 },
    { angle: 45, ratio: "tg", ratioVal: 1, ratioStr: "1", givenRole: "adj", givenVal: 7, unknownRole: "opp", answer: 7 },
    { angle: 45, ratio: "tg", ratioVal: 1, ratioStr: "1", givenRole: "adj", givenVal: 13, unknownRole: "opp", answer: 13 },
    { angle: 37, ratio: "sen", ratioVal: 0.6, ratioStr: "0,6", givenRole: "hyp", givenVal: 10, unknownRole: "opp", answer: 6 },
    { angle: 37, ratio: "sen", ratioVal: 0.6, ratioStr: "0,6", givenRole: "hyp", givenVal: 20, unknownRole: "opp", answer: 12 },
    { angle: 37, ratio: "cos", ratioVal: 0.8, ratioStr: "0,8", givenRole: "hyp", givenVal: 10, unknownRole: "adj", answer: 8 },
    { angle: 37, ratio: "cos", ratioVal: 0.8, ratioStr: "0,8", givenRole: "hyp", givenVal: 15, unknownRole: "adj", answer: 12 },
    { angle: 37, ratio: "tg", ratioVal: 0.75, ratioStr: "0,75", givenRole: "adj", givenVal: 8, unknownRole: "opp", answer: 6 },
    { angle: 37, ratio: "tg", ratioVal: 0.75, ratioStr: "0,75", givenRole: "adj", givenVal: 12, unknownRole: "opp", answer: 9 },
    { angle: 53, ratio: "sen", ratioVal: 0.8, ratioStr: "0,8", givenRole: "hyp", givenVal: 25, unknownRole: "opp", answer: 20 },
    { angle: 53, ratio: "cos", ratioVal: 0.6, ratioStr: "0,6", givenRole: "hyp", givenVal: 15, unknownRole: "adj", answer: 9 }
  ];

  const BANK_LEVEL_2 = [
    // Mistura x no denominador (hipotenusa ou cateto adjacente) e x no numerador
    { angle: 30, ratio: "sen", ratioVal: 0.5, ratioStr: "0,5", givenRole: "opp", givenVal: 7, unknownRole: "hyp", answer: 14 },
    { angle: 30, ratio: "sen", ratioVal: 0.5, ratioStr: "0,5", givenRole: "opp", givenVal: 11, unknownRole: "hyp", answer: 22 },
    { angle: 60, ratio: "cos", ratioVal: 0.5, ratioStr: "0,5", givenRole: "adj", givenVal: 8, unknownRole: "hyp", answer: 16 },
    { angle: 60, ratio: "cos", ratioVal: 0.5, ratioStr: "0,5", givenRole: "adj", givenVal: 15, unknownRole: "hyp", answer: 30 },
    { angle: 45, ratio: "tg", ratioVal: 1, ratioStr: "1", givenRole: "opp", givenVal: 14, unknownRole: "adj", answer: 14 },
    { angle: 37, ratio: "sen", ratioVal: 0.6, ratioStr: "0,6", givenRole: "opp", givenVal: 6, unknownRole: "hyp", answer: 10 },
    { angle: 37, ratio: "sen", ratioVal: 0.6, ratioStr: "0,6", givenRole: "opp", givenVal: 9, unknownRole: "hyp", answer: 15 },
    { angle: 37, ratio: "sen", ratioVal: 0.6, ratioStr: "0,6", givenRole: "opp", givenVal: 12, unknownRole: "hyp", answer: 20 },
    { angle: 37, ratio: "cos", ratioVal: 0.8, ratioStr: "0,8", givenRole: "adj", givenVal: 8, unknownRole: "hyp", answer: 10 },
    { angle: 37, ratio: "cos", ratioVal: 0.8, ratioStr: "0,8", givenRole: "adj", givenVal: 12, unknownRole: "hyp", answer: 15 },
    { angle: 37, ratio: "cos", ratioVal: 0.8, ratioStr: "0,8", givenRole: "adj", givenVal: 16, unknownRole: "hyp", answer: 20 },
    { angle: 37, ratio: "tg", ratioVal: 0.75, ratioStr: "0,75", givenRole: "opp", givenVal: 6, unknownRole: "adj", answer: 8 },
    { angle: 37, ratio: "tg", ratioVal: 0.75, ratioStr: "0,75", givenRole: "opp", givenVal: 9, unknownRole: "adj", answer: 12 },
    { angle: 53, ratio: "sen", ratioVal: 0.8, ratioStr: "0,8", givenRole: "opp", givenVal: 16, unknownRole: "hyp", answer: 20 },
    { angle: 53, ratio: "cos", ratioVal: 0.6, ratioStr: "0,6", givenRole: "adj", givenVal: 12, unknownRole: "hyp", answer: 20 },
    { angle: 37, ratio: "tg", ratioVal: 0.75, ratioStr: "0,75", givenRole: "adj", givenVal: 16, unknownRole: "opp", answer: 12 },
    { angle: 53, ratio: "sen", ratioVal: 0.8, ratioStr: "0,8", givenRole: "hyp", givenVal: 30, unknownRole: "opp", answer: 24 }
  ];

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function generateRound(level, count = ROUND_SIZE) {
    const pool = shuffle(level === 1 ? BANK_LEVEL_1 : BANK_LEVEL_2);
    return pool.slice(0, count).map((item) => ({
      ...item,
      flipRight: Math.random() < 0.5
    }));
  }

  // =========================================================================
  // DESENHO DO TRIÂNGULO RETÂNGULO COM ÂNGULO AGUDO (SVG)
  // =========================================================================
  function renderTrigTriangleSVG(problem) {
    const { angle, givenRole, givenVal, unknownRole, flipRight } = problem;

    // Ângulo reto na base (esquerda se !flipRight, direita se flipRight)
    // Ângulo agudo marcado na outra ponta da base!
    // Assim: cateto vertical = Oposto (opp), cateto horizontal = Adjacente (adj), diagonal = Hipotenusa (hyp).
    const w = 186;
    const h = 118;
    const padX = 62;
    const padY = 34;
    const svgW = w + padX * 2;
    const svgH = h + padY * 2 + 12;

    const rightX = flipRight ? padX + w : padX;
    const rightY = padY + h;
    const topX = rightX;
    const topY = padY;
    const acuteX = flipRight ? padX : padX + w;
    const acuteY = rightY;

    // Quadradinho do ângulo de 90°
    const sq = 16;
    const sqX = flipRight ? rightX - sq : rightX;
    const sqY = rightY - sq;

    // Arco do ângulo agudo
    const r = 30;
    const dx = topX - acuteX;
    const dy = topY - acuteY;
    const hypLen = Math.hypot(dx, dy);
    const arcEndX = acuteX + (dx / hypLen) * r;
    const arcEndY = acuteY + (dy / hypLen) * r;
    const arcStartX = flipRight ? acuteX + r : acuteX - r;
    const arcStartY = acuteY;
    const sweepFlag = flipRight ? 0 : 1;

    // Texto do ângulo dentro do triângulo
    const angleTextX = flipRight ? acuteX + 44 : acuteX - 44;
    const angleTextY = acuteY - 10;

    function sideText(role) {
      if (unknownRole === role) return "x";
      if (givenRole === role) return String(givenVal);
      return "";
    }

    function sideClass(role) {
      return unknownRole === role ? "tri-label tri-unknown" : "tri-label";
    }

    const oppText = sideText("opp");
    const adjText = sideText("adj");
    const hypText = sideText("hyp");

    const oppX = flipRight ? rightX + 24 : rightX - 24;
    const oppY = padY + h / 2 + 6;

    const adjX = padX + w / 2;
    const adjY = rightY + 26;

    const midHypX = (topX + acuteX) / 2;
    const midHypY = (topY + acuteY) / 2;
    const hypX = flipRight ? midHypX - 22 : midHypX + 22;
    const hypY = midHypY - 10;

    return `
      <svg class="triangle-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Triângulo retângulo com ângulo de ${angle} graus">
        <polygon
          points="${rightX},${rightY} ${topX},${topY} ${acuteX},${acuteY}"
          class="tri-fill"
        />
        <rect
          x="${sqX}" y="${sqY}" width="${sq}" height="${sq}"
          class="tri-right-angle"
        />
        <circle
          cx="${sqX + sq / 2}" cy="${sqY + sq / 2}" r="1.8"
          class="tri-right-dot"
        />
        <path
          d="M ${arcStartX} ${arcStartY} A ${r} ${r} 0 0 ${sweepFlag} ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}"
          class="tri-angle-arc"
        />
        <text x="${angleTextX}" y="${angleTextY}" text-anchor="middle" class="tri-angle-label">${angle}°</text>
        ${oppText ? `<text x="${oppX}" y="${oppY}" text-anchor="middle" class="${sideClass("opp")}">${oppText}</text>` : ""}
        ${adjText ? `<text x="${adjX}" y="${adjY}" text-anchor="middle" class="${sideClass("adj")}">${adjText}</text>` : ""}
        ${hypText ? `<text x="${hypX}" y="${hypY}" text-anchor="middle" class="${sideClass("hyp")}">${hypText}</text>` : ""}
      </svg>
    `;
  }

  // =========================================================================
  // ESTRATÉGIAS DE ENSINO ("NÃO CONSEGUI — ME ENSINA")
  // =========================================================================
  const ROLE_NAME = {
    opp: "Cateto Oposto (CO)",
    adj: "Cateto Adjacente (CA)",
    hyp: "Hipotenusa (H)"
  };

  const RATIO_FORMULA = {
    sen: { name: "Seno (sen)", num: "opp", den: "hyp", text: "CO / H" },
    cos: { name: "Cosseno (cos)", num: "adj", den: "hyp", text: "CA / H" },
    tg: { name: "Tangente (tg)", num: "opp", den: "adj", text: "CO / CA" }
  };

  function getMentalTip(ratioStr, xInNumerator, givenVal) {
    if (ratioStr === "0,5") {
      return xInNumerator
        ? `Multiplicar por 0,5 é o mesmo que pegar a metade! Metade de ${givenVal}:`
        : `Dividir por 0,5 é o mesmo que dobrar o número! O dobro de ${givenVal}:`;
    }
    if (ratioStr === "1") {
      return `Como a tangente de 45° é 1, os dois catetos são iguais!`;
    }
    if (ratioStr === "0,6") {
      return xInNumerator
        ? `Truque para × 0,6: faça ${givenVal} × 6 = ${givenVal * 6}, e depois divida por 10 (anda uma casa com a vírgula):`
        : `Para dividir por 0,6, multiplique os dois por 10 para sumir com a vírgula: ${givenVal * 10} ÷ 6 = ?`;
    }
    if (ratioStr === "0,8") {
      return xInNumerator
        ? `Truque para × 0,8: faça ${givenVal} × 8 = ${givenVal * 8}, e depois divida por 10:`
        : `Para dividir por 0,8, multiplique os dois por 10 para sumir com a vírgula: ${givenVal * 10} ÷ 8 = ?`;
    }
    if (ratioStr === "0,75") {
      return xInNumerator
        ? `Lembre que 0,75 = 3/4! Divida ${givenVal} por 4 (${givenVal / 4}) e multiplique por 3:`
        : `Lembre que 0,75 = 3/4! Para achar x, divida ${givenVal} por 3 (${givenVal / 3}) e multiplique por 4:`;
    }
    return `Faça a conta no caderno com calma:`;
  }

  function getStrategies(problem) {
    const { angle, ratio, ratioStr, givenRole, givenVal, unknownRole } = problem;
    const info = RATIO_FORMULA[ratio];
    const xInNumerator = unknownRole === info.num;
    const numTok = xInNumerator ? "x" : String(givenVal);
    const denTok = xInNumerator ? String(givenVal) : "x";

    // Dica 1: Como escolher entre sen, cos ou tg
    const tip1 = {
      title: "Como escolher entre sen, cos ou tg",
      summary: `Primeiro dê nome aos dois lados que aparecem no triângulo olhando para o ângulo de ${angle}°.`,
      steps: [
        {
          text: `Identifique o lado que vale ${givenVal}:`,
          math: `${givenVal} é ${ROLE_NAME[givenRole]}`
        },
        {
          text: `Identifique o lado que queremos descobrir (x):`,
          math: `x é ${ROLE_NAME[unknownRole]}`
        },
        {
          text: `Qual razão do SOH-CAH-TOA junta ${ROLE_NAME[info.num]} com ${ROLE_NAME[info.den]}?`,
          math: `${info.name}  →  ${ratio}(${angle}°) = ${info.text}`
        }
      ]
    };

    // Dica 2: Montar a conta e achar x passo a passo
    const steps2 = [
      {
        text: `Escreva a fórmula do ${info.name} com os lados do triângulo:`,
        math: `${ratio}(${angle}°) = ${numTok} / ${denTok}`
      },
      {
        text: `Troque ${ratio}(${angle}°) pelo valor dado no quadro (${ratioStr}):`,
        math: `${ratioStr} = ${numTok} / ${denTok}`
      }
    ];

    if (xInNumerator) {
      steps2.push({
        text: `O ${givenVal} está dividindo o x, então ele passa multiplicando:`,
        math: `x = ${givenVal} × ${ratioStr}`
      });
      steps2.push({
        text: getMentalTip(ratioStr, true, givenVal),
        math: `x = ?`
      });
    } else {
      steps2.push({
        text: `Multiplique cruzado para tirar o x de baixo da fração:`,
        math: `${ratioStr} · x = ${givenVal}`
      });
      steps2.push({
        text: `Agora passe o ${ratioStr} dividindo:`,
        math: `x = ${givenVal} ÷ ${ratioStr}`
      });
      steps2.push({
        text: getMentalTip(ratioStr, false, givenVal),
        math: `x = ?`
      });
    }

    const tip2 = {
      title: "Montar a conta e calcular x",
      summary: `Substitua o valor de ${ratio}(${angle}°) = ${ratioStr} e resolva a equação passo a passo no caderno.`,
      steps: steps2
    };

    return [tip1, tip2];
  }

  if (typeof window !== "undefined") {
    window.TrigEngine = { generateRound, getStrategies };
  }

  if (typeof document === "undefined") return;

  // =========================================================================
  // INTERFACE E FLUXO DA PÁGINA
  // =========================================================================
  const state = {
    level: 1,
    problems: [],
    currentIndex: 0,
    results: [],
    usedHelpOnCurrent: false,
    solvedCurrent: false,
    currentStrategies: [],
    activeStrategyIndex: 0
  };

  const screens = {
    intro: document.getElementById("screen-intro"),
    practice: document.getElementById("screen-practice"),
    summary: document.getElementById("screen-summary")
  };

  const levelCards = document.querySelectorAll("[data-trig-level]");
  const btnChangeLevel = document.getElementById("btn-change-level");

  const progressText = document.getElementById("progress-text");
  const levelPill = document.getElementById("level-pill");
  const progressBar = document.getElementById("progress-bar");
  const progressDots = document.getElementById("progress-dots");

  const triangleWrap = document.getElementById("triangle-wrap");
  const angleDataBox = document.getElementById("angle-data-box");
  const answerForm = document.getElementById("answer-form");
  const answerInput = document.getElementById("answer-input");
  const btnCheck = document.getElementById("btn-check");
  const feedbackBox = document.getElementById("feedback-box");

  const btnStuck = document.getElementById("btn-stuck");
  const btnShowAlt = document.getElementById("btn-show-alt");
  const btnNext = document.getElementById("btn-next");

  const helpPanel = document.getElementById("help-panel");
  const strategyTabs = document.getElementById("strategy-tabs");
  const strategyContent = document.getElementById("strategy-content");
  const btnRevealAnswer = document.getElementById("btn-reveal-answer");
  const revealedAnswer = document.getElementById("revealed-answer");

  const summarySubtitle = document.getElementById("summary-subtitle");
  const statSolo = document.getElementById("stat-solo");
  const statHelped = document.getElementById("stat-helped");
  const summaryMessage = document.getElementById("summary-message");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnSummaryIntro = document.getElementById("btn-summary-intro");

  function loadRounds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { 1: 0, 2: 0 };
    } catch {
      return { 1: 0, 2: 0 };
    }
  }

  function incrementRound(level) {
    const data = loadRounds();
    data[level] = (data[level] || 0) + 1;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
    renderIntroStats();
  }

  function renderIntroStats() {
    const data = loadRounds();
    [1, 2].forEach((lvl) => {
      const el = document.querySelector(`[data-trig-stat="${lvl}"]`);
      if (!el) return;
      const count = data[lvl] || 0;
      if (count === 0) el.textContent = "10 questões por rodada";
      else if (count === 1) el.textContent = "1 rodada concluída · 10 questões por rodada";
      else el.textContent = `${count} rodadas concluídas · 10 questões por rodada`;
    });
  }

  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      screens[key].classList.toggle("active", key === name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startLevel(level) {
    state.level = level;
    state.problems = generateRound(level, ROUND_SIZE);
    state.currentIndex = 0;
    state.results = Array(state.problems.length).fill(null);

    levelPill.textContent = level === 1 ? "Nível 1 · Catetos" : "Nível 2 · Catetos e Hipotenusa";
    showScreen("practice");
    renderProblem();
  }

  function renderProgress() {
    const total = state.problems.length;
    const current = state.currentIndex + 1;
    progressText.textContent = `Questão ${current} de ${total}`;
    const completedCount = state.results.filter(Boolean).length;
    const pct = Math.max(Math.round((completedCount / total) * 100), Math.round(((current - 1) / total) * 100));
    progressBar.style.width = `${Math.max(pct, 5)}%`;

    progressDots.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("div");
      dot.className = "dot";
      if (state.results[i] === "solo") dot.classList.add("solo");
      else if (state.results[i] === "helped") dot.classList.add("helped");
      else if (i === state.currentIndex) dot.classList.add("current");
      progressDots.appendChild(dot);
    }
  }

  function renderProblem() {
    const problem = state.problems[state.currentIndex];
    state.usedHelpOnCurrent = false;
    state.solvedCurrent = false;
    state.currentStrategies = getStrategies(problem);
    state.activeStrategyIndex = 0;

    renderProgress();
    triangleWrap.innerHTML = renderTrigTriangleSVG(problem);

    const tbl = ANGLE_TABLE[problem.angle];
    angleDataBox.innerHTML = `
      <span class="angle-data-title">Dados (${problem.angle}°):</span>
      <span class="angle-chip">sen ${problem.angle}° = <strong>${tbl.sen}</strong></span>
      <span class="angle-chip">cos ${problem.angle}° = <strong>${tbl.cos}</strong></span>
      <span class="angle-chip">tg ${problem.angle}° = <strong>${tbl.tg}</strong></span>
    `;

    answerInput.value = "";
    answerInput.disabled = false;
    btnCheck.disabled = false;

    feedbackBox.className = "feedback-box hidden";
    feedbackBox.textContent = "";

    btnStuck.classList.remove("hidden");
    btnShowAlt.classList.add("hidden");
    btnNext.classList.add("hidden");
    btnNext.textContent =
      state.currentIndex === state.problems.length - 1
        ? "Ver resumo da rodada →"
        : "Próxima questão →";

    helpPanel.classList.add("hidden");
    revealedAnswer.classList.add("hidden");
    revealedAnswer.textContent = "";
    btnRevealAnswer.classList.remove("hidden");

    answerInput.focus();
  }

  function showFeedback(type, message) {
    feedbackBox.className = `feedback-box ${type}`;
    feedbackBox.textContent = message;
  }

  function markSolved() {
    state.solvedCurrent = true;
    state.results[state.currentIndex] = state.usedHelpOnCurrent ? "helped" : "solo";

    answerInput.disabled = true;
    btnCheck.disabled = true;
    btnStuck.classList.add("hidden");
    btnNext.classList.remove("hidden");
    if (helpPanel.classList.contains("hidden") && state.currentStrategies.length > 0) {
      btnShowAlt.classList.remove("hidden");
    }
    renderProgress();
    btnNext.focus();
  }

  function handleCheck(e) {
    e.preventDefault();
    if (state.solvedCurrent) {
      goNext();
      return;
    }

    const raw = answerInput.value.trim();
    if (!raw) {
      showFeedback("info", "Digite o valor de x que você encontrou no caderno antes de conferir.");
      answerInput.focus();
      return;
    }

    const numeric = Number(raw.replace(",", "."));
    const problem = state.problems[state.currentIndex];

    if (Number.isNaN(numeric)) {
      showFeedback("error", "Digite apenas números na resposta.");
      answerInput.focus();
      return;
    }

    if (numeric === problem.answer) {
      if (state.usedHelpOnCurrent) {
        showFeedback("success", `Muito bem! x = ${problem.answer}. Você escolheu a razão certa e resolveu direitinho.`);
      } else {
        showFeedback("success", `Isso aí! x = ${problem.answer}. Acertou de primeira!`);
      }
      markSolved();
    } else {
      showFeedback(
        "error",
        'Ainda não é esse valor. Confira se escolheu a razão certa (sen, cos ou tg), ou clique em "Não consegui — me ensina".'
      );
      answerInput.select();
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openHelpPanel(asLearning) {
    if (asLearning && !state.solvedCurrent) {
      state.usedHelpOnCurrent = true;
      showFeedback(
        "info",
        "Sem problema! Veja abaixo como escolher a razão certa e montar a conta no caderno."
      );
    }

    renderStrategyTabs();
    renderActiveStrategy();
    helpPanel.classList.remove("hidden");

    if (state.solvedCurrent) {
      btnRevealAnswer.classList.add("hidden");
      const problem = state.problems[state.currentIndex];
      revealedAnswer.textContent = `Resultado: x = ${problem.answer}`;
      revealedAnswer.classList.remove("hidden");
    }

    helpPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderStrategyTabs() {
    strategyTabs.innerHTML = "";
    state.currentStrategies.forEach((strat, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = "strategy-tab" + (idx === state.activeStrategyIndex ? " active" : "");
      btn.setAttribute("aria-selected", idx === state.activeStrategyIndex ? "true" : "false");
      btn.textContent = `Passo ${idx + 1}: ${strat.title}`;
      btn.addEventListener("click", () => {
        state.activeStrategyIndex = idx;
        renderStrategyTabs();
        renderActiveStrategy();
      });
      strategyTabs.appendChild(btn);
    });
  }

  function renderActiveStrategy() {
    const strat = state.currentStrategies[state.activeStrategyIndex];
    if (!strat) return;

    const stepsHtml = strat.steps
      .map(
        (step, i) => `
        <li class="step-item">
          <span class="step-num">${i + 1}</span>
          <div class="step-body">
            <p class="step-text">${escapeHtml(step.text)}</p>
            <div class="step-math">${escapeHtml(step.math)}</div>
          </div>
        </li>
      `
      )
      .join("");

    strategyContent.innerHTML = `
      <p class="strategy-summary">${escapeHtml(strat.summary)}</p>
      <ol class="steps-list">${stepsHtml}</ol>
    `;
  }

  function revealFinalAnswer() {
    const problem = state.problems[state.currentIndex];
    btnRevealAnswer.classList.add("hidden");
    revealedAnswer.textContent = `Resposta final: x = ${problem.answer}`;
    revealedAnswer.classList.remove("hidden");

    if (!state.solvedCurrent) {
      state.usedHelpOnCurrent = true;
      answerInput.value = String(problem.answer);
      showFeedback("info", "Anote os passos no caderno para lembrar qual razão usar na próxima!");
      markSolved();
    }
  }

  function goNext() {
    if (state.currentIndex < state.problems.length - 1) {
      state.currentIndex++;
      renderProblem();
    } else {
      finishRound();
    }
  }

  function finishRound() {
    incrementRound(state.level);
    const solo = state.results.filter((r) => r === "solo").length;
    const helped = state.results.filter((r) => r === "helped").length;

    const lvlName = state.level === 1 ? "Nível 1 (Catetos)" : "Nível 2 (Catetos e Hipotenusa)";
    summarySubtitle.textContent = `Muito bem, Bruna! Você completou 10 questões de Razões Trigonométricas — ${lvlName}.`;
    statSolo.textContent = String(solo);
    statHelped.textContent = String(helped);

    if (solo === state.problems.length) {
      summaryMessage.textContent =
        "Excelente! Você acertou todas as 10 questões sozinha e já domina seno, cosseno e tangente!";
    } else if (solo >= 6) {
      summaryMessage.textContent =
        "Mandou muito bem! Você já está identificando CO, CA e H com segurança. Mais uma rodada vai deixar tudo ainda mais fácil.";
    } else {
      summaryMessage.textContent =
        "Ótimo treino! Identificar a razão certa fica muito mais fácil com a prática. Tente fazer mais 10 questões agora!";
    }

    showScreen("summary");
  }

  levelCards.forEach((card) => {
    card.addEventListener("click", () => startLevel(Number(card.dataset.trigLevel)));
  });

  btnChangeLevel.addEventListener("click", () => showScreen("intro"));
  btnSummaryIntro.addEventListener("click", () => showScreen("intro"));
  btnPlayAgain.addEventListener("click", () => startLevel(state.level));

  answerForm.addEventListener("submit", handleCheck);

  btnStuck.addEventListener("click", () => openHelpPanel(true));
  btnShowAlt.addEventListener("click", () => {
    btnShowAlt.classList.add("hidden");
    openHelpPanel(false);
  });
  btnRevealAnswer.addEventListener("click", revealFinalAnswer);
  btnNext.addEventListener("click", goNext);

  renderIntroStats();
})();
