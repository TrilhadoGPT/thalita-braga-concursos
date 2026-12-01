/* Virada da Nutri · última chamada: contagem, troca "amanhã" -> "hoje" e encerramento. Roda depois de app.js e tracking.js. */
(() => {
  const d = document;
  const HOJE_DESDE = Date.parse("2026-12-02T00:00:00-03:00");
  const FIM = Date.parse("2026-12-02T15:00:00-03:00");
  const $$ = (s) => Array.from(d.querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, "0");
  let timer = null;

  const encerra = () => {
    $$("[data-alerta]").forEach((el) => { el.textContent = "Inscrições encerradas"; });
    $$('[data-checkout="virada"]').forEach((a) => {
      a.removeAttribute("data-checkout");
      a.removeAttribute("rel");
      a.href = "#perguntas";
      a.classList.add("is-off");
      a.setAttribute("aria-disabled", "true");
      a.textContent = "Inscrições encerradas";
    });
    $$(".stick").forEach((el) => { el.hidden = true; });
  };

  const tick = () => {
    const agora = Date.now();
    if (agora >= HOJE_DESDE) $$("[data-quando]").forEach((el) => { el.textContent = "hoje"; });
    if (agora >= FIM) { clearInterval(timer); encerra(); return; }
    const s = Math.floor((FIM - agora) / 1000);
    const dias = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    const texto = `${dias ? dias + "d " : ""}${pad(h)}h ${pad(m)}min ${pad(s % 60)}s`;
    $$("[data-relogio]").forEach((el) => { el.textContent = texto; });
  };

  timer = setInterval(tick, 1000);
  tick();
})();
