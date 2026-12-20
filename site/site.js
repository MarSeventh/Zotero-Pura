'use strict';

const demo = document.querySelector('#demo');
const video = demo.querySelector('video');
const controls = demo.querySelector('figcaption');
const playButton = document.querySelector('#play');
const expandButton = document.querySelector('#expand');
const chapters = [...demo.querySelectorAll('[data-start]')];
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

function label(button, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
}

function playbackState() {
  demo.classList.toggle('playing', !video.paused);
  label(playButton, video.paused ? '播放' : '暂停');
}

function play() {
  // A browser may require a user gesture even when the video is muted.
  video.play().catch(playbackState);
}

function toggle() {
  if (video.paused) play();
  else video.pause();
}

function progress() {
  for (const [index, button] of chapters.entries()) {
    const start = Number(button.dataset.start);
    const next = chapters[index + 1];
    const end = next ? Number(next.dataset.start) : video.duration;
    const active = video.currentTime >= start && (!next || video.currentTime < end);
    if (active) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
    const ratio = end > start ? (video.currentTime - start) / (end - start) : 0;
    button.style.setProperty('--played', Math.min(1, Math.max(0, ratio)));
  }
}

for (const button of chapters) {
  button.addEventListener('click', () => {
    video.currentTime = Number(button.dataset.start);
    progress();
    play();
  });
}
document.querySelector('a[href="#demo"]').addEventListener('click', () => {
  video.currentTime = 0;
  play();
});
playButton.addEventListener('click', toggle);
video.addEventListener('click', toggle);
video.addEventListener('play', playbackState);
video.addEventListener('pause', playbackState);
video.addEventListener('timeupdate', progress);
document.addEventListener('fullscreenchange', () => {
  label(expandButton, document.fullscreenElement === demo ? '退出全屏' : '全屏');
});
expandButton.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
expandButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement === demo) await document.exitFullscreen();
    else if (document.fullscreenEnabled) await demo.requestFullscreen();
    else video.webkitEnterFullscreen();
  } catch {
    video.removeEventListener('click', toggle);
    video.controls = true;
    controls.hidden = true;
  }
});

function showPoster() {
  controls.hidden = true;
  document.querySelector('a[href="#demo"]').hidden = true;
  const poster = new Image();
  poster.src = video.poster;
  poster.alt = 'Pura 在 PDF 旁回答问题，引用指向原文页面。';
  video.replaceWith(poster);
}

if (video.error) {
  showPoster();
} else {
  video.addEventListener('error', showPoster);
  video.controls = false;
  controls.hidden = false;
  progress();
  if (!motion.matches && !navigator.connection?.saveData) play();
  motion.addEventListener('change', () => {
    if (motion.matches) video.pause();
  });
}
