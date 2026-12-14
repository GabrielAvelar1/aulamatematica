// strategies.js — Gerador de contas e explicações com múltiplas estratégias de raciocínio

(function (global) {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function splitPlaceValues(n) {
    const parts = [];
    const h = Math.floor(n / 100) * 100;
    const t = Math.floor((n % 100) / 10) * 10;
    const u = n % 10;
    if (h > 0) parts.push(h);
    if (t > 0) parts.push(t);
    if (u > 0) parts.push(u);
    return parts;
  }

  // =========================================================================
  // 1. ADIÇÃO
  // =========================================================================
  function generateAddition(level) {
    let a, b;
    if (level === 1) {
      const kind = randInt(1, 3);
      if (kind === 1) {
        // Completa dezena exata, ex: 32 + 8, 46 + 4, 27 + 3
        const tens = randInt(1, 7) * 10;
        const ones = randInt(1, 9);
        a = tens + ones;
        b = 10 - ones;
      } else if (kind === 2) {
        // 2 dígitos + 1 dígito passando da dezena, ex: 28 + 7, 35 + 8
        const tens = randInt(1, 7) * 10;
        const ones = randInt(3, 9);
        a = tens + ones;
        b = randInt(Math.max(2, 10 - ones), 9);
      } else {
        // 2 dígitos + 2 dígitos amigáveis, ex: 24 + 16, 35 + 18
        a = randInt(12, 58);
        if (a % 10 === 0) a += randInt(2, 8);
        b = randInt(11, 39);
        if (b % 10 === 0) b += randInt(2, 8);
      }
    } else {
      const kind = randInt(1, 2);
      if (kind === 1) {
        a = randInt(34, 89);
        if (a % 10 === 0) a += randInt(3, 8);
        b = randInt(16, 68);
        if (b % 10 === 0) b += randInt(2, 7);
      } else {
        a = randInt(112, 268);
        if (a % 10 === 0) a += randInt(2, 8);
        b = randInt(14, 58);
        if (b % 10 === 0) b += randInt(2, 8);
      }
    }
    return { op: "add", a, b, answer: a + b, expression: `${a} + ${b}` };
  }

  function additionStrategies(a, b) {
    const strategies = [];
    const onesA = a % 10;
    const restA = a - onesA;
    const onesB = b % 10;
    const restB = b - onesB;

    // Estratégia A: Compensação / Arredondamento transferindo de um para o outro
    if (b < 10 && onesA > 0) {
      if (onesA <= 4 && onesA < b) {
        // Ex: 32 + 8 -> tira 2 do 32 (30) e coloca no 8 (10)
        const newA = a - onesA;
        const newB = b + onesA;
        strategies.push({
          title: "Arredondar passando de um para o outro",
          summary: `Podemos deixar o ${a} redondo tirando ${onesA} dele e colocando esses mesmos ${onesA} no ${b}.`,
          steps: [
            { text: `Tire ${onesA} do ${a} para ficar um número redondo:`, math: `${a} − ${onesA} = ${newA}` },
            { text: `Coloque esses mesmos ${onesA} no ${b}:`, math: `${b} + ${onesA} = ${newB}` },
            { text: `Agora some os dois números novos no caderno:`, math: `${newA} + ${newB} = ?` }
          ]
        });
      } else {
        const need = 10 - onesA;
        if (need > 0 && need <= b) {
          const newA = a + need;
          const newB = b - need;
          strategies.push({
            title: "Completar a dezena",
            summary: `O ${a} precisa só de ${need} para chegar no ${newA}. Podemos pegar emprestado do ${b}!`,
            steps: [
              { text: `Tire ${need} do ${b}:`, math: `${b} − ${need} = ${newB}` },
              { text: `Coloque esses ${need} no ${a} para arredondar:`, math: `${a} + ${need} = ${newA}` },
              { text: newB === 0 ? `Já chegou direto no resultado!` : `Agora junte o que sobrou:`, math: newB === 0 ? `${newA}` : `${newA} + ${newB} = ?` }
            ]
          });
        }
      }
    } else if (b >= 10 && (onesA > 0 || onesB > 0)) {
      const needA = onesA === 0 ? 10 : 10 - onesA;
      const needB = onesB === 0 ? 10 : 10 - onesB;
      if (needB <= needA && needB < a && needB < 10) {
        const newB = b + needB;
        const newA = a - needB;
        strategies.push({
          title: "Arredondar um dos números",
          summary: `O ${b} está pertinho do ${newB}. Tire ${needB} do ${a} e passe para o ${b}.`,
          steps: [
            { text: `Tire ${needB} do ${a}:`, math: `${a} − ${needB} = ${newA}` },
            { text: `Some esses ${needB} no ${b}:`, math: `${b} + ${needB} = ${newB}` },
            { text: `Agora a soma fica bem mais leve:`, math: `${newA} + ${newB} = ?` }
          ]
        });
      } else if (needA < b && needA < 10) {
        const newA = a + needA;
        const newB = b - needA;
        strategies.push({
          title: "Arredondar um dos números",
          summary: `O ${a} está pertinho do ${newA}. Tire ${needA} do ${b} e passe para o ${a}.`,
          steps: [
            { text: `Tire ${needA} do ${b}:`, math: `${b} − ${needA} = ${newB}` },
            { text: `Some esses ${needA} no ${a}:`, math: `${a} + ${needA} = ${newA}` },
            { text: `Agora some os dois:`, math: `${newA} + ${newB} = ?` }
          ]
        });
      }
    }

    // Estratégia B: Decompor o primeiro número (Ex: 32 + 8 -> 30 + 8 = 38, depois + 2)
    if (b < 10 && restA > 0 && onesA > 0) {
      const firstSum = restA + b;
      strategies.push({
        title: `Quebrar o ${a} em ${restA} + ${onesA}`,
        summary: `Separe o ${a} em parte redonda (${restA}) e unidade (${onesA}), e some por partes.`,
        steps: [
          { text: `Primeiro some a parte redonda com o ${b}:`, math: `${restA} + ${b} = ${firstSum}` },
          { text: `Agora some o ${onesA} que você guardou:`, math: `${firstSum} + ${onesA} = ?` }
        ]
      });

      // Estratégia C: Juntar as unidades primeiro
      const unitSum = onesA + b;
      strategies.push({
        title: "Juntar as unidades primeiro",
        summary: `Guarde o ${restA} por um segundo e some apenas os números pequenos.`,
        steps: [
          { text: `Separe o ${a} em ${restA} e ${onesA}.`, math: `${a} = ${restA} + ${onesA}` },
          { text: `Some as unidades primeiro:`, math: `${onesA} + ${b} = ${unitSum}` },
          { text: `Agora junte com o ${restA}:`, math: `${restA} + ${unitSum} = ?` }
        ]
      });
    } else if (b >= 10) {
      // Quebrar dezenas e unidades dos dois
      if (onesA > 0 && onesB > 0) {
        const roundSum = restA + restB;
        const unitSum = onesA + onesB;
        strategies.push({
          title: "Separar dezenas e unidades",
          summary: `Quebre os dois números em partes redondas e unidades, depois junte tudo.`,
          steps: [
            { text: `Separe os números:`, math: `${a} = ${restA} + ${onesA}   e   ${b} = ${restB} + ${onesB}` },
            { text: `Some primeiro as partes redondas:`, math: `${restA} + ${restB} = ${roundSum}` },
            { text: `Some as unidades:`, math: `${onesA} + ${onesB} = ${unitSum}` },
            { text: `Agora junte os dois resultados:`, math: `${roundSum} + ${unitSum} = ?` }
          ]
        });
      }

      // Somar o segundo número em etapas
      if (restB > 0 && onesB > 0) {
        const mid = a + restB;
        strategies.push({
          title: "Somar um pedaço de cada vez",
          summary: `Comece no ${a} e vá somando o ${b} em duas etapas (${restB} e depois ${onesB}).`,
          steps: [
            { text: `Primeiro some só o ${restB}:`, math: `${a} + ${restB} = ${mid}` },
            { text: `Agora some o ${onesB} que faltou:`, math: `${mid} + ${onesB} = ?` }
          ]
        });
      }
    }

    return strategies;
  }

  // =========================================================================
  // 2. SUBTRAÇÃO
  // =========================================================================
  function generateSubtraction(level) {
    let a, b;
    if (level === 1) {
      const kind = randInt(1, 3);
      if (kind === 1) {
        // Dezena exata menos unidade, ex: 40 - 6, 50 - 8
        a = randInt(2, 8) * 10;
        b = randInt(3, 9);
      } else if (kind === 2) {
        // 2 dígitos menos unidade com troca, ex: 32 - 8, 45 - 7
        const tens = randInt(2, 7) * 10;
        const ones = randInt(1, 6);
        a = tens + ones;
        b = randInt(ones + 1, 9);
      } else {
        // 2 dígitos menos 2 dígitos amigáveis, ex: 52 - 18, 64 - 26
        a = randInt(32, 78);
        b = randInt(12, a - 12);
        if (b % 10 === 0) b += randInt(2, 8);
      }
    } else {
      const kind = randInt(1, 2);
      if (kind === 1) {
        a = randInt(61, 96);
        b = randInt(24, a - 15);
        if (b % 10 === 0) b += randInt(3, 8);
      } else {
        a = randInt(115, 240);
        b = randInt(26, 88);
        if (b % 10 === 0) b += randInt(2, 8);
      }
    }
    return { op: "sub", a, b, answer: a - b, expression: `${a} − ${b}` };
  }

  function subtractionStrategies(a, b) {
    const strategies = [];
    const onesA = a % 10;
    const onesB = b % 10;
    const restB = b - onesB;

    // Estratégia 1: Tirar por partes
    if (b < 10 && onesA > 0 && onesA < b) {
      const roundA = a - onesA;
      const rem = b - onesA;
      strategies.push({
        title: "Tirar até chegar no número redondo",
        summary: `Em vez de tirar ${b} de uma vez, tire primeiro ${onesA} para cair no ${roundA}, e depois tire o resto.`,
        steps: [
          { text: `Tire ${onesA} primeiro para chegar no ${roundA}:`, math: `${a} − ${onesA} = ${roundA}` },
          { text: `Você precisava tirar ${b} e já tirou ${onesA}, então ainda falta tirar ${rem}:`, math: `${b} − ${onesA} = ${rem}` },
          { text: `Agora tire o ${rem} do ${roundA}:`, math: `${roundA} − ${rem} = ?` }
        ]
      });
    } else if (b >= 10 && onesB > 0) {
      const mid = a - restB;
      strategies.push({
        title: "Tirar por partes (dezenas e depois unidades)",
        summary: `Quebre o ${b} em ${restB} + ${onesB} e vá tirando aos poucos.`,
        steps: [
          { text: `Primeiro tire só a parte redonda (${restB}):`, math: `${a} − ${restB} = ${mid}` },
          { text: `Agora tire o ${onesB} que faltou:`, math: `${mid} − ${onesB} = ?` }
        ]
      });
    } else if (onesA === 0 && b < 10) {
      const prevTen = a - 10;
      const comp = 10 - b;
      strategies.push({
        title: "Usar o 10 para facilitar",
        summary: `Separe ${a} em ${prevTen} + 10. Fica super fácil tirar ${b} do 10!`,
        steps: [
          { text: `Pense no ${a} como:`, math: `${a} = ${prevTen} + 10` },
          { text: `Tire ${b} do 10:`, math: `10 − ${b} = ${comp}` },
          { text: `Agora junte com o ${prevTen}:`, math: `${prevTen} + ${comp} = ?` }
        ]
      });
    }

    // Estratégia 2: Compensação (somar o mesmo nos dois lados quando b termina em 6..9)
    if (onesB >= 6) {
      const add = 10 - onesB;
      const newA = a + add;
      const newB = b + add;
      strategies.push({
        title: "Arredondar os dois números juntos",
        summary: `Na subtração, se você somar ${add} nos DOIS números, a distância entre eles não muda — e a conta fica bem mais fácil!`,
        steps: [
          { text: `Some ${add} no ${b} para ele virar ${newB}:`, math: `${b} + ${add} = ${newB}` },
          { text: `Some os mesmos ${add} no ${a}:`, math: `${a} + ${add} = ${newA}` },
          { text: `Agora faça a subtração com o número redondo:`, math: `${newA} − ${newB} = ?` }
        ]
      });
    }

    // Estratégia 3: Pensar como soma ("Quanto falta?")
    const nextTen = Math.ceil((b + 1) / 10) * 10;
    if (nextTen < a) {
      const jump1 = nextTen - b;
      const jump2 = a - nextTen;
      strategies.push({
        title: 'Pensar como soma ("Quanto falta?")',
        summary: `Em vez de diminuir, pergunte: quanto falta para sair do ${b} e chegar no ${a}?`,
        steps: [
          { text: `Do ${b} até chegar no ${nextTen}, faltam:`, math: `${jump1}` },
          { text: `Do ${nextTen} até chegar no ${a}, faltam:`, math: `${jump2}` },
          { text: `Agora some os dois pulos:`, math: `${jump1} + ${jump2} = ?` }
        ]
      });
    }

    return strategies;
  }

  // =========================================================================
  // 3. MULTIPLICAÇÃO
  // =========================================================================
  function generateMultiplication(level) {
    let a, b;
    if (level === 1) {
      b = pick([2, 3, 4, 5, 6]);
      if (b === 2) a = randInt(13, 48);
      else if (b === 3) a = randInt(12, 34);
      else if (b === 4) a = randInt(12, 28);
      else if (b === 5) a = randInt(12, 36);
      else a = randInt(12, 24);
      if (a % 10 === 0) a += randInt(2, 6);
    } else {
      b = pick([3, 4, 5, 6, 7, 8, 9]);
      a = randInt(14, 48);
      if (a % 10 === 0) a += randInt(2, 8);
    }
    return { op: "mul", a, b, answer: a * b, expression: `${a} × ${b}` };
  }

  function multiplicationStrategies(a, b) {
    const strategies = [];
    const parts = splitPlaceValues(a);

    // Estratégia 1: Quebrar o número em partes (valor posicional)
    if (parts.length >= 2) {
      const steps = [
        { text: `Separe o ${a} em partes mais fáceis:`, math: `${a} = ${parts.join(" + ")}` }
      ];
      const products = [];
      parts.forEach((p) => {
        const prod = p * b;
        products.push(prod);
        steps.push({ text: `Multiplique ${p} por ${b}:`, math: `${p} × ${b} = ${prod}` });
      });
      steps.push({ text: `Agora some os resultados:`, math: `${products.join(" + ")} = ?` });

      strategies.push({
        title: `Quebrar o ${a} em partes`,
        summary: `Multiplique cada parte do ${a} separadamente por ${b} e depois some tudo.`,
        steps
      });
    }

    // Estratégia 2: Truques especiais conforme o multiplicador b
    if (b === 2) {
      strategies.push({
        title: "Somar o número com ele mesmo",
        summary: `Multiplicar por 2 é apenas somar ${a} + ${a}.`,
        steps: [
          { text: `Escreva como uma soma:`, math: `${a} + ${a}` },
          { text: `Some as dezenas (${Math.floor(a / 10) * 10} + ${Math.floor(a / 10) * 10}) e depois as unidades (${a % 10} + ${a % 10}):`, math: `${Math.floor(a / 10) * 20} + ${(a % 10) * 2} = ?` }
        ]
      });
    } else if (b === 3) {
      const dbl = a * 2;
      strategies.push({
        title: "Dobrar e somar mais uma vez",
        summary: `Fazer × 3 é o mesmo que dobrar o número (× 2) e somar ele mais uma vez.`,
        steps: [
          { text: `Primeiro dobre o ${a}:`, math: `${a} × 2 = ${dbl}` },
          { text: `Agora some mais ${a}:`, math: `${dbl} + ${a} = ?` }
        ]
      });
    } else if (b === 4) {
      const dbl = a * 2;
      strategies.push({
        title: "Dobrar duas vezes (truque do × 4)",
        summary: `Multiplicar por 4 é o mesmo que multiplicar por 2 e depois por 2 de novo!`,
        steps: [
          { text: `1º dobro (${a} + ${a}):`, math: `${a} × 2 = ${dbl}` },
          { text: `2º dobro (${dbl} + ${dbl}):`, math: `${dbl} × 2 = ?` }
        ]
      });
    } else if (b === 5) {
      const times10 = a * 10;
      strategies.push({
        title: "Multiplicar por 10 e dividir por 2",
        summary: `Como 5 é a metade de 10, você pode fazer × 10 (só colocar um zero) e pegar a metade!`,
        steps: [
          { text: `Multiplique ${a} por 10:`, math: `${a} × 10 = ${times10}` },
          { text: `Agora pegue a metade de ${times10}:`, math: `${times10} ÷ 2 = ?` }
        ]
      });
    } else if (b === 6) {
      const times3 = a * 3;
      strategies.push({
        title: "Fazer × 3 e depois dobrar",
        summary: `Como 6 é o dobro de 3, você pode multiplicar por 3 e depois dobrar o resultado.`,
        steps: [
          { text: `Primeiro faça ${a} × 3:`, math: `${a} × 3 = ${times3}` },
          { text: `Agora dobre o resultado (${times3} + ${times3}):`, math: `${times3} × 2 = ?` }
        ]
      });
    } else if (b === 7) {
      const t5 = a * 5;
      const t2 = a * 2;
      strategies.push({
        title: "Quebrar o 7 em 5 + 2",
        summary: `Em vez de fazer × 7 direto, faça × 5 e × 2 separado, que são mais fáceis!`,
        steps: [
          { text: `Faça ${a} × 5:`, math: `${a} × 5 = ${t5}` },
          { text: `Faça ${a} × 2:`, math: `${a} × 2 = ${t2}` },
          { text: `Junte os dois resultados:`, math: `${t5} + ${t2} = ?` }
        ]
      });
    } else if (b === 8) {
      const d1 = a * 2;
      const d2 = d1 * 2;
      strategies.push({
        title: "Dobrar 3 vezes (truque do × 8)",
        summary: `Multiplicar por 8 é dobrar 3 vezes seguidas (2 × 2 × 2 = 8)!`,
        steps: [
          { text: `1º dobro:`, math: `${a} × 2 = ${d1}` },
          { text: `2º dobro:`, math: `${d1} × 2 = ${d2}` },
          { text: `3º dobro:`, math: `${d2} × 2 = ?` }
        ]
      });
    } else if (b === 9) {
      const t10 = a * 10;
      strategies.push({
        title: "Fazer × 10 e tirar uma vez",
        summary: `Como 9 é quase 10, faça × 10 e depois tire ${a} uma vez.`,
        steps: [
          { text: `Multiplique por 10:`, math: `${a} × 10 = ${t10}` },
          { text: `Tire ${a} uma vez:`, math: `${t10} − ${a} = ?` }
        ]
      });
    }

    // Estratégia 3: Arredondar para cima e descontar (se a termina em 7, 8 ou 9)
    const onesA = a % 10;
    if (onesA >= 7) {
      const diff = 10 - onesA;
      const roundA = a + diff;
      const bigProd = roundA * b;
      const extra = diff * b;
      strategies.push({
        title: `Arredondar ${a} para ${roundA} e descontar`,
        summary: `O ${a} está bem perto do ${roundA}. Multiplique ${roundA} e depois tire o que passou.`,
        steps: [
          { text: `Faça com o número redondo:`, math: `${roundA} × ${b} = ${bigProd}` },
          { text: `Como você colocou ${diff} a mais, precisa tirar ${diff} × ${b}:`, math: `${diff} × ${b} = ${extra}` },
          { text: `Desconte do resultado:`, math: `${bigProd} − ${extra} = ?` }
        ]
      });
    }

    return strategies;
  }

  // =========================================================================
  // 4. DIVISÃO
  // =========================================================================
  function generateDivision(level) {
    let a, b;
    if (level === 1) {
      b = pick([2, 2, 4, 4, 3, 5]);
      if (b === 2) {
        const candidates = [24, 28, 36, 42, 46, 48, 54, 62, 64, 68, 74, 82, 86, 94, 124, 146, 164, 246, 256, 268];
        a = pick(candidates);
      } else if (b === 4) {
        const candidates = [44, 48, 56, 64, 72, 84, 88, 96, 124, 128, 164, 168, 204, 208, 248, 256];
        a = pick(candidates);
      } else if (b === 3) {
        const candidates = [36, 39, 42, 45, 48, 63, 66, 69, 72, 75, 84, 93, 96, 126, 156];
        a = pick(candidates);
      } else {
        const candidates = [35, 45, 55, 65, 75, 85, 95, 115, 120, 125, 140, 150, 165, 220, 250];
        a = pick(candidates);
      }
    } else {
      b = pick([2, 3, 4, 5, 6, 8]);
      if (b === 2) a = randInt(62, 249) * 2;
      else if (b === 3) a = randInt(24, 96) * 3;
      else if (b === 4) a = randInt(22, 88) * 4;
      else if (b === 5) a = randInt(22, 85) * 5;
      else if (b === 6) a = randInt(14, 48) * 6;
      else a = randInt(12, 42) * 8;
    }
    return { op: "div", a, b, answer: a / b, expression: `${a} ÷ ${b}` };
  }

  // Quebra um número em partes amigáveis divisíveis por b
  function smartDivisionParts(a, b) {
    // 1. Tenta primeiro os valores posicionais exatos (ex: 256 ÷ 2 -> 200, 50, 6)
    const pv = splitPlaceValues(a);
    if (pv.length >= 2 && pv.every((p) => p % b === 0)) {
      return pv;
    }

    // 2. Quebra de forma gulosa em múltiplos redondos de b (centenas, dezenas, resto)
    const parts = [];
    let rem = a;

    // Maior múltiplo de (100 * b) ou centena divisível por b
    if (rem >= 100) {
      const hStep = 100 % b === 0 ? 100 : b * 100;
      const maxH = Math.floor(rem / hStep) * hStep;
      if (maxH >= 100 && maxH < rem) {
        parts.push(maxH);
        rem -= maxH;
      } else {
        // Ex: 256 ÷ 4 -> 200 é divisível por 4
        for (let h = Math.floor(rem / 100) * 100; h >= 100; h -= 100) {
          if (h % b === 0 && h < rem) {
            parts.push(h);
            rem -= h;
            break;
          }
        }
      }
    }

    // Maior dezena divisível por b (ex: para ÷3, 60 ou 30; para ÷4, 40 ou 20)
    if (rem >= 10) {
      for (let t = Math.floor(rem / 10) * 10; t >= 10; t -= 10) {
        if (t % b === 0 && t < rem) {
          parts.push(t);
          rem -= t;
          break;
        }
      }
    }

    if (rem > 0) parts.push(rem);
    return parts;
  }

  function describeHalfBreakdown(n) {
    const parts = smartDivisionParts(n, 2);
    if (parts.length <= 1) return `${n} ÷ 2 = ${n / 2}`;
    const pieces = parts.map((p) => `${p} ÷ 2 = ${p / 2}`).join("  |  ");
    const sums = parts.map((p) => p / 2).join(" + ");
    return `${pieces}  →  ${sums} = ${n / 2}`;
  }

  function divisionStrategies(a, b) {
    const strategies = [];

    // Estratégia 1: Dividir em etapas menores (para 4, 6, 8)
    if (b === 4) {
      const half1 = a / 2;
      const half1Parts = smartDivisionParts(half1, 2);
      const steps = [
        {
          text: `Divida ${a} por 2 primeiro (quebrando em partes se quiser):`,
          math: describeHalfBreakdown(a)
        }
      ];
      if (half1Parts.length >= 2) {
        steps.push({
          text: `Agora divida ${half1} por 2 de novo, parte por parte:`,
          math: half1Parts.map((p) => `${p} ÷ 2 = ${p / 2}`).join("  |  ")
        });
        steps.push({
          text: `Some os pedaços finais:`,
          math: `${half1Parts.map((p) => p / 2).join(" + ")} = ?`
        });
      } else {
        steps.push({
          text: `Agora divida ${half1} por 2 de novo:`,
          math: `${half1} ÷ 2 = ?`
        });
      }
      strategies.push({
        title: "Dividir por 2, e depois por 2 de novo",
        summary: `Dividir por 4 é a mesma coisa que pegar a metade duas vezes!`,
        steps
      });
    } else if (b === 6) {
      const half = a / 2;
      strategies.push({
        title: "Dividir por 2, e depois por 3",
        summary: `Como 6 = 2 × 3, você pode dividir por 2 primeiro e depois dividir o resultado por 3.`,
        steps: [
          { text: `Primeiro pegue a metade de ${a}:`, math: describeHalfBreakdown(a) },
          { text: `Agora divida ${half} por 3:`, math: `${half} ÷ 3 = ?` }
        ]
      });
    } else if (b === 8) {
      const h1 = a / 2;
      const h2 = h1 / 2;
      strategies.push({
        title: "Dividir por 2 três vezes",
        summary: `Como 8 = 2 × 2 × 2, basta pegar a metade 3 vezes seguidas!`,
        steps: [
          { text: `1ª metade (${a} ÷ 2):`, math: describeHalfBreakdown(a) },
          { text: `2ª metade (${h1} ÷ 2):`, math: describeHalfBreakdown(h1) },
          { text: `3ª metade (${h2} ÷ 2):`, math: `${h2} ÷ 2 = ?` }
        ]
      });
    }

    // Estratégia 2: Quebrar o número parte por parte (funciona para TODOS os divisores!)
    const parts = smartDivisionParts(a, b);
    if (parts.length >= 2) {
      const steps = [
        { text: `Quebre o ${a} em partes fáceis de dividir por ${b}:`, math: `${a} = ${parts.join(" + ")}` }
      ];
      const quotients = [];
      parts.forEach((p) => {
        const q = p / b;
        quotients.push(q);
        steps.push({ text: `Divida ${p} por ${b}:`, math: `${p} ÷ ${b} = ${q}` });
      });
      steps.push({ text: `Agora some os resultados:`, math: `${quotients.join(" + ")} = ?` });

      strategies.push({
        title: "Dividir parte por parte (um por um)",
        summary: `Em vez de encarar o ${a} inteiro de uma vez, quebre em pedaços menores e divida cada um por ${b}.`,
        steps
      });
    }

    // Estratégia 3: Truque do ÷ 5 (dobrar e dividir por 10)
    if (b === 5) {
      const doubled = a * 2;
      strategies.push({
        title: "Dobrar e tirar o zero (truque do ÷ 5)",
        summary: `Dividir por 5 é o mesmo que multiplicar por 2 e dividir por 10 (tirar o último zero)!`,
        steps: [
          { text: `Dobre o ${a} (${a} + ${a}):`, math: `${a} × 2 = ${doubled}` },
          { text: `Agora divida por 10 (tire o zero do final):`, math: `${doubled} ÷ 10 = ?` }
        ]
      });
    }

    // Estratégia 4: Pensar como multiplicação (ao contrário)
    if (parts.length >= 2) {
      const firstPart = parts[0];
      const firstQ = firstPart / b;
      const rest = a - firstPart;
      const restQ = rest / b;
      strategies.push({
        title: "Pensar ao contrário (multiplicando)",
        summary: `Pergunte: que número multiplicado por ${b} chega em ${a}? Vá montando aos poucos.`,
        steps: [
          { text: `Comece com um chute fácil: ${firstQ} × ${b} dá ${firstPart}.`, math: `${firstQ} × ${b} = ${firstPart}` },
          { text: `Ainda falta ${rest} para chegar em ${a}:`, math: `${a} − ${firstPart} = ${rest}` },
          { text: `Quantas vezes o ${b} cabe em ${rest}?`, math: `${restQ} × ${b} = ${rest}` },
          { text: `Junte as duas partes:`, math: `${firstQ} + ${restQ} = ?` }
        ]
      });
    }

    return strategies;
  }

  // =========================================================================
  // API PÚBLICA
  // =========================================================================
  function generateRound(op, level, count = 10) {
    const generators = {
      add: generateAddition,
      sub: generateSubtraction,
      mul: generateMultiplication,
      div: generateDivision
    };
    const gen = generators[op];
    const seen = new Set();
    const list = [];
    let guard = 0;

    while (list.length < count && guard < 300) {
      guard++;
      const problem = gen(level);
      const key = `${problem.a}_${problem.b}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(problem);
      }
    }
    return list;
  }

  function getStrategies(problem) {
    switch (problem.op) {
      case "add": return additionStrategies(problem.a, problem.b);
      case "sub": return subtractionStrategies(problem.a, problem.b);
      case "mul": return multiplicationStrategies(problem.a, problem.b);
      case "div": return divisionStrategies(problem.a, problem.b);
      default: return [];
    }
  }

  global.MathStrategies = {
    generateRound,
    getStrategies
  };
})(window);
