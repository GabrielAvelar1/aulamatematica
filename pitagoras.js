// pitagoras.js — Gerador de questões de Teorema de Pitágoras com raízes exatas e passo a passo

(function () {
  const ROUND_SIZE = 10;
  const STORAGE_KEY = "entendendo_numeros_pitagoras_v1";

  // Ternas pitagóricas exatas (a² + b² = c²), todas resultando em raiz quadrada inteira
  const TRIPLES_LEVEL_1 = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
    [8, 15, 17],
    [12, 16, 20],
    [15, 20, 25],
    [7, 24, 25],
    [10, 24, 26],
    [18, 24, 30],
    [21, 28, 35],
    [16, 30, 34],
    [20, 21, 29],
    [9, 40, 41]
  ];

  const TRIPLES_LEVEL_2 = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
    [8, 15, 17],
    [12, 16, 20],
    [15, 20, 25],
    [7, 24, 25],
    [10, 24, 26],
    [18, 24, 30],
    [21, 28, 35],
    [16, 30, 34],
    [20, 21, 29],
    [24, 32, 40],
    [15, 36, 39],
    [27, 36, 45],
    [30, 40, 50],
    [12, 35, 37]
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
    const pool = shuffle(level === 1 ? TRIPLES_LEVEL_1 : TRIPLES_LEVEL_2);
    const chosen = pool.slice(0, count);

    return chosen.map(([rawA, rawB, c], idx) => {
      // Alterna aleatoriamente qual cateto fica na vertical/horizontal
      const swapLegs = Math.random() < 0.5;
      const legV = swapLegs ? rawB : rawA;
      const legH = swapLegs ? rawA : rawB;
      const flipRight = Math.random() < 0.5; // ângulo reto à esquerda ou à direita

      let unknown = "hyp"; // "hyp" | "legV" | "legH"
      if (level === 2 && idx % 2 === 1) {
        unknown = Math.random() < 0.5 ? "legV" : "legH";
      }

      const answer = unknown === "hyp" ? c : unknown === "legV" ? legV : legH;

      return {
        legV,
        legH,
        hyp: c,
        unknown,
        answer,
        flipRight
      };
    });
  }

  // =========================================================================
  // DESENHO DO TRIÂNGULO RETÂNGULO (SVG)
  // =========================================================================
  function renderTriangleSVG(problem) {
    const { legV, legH, hyp, unknown, flipRight } = problem;

    // Proporção visual agradável (sem ficar achatado demais)
    const maxW = 190;
    const maxH = 130;
    const ratio = legH / legV;
    let w, h;
    if (ratio >= 1) {
      w = maxW;
      h = Math.max(76, Math.min(maxH, Math.round(maxW / Math.min(ratio, 2.2))));
    } else {
      h = maxH;
      w = Math.max(88, Math.min(maxW, Math.round(maxH * Math.max(ratio, 0.55))));
    }

    const padX = 64;
    const padY = 34;
    const svgW = w + padX * 2;
    const svgH = h + padY * 2 + 12;

    // Coordenadas dos vértices
    // Se flipRight = false: ângulo reto embaixo à esquerda
    // Se flipRight = true:  ângulo reto embaixo à direita
    const rightX = flipRight ? padX + w : padX;
    const rightY = padY + h;
    const topX = rightX;
    const topY = padY;
    const otherX = flipRight ? padX : padX + w;
    const otherY = rightY;

    // Quadradinho do ângulo de 90°
    const sq = 16;
    const sqX = flipRight ? rightX - sq : rightX;
    const sqY = rightY - sq;

    // Posições dos rótulos
    const labelVText = unknown === "legV" ? "x" : String(legV);
    const labelHText = unknown === "legH" ? "x" : String(legH);
    const labelHypText = unknown === "hyp" ? "x" : String(hyp);

    const vClass = unknown === "legV" ? "tri-label tri-unknown" : "tri-label";
    const hClass = unknown === "legH" ? "tri-label tri-unknown" : "tri-label";
    const hypClass = unknown === "hyp" ? "tri-label tri-unknown" : "tri-label";

    const vLabelX = flipRight ? rightX + 24 : rightX - 24;
    const vLabelY = padY + h / 2 + 6;

    const hLabelX = padX + w / 2;
    const hLabelY = rightY + 26;

    const midHypX = (topX + otherX) / 2;
    const midHypY = (topY + otherY) / 2;
    const hypLabelX = flipRight ? midHypX - 22 : midHypX + 22;
    const hypLabelY = midHypY - 10;

    return `
      <svg class="triangle-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Triângulo retângulo com lados ${labelVText}, ${labelHText} e hipotenusa ${labelHypText}">
        <polygon
          points="${rightX},${rightY} ${topX},${topY} ${otherX},${otherY}"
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
        <text x="${vLabelX}" y="${vLabelY}" text-anchor="middle" class="${vClass}">${labelVText}</text>
        <text x="${hLabelX}" y="${hLabelY}" text-anchor="middle" class="${hClass}">${labelHText}</text>
        <text x="${hypLabelX}" y="${hypLabelY}" text-anchor="middle" class="${hypClass}">${labelHypText}</text>
      </svg>
    `;
  }

  // =========================================================================
  // ESTRATÉGIAS DE ENSINO ("NÃO CONSEGUI — ME ENSINA")
  // =========================================================================
  function getSqrtHelperStrategy(targetSquare, root) {
    const steps = [];

    if (root <= 10) {
      steps.push({
        text: `A raiz quadrada √${targetSquare} pergunta: que número multiplicado por ele mesmo dá ${targetSquare}?`,
        math: `? × ? = ${targetSquare}`
      });
      const nearby = root > 5 ? 5 : 2;
      steps.push({
        text: `Você pode ir testando na tabuada no caderno (por exemplo, ${nearby} × ${nearby} = ${nearby * nearby}):`,
        math: root > 5
          ? `5 × 5 = 25  (ainda pequeno) → teste números maiores até chegar em ${targetSquare}`
          : `Teste 2 × 2 = 4, 3 × 3 = 9, 4 × 4 = 16...`
      });
      steps.push({
        text: `Quando achar o número que multiplicado por ele mesmo dá ${targetSquare}, esse é o valor de x!`,
        math: `x = √${targetSquare} = ?`
      });
    } else {
      const lowTen = Math.floor(root / 10) * 10;
      const highTen = lowTen + 10;
      const lastDigit = targetSquare % 10;

      const possibleEnds = {
        0: "0 (pois 0 × 0 = 0)",
        1: "1 ou 9 (pois 1 × 1 = 1 e 9 × 9 = 81)",
        4: "2 ou 8 (pois 2 × 2 = 4 e 8 × 8 = 64)",
        5: "5 (pois 5 × 5 = 25)",
        6: "4 ou 6 (pois 4 × 4 = 16 e 6 × 6 = 36)",
        9: "3 ou 7 (pois 3 × 3 = 9 e 7 × 7 = 49)"
      };

      steps.push({
        text: `Veja entre quais dezenas redondas o ${targetSquare} está:`,
        math: `${lowTen}² = ${lowTen * lowTen}   e   ${highTen}² = ${highTen * highTen}`
      });
      steps.push({
        text: `Como ${targetSquare} fica entre ${lowTen * lowTen} e ${highTen * highTen}, a resposta está entre ${lowTen} e ${highTen}!`,
        math: `${lowTen} ≤ x ≤ ${highTen}`
      });
      if (possibleEnds[lastDigit]) {
        steps.push({
          text: `Olhe o último algarismo de ${targetSquare} (termina em ${lastDigit}). Para o quadrado terminar em ${lastDigit}, o número só pode terminar em ${possibleEnds[lastDigit]}:`,
          math: `Teste no caderno qual desses números ao quadrado dá ${targetSquare}`
        });
      }
      steps.push({
        text: `Faça a multiplicação no caderno para confirmar:`,
        math: `x × x = ${targetSquare}  →  x = ?`
      });
    }

    return {
      title: `Como achar √${targetSquare} sem calculadora`,
      summary: `Para descobrir a raiz quadrada exata de ${targetSquare}, você não precisa chutar no escuro — dá para cercar o número!`,
      steps
    };
  }

  function getStrategies(problem) {
    const { legV, legH, hyp, unknown, answer } = problem;
    const strategies = [];

    if (unknown === "hyp") {
      const sqV = legV * legV;
      const sqH = legH * legH;
      const sum = sqV + sqH;

      strategies.push({
        title: "Passo a passo pela fórmula (a² = b² + c²)",
        summary: `O lado x está na frente do ângulo de 90°, então x é a hipotenusa. Basta elevar os dois catetos ao quadrado, somar e tirar a raiz!`,
        steps: [
          {
            text: `Monte o Teorema de Pitágoras colocando a hipotenusa (x) sozinha de um lado:`,
            math: `x² = ${legV}² + ${legH}²`
          },
          {
            text: `Calcule cada número ao quadrado (ele vezes ele mesmo):`,
            math: `${legV} × ${legV} = ${sqV}   e   ${legH} × ${legH} = ${sqH}`
          },
          {
            text: `Some os dois resultados:`,
            math: `x² = ${sqV} + ${sqH} = ${sum}`
          },
          {
            text: `Agora tire a raiz quadrada de ${sum} (que número vezes ele mesmo dá ${sum}?):`,
            math: `x = √${sum} = ?`
          }
        ]
      });

      strategies.push(getSqrtHelperStrategy(sum, answer));
    } else {
      const knownLeg = unknown === "legV" ? legH : legV;
      const sqHyp = hyp * hyp;
      const sqKnown = knownLeg * knownLeg;
      const diff = sqHyp - sqKnown;

      strategies.push({
        title: "Passo a passo pela fórmula (a² = b² + c²)",
        summary: `Atenção! O ${hyp} está na frente do ângulo de 90°, então ${hyp} é a hipotenusa e x é um cateto. No final vamos subtrair antes de tirar a raiz!`,
        steps: [
          {
            text: `Monte o Teorema de Pitágoras com a hipotenusa (${hyp}) sozinha de um lado:`,
            math: `${hyp}² = x² + ${knownLeg}²`
          },
          {
            text: `Calcule cada potência (o número vezes ele mesmo):`,
            math: `${hyp} × ${hyp} = ${sqHyp}   e   ${knownLeg} × ${knownLeg} = ${sqKnown}`
          },
          {
            text: `Substitua na conta e isole o x² (o ${sqKnown} passa subtraindo):`,
            math: `x² = ${sqHyp} − ${sqKnown} = ${diff}`
          },
          {
            text: `Agora tire a raiz quadrada de ${diff} (que número vezes ele mesmo dá ${diff}?):`,
            math: `x = √${diff} = ?`
          }
        ]
      });

      strategies.push(getSqrtHelperStrategy(diff, answer));
    }

    // Estratégia bônus: atalho do triângulo 3, 4, 5 (quando for múltiplo!)
    const sortedLegs = [legV, legH].sort((x, y) => x - y);
    if (sortedLegs[0] % 3 === 0 && sortedLegs[1] % 4 === 0 && hyp % 5 === 0) {
      const k = hyp / 5;
      if (sortedLegs[0] / 3 === k && sortedLegs[1] / 4 === k && k > 1) {
        const targetFactor = unknown === "hyp" ? 5 : answer / k;
        strategies.push({
          title: "Atalho do triângulo 3, 4, 5",
          summary: `O triângulo mais famoso da matemática tem lados 3, 4 e 5. Esse triângulo é só o (3, 4, 5) multiplicado por ${k}!`,
          steps: [
            {
              text: `Compare os lados conhecidos com o triângulo (3, 4, 5):`,
              math: unknown === "hyp"
                ? `${sortedLegs[0]} = 3 × ${k}   e   ${sortedLegs[1]} = 4 × ${k}`
                : `${hyp} = 5 × ${k}   e   ${(unknown === "legV" ? legH : legV)} = ${(unknown === "legV" ? legH : legV) / k} × ${k}`
            },
            {
              text: `Então o lado que falta também é multiplicado por ${k}:`,
              math: `x = ${targetFactor} × ${k} = ?`
            }
          ]
        });
      }
    }

    return strategies;
  }

  // Exporta para testes automáticos se estiver rodando em ambiente headless/node
  if (typeof window !== "undefined") {
    window.PitagorasEngine = { generateRound, getStrategies };
  }

  // Se não houver DOM (ex: teste unitário no Node), encerra aqui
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

  const levelCards = document.querySelectorAll("[data-pit-level]");
  const btnChangeLevel = document.getElementById("btn-change-level");

  const progressText = document.getElementById("progress-text");
  const levelPill = document.getElementById("level-pill");
  const progressBar = document.getElementById("progress-bar");
  const progressDots = document.getElementById("progress-dots");

  const pitPrompt = document.getElementById("pit-prompt");
  const triangleWrap = document.getElementById("triangle-wrap");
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
      const el = document.querySelector(`[data-pit-stat="${lvl}"]`);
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

    levelPill.textContent = level === 1 ? "Nível 1 · Hipotenusa" : "Nível 2 · Hipotenusa e Catetos";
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

    pitPrompt.innerHTML =
      problem.unknown === "hyp"
        ? "Descubra o valor de <strong>x</strong> (hipotenusa):"
        : "Descubra o valor de <strong>x</strong> (cateto):";

    triangleWrap.innerHTML = renderTriangleSVG(problem);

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
        showFeedback("success", `Muito bem! x = ${problem.answer}. Você acompanhou o Teorema de Pitágoras direitinho.`);
      } else {
        showFeedback("success", `Isso aí! x = ${problem.answer}. Acertou de primeira!`);
      }
      markSolved();
    } else if (numeric === problem.answer * problem.answer) {
      showFeedback(
        "error",
        `Quase lá! ${numeric} é o valor de x². Falta só fazer a raiz quadrada de ${numeric} (√${numeric}) no final!`
      );
      answerInput.select();
    } else {
      showFeedback(
        "error",
        'Ainda não é esse valor. Confira os quadrados e a raiz no caderno, ou clique em "Não consegui — me ensina" para ver o passo a passo.'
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
        "Sem problema! Veja abaixo o passo a passo, faça as contas no caderno e tente achar a raiz quadrada no final."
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
      btn.textContent = `Dica ${idx + 1}: ${strat.title}`;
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
      showFeedback("info", "Anote os passos no caderno para lembrar como montar na próxima questão!");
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

    const lvlName = state.level === 1 ? "Nível 1 (Hipotenusa)" : "Nível 2 (Hipotenusa e Catetos)";
    summarySubtitle.textContent = `Muito bem, Bruna! Você completou 10 questões de Teorema de Pitágoras — ${lvlName}.`;
    statSolo.textContent = String(solo);
    statHelped.textContent = String(helped);

    if (solo === state.problems.length) {
      summaryMessage.textContent =
        "Excelente! Você acertou todas as 10 questões sozinha. Se quiser se desafiar ainda mais, tente o Nível 2 ou faça outra rodada!";
    } else if (solo >= 6) {
      summaryMessage.textContent =
        "Mandou muito bem! Você já entendeu direitinho como usar Pitágoras e tirar a raiz no final. Fazer mais uma rodada vai deixar tudo ainda mais fácil.";
    } else {
      summaryMessage.textContent =
        "Ótimo treino! O mais importante é entender cada passo no caderno. Agora que você já pegou o jeito, tente fazer mais 10 questões!";
    }

    showScreen("summary");
  }

  // Event listeners
  levelCards.forEach((card) => {
    card.addEventListener("click", () => startLevel(Number(card.dataset.pitLevel)));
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
