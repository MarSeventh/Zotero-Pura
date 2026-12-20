'use strict';

const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const shortViewport = matchMedia('(max-height: 510px)');

function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.title = dark ? '切换到浅色模式' : '切换到深色模式';
  theme.setAttribute('aria-label', theme.title);
}

let savedTheme;
try {
  savedTheme = localStorage.getItem('pura-theme');
} catch {
  // The site also works from a local folder or with storage disabled.
}
setTheme(savedTheme === 'dark');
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

// Scroll through the actual workspaces. The first pair is the same view in
// two themes. Later screenshots enter from the right without trapping scroll.
const tour = document.querySelector('.tour');
const stage = tour.querySelector('.stage');
const frame = stage.querySelector('.frame');
const images = [...stage.querySelectorAll('.screen img')];
const captions = [...stage.querySelectorAll('li')];
const steps = stage.querySelector('.steps');
const last = images.length - 1;
let start = 0;
let stride = 0;
let active = -1;
let pendingFrame = 0;
let tracking = false;

function select(index) {
  if (index === active) return;
  active = index;
  captions.forEach((caption, position) => {
    caption.setAttribute('aria-hidden', String(index !== position));
    steps.children[position].setAttribute('aria-current', String(index === position));
  });
}

function ease(value) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

function show(position) {
  const from = Math.floor(position);
  const fraction = ease((position - from - .12) / .68);
  images.forEach((image, index) => {
    const current = index === from;
    const next = index === from + 1;
    const visible = (current && fraction < 1) || (next && fraction > 0);
    if (image.getAttribute('aria-hidden') !== String(!visible)) {
      image.setAttribute('aria-hidden', String(!visible));
    }
    if (!visible) return;
    if (from === 0) {
      image.style.transform = 'none';
      image.style.clipPath = next ? 'circle(' + fraction * 141 + '% at 95% 9%)' : 'none';
    } else {
      const offset = (index - from - fraction) * 100;
      image.style.clipPath = 'none';
      image.style.transform = 'translate3d(' + offset + '%,0,0)';
    }
  });
  select(fraction < .5 ? from : from + 1);
}

function scrollTour() {
  pendingFrame = 0;
  if (!tracking) return;
  const distance = scrollY - start;
  const entry = ease(1 + distance / Math.max(1, start));
  const tilt = (1 - entry) * 23;
  frame.style.transform = 'translateY(' + (entry - 1) * 18 + '%) rotateX(' + tilt + 'deg) scale(' + (.88 + .12 * entry) + ')';
  const position = Math.max(0, Math.min(last, distance / stride));
  show(position);
}

function measure() {
  tracking = !reducedMotion.matches && !shortViewport.matches;
  tour.classList.toggle('tracked', tracking);
  if (!tracking) {
    frame.style.transform = '';
    show(Math.max(0, active));
    return;
  }
  start = tour.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top);
  stride = (tour.offsetHeight - stage.offsetHeight) / last;
  scrollTour();
}

function schedule() {
  if (tracking && !pendingFrame) pendingFrame = requestAnimationFrame(scrollTour);
}

captions.forEach((caption, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.title = caption.querySelector('strong').textContent;
  button.setAttribute('aria-label', button.title);
  button.addEventListener('click', () => {
    if (tracking) window.scrollTo({ top: start + index * stride });
    else show(index);
  });
  steps.append(button);
});

tour.style.setProperty('--steps', last);
tour.classList.add('ready');
steps.hidden = false;
measure();
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', measure);
window.addEventListener('pageshow', measure);
reducedMotion.addEventListener('change', measure);
shortViewport.addEventListener('change', measure);
document.fonts.ready.then(measure);

const deck = document.querySelector('.theme-deck');
const swatches = document.querySelector('.theme-swatches');
const panels = Array.from(deck.querySelectorAll('img'));

function centerTheme(index) {
  const middle = Math.floor(panels.length / 2);
  panels.forEach((panel, i) => {
    const position = (i - index + middle + panels.length) % panels.length - middle;
    panel.style.setProperty('--position', position);
    panel.style.setProperty('--depth', Math.abs(position));
    panel.toggleAttribute('data-current', i === index);
    swatches.children[i].setAttribute('aria-pressed', String(i === index));
  });
}

panels.forEach((panel, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.title = panel.alt;
  button.setAttribute('aria-label', panel.alt);
  button.style.setProperty('--sample', panel.dataset.sample);
  button.addEventListener('click', () => centerTheme(index));
  panel.addEventListener('click', () => centerTheme(index));
  swatches.append(button);
});
centerTheme(Math.floor(panels.length / 2));
swatches.hidden = false;
deck.classList.add('interactive');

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
