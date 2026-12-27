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
    // On a phone, a wide scene only shows its middle. The whole one opens there too.
    const isPart = 'part' in a.dataset && matchMedia(a.querySelector('source').media).matches;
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

// Point at a numbered note, or its number on the picture, to light up the part it's about.
if (matchMedia('(hover:hover)').matches) document.querySelectorAll('.has-pins').forEach((picture) => {
  const pins = [...picture.querySelectorAll('.pin')];
  const notes = [...picture.closest('figure').querySelectorAll('.notes li')];
  const spot = document.createElement('span');
  spot.className = 'spot';
  spot.innerHTML = '<i></i>';
  picture.append(spot);
  const light = (note) => {
    const small = matchMedia('(max-width:600px)').matches;
    const [left, top, right, bottom] = (small ? note.dataset.litSmall : note.dataset.lit).split(' ').map(Number);
    const box = { l: left, t: top, w: right - left, h: bottom - top };
    for (const key in box) spot.style.setProperty(`--${key}`, `${box[key]}%`);
    // Nothing goes dark when the part itself is scrolled out of view.
    const at = spot.firstElementChild.getBoundingClientRect();
    if (at.bottom > 90 && at.top < innerHeight - 24) spot.classList.add('on');
  };
  notes.forEach((note, i) => [note, pins[i]].forEach((el) => {
    el.addEventListener('mouseenter', () => light(note));
    el.addEventListener('mouseleave', () => spot.classList.remove('on'));
  }));
});

// "All projects" goes back to this cartridge still loaded.
try { sessionStorage.setItem('rs-cart', location.pathname.split('/').pop().replace('.html', '')); } catch {}

// The demo film. Its buttons sit under the picture, so nothing covers it.
(() => {
  const video = document.querySelector('video[data-demo]');
  if (!video) return;
  const figure = video.closest('figure');
  const [play, full, now] = ['.film-play', '.film-full', '.film-now'].map((name) => figure.querySelector(name));
  const parts = [...figure.querySelectorAll('.film-parts button')];
  const starts = parts.map((part) => Number(part.dataset.at));
  let stopped = false; // someone paused it, so it stays paused

  const draw = () => {
    const time = video.currentTime, end = video.duration || starts[starts.length - 1] + 10;
    const current = Math.max(0, starts.filter((start) => time >= start - 0.05).length - 1);
    parts.forEach((part, i) => {
      const until = starts[i + 1] ?? end;
      part.style.setProperty('--done', Math.min(1, Math.max(0, (time - starts[i]) / (until - starts[i]))));
      if (i === current) part.setAttribute('aria-current', 'true'); else part.removeAttribute('aria-current');
    });
    now.textContent = `${current + 1} of ${parts.length}: ${parts[current].textContent}`;
    figure.classList.toggle('is-playing', !video.paused);
    play.setAttribute('aria-label', video.paused ? (video.ended ? 'Play the film again' : 'Play the film') : 'Pause the film');
  };
  const start = () => { stopped = false; figure.classList.remove('is-waiting'); video.play().catch(() => {}); };
  const toggle = () => { if (video.paused) start(); else { stopped = true; video.pause(); } };

  video.controls = false;
  figure.querySelector('.film-bar').hidden = false;
  ['play', 'pause', 'ended', 'timeupdate', 'seeked', 'loadedmetadata'].forEach((name) => video.addEventListener(name, draw));
  play.addEventListener('click', toggle);
  video.addEventListener('click', () => { if (!document.fullscreenElement) toggle(); });
  // Jumping needs a server that can send part of a file. If this one can't, get the whole film first.
  const jump = async (time) => {
    const canJump = video.seekable.length && video.seekable.end(video.seekable.length - 1) >= time;
    if (!canJump && video.readyState) {
      try {
        const whole = await (await fetch(video.currentSrc)).blob();
        await new Promise((ready) => { video.addEventListener('loadedmetadata', ready, { once: true }); video.src = URL.createObjectURL(whole); });
      } catch {}
    }
    video.currentTime = time;
    start();
  };
  parts.forEach((part, i) => part.addEventListener('click', () => jump(starts[i] + 0.01)));
  if (video.requestFullscreen || video.webkitEnterFullscreen) {
    full.addEventListener('click', () => { start(); if (video.requestFullscreen) video.requestFullscreen(); else video.webkitEnterFullscreen(); });
    // Full screen has no room under the picture, so the browser's own controls take over there.
    document.addEventListener('fullscreenchange', () => { video.controls = document.fullscreenElement === video; });
  } else full.hidden = true;
  draw();

  // On a bigger screen it starts by itself when most of it shows, and pauses when it doesn't.
  // Not on phones, not when motion or data is turned down, and not once someone has paused it.
  const plays = matchMedia('(min-width:700px) and (prefers-reduced-motion:no-preference)').matches && !navigator.connection?.saveData;
  if (!plays) { figure.classList.add('is-waiting'); return; }
  new IntersectionObserver(([entry]) => {
    if (document.fullscreenElement) return;
    const shows = entry.intersectionRatio >= 0.6;
    if (shows && !stopped && !video.ended) video.play().catch(() => figure.classList.add('is-waiting'));
    else if (!shows) video.pause();
  }, { threshold: [0, 0.6] }).observe(video);
})();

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
