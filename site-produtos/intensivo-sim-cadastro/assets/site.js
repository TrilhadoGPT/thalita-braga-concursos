'use strict';

const strip = document.querySelector('.dates');
if (strip) {
  const measure = () => document.documentElement.style.setProperty('--strip', `${strip.offsetHeight}px`);
  measure();
  new ResizeObserver(measure).observe(strip);
}

const deck = document.querySelector('#telas');
if (deck) {
  const slides = [...deck.querySelectorAll('.slide')];
  const prev = document.querySelector('#anterior');
  const next = document.querySelector('#proxima');
  const counter = document.querySelector('#contador');
  const progress = document.querySelector('progress');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const format = value => String(value).padStart(2, '0');
  let current = 0;

  function update() {
    const middle = deck.getBoundingClientRect().top + deck.clientHeight / 2;
    const index = slides.findIndex(slide => slide.getBoundingClientRect().bottom > middle);
    if (index < 0 || index === current) return;
    slides[current].removeAttribute('aria-current');
    current = index;
    slides[current].setAttribute('aria-current', 'step');
    progress.value = current + 1;
    counter.textContent = `${format(current + 1)} / ${format(slides.length)}`;
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  }

  function go(index) {
    if (!slides[index]) return;
    const top = slides[index].getBoundingClientRect().top - deck.getBoundingClientRect().top;
    const skipMotion = reduce.matches || Math.abs(index - current) > 1;
    deck.scrollTo({top: deck.scrollTop + top, behavior: skipMotion ? 'instant' : 'smooth'});
  }

  // As setas verticais também percorrem o conteúdo das telas longas.
  function page(direction) {
    const rect = slides[current].getBoundingClientRect();
    const edge = deck.getBoundingClientRect();
    const left = direction > 0 ? rect.bottom - edge.bottom : edge.top - rect.top;
    if (left > 2) {
      const step = Math.min(left, .85 * deck.clientHeight);
      deck.scrollBy({top: step * direction, behavior: reduce.matches ? 'instant' : 'smooth'});
    } else {
      go(current + direction);
    }
  }

  deck.addEventListener('scroll', update, {passive: true});
  new ResizeObserver(update).observe(deck);
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));

  // Ajusta cada tela para caber inteira na janela aberta.
  function fit() {
    const avail0 = deck.clientHeight;
    slides.forEach(slide => {
      const frame = slide.querySelector('.frame');
      if (!frame) return;
      frame.style.zoom = '1';
      const cs = getComputedStyle(slide);
      const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const avail = avail0 - pad;
      const need = frame.getBoundingClientRect().height;
      if (need > avail + 1) {
        frame.style.zoom = Math.max(0.58, avail / need).toFixed(3);
      }
    });
  }
  fit();
  window.addEventListener('resize', () => { fit(); update(); });
  document.addEventListener('DOMContentLoaded', fit);
  deck.addEventListener('click', event => {
    if (event.target.closest('a, button') || !getSelection().isCollapsed) return;
    page(event.clientX < deck.clientWidth * .25 ? -1 : 1);
  });
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowRight': go(current + 1); break;
      case 'ArrowLeft': go(current - 1); break;
      case 'ArrowDown': case 'PageDown': page(1); break;
      case 'ArrowUp': case 'PageUp': page(-1); break;
      case 'Home': go(0); break;
      case 'End': go(slides.length - 1); break;
      default: return;
    }
    event.preventDefault();
  });
  update();
}
