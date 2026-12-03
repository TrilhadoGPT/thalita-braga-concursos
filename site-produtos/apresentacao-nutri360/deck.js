(() => {
  const cfg = window.OFERTA;
  const stage = document.getElementById("stage");
  const slides = [...stage.querySelectorAll(".slide")];
  const params = new URLSearchParams(location.search);
  let atual = 0, passo = 0;
  let janelaNotas = null;

  /* ---------- 25 módulos, montados a partir de conteudo.js ---------- */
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
  if (cfg.moduloExtra) {
    const m = cfg.moduloExtra, n = cfg.blocos.length;
    const li = revelar(novo("li", "peca"), n + 1, "subir");
    const botao = novo("button");
    botao.type = "button";
    botao.append(novo("small", "", m.rotulo), novo("span", "", m.nome));
    botao.addEventListener("click", () => irPara(slides.indexOf(telaModulos), n + 1));
    li.append(botao);
    li.dataset.ate = numero;
    trilho.append(li);
    const painel = revelar(novo("div", "painel extra"), n + 1, "painel");
    const folha = novo("p");
    folha.append(novo("small", "", m.rotulo), novo("strong", "", m.texto));
    painel.append(folha);
    paineis.append(painel);
  }

  /* ---------- quem chega primeiro ---------- */
  const premios = document.getElementById("premios");
  cfg.primeiros.forEach((item, n) => {
    const art = revelar(novo("article", "peca"), n + 1, "degrau");
    const premio = novo("strong", item.pendente ? "p" : "", item.nome);
    if (item.nome.length > 36) premio.classList.add("longo");
    art.append(novo("b", "medalha", item.selo), novo("span", "quem", item.quem), premio);
    if (item.detalhe) art.append(novo("em", "", item.detalhe));
    premios.append(art);
  });

  /* ---------- produtos, valores, soma e preço ---------- */
  const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const temValor = (v) => typeof v === "number";
  function etiquetaValor(item) {
    const el = novo("span", "valor");
    if (temValor(item.valor)) el.textContent = reais(item.valor);
    else el.append(novo("span", item.destaque ? "sem destaque" : "sem", item.rotulo || "Bônus exclusivos"));
    return el;
  }
  const listaValores = document.getElementById("valores");
  let ordem = 0;
  cfg.valores.forEach((item) => {
    const li = revelar(novo("li", "peca"), ++ordem, "subir");
    li.append(novo("span", "nome", item.nome));
    if (item.detalhe) li.append(novo("span", "detalhe", item.detalhe));
    li.append(novo("span", "fio"), etiquetaValor(item));
    listaValores.append(li);
  });
  const primeiros = document.getElementById("primeiros");
  primeiros.append(revelar(novo("h3", "peca", "para quem chega primeiro"), ordem + 1, "escrever"));
  cfg.primeiros.forEach((item) => {
    const art = revelar(novo("article", "peca"), ++ordem, "colar");
    art.append(novo("small", "", item.quem), novo("strong", item.pendente ? "p" : "", item.nome));
    if (!item.pendente) art.append(etiquetaValor(item));
    primeiros.append(art);
  });
  const ultimo = document.getElementById("item-final");
  ultimo.dataset.step = ++ordem;
  const nomeFinal = novo("span", "nome", cfg.preparatorio.nome);
  if (cfg.preparatorio.detalhe) nomeFinal.append(novo("small", "", cfg.preparatorio.detalhe));
  ultimo.append(nomeFinal, etiquetaValor(cfg.preparatorio));

  // a soma conta tudo o que tem preço, em centavos para não acumular erro
  const soma = [...cfg.valores, ...cfg.primeiros, cfg.preparatorio]
    .filter((i) => temValor(i.valor))
    .reduce((a, i) => a + Math.round(i.valor * 100), 0) / 100;
  const barraSoma = document.getElementById("soma");
  barraSoma.dataset.step = ++ordem;
  barraSoma.querySelector("b").dataset.conta = soma;
  document.getElementById("soma-lembrete").textContent = reais(soma);
  const base = ++ordem;
  document.querySelectorAll("[data-preco]").forEach((el) => (el.dataset.step = base + +el.dataset.preco));

  /* ---------- carimbo da recapitulação ---------- */
  const carimbo = document.getElementById("carimbo-recap");
  let escolhido = (+(params.get("carimbo") ?? cfg.carimboEscolhido) || 0) % cfg.carimbos.length;
  carimbo.textContent = cfg.carimbos[escolhido];
  function trocarCarimbo() {
    escolhido = (escolhido + 1) % cfg.carimbos.length;
    carimbo.textContent = cfg.carimbos[escolhido];
    if (carimbo.classList.contains("on")) {
      carimbo.classList.remove("on");
      void carimbo.offsetWidth;
      carimbo.classList.add("on");
    }
  }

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
  stage.querySelectorAll(".papel").forEach((el, i) => rasgar(el, 101 + i * 37));

  /* ---------- passos ---------- */
  const total = (s) => Math.max(0, ...[...s.querySelectorAll("[data-step]")].map((e) => +e.dataset.step));

  function contar(el) {
    const alvo = +el.dataset.conta, casas = +el.dataset.casas || 0, ini = performance.now(), dur = 900;
    const fmt = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
    cancelAnimationFrame(el._quadro);
    clearTimeout(el._fim);
    const f = (agora) => {
      const t = Math.min(1, (agora - ini) / dur);
      el.textContent = fmt(alvo * (1 - Math.pow(1 - t, 4)));
      if (t < 1) el._quadro = requestAnimationFrame(f);
    };
    el._quadro = requestAnimationFrame(f);
    el._fim = setTimeout(() => (el.textContent = fmt(alvo)), dur + 150);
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
  const doisDigitos = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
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
  function derrubarPreco() {
    const final = +numeroPreco.dataset.final;
    const chegar = () => {
      cancelAnimationFrame(quadroPreco);
      escreverPreco(final);
    };
    pararPreco();
    escreverPreco(soma);
    tempos.push(setTimeout(() => {
      const ini = performance.now(), dur = 1800;
      const f = (agora) => {
        const t = Math.min(1, (agora - ini) / dur);
        const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        escreverPreco(soma + (final - soma) * k);
        if (t < 1) quadroPreco = requestAnimationFrame(f);
        else chegar();
      };
      quadroPreco = requestAnimationFrame(f);
      tempos.push(setTimeout(chegar, dur + 200));
    }, 900));
  }

  /* ---------- roda 360 da abertura ---------- */
  const angulo = document.getElementById("angulo");
  const telaAbertura = angulo.closest(".slide");
  let graus = 0;
  function girarAte(alvo) {
    const de = graus, ini = performance.now(), dur = 850;
    cancelAnimationFrame(girarAte.q);
    clearTimeout(girarAte.t);
    const f = (agora) => {
      const t = Math.min(1, (agora - ini) / dur);
      graus = de + (alvo - de) * (1 - Math.pow(1 - t, 3));
      angulo.textContent = Math.round(graus) + "°";
      if (t < 1) girarAte.q = requestAnimationFrame(f);
    };
    girarAte.q = requestAnimationFrame(f);
    girarAte.t = setTimeout(() => { graus = alvo; angulo.textContent = alvo + "°"; }, dur + 150);
  }

  function aplicar() {
    const s = slides[atual];
    s.querySelectorAll("[data-step]").forEach((e) => {
      const deve = +e.dataset.step <= passo;
      const estava = e.classList.contains("on");
      e.classList.toggle("on", deve);
      if (e === preco && !deve) pararPreco();
      if (deve && !estava) {
        if (e === preco) derrubarPreco();
        const n = e.matches("[data-conta]") ? e : e.querySelector("[data-conta]");
        if (n) contar(n);
      }
    });
    if (s === telaAbertura) {
      s.style.setProperty("--passo", passo);
      girarAte(passo * 90);
    }
    if (s === telaModulos) {
      [trilho, paineis].forEach((g) => [...g.children].forEach((el, n) => el.classList.toggle("ativo", n === passo - 1)));
      document.getElementById("qtd-mod").textContent = passo ? trilho.children[passo - 1].dataset.ate : 0;
    }
    const feitos = slides.slice(0, atual).reduce((a, x) => a + total(x) + 1, 0) + passo + 1;
    const tudo = slides.reduce((a, x) => a + total(x) + 1, 0);
    document.querySelector("#progresso i").style.width = (feitos / tudo) * 100 + "%";
    document.getElementById("posicao").textContent = `${atual + 1} / ${slides.length}`;
    history.replaceState(null, "", `${location.pathname}${location.search}#${atual + 1}.${passo}`);
    pintarNotas();
  }

  function irPara(i, p = 0, direcao = 0) {
    if (i < 0 || i >= slides.length) return;
    const anterior = slides[atual], novo = slides[i];
    slides.forEach((s) => s.classList.remove("atual", "saindo", "entra-frente", "entra-tras"));
    if (anterior !== novo && direcao) {
      anterior.classList.add("saindo");
      novo.classList.add(direcao > 0 ? "entra-frente" : "entra-tras");
      clearTimeout(irPara.t);
      irPara.t = setTimeout(() => anterior.classList.remove("saindo"), 700);
    }
    if (anterior !== novo) novo.querySelectorAll("[data-step]").forEach((e) => e.classList.remove("on"));
    atual = i;
    passo = Math.min(p, total(novo));
    novo.classList.add("atual");
    aplicar();
  }

  function avancar() {
    if (passo < total(slides[atual])) { passo++; aplicar(); }
    else if (atual < slides.length - 1) irPara(atual + 1, 0, 1);
  }
  function voltar() {
    if (passo > 0) { passo--; aplicar(); }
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
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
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

  // usado nos testes: mostra uma tela completa, sem animação
  window.deck = { irPara, avancar, voltar, total: (i) => total(slides[i]), telas: slides.length };
})();
