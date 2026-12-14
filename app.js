// app.js — Fluxo das fases de 10 contas e interface interativa

(function () {
  const ROUND_SIZE = 10;
  const STORAGE_KEY = "entendendo_numeros_rounds_v1";

  const OP_META = {
    add: { name: "Adição", symbol: "+" },
    sub: { name: "Subtração", symbol: "−" },
    mul: { name: "Multiplicação", symbol: "×" },
    div: { name: "Divisão", symbol: "÷" }
  };

  const state = {
    level: 1,
    op: null,
    problems: [],
    currentIndex: 0,
    results: [], // "solo" | "helped" | null
    usedHelpOnCurrent: false,
    solvedCurrent: false,
    currentStrategies: [],
    activeStrategyIndex: 0
  };

  // DOM elements
  const screens = {
    home: document.getElementById("screen-home"),
    practice: document.getElementById("screen-practice"),
    summary: document.getElementById("screen-summary")
  };

  const btnHome = document.getElementById("btn-home");
  const btnBack = document.getElementById("btn-back");
  const topbarMeta = document.getElementById("topbar-meta");
  const phaseBadge = document.getElementById("phase-badge");

  const segButtons = document.querySelectorAll(".seg-btn");
  const phaseCards = document.querySelectorAll(".phase-card");

  const progressText = document.getElementById("progress-text");
  const levelPill = document.getElementById("level-pill");
  const progressBar = document.getElementById("progress-bar");
  const progressDots = document.getElementById("progress-dots");

  const problemExpression = document.getElementById("problem-expression");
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
  const btnSummaryHome = document.getElementById("btn-summary-home");

  // Storage helpers
  function loadRounds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { add: 0, sub: 0, mul: 0, div: 0 };
    } catch {
      return { add: 0, sub: 0, mul: 0, div: 0 };
    }
  }

  function incrementRound(op) {
    const data = loadRounds();
    data[op] = (data[op] || 0) + 1;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
    renderHomeStats();
  }

  function renderHomeStats() {
    const data = loadRounds();
    Object.keys(OP_META).forEach((op) => {
      const el = document.querySelector(`[data-stat="${op}"]`);
      if (!el) return;
      const count = data[op] || 0;
      if (count === 0) {
        el.textContent = "10 contas por rodada";
      } else if (count === 1) {
        el.textContent = "1 rodada concluída · 10 contas por rodada";
      } else {
        el.textContent = `${count} rodadas concluídas · 10 contas por rodada`;
      }
    });
  }

  // Navigation
  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      screens[key].classList.toggle("active", key === name);
    });
    topbarMeta.classList.toggle("hidden", name === "home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Start a 10-problem round
  function startPhase(op) {
    state.op = op;
    state.problems = window.MathStrategies.generateRound(op, state.level, ROUND_SIZE);
    state.currentIndex = 0;
    state.results = Array(state.problems.length).fill(null);

    phaseBadge.textContent = `${OP_META[op].name} (${OP_META[op].symbol})`;
    levelPill.textContent = state.level === 1 ? "Nível 1 · Começando" : "Nível 2 · Avançando";

    showScreen("practice");
    renderProblem();
  }

  function renderProgress() {
    const total = state.problems.length;
    const current = state.currentIndex + 1;
    progressText.textContent = `Conta ${current} de ${total}`;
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
    state.currentStrategies = window.MathStrategies.getStrategies(problem);
    state.activeStrategyIndex = 0;

    renderProgress();

    problemExpression.textContent = problem.expression;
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
        : "Próxima conta →";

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
    const outcome = state.usedHelpOnCurrent ? "helped" : "solo";
    state.results[state.currentIndex] = outcome;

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
      showFeedback("info", "Digite o resultado que você encontrou no caderno antes de conferir.");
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
        showFeedback("success", `Muito bem! ${problem.expression} = ${problem.answer}. Você acompanhou o passo a passo direitinho.`);
      } else {
        showFeedback("success", `Isso aí! ${problem.expression} = ${problem.answer}. Acertou de primeira!`);
      }
      markSolved();
    } else {
      showFeedback(
        "error",
        'Ainda não é esse valor. Revise a conta no caderno e tente de novo, ou clique em "Não consegui — me ensina" para ver jeitos mais fáceis.'
      );
      answerInput.select();
    }
  }

  function openHelpPanel(asLearning) {
    if (asLearning && !state.solvedCurrent) {
      state.usedHelpOnCurrent = true;
      showFeedback(
        "info",
        "Sem problema! Veja abaixo alguns jeitos de pensar nessa conta, escolha o mais fácil e tente terminar no caderno."
      );
    }

    renderStrategyTabs();
    renderActiveStrategy();
    helpPanel.classList.remove("hidden");

    if (state.solvedCurrent) {
      btnRevealAnswer.classList.add("hidden");
      const problem = state.problems[state.currentIndex];
      revealedAnswer.textContent = `Resultado: ${problem.expression} = ${problem.answer}`;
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
      btn.textContent = `Jeito ${idx + 1}: ${strat.title}`;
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
    if (!strat) {
      strategyContent.innerHTML = "<p>Tente separar o número em partes menores no caderno.</p>";
      return;
    }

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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function revealFinalAnswer() {
    const problem = state.problems[state.currentIndex];
    btnRevealAnswer.classList.add("hidden");
    revealedAnswer.textContent = `Resposta final: ${problem.expression} = ${problem.answer}`;
    revealedAnswer.classList.remove("hidden");

    if (!state.solvedCurrent) {
      state.usedHelpOnCurrent = true;
      answerInput.value = String(problem.answer);
      showFeedback("info", "Anote no caderno o jeito que você mais gostou para lembrar na próxima!");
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
    incrementRound(state.op);
    const solo = state.results.filter((r) => r === "solo").length;
    const helped = state.results.filter((r) => r === "helped").length;

    summarySubtitle.textContent = `Muito bem, Bruna! Você completou 10 contas de ${OP_META[state.op].name}.`;
    statSolo.textContent = String(solo);
    statHelped.textContent = String(helped);

    if (solo === state.problems.length) {
      summaryMessage.textContent =
        "Excelente! Você resolveu todas as 10 contas sozinha. Se quiser se desafiar, pode fazer outra rodada ou testar o Nível 2.";
    } else if (solo >= 6) {
      summaryMessage.textContent =
        "Mandou muito bem! Você já resolveu a maioria sozinha e aprendeu truques novos nas que travou. Fazer mais uma rodada vai deixar ainda mais natural.";
    } else {
      summaryMessage.textContent =
        "Ótimo treino! Usar a ajuda faz parte de aprender como os números funcionam. Agora que você já viu os truques, tente fazer mais 10 contas para fixar.";
    }

    showScreen("summary");
  }

  // Event listeners
  segButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.level = Number(btn.dataset.level);
      segButtons.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  phaseCards.forEach((card) => {
    card.addEventListener("click", () => startPhase(card.dataset.op));
  });

  btnHome.addEventListener("click", () => showScreen("home"));
  btnBack.addEventListener("click", () => showScreen("home"));
  btnSummaryHome.addEventListener("click", () => showScreen("home"));
  btnPlayAgain.addEventListener("click", () => startPhase(state.op));

  answerForm.addEventListener("submit", handleCheck);

  btnStuck.addEventListener("click", () => openHelpPanel(true));
  btnShowAlt.addEventListener("click", () => {
    btnShowAlt.classList.add("hidden");
    openHelpPanel(false);
  });
  btnRevealAnswer.addEventListener("click", revealFinalAnswer);
  btnNext.addEventListener("click", goNext);

  // Init
  renderHomeStats();
})();
