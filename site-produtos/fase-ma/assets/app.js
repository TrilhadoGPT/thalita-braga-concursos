// Preencha entre as aspas. Se mudar um preço, mude também no index.html, que vale para quem está sem JavaScript.
const CONFIG = {
  // Preço anterior, que aparece riscado. Vazio, somem o "de", o "por" e a linha "Valor promocional de lançamento".
  precoDe: 'R$ 157,90',
  // Preço à vista.
  preco: 'R$ 97,00',
  // Parcelamento, sem o "ou", que já está na página. Exemplo: '00x de R$ 00,00'. Vazio, a linha não aparece.
  parcelamento: '',
  // Link de compra completo. Exemplo: 'https://pay.kiwify.com.br/codigo'
  checkout: 'https://pay.kiwify.com.br/aebEXzc',
  // Só o número do Pixel da Meta. Vazio, nenhum rastreamento é carregado.
  pixelMeta: '',
};
// Ao alterar este arquivo ou o style.css depois de publicar, troque ?v=1 por ?v=2 no index.html.
// Sem isso, quem já visitou continua vendo a versão antiga por até 4 horas.

const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

function linkDeCompra() {
  const endereco = CONFIG.checkout.trim();
  if (!endereco) return '';
  const link = new URL(/^https?:\/\//i.test(endereco) ? endereco : `https://${endereco}`);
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

function carregarPixel() {
  const fila = function (...args) {
    if (fila.callMethod) fila.callMethod(...args);
    else fila.queue.push(args);
  };
  Object.assign(fila, { push: fila, loaded: true, version: '2.0', queue: [] });
  window.fbq = window._fbq = fila;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(script);
  window.fbq('init', CONFIG.pixelMeta.trim());
  window.fbq('track', 'PageView');
}

function ligarCompra(secao, link) {
  const botao = secao.querySelector('[data-comprar]');
  if (link) botao.href = link;
  botao.addEventListener('click', (evento) => {
    if (link) {
      window.fbq?.('track', 'InitiateCheckout');
      return;
    }
    evento.preventDefault();
    secao.querySelector('.aviso').textContent = 'O link de compra ainda não foi definido.';
  });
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
  document.querySelectorAll('[data-entra]').forEach((el) => observador.observe(el));
}

for (const campo of document.querySelectorAll('[data-config]')) {
  const valor = CONFIG[campo.dataset.config].trim();
  if (valor) campo.textContent = valor;
}
for (const trecho of document.querySelectorAll('[data-se]')) {
  trecho.hidden = !CONFIG[trecho.dataset.se].trim();
}

const oferta = document.getElementById('oferta');
const ofertaFinal = oferta.cloneNode(true);
ofertaFinal.id = 'oferta-final';
document.getElementById('faq').before(ofertaFinal);

mostrarContador();
if (CONFIG.pixelMeta.trim()) carregarPixel();
const link = linkDeCompra();
ligarCompra(oferta, link);
ligarCompra(ofertaFinal, link);
animarEntradas();
