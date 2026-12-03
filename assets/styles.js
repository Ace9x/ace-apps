(function () {
  const root = document.querySelector('[data-styles]');
  if (!root) return;
  const RM = document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = Array.from(root.querySelectorAll('.st-tile'));
  const screen = root.querySelector('.st-screen');
  const copyK = root.querySelector('.st-kicker');
  const copyN = root.querySelector('.st-name');
  const copyD = root.querySelector('.st-desc');
  const open = root.querySelector('.st-open');
  const film = root.querySelector('.st-film');
  const canvas = root.querySelector('.st-fx');
  if (!tiles.length || !screen) return;

  const items = tiles.map((t) => ({
    href: t.getAttribute('href'),
    style: t.dataset.style,
    name: t.dataset.name,
    desc: t.dataset.desc,
    tag: t.dataset.tag,
    glow: t.dataset.glow || '#06c167',
    img: t.dataset.img,
    tile: t,
  }));

  const slots = [0, 1].map((i) => {
    const img = document.createElement('img');
    img.className = 'st-img' + (i ? '' : ' on');
    img.alt = items[0].name;
    img.width = 960;
    img.height = 600;
    img.decoding = 'async';
    if (!i) img.src = items[0].img;
    screen.appendChild(img);
    return img;
  });

  let cur = 0, front = 0, gen = 0, want = 0, tmr = 0;

  const setCopy = (it) => {
    copyK.textContent = it.tag;
    copyN.replaceChildren();
    const em = document.createElement('i');
    em.textContent = it.style;
    copyN.append(em, document.createTextNode(it.name));
    copyD.textContent = it.desc;
    open.href = it.href;
    open.setAttribute('aria-label', 'Open live site: ' + it.name);
    root.style.setProperty('--glow', it.glow);
    tiles.forEach((t) => t.setAttribute('aria-current', t === it.tile ? 'true' : 'false'));
  };
  setCopy(items[0]);

  const ctx = canvas && canvas.getContext && canvas.getContext('2d');
  let parts = [], raf = 0, cw = 0, ch = 0;
  const size = () => {
    if (!canvas || !ctx) return;
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cw = r.width; ch = r.height;
    canvas.width = Math.max(1, cw * dpr);
    canvas.height = Math.max(1, ch * dpr);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const burst = (color) => {
    if (RM || !ctx) return;
    if (!cw) size();
    if (!cw) return;
    const cx = cw * 0.36, cy = ch * 0.4;
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 6.2;
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.5, life: 1, s: 0.7 + Math.random() * 2.1, c: color });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const tick = () => {
    ctx.clearRect(0, 0, cw, ch);
    parts = parts.filter((p) => p.life > 0.02);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.025; p.vx *= 0.99; p.life -= 0.018;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('resize', size, { passive: true });

  const swapTo = (i) => {
    const it = items[i];
    const my = ++gen;
    const next = 1 - front;
    const img = slots[next];
    const finish = () => {
      if (my !== gen) return;
      slots[front].classList.remove('on', 'enter');
      img.classList.add('on');
      front = next;
    };
    img.classList.remove('on', 'enter');
    const go = () => {
      if (my !== gen) return;
      if (!RM) img.classList.add('enter');
      requestAnimationFrame(() => { if (my === gen) { img.classList.add('on'); burst(it.glow); } });
      setTimeout(finish, RM ? 20 : 850);
    };
    if (img.getAttribute('src') === it.img) go();
    else { img.alt = it.name; img.onload = go; img.onerror = go; img.src = it.img; }
  };

  const show = (i, fromScroll) => {
    i = ((i % items.length) + items.length) % items.length;
    want = i;
    const it = items[i];
    if (i !== cur) {
      cur = i;
      setCopy(it);
      if (!fromScroll) {
        const t = it.tile;
        film.scrollTo({ left: Math.max(0, t.offsetLeft - film.clientWidth / 2 + t.offsetWidth / 2), behavior: RM ? 'auto' : 'smooth' });
      }
    }
    clearTimeout(tmr);
    tmr = setTimeout(() => swapTo(want), fromScroll ? 70 : 0);
  };

  tiles.forEach((t, i) => {
    t.addEventListener('pointerenter', () => {
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) show(i);
    });
    t.addEventListener('focus', () => show(i));
  });

  root.tabIndex = 0;
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    show(cur + (e.key === 'ArrowRight' ? 1 : -1));
  });

  film.addEventListener('scroll', () => {
    if (innerWidth >= 960) return;
    const c = film.scrollLeft + film.clientWidth * 0.35;
    let best = 0, bd = 1e9;
    tiles.forEach((t, i) => {
      const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - c);
      if (d < bd) { bd = d; best = i; }
    });
    if (best !== cur) show(best, true);
  }, { passive: true });

  const ace = window.__ace;
  if (!RM && ace && ace.ScrollTrigger && matchMedia('(min-width: 960px)').matches) {
    ace.gsap.matchMedia().add('(min-width: 960px)', () => {
      ace.ScrollTrigger.create({
        trigger: root.querySelector('.st'),
        start: 'top top+=64',
        end: () => '+=' + Math.max(items.length * 400, 1800),
        pin: true,
        scrub: 0.65,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = Math.min(items.length - 1, Math.round(self.progress * (items.length - 1)));
          if (i !== cur) show(i, true);
        },
      });
    });
  }
  addEventListener('load', size, { once: true });
})();
