startTopBar(document.querySelector('.site-header'));

const isNight = () => document.documentElement.dataset.theme === 'dark';
const onNight = (change) => {
  let was = isNight();
  new MutationObserver(() => { if (isNight() !== was) { was = !was; change(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// The title screen lights up when the page loads, and under the pointer. When it was opened from the console,
// its name is already on the way there, and the light brings in the rest.
(() => {
  const top = document.querySelector('.article-heading');
  const screen = light.pixels(top.querySelector('.pixels'), document.querySelector('.project-article'));
  const start = (opened) => {
    if (document.documentElement.classList.contains('is-reader')) return;
    const parts = [...top.children].slice(1).filter((part) => !opened || !part.matches('h1'));
    screen.wave(0, screen.height() / 2, [...parts, ...document.querySelectorAll('.article-meta>div')]);
  };
  if ('onpagereveal' in window) addEventListener('pagereveal', (e) => start(!!e.viewTransition), { once: true });
  else start(false);
})();

// The lights next to the page are its chapters. Each one fills up while you read it.
(() => {
  const links = [...document.querySelectorAll('.chapter-lights a')], chapters = links.map((a) => document.getElementById(a.hash.slice(1)));
  let waiting = false;
  const draw = () => {
    waiting = false;
    const boxes = chapters.map((chapter) => chapter.getBoundingClientRect());
    const here = boxes.filter((box) => box.top < innerHeight / 2).length - 1;
    links.forEach((a, i) => {
      const done = Math.max(0, Math.min(1, (innerHeight * 0.7 - boxes[i].top) / boxes[i].height));
      a.style.setProperty('--done', done);
      a.classList.toggle('is-on', done > 0);
      if (i === here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  const redraw = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', redraw, { passive: true });
  addEventListener('resize', redraw);
  new ResizeObserver(redraw).observe(chapters[0].parentElement);
  // Going to a chapter is still the same page, so Back leaves it.
  links.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const heading = chapters[i].querySelector('h2');
    history.replaceState(history.state, '', a.hash);
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    chapters[i].scrollIntoView({ behavior: calm ? 'instant' : 'smooth' });
  }));
})();

// Two things run by themselves when they come into view and not with the scroll, so nobody stops halfway and
// gets the wrong idea. Test results count up, and the light goes from an old design to the new one.
if (!calm) {
  const once = (all, then, rootMargin = '0px') => {
    const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      seen.unobserve(target);
      then(target);
    }), { rootMargin });
    all.forEach((one) => seen.observe(one));
  };
  once(document.querySelectorAll('.blocks'), (blocks) => {
    const many = getComputedStyle(blocks).getPropertyValue('--v');
    blocks.animate([{ '--v': 0 }, { '--v': many }], { duration: 300 + many * 26, delay: 240, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' });
  });
  const pairs = document.querySelectorAll('.change');
  pairs.forEach((pair) => pair.classList.add('is-waiting'));
  once(pairs, (pair) => pair.classList.replace('is-waiting', 'is-turning'), '0px 0px -20%');
}

// Click a screenshot to see it larger. A native dialog keeps focus inside,
// closes on Escape, and puts focus back on the image that opened it.
(() => {
  const links = [...document.querySelectorAll('a.zoom')];
  if (!links.length || !window.HTMLDialogElement) return;
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Enlarged screenshot');
  box.innerHTML = '<button type="button" class="console-button">Close</button><div class="lightbox-scroll"><img alt=""></div><div class="lightbox-words"><p class="tag"><i aria-hidden="true"></i><span></span></p><p><strong></strong><span></span></p></div>';
  document.body.append(box);
  const [close, scroll, caption] = box.children;
  const img = scroll.firstElementChild;
  // It grows out of its place on the page, and goes back there.
  let place = null;
  const carry = (from, to, change) => light.turn('zoom', change, { larger: [from, () => to] });
  const shut = () => { if (box.open) carry(img, place, () => box.close()); };
  close.addEventListener('click', shut);
  box.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  box.addEventListener('click', e => { if (e.target === box || e.target === scroll) shut(); });
  links.forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const small = a.querySelector('img');
    // On a phone, a wide scene only shows its middle. The whole one opens there too.
    const isPart = 'part' in a.dataset && matchMedia(a.querySelector('source').media).matches;
    const start = () => { box.scrollTo(0, 0); scroll.scrollTo(isPart ? (scroll.scrollWidth - scroll.clientWidth) / 2 : 0, 0); };
    img.onload = start;
    img.src = !isNight() && a.dataset.day || a.href;
    img.alt = small.alt;
    img.width = small.getAttribute('width');
    img.height = small.getAttribute('height');
    box.classList.toggle('is-phone', a.classList.contains('phone'));
    box.classList.toggle('is-scene', isPart);
    // Which version it is, when there's more than one, then what it's called and what it shows
    const [tag, about] = caption.children, [label, words] = about.children;
    tag.hidden = !a.dataset.tag;
    tag.lastChild.textContent = a.dataset.tag || '';
    caption.classList.toggle('is-off', 'off' in a.dataset);
    label.textContent = a.dataset.label || '';
    words.textContent = a.dataset.caption || '';
    place = [...a.querySelectorAll('img')].find(one => one.offsetWidth);
    box.style.setProperty('--shape', small.getAttribute('width') / small.getAttribute('height'));
    box.style.setProperty('--was', `${place.offsetWidth}px`);
    carry(place, img, () => {
      box.showModal();
      box.style.setProperty('--words', `${caption.offsetHeight}px`);
      start();
    });
  }));
})();

// Screenshots with numbered notes. Point at a note, or its number on the picture, to light up the part it's about.
// The Birk ones also play by themselves: they're screens of a prototype on this site, so the prototype itself opens
// over the screenshot and presses its own buttons (see demo/birk/picture.js). The screenshot stays underneath. It's
// what shows until the prototype is ready, and all there is without JavaScript.
(() => {
  const small = matchMedia('(max-width:600px)'); // the same width at which the phone screenshots take over
  const enlarged = document.querySelector('.lightbox');
  const live = [];
  let playing = null;

  // One plays at a time, the one you can see the most of. None do while you read a note, look closer at a picture,
  // or have the menu open on a phone.
  const choose = () => {
    const can = (p) => p && p.ready && p.wanted && p.seen >= 0.4;
    const busy = enlarged?.open || 'paused' in document.documentElement.dataset || live.some((p) => p.held);
    const next = busy ? null : can(playing) ? playing : live.filter(can).sort((a, b) => b.seen - a.seen)[0] || null;
    if (next === playing) return;
    playing?.tell({ play: false });
    next?.tell({ play: true });
    playing = next;
  };

  function play(holder, pins, moved) {
    const picture = holder.querySelector('.has-pins'), toggle = holder.nextElementSibling;
    const auto = !calm && !navigator.connection?.saveData;
    const p = { holder, wanted: auto, seen: 0, ready: false, held: false, parts: null, frame: null, size: null };
    let pane;
    p.tell = (message) => p.frame?.contentWindow?.postMessage(message, '*');
    const fit = () => { if (p.frame) p.frame.style.transform = `scale(${pane.clientWidth / p.size[0]})`; };
    const label = () => {
      toggle.textContent = p.wanted ? 'Pause' : 'Play';
      toggle.setAttribute('aria-label', `${toggle.textContent} the picture`);
      toggle.classList.toggle('is-waiting', p.wanted && !p.ready);
    };
    const open = () => {
      if (p.frame) return;
      const phone = picture.querySelector('source');
      p.size = small.matches ? [390, Math.round(390 * phone.height / phone.width)] : [1200, 900];
      pane = document.createElement('div');
      pane.className = 'live-window';
      p.frame = document.createElement('iframe');
      p.frame.width = p.size[0];
      p.frame.height = p.size[1];
      p.frame.title = 'The same screen, playing by itself';
      p.frame.tabIndex = -1;
      p.frame.inert = true;
      p.frame.setAttribute('aria-hidden', 'true');
      p.frame.src = `${holder.dataset.live}&mode=${isNight() ? 'dark' : 'light'}`;
      pane.append(p.frame);
      holder.append(pane);
      fit();
    };
    const shut = () => {
      if (!p.frame) return;
      pane.remove();
      p.frame = p.parts = null;
      p.ready = false;
      holder.classList.remove('is-on');
      picture.querySelectorAll('img').forEach((img) => { img.style.aspectRatio = ''; });
      place();
    };
    // Each number goes where its part is now, and hides while something covers the part.
    const place = () => {
      const { width, height } = picture.getBoundingClientRect();
      pins.forEach((pin, i) => {
        const part = p.parts?.[i], [x, y] = part || [];
        const was = [pin.offsetLeft, pin.offsetTop], hidden = pin.classList.contains('is-gone');
        pin.classList.toggle('is-gone', !!p.parts && !part);
        if (p.parts && !part) return;
        pin.style.left = part ? `${x}%` : '';
        pin.style.top = part ? `${y}%` : '';
        const by = [was[0] - pin.offsetLeft, was[1] - pin.offsetTop];
        if (width && height && !hidden && !calm && Math.hypot(...by) > 1) pin.animate({ transform: [`translate(${by[0]}px,${by[1]}px)`, 'none'] }, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
      moved();
    };
    p.hear = (data) => {
      if (data.ready) {
        p.ready = true;
        p.tell({ dark: isNight() }); // the switch may have been pressed while it was loading
        // Another browser may wrap a line differently and need a little more room than the screenshot has.
        if (small.matches && Math.abs(data.size[1] - p.size[1]) > 1) {
          p.size = data.size;
          p.frame.height = p.size[1];
          picture.querySelectorAll('img').forEach((img) => { img.style.aspectRatio = `${p.size[0]}/${p.size[1]}`; });
        }
        holder.classList.add('is-on');
        label();
        choose();
      }
      if ('show' in data) holder.classList.toggle('is-on', data.show);
      p.parts = data.show === false ? null : data.parts; // the screenshot is showing, and its numbers have their own places
      if (p.ready) place();
    };
    toggle.hidden = false;
    label();
    toggle.addEventListener('click', () => {
      p.wanted = !p.wanted;
      if (p.wanted) open();
      label();
      choose();
    });
    // Open it shortly before it scrolls into view, and start over once it's gone.
    new IntersectionObserver(([entry]) => { if (entry.isIntersecting && p.wanted) open(); }, { rootMargin: '700px 0px' }).observe(holder);
    new IntersectionObserver(([entry]) => {
      p.seen = entry.intersectionRatio;
      choose();
      if (!p.seen) p.tell({ reset: true });
    }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] }).observe(holder);
    new ResizeObserver(fit).observe(holder);
    small.addEventListener('change', () => { if (p.frame) { shut(); label(); choose(); open(); } });
    onNight(() => p.tell({ dark: isNight() }));
    live.push(p);
    return p;
  }
  addEventListener('message', ({ source, data }) => { if (data?.picture) live.find((p) => p.frame?.contentWindow === source)?.hear(data); });
  if (enlarged) new MutationObserver(choose).observe(enlarged, { attributes: true, attributeFilter: ['open'] });
  document.addEventListener('pausechange', choose); // the menu on a phone, see js/top-bar.js

  document.querySelectorAll('.has-pins').forEach((picture) => {
    const pins = [...picture.querySelectorAll('.pin')];
    const notes = [...picture.closest('figure').querySelectorAll('.notes li')];
    const holder = picture.closest('.live');
    const spot = document.createElement('span');
    spot.className = 'spot';
    spot.innerHTML = '<i></i>';
    picture.append(spot);
    let lit = null; // the note someone is pointing at
    const light = () => {
      if (lit === null) return;
      const { dataset } = notes[lit];
      const [left, top, right, bottom] = moving?.parts?.[lit]?.slice(2) || (small.matches ? dataset.litSmall : dataset.lit).split(' ').map(Number);
      const box = { l: left, t: top, w: right - left, h: bottom - top };
      for (const key in box) spot.style.setProperty(`--${key}`, `${box[key]}%`);
      // Nothing goes dark when the part itself is scrolled out of view.
      const at = spot.firstElementChild.getBoundingClientRect();
      spot.classList.toggle('on', at.bottom > 90 && at.top < innerHeight - 24);
    };
    const moving = holder && play(holder, pins, light);
    const point = (i) => {
      lit = i;
      if (moving) {
        moving.held = i !== null;
        // The part may not be on this screen right now. The first screen has them all.
        if (moving.held && moving.ready && !moving.parts?.[i]) moving.tell({ reset: true });
        choose();
      }
      if (i === null) spot.classList.remove('on'); else light();
    };
    if (matchMedia('(hover:hover)').matches) notes.forEach((note, i) => [note, pins[i]].forEach((el) => {
      el.addEventListener('mouseenter', () => point(i));
      el.addEventListener('mouseleave', () => point(null));
    }));
  });
})();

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
  let left = null; // where it was, while the day film is being swapped for the night one or back

  const draw = () => {
    if (left) return;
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
  const roll = () => {
    if (video.duration - video.currentTime < 0.3) video.currentTime = 0; // at the end, so it starts over
    video.play().catch(() => {});
  };
  const start = () => { stopped = false; figure.classList.remove('is-waiting'); roll(); };
  const toggle = () => {
    if (left) { left.moving = !left.moving; stopped = !left.moving; figure.classList.toggle('is-playing', left.moving); } // it does this once the other film is in
    else if (video.paused) start();
    else { stopped = true; video.pause(); }
  };

  video.controls = false;
  figure.querySelector('.film-bar').hidden = false;
  ['play', 'pause', 'ended', 'timeupdate', 'seeking', 'seeked', 'loadedmetadata'].forEach((name) => video.addEventListener(name, draw));
  play.addEventListener('click', toggle);
  video.addEventListener('click', () => { if (!document.fullscreenElement) toggle(); });
  // Jumping needs a server that can send part of a file. If this one can't, get the whole film first.
  const goTo = async (time) => {
    const canJump = video.seekable.length && video.seekable.end(video.seekable.length - 1) >= time;
    if (!canJump && video.readyState) {
      try {
        const whole = await (await fetch(video.currentSrc)).blob();
        await new Promise((ready) => { video.addEventListener('loadedmetadata', ready, { once: true }); video.src = URL.createObjectURL(whole); });
      } catch {}
    }
    video.currentTime = time;
  };
  parts.forEach((part, i) => part.addEventListener('click', async () => {
    const time = starts[i] + 0.01;
    if (left) { Object.assign(left, { time, moving: true }); return; }
    await goTo(time);
    start();
  }));
  // There's a film for day and one for night. Pressing the switch keeps your place in it.
  if (video.dataset.night) onNight(async () => {
    const here = left = left ? { ...left } : { time: video.currentTime, moving: !video.paused };
    const happens = (name) => new Promise((go) => { video.addEventListener(name, go, { once: true }); setTimeout(go, 4000); });
    if (here.time) { video.style.opacity = 0; await new Promise((go) => { setTimeout(go, 150); }); }
    if (left !== here) return; // pressed again
    [video.src, video.poster] = video.dataset[isNight() ? 'night' : 'day'].split(' ');
    if (here.time) {
      await happens('loadedmetadata');
      let time;
      do { // once, unless someone picks another part meanwhile
        if (left !== here) return;
        time = here.time;
        const there = happens('seeked');
        await goTo(time);
        await there;
      } while (time !== here.time);
      if (left !== here) return;
    }
    if (here.moving) roll();
    video.style.opacity = '';
    left = null;
    draw();
  });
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
    if (left) left.moving = shows && !stopped;
    else if (shows && !stopped && !video.ended) video.play().catch(() => figure.classList.add('is-waiting'));
    else if (!shows) video.pause();
  }, { threshold: [0, 0.6] }).observe(video);
})();

// Hear Celio's card. Every language is its own play button. This page plays the recording, and the demo opens over the
// picture of the phone so the words on the card light up as they're read (see demo/celio/embed.js). The picture stays
// underneath. It's what shows until the demo is ready, and all there is without JavaScript.
(() => {
  const box = document.querySelector('.voice');
  if (!box) return;
  const audio = box.querySelector('audio'), phone = box.querySelector('.phone'), keys = box.querySelector('.voice-keys');
  const buttons = [...keys.children], lines = [...box.querySelectorAll('.voice-words li')];
  let picked = buttons[0], on = false, turn = 0, frame = null, ready = false;

  const tell = () => { if (ready) frame.contentWindow.postMessage({ celio: { lang: picked.dataset.lang, on: on && !audio.paused && audio.readyState > 2, at: audio.currentTime, dark: isNight() } }, '*'); };
  const draw = () => {
    const line = on ? picked.dataset.starts.split(' ').filter((start) => start <= audio.currentTime).length - 1 : -1;
    lines.forEach((one, i) => one.classList.toggle('is-said', i === line));
    if (on) requestAnimationFrame(draw);
  };
  const stop = () => {
    if (!on) return;
    on = false;
    audio.pause();
    picked.setAttribute('aria-pressed', 'false');
    draw();
    tell();
  };
  const play = (button) => {
    stop();
    picked = button;
    on = true;
    picked.setAttribute('aria-pressed', 'true');
    audio.src = picked.dataset.src;
    const mine = ++turn;
    audio.play().catch(() => { if (mine === turn) stop(); }); // it couldn't load, and nothing else was pressed since
    draw();
    tell();
  };
  const press = (button) => (on && button === picked ? stop() : play(button));

  keys.hidden = false;
  box.classList.add('is-ready');
  buttons.forEach((button) => button.addEventListener('click', () => press(button)));
  phone.addEventListener('click', () => press(picked)); // the plate has a play button on it
  ['playing', 'waiting', 'timeupdate'].forEach((name) => audio.addEventListener(name, tell));
  audio.addEventListener('ended', stop);
  document.addEventListener('pausechange', stop); // the menu on a phone, see js/top-bar.js
  onNight(tell);

  const fit = () => { if (frame) frame.style.transform = `scale(${frame.parentElement.clientWidth / 402})`; };
  const open = () => {
    if (frame) return;
    const pane = document.createElement('div');
    pane.className = 'voice-app';
    frame = document.createElement('iframe');
    Object.assign(frame, { width: 402, height: 874, title: 'The same card in the Celio demo', tabIndex: -1, inert: true, src: `${box.dataset.app}?embed&mode=${isNight() ? 'dark' : 'light'}` });
    frame.setAttribute('aria-hidden', 'true');
    pane.append(frame);
    phone.append(pane);
    fit();
    audio.preload = 'auto';
  };
  addEventListener('message', ({ source, data }) => {
    if (!frame || source !== frame.contentWindow || data?.celio !== 'ready') return;
    ready = true;
    phone.classList.add('is-live');
    tell();
  });
  new ResizeObserver(fit).observe(phone);
  // It opens shortly before you get to it, and it stops talking once you've gone past.
  new IntersectionObserver(([entry]) => { if (entry.isIntersecting) open(); }, { rootMargin: '700px 0px' }).observe(box);
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }).observe(box);
})();

// Short silent clips: play on screen, stop off screen, always pausable. A row of them can share one button.
const clips = new Map();
document.querySelectorAll('video[data-clip]').forEach((video) => {
  let box = video.closest('figure');
  while (!box.querySelector('.clip-toggle')) box = box.parentElement;
  const toggle = box.querySelector('.clip-toggle');
  clips.set(toggle, [...(clips.get(toggle) || []), video]);
});
clips.forEach((videos, toggle) => {
  let wanted = !calm;
  const seen = new Set(); // the ones on screen
  const inStep = new Set(); // films side by side show the same moment, so one that starts later catches up
  const play = (video) => video.play().catch(() => {});
  const label = () => { toggle.textContent = videos.every((video) => video.paused) ? 'Play' : 'Pause'; };
  const eye = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) { seen.delete(target); target.pause(); return; }
    seen.add(target);
    if (wanted) play(target);
  }), { threshold: 0.4 });
  videos.forEach((video) => {
    // With motion off the clip stays still, so show the moment it's about.
    if (calm && video.dataset.still) video.poster = video.dataset.still;
    // Some have one for day and one for night. The other one's first picture is ready before anyone presses the switch.
    if (video.dataset.night) {
      const files = (night) => { const [film, poster, still] = video.dataset[night ? 'night' : 'day'].split(' '); return [film, calm ? still : poster]; };
      video.addEventListener('play', () => { new Image().src = files(!isNight())[1]; }, { once: true });
      onNight(() => {
        const moving = !video.paused;
        inStep.delete(video);
        [video.src, video.poster] = files(isNight());
        if (moving) play(video); else label();
      });
    }
    video.addEventListener('playing', () => {
      if (inStep.has(video)) return;
      const [first] = inStep, alone = document.documentElement.classList.contains('is-reader'); // a phone shows one at a time
      if (first && !alone && Math.abs(first.currentTime - video.currentTime) > 0.1) video.currentTime = first.currentTime;
      inStep.add(video);
    });
    video.addEventListener('play', label);
    video.addEventListener('pause', () => { inStep.delete(video); label(); });
    eye.observe(video);
  });
  toggle.hidden = false;
  label();
  toggle.addEventListener('click', () => {
    wanted = videos.every((video) => video.paused);
    if (wanted) videos.filter((video) => !seen.size || seen.has(video)).forEach(play);
    else videos.forEach((video) => video.pause());
  });
});
