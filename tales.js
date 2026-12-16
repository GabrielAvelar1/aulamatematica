// tales.js — Gerador de questões de Teorema de Tales com respostas inteiras e passo a passo

(function () {
  const ROUND_SIZE = 10;
  const STORAGE_KEY = "entendendo_numeros_tales_v1";

  // Proporções exatas [a, b, c, d] onde a / b = c / d
  const PROPORTIONS_LEVEL_1 = [
    [2, 4, 3, 6],
    [3, 6, 4, 8],
    [3, 6, 5, 10],
    [4, 8, 5, 10],
    [4, 8, 6, 12],
    [2, 6, 3, 9],
    [2, 6, 5, 15],
    [3, 9, 4, 12],
    [4, 12, 5, 15],
    [5, 10, 7, 14],
    [5, 15, 4, 12],
    [2, 8, 3, 12],
    [3, 12, 5, 20],
    [6, 12, 8, 16],
    [7, 14, 9, 18]
  ];

  const PROPORTIONS_LEVEL_2 = [
    [4, 6, 6, 9],
    [6, 9, 8, 12],
    [4, 6, 10, 15],
    [6, 8, 9, 12],
    [6, 8, 12, 16],
    [8, 12, 10, 15],
    [9, 12, 12, 16],
    [10, 15, 12, 18],
    [4, 10, 6, 15],
    [6, 10, 9, 15],
    [8, 10, 12, 15],
    [6, 15, 8, 20],
    [12, 16, 15, 20],
    [12, 18, 14, 21],
    [15, 20, 18, 24]
  ];

  function gcd(x, y) {
    let a = Math.abs(x);
    let b = Math.abs(y);
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function generateRound(level, count = ROUND_SIZE) {
    const pool = shuffle(level === 1 ? PROPORTIONS_LEVEL_1 : PROPORTIONS_LEVEL_2);
    const chosen = pool.slice(0, count);

    return chosen.map(([a0, b0, c0, d0], idx) => {
      // Ocasionalmente inverte esquerda/direita ou cima/baixo mantendo a/b = c/d
      let a = a0, b = b0, c = c0, d = d0;
      if (Math.random() < 0.5) {
        [a, c] = [c, a];
        [b, d] = [d, b];
      }
      if (Math.random() < 0.4) {
        [a, b] = [b, a];
        [c, d] = [d, c];
      }

      const positions = level === 1 ? ["d", "c", "b", "d"] : ["a", "b", "c", "d"];
      const unknown = positions[idx % positions.length];
      const map = { a, b, c, d };

      return {
        a,
        b,
        c,
        d,
        unknown,
        answer: map[unknown]
      };
    });
  }

  // =========================================================================
  // DESENHO DO FEIXE DE PARALELAS CORTADO POR TRANSVERSAIS (SVG)
  // =========================================================================
  function renderTalesSVG(problem) {
    const { a, b, c, d, unknown } = problem;
    const lbl = {
      a: unknown === "a" ? "x" : String(a),
      b: unknown === "b" ? "x" : String(b),
      c: unknown === "c" ? "x" : String(c),
      d: unknown === "d" ? "x" : String(d)
    };
    const cls = (k) => (unknown === k ? "tri-label tri-unknown" : "tri-label");

    return `
      <svg class="tales-svg" viewBox="0 0 340 210" role="img" aria-label="Três retas paralelas r, s e t cortadas por duas transversais com segmentos ${lbl.a}, ${lbl.b} de um lado e ${lbl.c}, ${lbl.d} do outro">
        <!-- Retas paralelas r, s, t -->
        <line x1="24" y1="36" x2="302" y2="36" class="tales-parallel" />
        <line x1="24" y1="106" x2="302" y2="106" class="tales-parallel" />
        <line x1="24" y1="176" x2="302" y2="176" class="tales-parallel" />

        <text x="312" y="41" class="tales-line-name">r</text>
        <text x="312" y="111" class="tales-line-name">s</text>
        <text x="312" y="181" class="tales-line-name">t</text>

        <!-- Transversal esquerda -->
        <line x1="118" y1="14" x2="72" y2="198" class="tales-transversal" />
        <!-- Transversal direita -->
        <line x1="210" y1="14" x2="262" y2="198" class="tales-transversal" />

        <!-- Pontos de interseção -->
        <circle cx="112.5" cy="36" r="3.5" class="tales-dot" />
        <circle cx="95" cy="106" r="3.5" class="tales-dot" />
        <circle cx="77.5" cy="176" r="3.5" class="tales-dot" />

        <circle cx="216.2" cy="36" r="3.5" class="tales-dot" />
        <circle cx="236" cy="106" r="3.5" class="tales-dot" />
        <circle cx="255.8" cy="176" r="3.5" class="tales-dot" />

        <!-- Rótulos dos 4 segmentos -->
        <text x="80" y="76" text-anchor="middle" class="${cls("a")}">${lbl.a}</text>
        <text x="62" y="146" text-anchor="middle" class="${cls("b")}">${lbl.b}</text>
        <text x="252" y="76" text-anchor="middle" class="${cls("c")}">${lbl.c}</text>
        <text x="272" y="146" text-anchor="middle" class="${cls("d")}">${lbl.d}</text>
      </svg>
    `;
  }

  // =========================================================================
  // ESTRATÉGIAS DE ENSINO ("NÃO CONSEGUI — ME ENSINA")
  // =========================================================================
  function getStrategies(problem) {
    const { a, b, c, d, unknown } = problem;
    const strategies = [];

    const tokA = unknown === "a" ? "x" : String(a);
    const tokB = unknown === "b" ? "x" : String(b);
    const tokC = unknown === "c" ? "x" : String(c);
    const tokD = unknown === "d" ? "x" : String(d);

    // Dica 1: Multiplicação cruzada (sempre funciona!)
    let coef, num1, num2;
    if (unknown === "a") { coef = d; num1 = b; num2 = c; }
    else if (unknown === "b") { coef = c; num1 = a; num2 = d; }
    else if (unknown === "c") { coef = b; num1 = a; num2 = d; }
    else { coef = a; num1 = b; num2 = c; }

    const prod = num1 * num2;

    strategies.push({
      title: "Multiplicar cruzado (regra de três)",
      summary: `Monte a proporção colocando "em cima sobre embaixo" de cada lado, e depois multiplique em cruz (fazendo um X).`,
      steps: [
        {
          text: `Monte a igualdade entre os dois lados (mesma ordem nos dois):`,
          math: `${tokA} / ${tokB} = ${tokC} / ${tokD}`
        },
        {
          text: `Multiplique cruzado (${coef} com x, e ${num1} com ${num2}):`,
          math: `${coef} · x = ${num1} × ${num2}`
        },
        {
          text: `Faça a multiplicação do lado direito:`,
          math: `${coef} · x = ${prod}`
        },
        {
          text: `Agora passe o ${coef} dividindo para descobrir o x:`,
          math: `x = ${prod} ÷ ${coef} = ?`
        }
      ]
    });

    // Dica 2: Olhar o padrão de proporção (dobro/triplo ou simplificar a fração conhecida)
    // Caso 2A: Razão vertical inteira (b/a ou a/b inteiro)
    if ((unknown === "c" || unknown === "d") && (b % a === 0 || a % b === 0)) {
      if (b % a === 0) {
        const k = b / a;
        strategies.push({
          title: `Perceber o padrão (multiplicou por ${k})`,
          summary: `Olhe primeiro para o lado que está completo (${a} em cima e ${b} embaixo). O número de baixo é ${k} vezes o de cima!`,
          steps: [
            {
              text: `No lado esquerdo, para ir de ${a} até ${b}, multiplicamos por ${k}:`,
              math: `${a} × ${k} = ${b}`
            },
            {
              text: unknown === "d"
                ? `Então no lado direito acontece a mesma coisa! Multiplique ${c} por ${k}:`
                : `Então no lado direito, x multiplicado por ${k} dá ${d}. Logo, divida ${d} por ${k}:`,
              math: unknown === "d" ? `x = ${c} × ${k} = ?` : `x = ${d} ÷ ${k} = ?`
            }
          ]
        });
      } else {
        const k = a / b;
        strategies.push({
          title: `Perceber o padrão (dividiu por ${k})`,
          summary: `Olhe para o lado esquerdo (${a} em cima e ${b} embaixo): de cima para baixo, o número dividiu por ${k}!`,
          steps: [
            {
              text: `No lado esquerdo:`,
              math: `${a} ÷ ${k} = ${b}`
            },
            {
              text: unknown === "d"
                ? `Faça a mesma divisão do lado direito:`
                : `De baixo para cima multiplica por ${k}:`,
              math: unknown === "d" ? `x = ${c} ÷ ${k} = ?` : `x = ${d} × ${k} = ?`
            }
          ]
        });
      }
    } else if ((unknown === "a" || unknown === "b") && (d % c === 0 || c % d === 0)) {
      if (d % c === 0) {
        const k = d / c;
        strategies.push({
          title: `Perceber o padrão (multiplicou por ${k})`,
          summary: `Olhe para o lado direito que está completo (${c} em cima e ${d} embaixo). De cima para baixo, multiplicou por ${k}!`,
          steps: [
            {
              text: `No lado direito:`,
              math: `${c} × ${k} = ${d}`
            },
            {
              text: unknown === "b"
                ? `Então no lado esquerdo também multiplica por ${k}:`
                : `Então no lado esquerdo, x × ${k} = ${b}. Divida ${b} por ${k}:`,
              math: unknown === "b" ? `x = ${a} × ${k} = ?` : `x = ${b} ÷ ${k} = ?`
            }
          ]
        });
      } else {
        const k = c / d;
        strategies.push({
          title: `Perceber o padrão (dividiu por ${k})`,
          summary: `No lado direito (${c} e ${d}), o número de cima dividido por ${k} dá o de baixo!`,
          steps: [
            {
              text: `No lado direito:`,
              math: `${c} ÷ ${k} = ${d}`
            },
            {
              text: unknown === "b"
                ? `Faça o mesmo no lado esquerdo:`
                : `De baixo para cima multiplica por ${k}:`,
              math: unknown === "b" ? `x = ${a} ÷ ${k} = ?` : `x = ${b} × ${k} = ?`
            }
          ]
        });
      }
    } else {
      // Caso 2B: Simplificar a fração conhecida antes de multiplicar cruzado
      const knownTop = (unknown === "a" || unknown === "b") ? c : a;
      const knownBot = (unknown === "a" || unknown === "b") ? d : b;
      const g = gcd(knownTop, knownBot);
      const simpTop = knownTop / g;
      const simpBot = knownBot / g;

      const sCoef = (unknown === "a" || unknown === "c") ? simpBot : simpTop;
      const otherKnown = unknown === "a" ? b : unknown === "b" ? a : unknown === "c" ? d : c;
      const multOther = (unknown === "a" || unknown === "c") ? simpTop : simpBot;
      const smallProd = otherKnown * multOther;

      strategies.push({
        title: "Simplificar a fração antes de multiplicar",
        summary: `Para trabalhar com números menores, simplifique primeiro a fração que já está completa (${knownTop}/${knownBot}).`,
        steps: [
          {
            text: `Divida em cima e embaixo de ${knownTop}/${knownBot} por ${g}:`,
            math: `${knownTop} / ${knownBot} = ${simpTop} / ${simpBot}`
          },
          {
            text: `Agora a proporção fica bem menor:`,
            math: (unknown === "a" || unknown === "b")
              ? `${tokA} / ${tokB} = ${simpTop} / ${simpBot}`
              : `${simpTop} / ${simpBot} = ${tokC} / ${tokD}`
          },
          {
            text: `Multiplique cruzado com os números menores:`,
            math: `${sCoef} · x = ${otherKnown} × ${multOther} = ${smallProd}`
          },
          {
            text: `Divida para achar x:`,
            math: `x = ${smallProd} ÷ ${sCoef} = ?`
          }
        ]
      });
    }

    return strategies;
  }

  if (typeof window !== "undefined") {
    window.TalesEngine = { generateRound, getStrategies };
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

  const levelCards = document.querySelectorAll("[data-tales-level]");
  const btnChangeLevel = document.getElementById("btn-change-level");

  const progressText = document.getElementById("progress-text");
  const levelPill = document.getElementById("level-pill");
  const progressBar = document.getElementById("progress-bar");
  const progressDots = document.getElementById("progress-dots");

  const diagramWrap = document.getElementById("diagram-wrap");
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
      const el = document.querySelector(`[data-tales-stat="${lvl}"]`);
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

    levelPill.textContent = level === 1 ? "Nível 1 · Direto" : "Nível 2 · Variado";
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
    diagramWrap.innerHTML = renderTalesSVG(problem);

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
        showFeedback("success", `Muito bem! x = ${problem.answer}. Você montou a proporção direitinho.`);
      } else {
        showFeedback("success", `Isso aí! x = ${problem.answer}. Acertou de primeira!`);
      }
      markSolved();
    } else {
      showFeedback(
        "error",
        'Ainda não é esse valor. Confira se manteve a mesma ordem nas duas frações, ou clique em "Não consegui — me ensina".'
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
        "Sem problema! Veja abaixo os jeitos de montar a proporção e tente concluir no caderno."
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
      showFeedback("info", "Anote a proporção no caderno para fixar o padrão!");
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

    const lvlName = state.level === 1 ? "Nível 1 (Proporções diretas)" : "Nível 2 (Proporções variadas)";
    summarySubtitle.textContent = `Muito bem, Bruna! Você completou 10 questões de Teorema de Tales — ${lvlName}.`;
    statSolo.textContent = String(solo);
    statHelped.textContent = String(helped);

    if (solo === state.problems.length) {
      summaryMessage.textContent =
        "Excelente! Você acertou todas as 10 questões sozinha. Já está dominando o Teorema de Tales!";
    } else if (solo >= 6) {
      summaryMessage.textContent =
        "Mandou muito bem! Você já entendeu como manter a proporção entre os lados. Mais uma rodada vai deixar ainda mais automático.";
    } else {
      summaryMessage.textContent =
        "Ótimo treino! Usar a ajuda faz parte de aprender. Agora que você já viu como montar a fração, tente mais 10 questões!";
    }

    showScreen("summary");
  }

  levelCards.forEach((card) => {
    card.addEventListener("click", () => startLevel(Number(card.dataset.talesLevel)));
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
