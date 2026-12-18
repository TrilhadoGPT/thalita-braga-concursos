/* Curvas de nível que respiram, no fundo da página. Adaptado do estilo C3 (code-animation-prompts):
   campo de relevo somado de cinco manchas lentas, linhas por marching squares. Só decoração. */
(function () {
  var canvas = document.getElementById('contorno');
  if (!canvas || !canvas.getContext) return;
  var c = canvas.getContext('2d');
  var reduzir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var w = 0, h = 0, dpr = 1, raf = 0, ultimo = 0;
  var NIVEIS = 9;

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function desenhar(t) {
    var cols = w < 700 ? 40 : 64;
    var rows = Math.max(8, Math.round(cols * h / w));
    var cw = w / cols, ch = h / rows, m = Math.min(w, h);
    var cen = [0, 1, 2, 3, 4].map(function (i) {
      return [.5 + .34 * Math.sin(t * .09 * (1 + i * .3) + i * 2), .5 + .32 * Math.cos(t * .08 * (1 + i * .2) + i * 1.3), .17 + .05 * i];
    });
    function f(x, y) {
      var v = 0;
      for (var k = 0; k < cen.length; k++) {
        var dx = (x - cen[k][0]) * (w / m), dy = (y - cen[k][1]) * (h / m), r = cen[k][2];
        v += Math.exp(-(dx * dx + dy * dy) / (r * r));
      }
      return v + .06 * Math.sin(x * 9 + t * .2) * Math.cos(y * 7);
    }
    var G = [];
    for (var j = 0; j <= rows; j++) {
      var row = [];
      for (var i = 0; i <= cols; i++) row.push(f(i / cols, j / rows));
      G.push(row);
    }
    c.clearRect(0, 0, w, h);
    for (var L = 1; L <= NIVEIS; L++) {
      var lv = L * .15;
      c.strokeStyle = L === 5 ? 'rgba(31,107,74,.34)' : 'rgba(31,107,74,' + (.07 + L * .012) + ')';
      c.lineWidth = L === 5 ? 1.4 : 1;
      c.beginPath();
      for (var jj = 0; jj < rows; jj++) {
        for (var ii = 0; ii < cols; ii++) {
          var a = G[jj][ii], b = G[jj][ii + 1], d = G[jj + 1][ii], e = G[jj + 1][ii + 1];
          var idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (e > lv ? 2 : 0) | (d > lv ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          var x = ii * cw, y = jj * ch;
          var T = [x + cw * (lv - a) / (b - a), y], R = [x + cw, y + ch * (lv - b) / (e - b)];
          var B = [x + cw * (lv - d) / (e - d), y + ch], Lf = [x, y + ch * (lv - a) / (d - a)];
          var seg = { 1: [Lf, B], 2: [B, R], 3: [Lf, R], 4: [T, R], 5: [Lf, T, B, R], 6: [T, B], 7: [Lf, T], 8: [Lf, T], 9: [T, B], 10: [T, R, Lf, B], 11: [T, R], 12: [Lf, R], 13: [B, R], 14: [Lf, B] }[idx];
          for (var s = 0; s < seg.length; s += 2) { c.moveTo(seg[s][0], seg[s][1]); c.lineTo(seg[s + 1][0], seg[s + 1][1]); }
        }
      }
      c.stroke();
    }
  }

  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    if (agora - ultimo < 50) return; // cerca de 20 quadros por segundo
    ultimo = agora;
    desenhar(agora / 1000);
  }

  function iniciar() {
    medir();
    if (reduzir) { desenhar(4); return; }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(quadro);
  }

  var espera;
  window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(iniciar, 150); });
  document.addEventListener('visibilitychange', function () {
    if (reduzir) return;
    if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(quadro);
  });
  iniciar();
})();
