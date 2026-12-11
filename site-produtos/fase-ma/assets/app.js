// O preço vem de /fase-ma/preco, que lê o que a Kiwify está cobrando. Nenhum valor fica fixo aqui.
// Um checkout por faixa de preço, na ordem das ofertas da Kiwify (01 a 07).
const CHECKOUTS = {
  97: 'https://pay.kiwify.com.br/aebEXzc',  // 01: primeiras 25 vendas
  107: 'https://pay.kiwify.com.br/OttddJI', // 02
  117: 'https://pay.kiwify.com.br/pb9Mitr', // 03
  127: 'https://pay.kiwify.com.br/62xPvxx', // 04
  137: 'https://pay.kiwify.com.br/6ygsSDN', // 05
  147: 'https://pay.kiwify.com.br/KkBApn0', // 06
  157: 'https://pay.kiwify.com.br/MCBT4E7', // 07: teto
};

const CONFIG = {
  checkout: CHECKOUTS[97],
  // Preenchido com o preço do momento; o tracking.js usa este valor nos eventos do GTM.
  PRECO_FASEMA: '',
};
// Ao alterar este arquivo ou o style.css depois de publicar, troque o ?v= no index.html.
// Sem isso, quem já visitou continua vendo a versão antiga por até 4 horas.

const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const TETO = 157;
// A barra e o "faltam X vendas" só aparecem na reta final de cada etapa.
const CONTAR_QUANDO_FALTAREM = 10;
const reais = (valor) => `R$\u00a0${valor.toFixed(2).replace('.', ',')}`;

function linkDeCompra(preco) {
  const link = new URL(CHECKOUTS[Math.round(preco)] || CONFIG.checkout);
  const visita = new URLSearchParams(location.search);
  for (const nome of UTMS) {
    if (visita.get(nome)) link.searchParams.set(nome, visita.get(nome));
  }
  return link.href;
}

function diasAteAProva() {
  // en-CA devolve AAAA-MM-DD; o fuso fixo evita contar errado para quem está fora de Brasília.
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  return Math.round((Date.parse('2027-04-11') - Date.parse(hoje)) / 86400000);
}

function mostrarContador() {
  const dias = diasAteAProva();
  if (dias < 0) return;
  const contador = document.getElementById('contador');
  if (dias === 0) {
    contador.textContent = 'A prova é hoje';
  } else {
    const numero = document.createElement('strong');
    numero.textContent = dias === 1 ? '1 dia' : `${dias} dias`;
    contador.append(dias === 1 ? 'Falta ' : 'Faltam ', numero, ' para a prova');
  }
  contador.hidden = false;
}

const todos = (seletor) => document.querySelectorAll(seletor);
const mostrar = (seletor, visivel) => todos(seletor).forEach((el) => { el.hidden = !visivel; });

function textoDaMeta(dados) {
  if (dados.proximo_preco === null) return `O valor chegou ao limite de ${reais(TETO)}.`;
  if (dados.reajuste_pendente) {
    return `Meta atingida: o valor sobe para ${reais(dados.proximo_preco)} a qualquer momento.`;
  }
  const quantas = dados.faltam === 1 ? 'Falta 1 venda' : `Faltam ${dados.faltam} vendas`;
  return `${quantas} para o valor subir para ${reais(dados.proximo_preco)}.`;
}

function mostrarPreco(dados) {
  // Com a contagem ligada, a faixa manda: cada faixa tem o seu checkout com o preço dela.
  const pelaFaixa = dados && dados.contagem_ativa && Number.isInteger(dados.faixa)
    ? Math.min(97 + 10 * dados.faixa, TETO) : null;
  const preco = pelaFaixa ?? (dados ? dados.preco_atual : null);
  const link = linkDeCompra(preco);
  todos('[data-comprar]').forEach((botao) => { botao.href = link; });
  CONFIG.PRECO_FASEMA = preco ? preco.toFixed(2).replace('.', ',') : '';
  mostrar('.com-preco', Boolean(preco));
  mostrar('.sem-preco', !preco);
  const contando = Boolean(dados && dados.contagem_ativa);
  const noTeto = contando && dados.proximo_preco === null;
  const retaFinal = contando && !noTeto && dados.faltam <= CONTAR_QUANDO_FALTAREM;
  mostrar('.barra', retaFinal);
  mostrar('[data-faltam]', retaFinal || noTeto);
  todos('[data-preco]').forEach((el) => { el.textContent = preco ? reais(preco) : ''; });
  todos('[data-cta]').forEach((el) => {
    el.textContent = preco ? `Quero meu material por ${reais(preco)}` : 'Quero meu material';
  });
  todos('[data-degrau]').forEach((el) => {
    const atual = Boolean(preco) && Math.abs(97 + 10 * Number(el.dataset.degrau) - preco) < 0.01;
    el.classList.toggle('atual', atual);
    el.classList.toggle('feito', Boolean(preco) && 97 + 10 * Number(el.dataset.degrau) < preco - 0.01);
    if (atual) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
  if (!retaFinal && !noTeto) return;

  todos('[data-faltam]').forEach((el) => { el.textContent = textoDaMeta(dados); });
  const faltam = dados.faltam ?? 0;
  const cheias = Math.max(25 - faltam, 0);
  todos('.barra').forEach((barra) => {
    barra.setAttribute('aria-valuenow', String(cheias));
    barra.querySelectorAll('i').forEach((casa, i) => casa.classList.toggle('cheia', i < cheias));
  });
}

function avisarMudancaDeFaixa(dados) {
  if (!dados || !dados.contagem_ativa) return;
  try {
    const anterior = localStorage.getItem('mn_fasema_faixa');
    localStorage.setItem('mn_fasema_faixa', String(dados.faixa));
    if (anterior === null || anterior === String(dados.faixa)) return;
  } catch (_) {
    return; // sem armazenamento não há como comparar
  }
  (window.dataLayer = window.dataLayer || []).push({
    event: 'price_tier_change',
    faixa: dados.faixa,
    preco_atual: dados.preco_atual,
    total_vendas: dados.total_vendas,
  });
}

async function atualizarPreco() {
  let dados = null;
  try {
    const resposta = await fetch('/fase-ma/preco', { signal: AbortSignal.timeout(4000) });
    if (resposta.ok) dados = await resposta.json();
  } catch (_) {
    // sem resposta: a página mostra só a regra e o checkout informa o valor
  }
  if (dados && !(dados.preco_atual > 0 && dados.preco_atual <= TETO)) dados = null;
  mostrarPreco(dados);
  avisarMudancaDeFaixa(dados);
}

function animarEntradas() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Nada é escondido antes: o elemento só anima no instante em que entra na tela.
  let primeiraLeitura = true;
  const observador = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      observador.unobserve(target);
      if (primeiraLeitura) continue;
      target.animate(
        [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
        { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' },
      );
    }
    primeiraLeitura = false;
  });
  todos('[data-entra]').forEach((el) => observador.observe(el));
}

const oferta = document.getElementById('oferta');
const ofertaFinal = oferta.cloneNode(true);
ofertaFinal.id = 'oferta-final';
document.getElementById('faq').before(ofertaFinal);

const linkInicial = linkDeCompra(97);
todos('[data-comprar]').forEach((botao) => { botao.href = linkInicial; });

mostrarContador();
animarEntradas();
// O tracking.js espera esta promessa para registrar a visita já com o preço certo.
window.mnPreco = atualizarPreco();
setInterval(() => { if (!document.hidden) atualizarPreco(); }, 60000);
