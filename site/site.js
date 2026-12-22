'use strict';

const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.title = dark ? '切换到浅色模式' : '切换到深色模式';
  theme.setAttribute('aria-label', theme.title);
}

setTheme(root.dataset.theme === 'dark');
theme.hidden = menu.hidden = false;
theme.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  try {
    localStorage.setItem('pura-theme', root.dataset.theme);
  } catch {
    // Keep this choice for the current page.
  }
});

document.addEventListener('click', event => {
  const open = menu.contains(event.target) && menu.getAttribute('aria-expanded') === 'false';
  menu.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

const hero = document.querySelector('.stage');
let queued = false;

function alignHero() {
  queued = false;
  const progress = reducedMotion.matches ? 0 : Math.min(1, Math.max(0, scrollY / (innerHeight * .4)));
  hero.style.setProperty('--scroll', progress);
}

function scheduleHero() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(alignHero);
}

alignHero();
window.addEventListener('scroll', scheduleHero, { passive: true });
window.addEventListener('resize', scheduleHero);
window.addEventListener('pageshow', scheduleHero);
reducedMotion.addEventListener('change', alignHero);

for (const chapter of document.querySelectorAll('.chapter')) {
  const choices = chapter.querySelector('.choices');
  const options = Array.from(choices.children);
  const panels = options.map(option => option.getAttribute('aria-controls')
    .split(' ').map(id => document.getElementById(id)));

  function show(index) {
    options.forEach((option, i) => {
      option.setAttribute('aria-pressed', String(i === index));
      for (const element of panels[i]) element.inert = i !== index;
    });
  }

  show(0);
  for (const panel of panels.flat()) panel.hidden = false;
  choices.hidden = false;
  options.forEach((option, index) => {
    option.addEventListener('click', () => show(index));
  });
}

const deck = document.querySelector('.theme-deck');
const swatches = document.querySelector('.theme-swatches');
const cards = Array.from(deck.children);
const middle = Math.floor(cards.length / 2);
let position = middle;
let selected = middle;
let animation;

function distance(index) {
  const offset = index - position;
  return offset - Math.round(offset / cards.length) * cards.length;
}

function drawDeck() {
  // Leave room between the two front cards while they exchange stacking order.
  const spread = 42 * Math.sin(position * Math.PI) ** 2;
  cards.forEach((card, i) => {
    const offset = distance(i);
    const depth = Math.abs(offset);
    const gap = Math.sign(offset) * spread / 2;
    const fade = Math.min(1, Math.max(0, (depth - middle) * 2));
    card.style.opacity = 1 - fade * fade * (3 - 2 * fade);
    card.style.setProperty('--slot', offset);
    card.style.setProperty('--depth', depth);
    card.style.setProperty('--gap', gap + '%');
  });
}

function centerTheme(index) {
  selected = (index + cards.length) % cards.length;
  Array.from(swatches.children).forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === selected));
  });
  cancelAnimationFrame(animation);
  const start = position;
  const travel = distance(selected);
  const duration = reducedMotion.matches || !travel ? 0 : 430 + Math.abs(travel) * 215;
  const started = performance.now();

  function step(now) {
    const t = duration ? Math.max(0, Math.min(1, (now - started) / duration)) : 1;
    position = start + travel * t * t * (3 - 2 * t);
    if (t === 1) position = selected;
    drawDeck();
    if (t < 1) animation = requestAnimationFrame(step);
  }
  step(started);
}

cards.forEach((card, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.title = card.alt;
  button.setAttribute('aria-label', card.alt);
  button.style.setProperty('--sample', card.dataset.sample);
  button.addEventListener('click', () => centerTheme(i));
  swatches.append(button);
});
let touchStart;
deck.addEventListener('pointerdown', event => {
  if (event.isPrimary && event.button === 0) {
    touchStart = event.clientX;
    event.target.setPointerCapture(event.pointerId);
  }
});
deck.addEventListener('pointercancel', () => { touchStart = undefined; });
deck.addEventListener('pointerup', event => {
  if (touchStart === undefined || !event.isPrimary) return;
  const dx = event.clientX - touchStart;
  touchStart = undefined;
  const index = cards.indexOf(event.target);
  if (Math.abs(dx) > 32) centerTheme(selected - Math.sign(dx));
  else if (index >= 0) centerTheme(index);
});
reducedMotion.addEventListener('change', () => centerTheme(selected));
centerTheme(middle);
deck.classList.add('interactive');
swatches.hidden = false;

// Native video controls keep scrubbing, volume and fullscreen available.
const watch = document.querySelector('#watch');
const dialog = document.querySelector('#demo');
const video = dialog.querySelector('video');
const chapters = [...dialog.querySelectorAll('[data-start]')];

function openDemo(autoplay) {
  dialog.showModal();
  if (autoplay) video.play().catch(() => {});
}

if (dialog.showModal) {
  watch.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openDemo(true);
  });
  if (location.hash === '#demo') openDemo(!reducedMotion.matches);
  window.addEventListener('hashchange', () => {
    if (location.hash === '#demo' && !dialog.open) openDemo(!reducedMotion.matches);
  });
}
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
    dialog.close();
  }
});
dialog.addEventListener('close', () => {
  video.pause();
  if (location.hash === '#demo') history.replaceState(null, '', location.pathname + location.search);
});
for (const chapter of chapters) {
  chapter.addEventListener('click', () => {
    video.currentTime = Number(chapter.dataset.start);
    video.play().catch(() => {});
  });
}
function updateChapter() {
  const current = chapters.findLast(chapter => video.currentTime >= Number(chapter.dataset.start));
  for (const button of chapters) button.setAttribute('aria-current', String(button === current));
}
video.addEventListener('timeupdate', updateChapter);
updateChapter();
