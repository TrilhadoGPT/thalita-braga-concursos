/* Movimento das 3 páginas: entrada suave das dobras e, na página C, a cena noturna desenhada em canvas com grão de filme.
   Tudo é decorativo: sem JavaScript ou com "reduzir movimento", o conteúdo aparece inteiro e parado. */
(() => {
  const d = document;
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!parado && "IntersectionObserver" in window) {
    d.documentElement.classList.add("fx");
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    d.querySelectorAll("main .wrap>*").forEach((el) => { el.classList.add("sobe"); io.observe(el); });
  }

  const cena = d.querySelector("canvas.cena");
  if (!cena) return;

  /* números pseudoaleatórios com semente: a cena é sempre a mesma */
  const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const r = rng(59);
  const luzes = Array.from({ length: 34 }, () => ({ x: .06 + r() * .5, y: .1 + r() * .34, raio: .008 + r() * .022, f: r() * 6.28, cor: r() > .35 ? "255,176,74" : "120,190,200" }));
  const c = cena.getContext("2d");
  const W = 800, H = 1000;
  cena.width = W; cena.height = H;

  const brilho = (x, y, raio, cor, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, raio);
    g.addColorStop(0, `rgba(${cor},${a})`); g.addColorStop(1, `rgba(${cor},0)`);
    c.fillStyle = g; c.fillRect(x - raio, y - raio, raio * 2, raio * 2);
  };
  const forma = (pontos, cor) => { c.fillStyle = cor; c.beginPath(); pontos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

  const desenha = (t) => {
    c.fillStyle = "#071519"; c.fillRect(0, 0, W, H);
    /* janela com luzes da cidade desfocadas */
    c.fillStyle = "#0b2028"; c.fillRect(40, 70, 470, 440);
    luzes.forEach((l) => brilho(l.x * W, l.y * H, l.raio * W * 1.6, l.cor, .32 + .16 * Math.sin(t * .7 + l.f)));
    c.fillStyle = "#050f12"; [40, 270, 504].forEach((x) => c.fillRect(x, 70, 9, 440)); c.fillRect(40, 290, 473, 8);
    const pulso = 1 + .035 * Math.sin(t * 2.1) + .015 * Math.sin(t * 7.3);
    /* mesa */
    const mesa = c.createLinearGradient(0, 640, 0, H); mesa.addColorStop(0, "#3a2210"); mesa.addColorStop(1, "#0d0805");
    c.fillStyle = mesa; c.fillRect(0, 650, W, 350);
    /* luminária e cone de luz */
    const cone = c.createLinearGradient(0, 330, 0, 860); cone.addColorStop(0, `rgba(255,180,80,${.34 * pulso})`); cone.addColorStop(1, "rgba(255,180,80,0)");
    forma([[560, 345], [690, 345], [790, 860], [250, 860]], cone);
    c.strokeStyle = "#17100a"; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(748, 700); c.lineTo(735, 420); c.lineTo(640, 290); c.stroke();
    c.fillStyle = "#17100a"; c.beginPath(); c.ellipse(748, 705, 55, 14, 0, 0, 7); c.fill();
    forma([[590, 250], [665, 250], [712, 345], [540, 345]], "#24180c");
    brilho(626, 352, 190 * pulso, "255,190,95", .75); c.fillStyle = "#ffe9bd"; c.beginPath(); c.ellipse(626, 345, 74, 9, 0, 0, 7); c.fill();
    brilho(470, 800, 330 * pulso, "255,160,60", .26);
    /* caderno aberto */
    forma([[70, 790], [365, 735], [395, 905], [75, 970]], "#d9b987");
    forma([[365, 735], [640, 765], [655, 925], [395, 905]], "#eccf9c");
    c.strokeStyle = "rgba(60,35,12,.38)"; c.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      c.beginPath(); c.moveTo(110, 808 + i * 20); c.lineTo(340, 766 + i * 20); c.stroke();
      c.beginPath(); c.moveTo(412, 767 + i * 20); c.lineTo(i % 3 === 2 ? 530 : 605, 780 + i * 20 + (i % 3 === 2 ? -9 : 0)); c.stroke();
    }
    c.strokeStyle = "#15100b"; c.lineWidth = 11; c.beginPath(); c.moveTo(430, 905); c.lineTo(585, 830); c.stroke();
    /* xícara com vapor */
    c.fillStyle = "#c9a368"; c.beginPath(); c.moveTo(655, 770); c.quadraticCurveTo(662, 865, 710, 868); c.quadraticCurveTo(758, 865, 765, 770); c.fill();
    c.fillStyle = "#4a2408"; c.beginPath(); c.ellipse(710, 770, 55, 13, 0, 0, 7); c.fill();
    c.strokeStyle = "#c9a368"; c.lineWidth = 9; c.beginPath(); c.arc(768, 808, 22, -1.4, 1.5); c.stroke();
    c.lineWidth = 5;
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = `rgba(255,236,205,${.16 - k * .035})`; c.beginPath();
      for (let y = 0; y <= 150; y += 10) {
        const x = 688 + k * 22 + Math.sin(y * .05 + t * 1.5 + k * 2) * (6 + y * .09);
        y ? c.lineTo(x, 750 - y) : c.moveTo(x, 750);
      }
      c.stroke();
    }
    /* vazamento de luz e vinheta do filme */
    brilho(W * (.08 + .09 * Math.sin(t * .45)), H * .28, 520, "255,122,42", .1 + .05 * Math.sin(t * 1.3));
    const v = c.createRadialGradient(W / 2, H / 2, 280, W / 2, H / 2, 700); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.72)");
    c.fillStyle = v; c.fillRect(0, 0, W, H);
  };

  desenha(0);
  if (parado) return;

  /* grão sobre a página inteira, em baixa resolução para não pesar no celular */
  const grao = d.createElement("canvas"); grao.className = "grao"; grao.setAttribute("aria-hidden", "true");
  grao.width = 220; grao.height = 390; d.body.appendChild(grao);
  const gc = grao.getContext("2d"), px = gc.createImageData(220, 390);

  let visivel = true, ultimo = 0;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(cena);
  const quadro = (ms) => {
    if (ms - ultimo > 82) {
      ultimo = ms;
      if (visivel) desenha(ms / 1000);
      for (let i = 0; i < px.data.length; i += 4) { const g = Math.random() * 255; px.data[i] = px.data[i + 1] = px.data[i + 2] = g; px.data[i + 3] = 255; }
      gc.putImageData(px, 0, 0);
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
})();
