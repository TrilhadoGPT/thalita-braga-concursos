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

  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };
  const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  /* ---------- tela de preço: degraus montados a partir de conteudo.js ---------- */
  const degraus = document.getElementById("degraus");
  const maior = Math.max(...cfg.escada.map((d) => d.valor));
  let ordem = 1;   // passos 1 e 2 são do título
  cfg.escada.forEach((d) => {
    const linha = novo("div", "degrau" + (d.quente ? " quente" : ""));
    linha.dataset.step = ++ordem;
    linha.dataset.fx = "subir";
    const rot = novo("span", "rot", d.rotulo);
    if (d.detalhe) rot.append(novo("small", "", d.detalhe));
    const trilho = novo("span", "trilho");
    const barra = novo("i");
    barra.style.setProperty("--w", ((d.valor / maior) * 100).toFixed(1) + "%");
    trilho.append(barra);
    const preco = novo("span", "preco");
    preco.append(novo("small", "", "R$"), String(d.valor));
    preco.setAttribute("aria-label", reais(d.valor));
    linha.append(rot, trilho, preco);
    degraus.append(linha);
  });
  // economia de quem compra hoje, calculada dos próprios valores
  const [hoje, lote, final] = cfg.escada.map((d) => d.valor);
  const economia = document.getElementById("economia");
  economia.dataset.step = ++ordem;
  economia.dataset.fx = "subir";
  economia.textContent = `Quem compra hoje economiza ${reais(lote - hoje)} em relação ao lote 01 e ${reais(final - hoje)} em relação ao valor final. O ${reais(hoje)} vale só hoje.`;

  /* ---------- botão do checkout: vale até o horário de conteudo.js ---------- */
  const botaoCheckout = document.getElementById("checkout");
  botaoCheckout.href = cfg.checkout.url;
  const conferirCheckout = () => { botaoCheckout.hidden = Date.now() >= new Date(cfg.checkout.ate).getTime(); };
  conferirCheckout();

  /* ---------- números que sobem ---------- */
  function contar(el) {
    const alvo = +el.dataset.conta, ini = performance.now(), dur = 1000;
    cancelAnimationFrame(el._quadro);
    clearTimeout(el._fim);
    const f = (agora) => {
      const t = Math.min(1, (agora - ini) / dur);
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - t, 4)));
      if (t < 1) el._quadro = requestAnimationFrame(f);
    };
    el._quadro = requestAnimationFrame(f);
    el._fim = setTimeout(() => (el.textContent = alvo), dur + 150);
  }

  /* ---------- passos e movimentos ---------- */
  const total = (s) => Math.max(0, ...[...s.querySelectorAll("[data-step]")].map((e) => +e.dataset.step));
  // data-auto = duração (ms) do movimento que roda sozinho ao entrar na tela (cada item no seu atraso)
  const piso = (s) => (+s.dataset.auto ? total(s) : 0);
  slides.forEach((s) => {
    const dur = +s.dataset.auto;
    if (!dur) return;
    const ate = piso(s), ini = 250, fim = dur - 650;
    s.querySelectorAll("[data-step]").forEach((e) => {
      const k = +e.dataset.step;
      if (e.dataset.atraso === undefined) e.dataset.atraso = Math.round(ini + (ate > 1 ? ((k - 1) / (ate - 1)) * (fim - ini) : 0));
    });
  });

  const pendentes = new Set();
  let fimMov = 0;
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
    fimMov = 0;
  }
  // termina o movimento na hora: o que faltava aparece e os números vão ao valor final
  function completar() {
    const lista = [...pendentes];
    pendentes.clear();
    lista.forEach((p) => { clearTimeout(p.id); p.fn(true); });
    fimMov = 0;
  }

  function ligar(e, rapido) {
    e._ag = false;
    e.classList.add("on");
    // números que sobem: o próprio item ou os de dentro dele
    (e.matches("[data-conta]") ? [e] : [...e.querySelectorAll("[data-conta]")]).forEach((n) => {
      if (rapido) n.textContent = n.dataset.conta; else contar(n);
    });
  }

  function aplicar(rapido) {
    const s = slides[atual];
    s.querySelectorAll("[data-step]").forEach((e) => {
      const deve = +e.dataset.step <= passo;
      if (!deve) {
        e.classList.remove("on");
      } else if (!e.classList.contains("on") && !e._ag) {
        const ms = rapido ? 0 : +e.dataset.atraso || 0;
        if (ms) agendar((r) => ligar(e, r), ms, e);
        else ligar(e, rapido);
      }
    });
    history.replaceState(null, "", `${location.pathname}${location.search}#${atual + 1}.${passo}`);
    pintarSetas();
  }

  function irPara(i, p = 0, direcao = 0) {
    if (i < 0 || i >= slides.length) return;
    cancelarMovimento();
    conferirCheckout();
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
      proximo.querySelectorAll("[data-conta]").forEach((e) => (e.textContent = "0"));
    }
    // volta, atalho e endereço com passo mostram a tela pronta; a entrada normal toca o movimento
    const rapido = reduzido || direcao < 0 || p > 0;
    atual = i;
    passo = Math.min(Math.max(p, piso(proximo)), total(proximo));
    proximo.classList.add("atual");
    aplicar(rapido);
  }

  function avancar() {
    if (emCurso()) { completar(); return; }   // clique no meio do movimento: ele termina na hora
    if (passo < total(slides[atual])) { passo++; aplicar(); }
    else if (atual < slides.length - 1) irPara(atual + 1, 0, 1);
  }
  function voltar() {
    cancelarMovimento();
    if (passo > piso(slides[atual])) { passo--; aplicar(true); }
    else if (atual > 0) irPara(atual - 1, total(slides[atual - 1]), -1);
  }

  /* ---------- setas, mapa de telas ---------- */
  const setaVoltar = document.getElementById("seta-voltar"), setaAvancar = document.getElementById("seta-avancar");
  setaVoltar.addEventListener("click", () => { voltar(); setaVoltar.blur(); });
  setaAvancar.addEventListener("click", () => { avancar(); setaAvancar.blur(); });
  function pintarSetas() {
    setaVoltar.disabled = atual === 0 && passo <= piso(slides[0]);
    setaAvancar.disabled = atual === slides.length - 1 && passo >= total(slides[atual]);
  }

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
  function telaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  /* ---------- teclado, toque, mouse ---------- */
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

  // as setas somem no desktop quando o mouse para; no celular ficam sempre
  let sono;
  function acordar() {
    document.body.classList.remove("quieto");
    clearTimeout(sono);
    sono = setTimeout(() => document.body.classList.add("quieto"), 2600);
  }
  document.addEventListener("mousemove", acordar);

  function ajustar() {
    if ((innerHeight > innerWidth) !== retrato) {   // girou o aparelho: troca o layout
      retrato = !retrato;
      document.body.classList.toggle("movel", retrato);
    }
    const k = retrato ? Math.min(innerWidth / 1080, innerHeight / 1920) : Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `scale(${k}) translate(-50%, -50%)`;
  }
  addEventListener("resize", ajustar);
  // voltar pelo botão do navegador não pode deixar a tela pela metade
  addEventListener("pageshow", (e) => { if (e.persisted) doEndereco(); });

  /* ---------- início ---------- */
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
