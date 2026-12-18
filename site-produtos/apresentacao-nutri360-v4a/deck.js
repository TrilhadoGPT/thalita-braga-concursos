(() => {
  const cfg = window.OFERTA;
  const stage = document.getElementById("stage");
  const slides = [...stage.querySelectorAll(".slide")];
  const params = new URLSearchParams(location.search);
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let atual = 0, passo = 0;
  // celular em pé: palco de 1080 x 1920 e layout próprio (body.movel no deck.css)
  let retrato = innerHeight > innerWidth;
  document.body.classList.toggle("movel", retrato);
  let janelaNotas = null;

  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };
  const revelar = (el, n, fx) => {
    el.dataset.step = n;
    el.dataset.fx = fx;
    return el;
  };

  /* ---------- 25 módulos, montados a partir de conteudo.js ---------- */
  const trilho = document.getElementById("trilho");
  const paineis = document.getElementById("paineis");
  const telaModulos = trilho.closest(".slide");
  let numero = 0;
  cfg.blocos.forEach((b, n) => {
    const li = revelar(novo("li", "peca"), n + 1, "subir");
    const botao = novo("button");
    botao.type = "button";
    botao.append(novo("small", "", `Bloco ${n + 1}`), novo("span", "", b.nome));
    botao.addEventListener("click", () => irPara(slides.indexOf(telaModulos), n + 1));
    li.append(botao);
    trilho.append(li);
    const painel = revelar(novo("ol", "painel"), n + 1, "painel");
    b.modulos.forEach((nome, k) => {
      const item = novo("li");
      item.style.setProperty("--i", k);
      item.append(novo("b", "", ++numero), novo("span", "", nome));
      painel.append(item);
    });
    li.dataset.ate = numero;
    paineis.append(painel);
  });

  /* ---------- Intensivo SIM: disciplinas e degraus de valor ---------- */
  const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const doisDigitos = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const listaDisc = document.getElementById("disciplinas");
  cfg.intensivo.disciplinas.forEach((nome, i) => {
    const li = novo("li", "", nome);
    li.style.setProperty("--i", i);
    listaDisc.append(li);
  });
  document.querySelectorAll("[data-escada]").forEach((el) => {
    const d = cfg.intensivo.escada[+el.dataset.escada];
    el.querySelector("small").textContent = d.rotulo;
    el.querySelector("em").textContent = d.detalhe;
    const b = el.querySelector("b");
    b.append(novo("i", "", "R$"), String(d.valor));
  });

  /* ---------- produtos, valores, soma e preço ---------- */
  const temValor = (v) => typeof v === "number";
  function etiquetaValor(item) {
    const el = novo("span", "valor");
    if (temValor(item.valor)) el.textContent = reais(item.valor);
    else el.append(novo("span", item.destaque ? "sem destaque" : "sem", item.rotulo || "Bônus exclusivos"));
    return el;
  }
  // cada item com preço guarda a soma acumulada até ele: a conta sobe enquanto a lista aparece
  let ordem = 0, acumulado = 0;
  const somarAte = (item, el) => {
    if (!temValor(item.valor)) return;
    acumulado += Math.round(item.valor * 100);
    el.dataset.acum = acumulado / 100;
  };
  const listaValores = document.getElementById("valores");
  const telaValores = listaValores.closest(".slide");
  cfg.valores.forEach((item) => {
    const li = revelar(novo("li", "peca"), ++ordem, "subir");
    li.append(novo("span", "nome", item.nome));
    if (item.detalhe) li.append(novo("span", "detalhe", item.detalhe));
    li.append(novo("span", "fio"), etiquetaValor(item));
    somarAte(item, li);
    listaValores.append(li);
  });
  const primeiros = document.getElementById("primeiros");
  if (cfg.tituloPrimeiros) primeiros.append(revelar(novo("h3", "", cfg.tituloPrimeiros), ordem + 1, "subir"));
  cfg.primeiros.forEach((item) => {
    const art = revelar(novo("article", "peca"), ++ordem, "colar");
    art.append(novo("small", "", item.quem), novo("strong", "", item.nome), etiquetaValor(item));
    somarAte(item, art);
    primeiros.append(art);
  });
  const ultimo = document.getElementById("item-final");
  ultimo.dataset.step = ++ordem;
  const nomeFinal = novo("span", "nome", cfg.preparatorio.nome);
  if (cfg.preparatorio.detalhe) nomeFinal.append(novo("small", "", cfg.preparatorio.detalhe));
  ultimo.append(nomeFinal, etiquetaValor(cfg.preparatorio));
  somarAte(cfg.preparatorio, ultimo);

  const soma = acumulado / 100;
  telaValores.dataset.autoAte = ordem;       // o painel inteiro roda sozinho; o preço vem no clique
  const barraSoma = document.getElementById("soma");
  barraSoma.dataset.step = 1;
  const numeroSoma = barraSoma.querySelector("b");
  document.getElementById("soma-lembrete").textContent = reais(soma);
  document.querySelectorAll("[data-preco]").forEach((el) => (el.dataset.step = ordem + 1));

  let somaAtual = 0, quadroSoma = 0, fimSoma = 0;
  function exibirSoma(v) {
    somaAtual = v;
    numeroSoma.textContent = doisDigitos(v);
  }
  function animarSoma(alvo, rapido) {
    cancelAnimationFrame(quadroSoma);
    clearTimeout(fimSoma);
    if (rapido) return exibirSoma(alvo);
    const de = somaAtual, ini = performance.now(), dur = 420;
    const f = (agora) => {
      const t = Math.min(1, (agora - ini) / dur);
      exibirSoma(de + (alvo - de) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) quadroSoma = requestAnimationFrame(f);
    };
    quadroSoma = requestAnimationFrame(f);
    fimSoma = setTimeout(() => { cancelAnimationFrame(quadroSoma); exibirSoma(alvo); }, dur + 150);
  }

  /* ---------- carimbo da recapitulação ---------- */
  const carimbo = document.getElementById("carimbo-recap");
  let escolhido = (+(params.get("carimbo") ?? cfg.carimboEscolhido) || 0) % cfg.carimbos.length;
  carimbo.textContent = cfg.carimbos[escolhido];

  /* ---------- textura de grão e papel rasgado (semente fixa) ---------- */
  const sorteio = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const grao = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 220;
    const x = c.getContext("2d"), r = sorteio(7);
    for (let i = 0; i < 5200; i++) {
      x.fillStyle = r() > 0.5 ? "rgba(255,250,235,.09)" : "rgba(0,0,0,.075)";
      x.fillRect(r() * 220, r() * 220, 1 + r() * 2, 1 + r() * 2);
    }
    return c;
  })();
  document.documentElement.style.setProperty("--grao", `url(${grao.toDataURL()})`);

  function borda(r, w, h, m, amp) {
    const pts = [];
    const lado = (x0, y0, x1, y1, nx, ny) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(8, Math.round(len / 11));
      let onda = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        onda = onda * 0.72 + (r() - 0.5) * amp * 0.9;
        const d = onda + (r() - 0.5) * amp * 0.55;
        pts.push([m + x0 + (x1 - x0) * t + nx * d, m + y0 + (y1 - y0) * t + ny * d]);
      }
    };
    lado(0, 0, w, 0, 0, 1);
    lado(w, 0, w, h, -1, 0);
    lado(w, h, 0, h, 0, -1);
    lado(0, h, 0, 0, 1, 0);
    return pts;
  }
  function traco(x, pts) {
    x.beginPath();
    pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.closePath();
  }
  function rasgar(el, semente) {
    const w = el.offsetWidth, h = el.offsetHeight, m = 30;
    if (!w || !h) return;
    const cor = getComputedStyle(el).getPropertyValue("--cor").trim() || "#f3e9d0";
    const c = document.createElement("canvas");
    c.width = w + m * 2;
    c.height = h + m * 2;
    c.setAttribute("aria-hidden", "true");
    const x = c.getContext("2d"), r = sorteio(semente);
    const amp = Math.min(13, Math.max(7, h / 26));
    const fora = borda(r, w, h, m, amp);
    traco(x, fora);
    x.fillStyle = cor === "#103b30" ? "#d9e0cf" : "#fffdf6";
    x.fill();
    const dentro = fora.map(([a, b]) => {
      const dx = c.width / 2 - a, dy = c.height / 2 - b;
      const k = 3 + r() * 5;
      return [a + Math.sign(dx) * Math.min(Math.abs(dx), k), b + Math.sign(dy) * Math.min(Math.abs(dy), k)];
    });
    traco(x, dentro);
    x.fillStyle = cor;
    x.fill();
    x.save();
    x.clip();
    x.fillStyle = x.createPattern(grao, "repeat");
    x.fillRect(0, 0, c.width, c.height);
    x.restore();
    el.prepend(c);
  }
  // .slide usa visibility:hidden, então as medidas existem mesmo fora da tela
  const desenharPapeis = () => stage.querySelectorAll(".papel").forEach((el, i) => {
    el.querySelector(":scope > canvas")?.remove();
    rasgar(el, 101 + i * 37);
  });
  desenharPapeis();

  /* ---------- passos e movimentos ---------- */
  const total = (s) => Math.max(0, ...[...s.querySelectorAll("[data-step]")].map((e) => +e.dataset.step));
  // data-auto = duração (ms) do movimento que roda sozinho ao entrar na tela
  // data-auto-ate = até que passo o movimento vai (padrão: todos); o resto continua no clique
  const piso = (s) => (+s.dataset.auto ? +s.dataset.autoAte || total(s) : +s.dataset.inicio || 0);

  // cada item do movimento ganha o seu atraso, espalhados do começo ao fim da duração
  slides.forEach((s) => {
    const dur = +s.dataset.auto;
    if (!dur) return;
    const ate = piso(s), ini = 250, fim = dur - 650;
    s.querySelectorAll("[data-step]").forEach((e) => {
      const k = +e.dataset.step;
      if (k <= ate && e.dataset.atraso === undefined) e.dataset.atraso = Math.round(ini + (ate > 1 ? ((k - 1) / (ate - 1)) * (fim - ini) : 0));
    });
  });

  const pendentes = new Set();
  let snaps = [], fimMov = 0;
  function agendar(fn, ms, el) {
    const p = { fn, el };
    if (el) el._ag = true;
    p.id = setTimeout(() => { pendentes.delete(p); fn(false); }, ms);
    pendentes.add(p);
    fimMov = Math.max(fimMov, performance.now() + ms + 300);
  }
  const emCurso = () => pendentes.size > 0 || performance.now() < fimMov;
  function cancelarMovimento() {
    pendentes.forEach((p) => { clearTimeout(p.id); if (p.el) p.el._ag = false; });
    pendentes.clear();
    snaps = [];
    fimMov = 0;
    pararPreco();
  }
  // termina o movimento na hora: o que faltava aparece e os números vão ao valor final
  function completar() {
    const lista = [...pendentes];
    pendentes.clear();
    lista.forEach((p) => { clearTimeout(p.id); p.fn(true); });
    snaps.forEach((f) => f());
    snaps = [];
    fimMov = 0;
  }

  /* ---------- preço: a soma aparece grande, sem risco, e cai até o valor final ---------- */
  const preco = document.querySelector(".preco");
  const numeroPreco = preco.querySelector("[data-final]");
  let tempos = [], quadroPreco = 0;
  function pararPreco() {
    tempos.forEach(clearTimeout);
    tempos = [];
    cancelAnimationFrame(quadroPreco);
  }
  // cada casa tem um lugar fixo: o que some na queda fica invisível, sem puxar o resto
  const casas = [...doisDigitos(soma)].map((c) => novo("i", /\d/.test(c) ? "casa" : "sinal", c));
  numeroPreco.replaceChildren(...casas);
  function escreverPreco(v) {
    const texto = doisDigitos(v).padStart(casas.length);
    casas.forEach((el, i) => {
      const vazia = texto[i] === " ";
      el.style.visibility = vazia ? "hidden" : "";
      if (!vazia) el.textContent = texto[i];
    });
    numeroPreco.setAttribute("aria-label", texto.trim());
  }
  function derrubarPreco(rapido) {
    const final = +numeroPreco.dataset.final;
    const chegar = () => {
      cancelAnimationFrame(quadroPreco);
      escreverPreco(final);
    };
    pararPreco();
    if (rapido) return escreverPreco(final);
    escreverPreco(soma);
    snaps.push(() => { pararPreco(); chegar(); });
    tempos.push(setTimeout(() => {
      const ini = performance.now(), dur = 2200;
      const f = (agora) => {
        const t = Math.min(1, (agora - ini) / dur);
        const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        escreverPreco(soma + (final - soma) * k);
        if (t < 1) quadroPreco = requestAnimationFrame(f);
        else chegar();
      };
      quadroPreco = requestAnimationFrame(f);
      tempos.push(setTimeout(chegar, dur + 200));
    }, 1000));
  }

  /* ---------- roda 360 da abertura ---------- */
  const angulo = document.getElementById("angulo");
  const telaAbertura = angulo.closest(".slide");
  let graus = 0;
  function girarAte(alvo, dur) {
    const de = graus, ini = performance.now();
    cancelAnimationFrame(girarAte.q);
    clearTimeout(girarAte.t);
    if (!dur) { graus = alvo; angulo.textContent = alvo + "°"; return; }
    const f = (agora) => {
      const t = Math.min(1, (agora - ini) / dur);
      graus = de + (alvo - de) * t;
      angulo.textContent = Math.round(graus) + "°";
      if (t < 1) girarAte.q = requestAnimationFrame(f);
    };
    girarAte.q = requestAnimationFrame(f);
    girarAte.t = setTimeout(() => { graus = alvo; angulo.textContent = alvo + "°"; }, dur + 150);
  }
  function rodaAte(alvo, dur) {
    telaAbertura.style.setProperty("--dur-arco", dur + "ms");
    telaAbertura.style.setProperty("--passo", alvo / 90);
    girarAte(alvo, dur);
  }
  function entrarRoda(rapido) {
    rodaAte(0, 0);
    void telaAbertura.offsetWidth;
    if (rapido) return rodaAte(360, 0);
    agendar((r) => rodaAte(360, r ? 0 : 2500), 350);
    snaps.push(() => rodaAte(360, 0));
  }

  function ligar(e, rapido) {
    e._ag = false;
    e.classList.add("on");
    if (e === preco) derrubarPreco(rapido);
    if (e.dataset.acum !== undefined) animarSoma(+e.dataset.acum, rapido);
  }

  function aplicar(rapido) {
    const s = slides[atual];
    s.querySelectorAll("[data-step]").forEach((e) => {
      const deve = +e.dataset.step <= passo;
      if (!deve) {
        e.classList.remove("on");
        if (e === preco) pararPreco();
      } else if (!e.classList.contains("on") && !e._ag) {
        const ms = rapido ? 0 : +e.dataset.atraso || 0;
        if (ms) agendar((r) => ligar(e, r), ms, e);
        else ligar(e, rapido);
      }
    });
    if (s === telaModulos) {
      [trilho, paineis].forEach((g) => [...g.children].forEach((el, n) => el.classList.toggle("ativo", n === passo - 1)));
      document.getElementById("qtd-mod").textContent = passo ? trilho.children[passo - 1].dataset.ate : 0;
      document.getElementById("nome-bloco").textContent = passo ? cfg.blocos[passo - 1].nome : "";
    }
    const feitos = slides.slice(0, atual).reduce((a, x) => a + total(x) + 1, 0) + passo + 1;
    const tudo = slides.reduce((a, x) => a + total(x) + 1, 0);
    document.querySelector("#progresso i").style.width = (feitos / tudo) * 100 + "%";
    document.getElementById("posicao").textContent = `${atual + 1} / ${slides.length}`;
    pintarSetas();
    history.replaceState(null, "", `${location.pathname}${location.search}#${atual + 1}.${passo}`);
    pintarNotas();
  }

  function irPara(i, p = 0, direcao = 0) {
    if (i < 0 || i >= slides.length) return;
    cancelarMovimento();
    const anterior = slides[atual], proximo = slides[i];
    slides.forEach((s) => s.classList.remove("atual", "saindo", "entra-frente", "entra-tras"));
    if (anterior !== proximo && direcao) {
      anterior.classList.add("saindo");
      proximo.classList.add(direcao > 0 ? "entra-frente" : "entra-tras");
      clearTimeout(irPara.t);
      irPara.t = setTimeout(() => anterior.classList.remove("saindo"), 700);
    }
    const troca = anterior !== proximo || !irPara.feita;   // a primeira entrada também conta como troca
    irPara.feita = true;
    if (troca) {
      proximo.querySelectorAll("[data-step]").forEach((e) => { e.classList.remove("on"); e._ag = false; });
      if (proximo === telaValores) exibirSoma(0);
    }
    // volta, atalho e endereço com passo mostram a tela pronta; a entrada normal toca o movimento
    const rapido = reduzido || direcao < 0 || p > 0;
    atual = i;
    passo = Math.min(Math.max(p, piso(proximo)), total(proximo));
    proximo.classList.add("atual");
    aplicar(rapido);
    if (proximo === telaAbertura && troca) entrarRoda(rapido);
  }

  function avancar() {
    if (emCurso()) { completar(); return; }   // clique no meio do movimento: ele termina na hora, o avanço fica para o próximo clique
    const fim = passo >= total(slides[atual]);
    if (!fim) { passo++; aplicar(); }
    else if (atual < slides.length - 1) irPara(atual + 1, 0, 1);
  }
  function voltar() {
    cancelarMovimento();
    if (passo > piso(slides[atual])) { passo--; aplicar(true); }
    else if (atual > 0) irPara(atual - 1, total(slides[atual - 1]), -1);
  }

  /* ---------- mapa de telas ---------- */
  const mapa = document.getElementById("mapa");
  slides.forEach((s, i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    const n = document.createElement("small");
    n.textContent = `Tela ${i + 1}`;
    b.append(n, s.dataset.nome);
    b.addEventListener("click", () => { mapa.hidden = true; irPara(i, 0, 1); });
    li.append(b);
    mapa.firstElementChild.append(li);
  });
  function alternarMapa() {
    mapa.hidden = !mapa.hidden;
    if (!mapa.hidden) {
      const bs = mapa.querySelectorAll("button");
      bs.forEach((b, i) => b.setAttribute("aria-current", i === atual));
      bs[atual].focus();
    }
  }

  /* ---------- janela de falas ---------- */
  function abrirNotas() {
    janelaNotas = window.open("", "falas-thalita", "width=640,height=520");
    if (!janelaNotas) return alert("O navegador bloqueou a janela de falas. Libere pop-ups para este endereço.");
    const d = janelaNotas.document;
    d.title = "Falas · Preparatório";
    d.head.innerHTML = "<meta charset='utf-8'><title>Falas · Preparatório</title><style>body{font:20px/1.5 system-ui;margin:0;padding:24px;background:#0b2d25;color:#f3e9d0}h1{font-size:15px;color:#cdee55;margin:0 0 12px}#fala{font-size:30px;line-height:1.4}#prox{margin-top:28px;border-top:1px solid #35594c;padding-top:14px;font-size:16px;opacity:.8}</style>";
    d.body.innerHTML = "<h1 id='onde'></h1><div id='fala'></div><div id='prox'></div>";
    d.addEventListener("keydown", teclas);
    pintarNotas();
  }
  function pintarNotas() {
    if (!janelaNotas || janelaNotas.closed) return;
    const d = janelaNotas.document;
    const faltam = total(slides[atual]) - passo;
    d.getElementById("onde").textContent = `Tela ${atual + 1} de ${slides.length} · ${slides[atual].dataset.nome} · ${faltam ? "faltam " + faltam + " cliques" : "tela completa"}`;
    d.getElementById("fala").textContent = (window.NOTAS || [])[atual] || "";
    d.getElementById("prox").textContent = slides[atual + 1] ? "A seguir: " + slides[atual + 1].dataset.nome : "Última tela.";
  }

  /* ---------- revisão, tela cheia, controles ---------- */
  function alternarRevisao() { document.body.classList.toggle("revisao"); }
  function telaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }
  // celular: duas setas semitransparentes no lugar da barra de controle
  const setaVoltar = document.getElementById("seta-voltar"), setaAvancar = document.getElementById("seta-avancar");
  setaVoltar.addEventListener("click", () => { voltar(); setaVoltar.blur(); });
  setaAvancar.addEventListener("click", () => { avancar(); setaAvancar.blur(); });
  function pintarSetas() {
    setaVoltar.disabled = atual === 0 && passo <= piso(slides[0]);
    setaAvancar.disabled = atual === slides.length - 1 && passo >= total(slides[atual]);
  }
  const acoes = { voltar, avancar, mapa: alternarMapa, notas: abrirNotas, revisao: alternarRevisao, cheia: telaCheia };
  document.getElementById("hud").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    acoes[b.dataset.acao]();
    b.blur();
  });

  let digitado = "";
  function teclas(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (/^\d$/.test(k)) { digitado += k; return; }
    if (k === "Enter" && digitado) { irPara(+digitado - 1, 0, 1); digitado = ""; return; }
    digitado = "";
    if ((k === "Enter" || k === " ") && e.target.closest?.("button, a")) return;
    if (!mapa.hidden && k !== "Escape" && k.toLowerCase() !== "g") return;
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); avancar(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); voltar(); }
    else if (k === "Home") irPara(0, 0, -1);
    else if (k === "End") irPara(slides.length - 1, 0, 1);
    else if (k === "Escape") mapa.hidden = true;
    else if (k.toLowerCase() === "g") alternarMapa();
    else if (k.toLowerCase() === "f") telaCheia();
  }
  document.addEventListener("keydown", teclas);

  let toqueX = null, arrastou = false;
  const vp = document.getElementById("viewport");
  vp.addEventListener("pointerdown", (e) => { toqueX = e.clientX; arrastou = false; });
  vp.addEventListener("pointerup", (e) => {
    if (toqueX === null) return;
    const dx = e.clientX - toqueX;
    if (Math.abs(dx) > 50) { arrastou = true; dx < 0 ? avancar() : voltar(); }
    toqueX = null;
  });
  vp.addEventListener("click", (e) => {
    if (arrastou || e.target.closest("a, button")) return;
    avancar();
  });
  vp.addEventListener("contextmenu", (e) => { e.preventDefault(); voltar(); });

  let sono;
  function acordar() {
    document.body.classList.remove("quieto");
    clearTimeout(sono);
    sono = setTimeout(() => document.body.classList.add("quieto"), 2600);
  }
  document.addEventListener("mousemove", acordar);

  function ajustar() {
    if ((innerHeight > innerWidth) !== retrato) {   // girou o aparelho: troca o layout e refaz o papel
      retrato = !retrato;
      document.body.classList.toggle("movel", retrato);
      desenharPapeis();
    }
    const k = retrato ? Math.min(innerWidth / 1080, innerHeight / 1920) : Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `scale(${k}) translate(-50%, -50%)`;
  }
  addEventListener("resize", ajustar);

  /* ---------- início ---------- */
  if (params.has("palco")) {
    document.body.classList.remove("revisao");
    document.body.classList.add("palco");
  }
  ajustar();
  function doEndereco() {
    const [t, p] = location.hash.slice(1).split(".").map(Number);
    mapa.hidden = true;
    irPara(t ? Math.min(t, slides.length) - 1 : 0, p || 0);
  }
  addEventListener("hashchange", doEndereco);
  doEndereco();
  acordar();

  // usado nos testes
  window.deck = { irPara, avancar, voltar, completar, emCurso, total: (i) => total(slides[i]), telas: slides.length };
})();
