'use strict';

// ─── Keep hero text/controls clear of the "More by" strip ────────────────────
(function () {
  const fold = document.querySelector('.fold');
  const bta  = document.querySelector('.bta');
  if (!fold || !bta) return;
  const sync = () => fold.style.setProperty('--bta-h', bta.offsetHeight + 'px');
  sync();
  window.addEventListener('resize', sync, { passive: true });
})();

// ─── Hero carousel ───────────────────────────────────────────────────────────
(function () {
  const slides   = [...document.querySelectorAll('.hc-slide')];
  const dots     = [...document.querySelectorAll('.hc-dot')];
  const fills    = dots.map(d => d.querySelector('.hc-dot-fill'));
  const pauseBtn = document.getElementById('hc-pause-btn');
  const DURATION = 8000; // ms per slide

  let current = 0, paused = false, startTs = null, elapsed = 0, rafId = null;

  function replayZoom(i) {
    const img = slides[i].querySelector('.hc-bg-img');
    img.classList.remove('is-animating');
    void img.offsetWidth; // restart the CSS animation
    img.classList.add('is-animating');
  }

  function goTo(i) {
    slides[current].classList.remove('hc-slide--active');
    dots[current].classList.remove('hc-dot--active');
    fills[current].style.width = '0%';
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('hc-slide--active');
    dots[current].classList.add('hc-dot--active');
    replayZoom(current);
    elapsed = 0;
    startTs = null;
  }

  function tick(ts) {
    if (paused) return;
    if (startTs === null) startTs = ts - elapsed;
    elapsed = ts - startTs;
    fills[current].style.width = Math.min(elapsed / DURATION, 1) * 100 + '%';
    if (elapsed >= DURATION) goTo(current + 1);
    rafId = requestAnimationFrame(tick);
  }

  function jump(i) {
    cancelAnimationFrame(rafId);
    goTo(i);
    if (!paused) rafId = requestAnimationFrame(tick);
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => jump(i)));

  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Play carousel' : 'Pause carousel');
    if (paused) cancelAnimationFrame(rafId);
    else rafId = requestAnimationFrame(tick);
  });

  replayZoom(0);
  rafId = requestAnimationFrame(tick);
})();

// ─── More by TheDevAtlas: video row ──────────────────────────────────────────
// Videos come from data/videos.json (newest first). A GitHub Action refreshes
// that file daily from the YouTube channel — see .github/workflows/update-videos.yml
(function () {
  const MAX = 15;   // latest videos only, so the row stays a row

  const viewport = document.getElementById('bta-viewport');
  const track    = document.getElementById('bta-track');
  const prevBtn  = document.getElementById('bta-prev');
  const nextBtn  = document.getElementById('bta-next');
  const moreCard = track.querySelector('.vcard--more');

  function updateArrows() {
    const max = viewport.scrollWidth - viewport.clientWidth;
    prevBtn.disabled = viewport.scrollLeft <= 1;
    nextBtn.disabled = viewport.scrollLeft >= max - 1;
  }
  const page = dir => viewport.scrollBy({ left: dir * viewport.clientWidth * 0.8, behavior: 'smooth' });
  prevBtn.addEventListener('click', () => page(-1));
  nextBtn.addEventListener('click', () => page(1));
  viewport.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows, { passive: true });

  function buildCard(id, title) {
    const a = document.createElement('a');
    a.className = 'vcard';
    a.href = 'https://www.youtube.com/watch?v=' + id;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    const thumb = document.createElement('div');
    thumb.className = 'vcard-thumb';
    const img = document.createElement('img');
    img.src = 'https://img.youtube.com/vi/' + id + '/hqdefault.jpg';
    img.alt = '';
    img.loading = 'lazy';
    thumb.appendChild(img);

    const p = document.createElement('p');
    p.className = 'vcard-title';
    p.textContent = title || 'Watch on YouTube'; // textContent: no HTML escaping needed

    a.append(thumb, p);
    return a;
  }

  fetch('data/videos.json')
    .then(r => (r.ok ? r.json() : []))
    .catch(() => [])                       // on failure the "See all videos" card still works
    .then(videos => {
      videos.slice(0, MAX).forEach(v => track.insertBefore(buildCard(v.id, v.title), moreCard));
      viewport.scrollLeft = 0;
      updateArrows();
    });

  updateArrows();
})();