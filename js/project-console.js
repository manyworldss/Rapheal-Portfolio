// Theme switch, shared with the home page through localStorage.
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('rs-mode', theme); } catch {}
});

// Click a screenshot to see it larger. A native dialog keeps focus inside,
// closes on Escape, and puts focus back on the image that opened it.
(() => {
  const links = [...document.querySelectorAll('a.zoom')];
  if (!links.length || !window.HTMLDialogElement) return;
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Enlarged screenshot');
  box.innerHTML = '<button type="button" class="console-button">Close</button><div class="lightbox-scroll"><img alt=""></div><p></p>';
  document.body.append(box);
  const [close, scroll, caption] = box.children;
  const img = scroll.firstElementChild;
  close.addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box || e.target === scroll) box.close(); });
  links.forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const small = a.querySelector('img');
    // On a phone, some pictures only show their middle. The whole one opens there too.
    const source = a.querySelector('source');
    const isPart = !!source && matchMedia(source.media).matches;
    img.onload = () => scroll.scrollTo(isPart ? (scroll.scrollWidth - scroll.clientWidth) / 2 : 0, 0);
    img.src = a.href;
    img.alt = small.alt;
    img.width = small.getAttribute('width');
    img.height = small.getAttribute('height');
    box.classList.toggle('is-phone', a.classList.contains('phone'));
    box.classList.toggle('is-scene', isPart);
    caption.textContent = a.dataset.caption;
    box.showModal();
    scroll.scrollTo(0, 0);
  }));
})();

// "All projects" goes back to this cartridge still loaded.
try { sessionStorage.setItem('rs-cart', location.pathname.split('/').pop().replace('.html', '')); } catch {}

// Short silent clips: play on screen, stop off screen, always pausable.
document.querySelectorAll('video[data-clip]').forEach((video) => {
  const toggle = video.closest('figure').querySelector('.clip-toggle');
  let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = () => { toggle.textContent = video.paused ? 'Play' : 'Pause'; };
  // With motion off the clip stays still, so show the moment it's about.
  if (!wanted && video.dataset.still) video.poster = video.dataset.still;
  toggle.hidden = false;
  label();
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  toggle.addEventListener('click', () => {
    wanted = video.paused;
    if (wanted) video.play().catch(() => {}); else video.pause();
  });
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && wanted) video.play().catch(() => {});
    else if (!entry.isIntersecting) video.pause();
  }, { threshold: 0.4 }).observe(video);
});
