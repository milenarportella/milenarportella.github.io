/* Milena Ribeiro · Portfólio — interações */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const isNarrow = () => innerWidth <= 860;

  /* ---------- relógio da barra de menu ---------- */
  const clock = document.getElementById('clock');
  const fmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const tick = () => { clock.textContent = fmt.format(new Date()).replace(/\./g, '').replace(',', ''); };
  tick(); setInterval(tick, 15000);

  /* ---------- player: artistas favoritos ---------- */
  const artists = [
    { name: 'Frank Ocean', color: '#ff8a1f' },
    { name: 'Olivia Rodrigo', color: '#b48cff' },
    { name: 'Rihanna', color: '#e0303f' },
    { name: 'Billie Eilish', color: '#9ad93a' },
    { name: 'Marina Sena', color: '#ffd23f' },
  ];
  const music = document.getElementById('music');
  const artistEl = document.getElementById('artist');
  const bar = music.querySelector('.music-bar i');
  let idx = 0, playing = !reduce, progress = 0, last = performance.now();
  const TRACK_MS = 6000;

  function setArtist(i) {
    idx = (i + artists.length) % artists.length;
    const a = artists[idx];
    artistEl.style.opacity = 0;
    setTimeout(() => { artistEl.textContent = a.name; artistEl.style.opacity = 1; }, 180);
    music.style.setProperty('--lbl', a.color);
    progress = 0;
  }
  function setPlaying(p) {
    playing = p;
    music.classList.toggle('paused', !p);
    document.getElementById('play').setAttribute('aria-label', p ? 'Pausar' : 'Tocar');
  }
  document.getElementById('prev').onclick = () => setArtist(idx - 1);
  document.getElementById('next').onclick = () => setArtist(idx + 1);
  document.getElementById('play').onclick = () => setPlaying(!playing);
  setArtist(0); setPlaying(playing);

  /* ---------- objetos: flutuar, seguir o mouse, espalhar no scroll, arrastar ---------- */
  const hero = document.getElementById('hero');
  const objs = [...document.querySelectorAll('.obj')];
  const title = document.querySelector('[data-parallax="title"]');
  const photo = document.querySelector('[data-parallax="photo"]');
  const ui = [...document.querySelectorAll('[data-parallax="ui"]')];

  let tmx = 0, tmy = 0, mx = 0, my = 0;
  if (finePointer && !reduce) {
    addEventListener('pointermove', e => {
      tmx = e.clientX / innerWidth - 0.5;
      tmy = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }

  function measure() {
    const hr = hero.getBoundingClientRect();
    const cx = hr.width / 2, cy = hr.height * 0.45;
    objs.forEach(o => {
      const x = o.offsetLeft + o.offsetWidth / 2 - cx;
      const y = o.offsetTop + o.offsetHeight / 2 - cy;
      const len = Math.hypot(x, y) || 1;
      o._vx = x / len; o._vy = y / len;
    });
  }
  objs.forEach(o => { o._dx = 0; o._dy = 0; });
  measure();
  addEventListener('resize', measure);

  // arrastar (mouse/trackpad)
  if (finePointer) {
    objs.forEach(o => {
      let sx = 0, sy = 0, active = false;
      o.addEventListener('pointerdown', e => {
        active = true; o.setPointerCapture(e.pointerId);
        sx = e.clientX - o._dx; sy = e.clientY - o._dy;
        o.classList.add('dragging'); e.preventDefault();
      });
      o.addEventListener('pointermove', e => {
        if (!active) return;
        o._dx = e.clientX - sx; o._dy = e.clientY - sy;
      });
      const end = () => { active = false; o.classList.remove('dragging'); };
      o.addEventListener('pointerup', end);
      o.addEventListener('pointercancel', end);
    });
  } else {
    objs.forEach(o => o.style.touchAction = 'auto');
  }

  function frame(now) {
    const dt = Math.min(now - last, 64); last = now;

    // player
    if (playing) {
      progress += dt / TRACK_MS;
      if (progress >= 1) setArtist(idx + 1);
    }
    bar.style.width = (progress * 100).toFixed(2) + '%';

    // hero
    const h = hero.offsetHeight;
    const y = scrollY;
    if (y < h * 1.8) {
      mx += (tmx - mx) * 0.07; my += (tmy - my) * 0.07;
      // espera a pausa de leitura (45vh) antes de espalhar os objetos
      const p = reduce ? 0 : Math.min(Math.max((y - innerHeight * 0.4) / (h * 0.85), 0), 1);
      const ease = p * p * (3 - 2 * p);
      const spread = Math.max(innerWidth, h) * 0.55;

      objs.forEach(o => {
        const d = +o.dataset.depth || 1;
        const tx = -mx * d * 46 + o._vx * ease * spread * (0.6 + d * 0.3) + o._dx;
        const ty = -my * d * 34 + o._vy * ease * spread * (0.6 + d * 0.3) + o._dy - ease * 60 * d;
        const rot = ease * o._vx * 70 * d;
        o.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      });

      if (!reduce) {
        title.style.transform = `translate3d(${(mx * -14).toFixed(1)}px, ${(-ease * 160).toFixed(1)}px, 0)`;
        title.style.opacity = (1 - ease * 1.1).toFixed(3);
        photo.style.transform = `translate3d(${(mx * 10).toFixed(1)}px, ${(ease * 70).toFixed(1)}px, 0) scale(${(1 + ease * 0.06).toFixed(3)})`;
        if (!isNarrow()) {
          ui.forEach((el, i) => {
            const dir = i % 2 ? 1 : -1;
            el.style.transform = `translate3d(${(mx * 12 * dir + dir * ease * 120).toFixed(1)}px, ${(my * 10 - ease * 40).toFixed(1)}px, 0)`;
            el.style.opacity = (1 - ease * 1.2).toFixed(3);
          });
        } else {
          ui.forEach(el => { el.style.transform = ''; el.style.opacity = ''; });
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- revelar ao rolar + contador ---------- */
  const nf = new Intl.NumberFormat('pt-BR');
  function countUp(el) {
    const to = +el.dataset.to, dur = 1800, t0 = performance.now();
    const step = t => {
      const k = Math.min((t - t0) / dur, 1);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = nf.format(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      en.target.querySelectorAll('.count').forEach(c => reduce ? (c.textContent = nf.format(+c.dataset.to)) : countUp(c));
      io.unobserve(en.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- copiar e-mail ---------- */
  const toast = document.getElementById('toast');
  let toastT;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  document.getElementById('copy-email')?.addEventListener('click', async () => {
    const email = 'milenaribeiroport@outlook.com';
    try { await navigator.clipboard.writeText(email); showToast('E-mail copiado ✓'); }
    catch { showToast(email); }
  });

  (() => {
/* ---------- projetos: galeria horizontal + abertura do case ---------- */
  const stage = document.getElementById('folio-stage');
  const fcards = [...document.querySelectorAll('.fcard')];
  const info = {
    box: document.getElementById('fh-info'), kicker: document.getElementById('fh-kicker'),
    name: document.getElementById('fh-name'), lead: document.getElementById('fh-lead'),
    meta: document.getElementById('fh-meta'), go: document.getElementById('fh-go')
  };
  const N = fcards.length;
  let areaTop = 0, areaH = 0, hovering = false, pos = 0, target = 0, opened = -1, W = 0, H = 0, mobile = false, cw = 0, ch = 0, dragging = false, raf = 0, morph = 0;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const counter = document.getElementById('fh-count');

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; mobile = W <= 860;
    const tb = (() => { const t = stage.querySelector('.fh-title'); return t ? t.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 24 : 0; })();
    const bottomPad = mobile ? 90 : 70;
    areaTop = tb; areaH = Math.max(H - tb - bottomPad, 200);
    cw = mobile ? Math.round(Math.min(W * 0.6, 250)) : Math.round(clamp(W * 0.21, 210, 340));
    cw = Math.round(Math.min(cw, areaH * 0.9 / 1.3));
    ch = Math.round(cw * 1.3);
    stage.style.setProperty('--cw', cw + 'px');
    stage.style.setProperty('--ch', ch + 'px');
  }
  function render() {
    const open = opened >= 0;
    fcards.forEach((c, i) => {
      let x, y, z, ry, rz, s, op = 1, zi;
      if (!open) {
        let d = i - pos; d = ((d + N / 2) % N + N) % N - N / 2; const ad = Math.abs(d);
        const step = mobile ? cw * 0.95 : cw * 1.2;
        x = W / 2 - cw / 2 + Math.sin(clamp(d, -2.6, 2.6) * 0.62) * step * 1.28 + (ad > 2.6 ? (d - Math.sign(d) * 2.6) * step : 0);
        y = areaTop + areaH / 2 - ch / 2 + ad * ad * 5;
        z = -ad * 90; ry = clamp(-d, -2.6, 2.6) * 24; rz = 0;
        s = 1 - Math.min(ad, 3) * 0.06;
        op = clamp(1.25 - ad * 0.22, 0, 1);
        zi = 100 - Math.round(ad * 10);
      } else {
        const k = (i - opened + N) % N;            // 0 = card aberto
        const cx = mobile ? W / 2 : W * 0.73, cy = mobile ? H * 0.27 : H * 0.5;
        const big = mobile ? 0.8 : 1.18;
        x = cx - cw / 2 + k * (mobile ? 16 : 26);
        y = cy - ch / 2 - k * (mobile ? 6 : 14);
        z = -k * 40; ry = 0; rz = k === 0 ? 0 : (k % 2 ? 1 : -1) * (2 + k * 1.2);
        s = big - k * 0.045;
        op = k > 4 ? 0 : 1;
        zi = 100 - k;
      }
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotate(${rz.toFixed(1)}deg) scale(${s.toFixed(3)})`;
      c.style.opacity = op.toFixed(3);
      c.style.zIndex = zi;
      c.style.pointerEvents = (open && i !== opened) || op < 0.2 ? 'none' : 'auto';
      c.classList.toggle('is-center', !open && Math.abs(i - pos) < 0.5);
    });
    const ci = ((Math.round(pos) % N) + N) % N;
    counter.textContent = String((open ? opened : ci) + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
  }
  function loop() {
    const r = stage.getBoundingClientRect();
    const seen = r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5;
    const auto = !reduce && !dragging && !hovering && opened < 0 && seen && !document.hidden;
    if (auto) target += 0.0045;
    pos += (target - pos) * (dragging ? 0.35 : 0.1);
    if (!auto && Math.abs(target - pos) < 0.001) pos = target;
    render();
    raf = (auto || pos !== target) ? requestAnimationFrame(loop) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const go = (t) => { target = Math.round(t); kick(); };
  const nudge = (t) => { target = t; kick(); };

  function fill(i) {
    const c = fcards[i], d = window.FH_DATA[i];
    info.kicker.textContent = (c.querySelector('.fc-num').textContent + ' · ' + c.querySelector('.fc-cat').textContent).toUpperCase();
    info.name.textContent = c.querySelector('b').textContent;
    info.lead.textContent = d.lead;
    info.meta.innerHTML = d.meta.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    info.go.href = d.href;
  }
  function morphTo(fn) {
    stage.classList.add('morph'); clearTimeout(morph);
    fn(); render();
    morph = setTimeout(() => stage.classList.remove('morph'), 1100);
  }
  function openCase(i) {
    fill(i); target = pos = Math.round(pos) + (((i - Math.round(pos)) % N + N + N / 2) % N - N / 2);
    stage.classList.remove('has-info');
    morphTo(() => { opened = i; stage.classList.add('is-open'); });
    setTimeout(() => stage.classList.add('has-info'), 650);
  }
  function switchCase(delta) {
    const i = (opened + delta + N) % N;
    stage.classList.remove('has-info');
    morphTo(() => { opened = i; target = pos = i; });
    setTimeout(() => { fill(i); stage.classList.add('has-info'); }, 450);
  }
  function closeCase() {
    stage.classList.remove('has-info');
    morphTo(() => { const i = opened; opened = -1; stage.classList.remove('is-open'); target = pos = Math.round(pos) + (((i - Math.round(pos)) % N + N + N / 2) % N - N / 2); });
  }

  const leave = (i) => {
    if (stage.classList.contains('leaving')) return;
    stage.classList.add('leaving');
    const href = window.FH_DATA[i].href;
    setTimeout(() => { location.href = href; }, 280);
  };
  fcards.forEach((c, i) => c.addEventListener('click', e => { if (e.detail === 0) leave(i); }));

  document.getElementById('fh-prev').addEventListener('click', () => go(Math.round(target) - 1));
  document.getElementById('fh-next').addEventListener('click', () => go(Math.round(target) + 1));
  document.getElementById('fh-back').addEventListener('click', closeCase);
  document.getElementById('fh-up').addEventListener('click', () => switchCase(-1));
  document.getElementById('fh-down').addEventListener('click', () => switchCase(1));
  addEventListener('keydown', e => {
    const r = stage.getBoundingClientRect();
    if (r.bottom < innerHeight * 0.3 || r.top > innerHeight * 0.7) return;
    if (opened >= 0) { if (e.key === 'Escape') closeCase(); else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') switchCase(1); else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') switchCase(-1); return; }
    if (e.key === 'ArrowRight') go(Math.round(target) + 1);
    if (e.key === 'ArrowLeft') go(Math.round(target) - 1);
  });

  /* arrastar / deslizar */
  let sx = 0, sp = 0, moved = 0;
  const cardsEl = document.getElementById('fcards');
  cardsEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
  cardsEl.addEventListener('pointerleave', () => { hovering = false; target = Math.round(target); kick(); });
  let downCard = null;
  const cardAt = (x, y) => [...fcards].sort((a, b) => b.style.zIndex - a.style.zIndex).find(c => {
    if (parseFloat(c.style.opacity) < 0.2) return false;
    const r = c.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }) || null;
  cardsEl.addEventListener('pointerdown', e => { if (opened >= 0) return; downCard = e.target.closest('.fcard') || cardAt(e.clientX, e.clientY); dragging = true; target = pos; sx = e.clientX; sp = target; moved = 0; stage.dataset.moved = '0'; });
  addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    if (moved > 12) stage.dataset.moved = '1';
    nudge(sp - dx / (cw * 0.9));
  });
  addEventListener('pointercancel', () => { dragging = false; target = Math.round(target); kick(); });
  addEventListener('pointerup', () => {
    if (!dragging) return; dragging = false;
    if (moved <= 12 && downCard) { leave(fcards.indexOf(downCard)); downCard = null; return; }
    downCard = null;
    target = Math.round(target); kick();
    setTimeout(() => { stage.dataset.moved = '0'; }, 30);
  });
  cardsEl.addEventListener('wheel', e => {
    if (opened >= 0) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
      e.preventDefault(); nudge(target + e.deltaX / 260);
      clearTimeout(cardsEl._w); cardsEl._w = setTimeout(() => go(target), 140);
    }
  }, { passive: false });

  measure(); render();
  addEventListener('resize', () => { measure(); render(); });
  pos = reduce ? 0 : -1.2; target = 0; kick();
})();
})();
