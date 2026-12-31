/* Sreeja Reddy Banda: portfolio behaviour. Plain JavaScript, no libraries. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 981px)');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---- Edit me: the roles on the flip calendar ---- */
  const ROLES = [
    ['an', 'AI & ML Student'],
    ['a', 'Full Stack Intern'],
    ['a', 'Web Developer'],
    ['a', 'Team Player'],
  ];
  const EMAIL = 'sreejareddy685@gmail.com';

  /* ---------- clock (Karimnagar time) ---------- */
  function tick() {
    const now = new Date(), tz = 'Asia/Kolkata';
    const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).replace(/\s/g, '').toLowerCase();
    $$('[data-time]').forEach(e => { e.textContent = time; });
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).formatToParts(now).map(x => [x.type, x.value]));
    $('[data-date]').textContent = `${p.day} ${p.month}, ${p.year}`;
    $('[data-year]').textContent = p.year;
  }
  tick();
  setInterval(tick, 10000);

  /* ---------- flip calendar ---------- */
  const stack = $('.cal-stack'), article = $('[data-article]'), me = $('.me');
  let role = 0, heroSeen = true;
  const makePage = i => {
    const p = document.createElement('div');
    p.className = 'page';
    const b = document.createElement('b'), s = document.createElement('small');
    b.textContent = ROLES[i][1];
    s.textContent = `${String(i + 1).padStart(2, '0')} / ${String(ROLES.length).padStart(2, '0')}`;
    p.append(b, s);
    return p;
  };
  function flip() {
    if (!heroSeen || document.hidden || !homeView.isConnected || homeView.hidden) return;
    const old = $('.page', stack);
    role = (role + 1) % ROLES.length;
    const next = makePage(role);
    stack.insertBefore(next, old);
    article.textContent = ROLES[role][0];
    if (calm.matches) { old.remove(); return; }
    me.classList.remove('sweep'); void me.offsetWidth; me.classList.add('sweep');
    old.style.zIndex = 3;
    setTimeout(() => old.classList.add('back-side'), 330);
    old.animate([
      { transform: 'rotateX(0)', opacity: 1, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: 'rotateX(90deg)', opacity: 1, offset: .47, easing: 'cubic-bezier(.2,.5,.4,1)' },
      { transform: 'rotateX(168deg)', opacity: 1, offset: .84 },
      { transform: 'rotateX(176deg)', opacity: 0 },
    ], { duration: 720, fill: 'forwards' }).onfinish = () => old.remove();
  }

  /* ---------- portrait tag and ability card ---------- */
  const tag = $('.tag', me), dlg = $('.ability'), tcg = $('.tcg');
  const restTag = () => { me.style.setProperty('--tx', me.clientWidth * .15 + 'px'); me.style.setProperty('--ty', me.clientHeight * .66 + 'px'); };
  me.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = me.getBoundingClientRect();
    me.style.setProperty('--tx', clamp(e.clientX - r.left - tag.offsetWidth / 2, 0, r.width - tag.offsetWidth) + 'px');
    me.style.setProperty('--ty', clamp(e.clientY - r.top - 48, 0, r.height - 44) + 'px');
  });
  me.addEventListener('pointerleave', restTag);
  me.addEventListener('click', () => dlg.showModal());
  $('.shut').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('pointermove', e => {
    if (calm.matches || e.pointerType !== 'mouse') return;
    const r = tcg.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
    tcg.style.setProperty('--ry', (x - .5) * 20 + 'deg');
    tcg.style.setProperty('--rx', (.5 - y) * 14 + 'deg');
    tcg.style.setProperty('--gx', 100 - x * 100 + '%');
  });

  /* ---------- pull cord: a small rope that swaps the theme ---------- */
  const cord = $('.cord'), rope = $('path', cord), knob = $('button', cord);
  const N = 11, X0 = 80;
  let seg = 17, pts = [], held = null, raf = 0, still = 0, pulled = false, used = false;
  function layRope() {
    seg = wide.matches ? 17 : 9;
    pts = Array.from({ length: N }, (_, i) => ({ x: X0, y: i * seg, px: X0, py: i * seg }));
    drawRope();
  }
  function drawRope() {
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < N - 1; i++) d += `Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${((pts[i].x + pts[i + 1].x) / 2).toFixed(1)} ${((pts[i].y + pts[i + 1].y) / 2).toFixed(1)}`;
    const a = pts[N - 1], b = pts[N - 3];
    rope.setAttribute('d', d + `L${a.x.toFixed(1)} ${a.y.toFixed(1)}`);
    knob.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px) rotate(${(-Math.atan2(a.x - b.x, a.y - b.y)).toFixed(3)}rad)`;
    knob.style.transformOrigin = '26px 14px';
  }
  function stepRope() {
    let move = 0;
    for (let i = 1; i < N; i++) {
      const p = pts[i], vx = (p.x - p.px) * .975, vy = (p.y - p.py) * .975;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + .55;
      move += Math.abs(vx) + Math.abs(p.y - p.py - .55) * .2;
    }
    for (let k = 0; k < 16; k++) {
      if (held) { pts[N - 1].x = held.x; pts[N - 1].y = held.y; }
      for (let i = 1; i < N; i++) {
        const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        const stretch = held ? 1 + clamp((Math.hypot(held.x - X0, held.y) / ((N - 1) * seg)) - 1, 0, .8) : 1;
        const f = (d - seg * stretch) / d * .5;
        if (i > 1) { a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; } else { b.x -= dx * f * 2; b.y -= dy * f * 2; }
      }
    }
    drawRope();
    still = move < .06 && !held ? still + 1 : 0;
    raf = still > 30 ? 0 : requestAnimationFrame(stepRope);
  }
  const wake = () => { still = 0; if (!raf) raf = requestAnimationFrame(stepRope); };

  function paintTheme(t) {
    root.dataset.theme = t;
    knob.setAttribute('aria-label', `Pull the cord to switch to the ${t === 'dark' ? 'light' : 'dark'} theme`);
    $('meta[name=theme-color]').content = t === 'dark' ? '#1b242f' : '#f5f3ee';
  }
  function swapTheme() {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('sreeja-theme', t); } catch { /* private mode */ }
    cord.classList.remove('tip');
    if (!document.startViewTransition || calm.matches) return paintTheme(t);
    const r = knob.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => paintTheme(t));
    vt.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }
  const toRope = e => { const r = cord.getBoundingClientRect(); return { x: clamp(e.clientX - r.left, -60, 160), y: clamp(e.clientY - r.top, 40, 340) }; };
  let down = null;
  knob.addEventListener('pointerdown', e => {
    e.preventDefault();
    knob.setPointerCapture(e.pointerId);
    down = { x: e.clientX, y: e.clientY, far: 0 };
    held = toRope(e); wake();
  });
  knob.addEventListener('pointermove', e => {
    if (!down) return;
    down.far = Math.max(down.far, e.clientY - down.y, Math.hypot(e.clientX - down.x, e.clientY - down.y) * .6);
    held = toRope(e); wake();
  });
  const letGo = () => {
    if (!down) return;
    const far = down.far;
    down = null; held = null; wake();
    pulled = used = true;
    if (far > 34) swapTheme(); else if (far < 6) tug();
  };
  knob.addEventListener('pointerup', letGo);
  knob.addEventListener('pointercancel', () => { down = null; held = null; wake(); });
  async function tug() {
    const a = pts[N - 1];
    held = { x: a.x + 6, y: a.y + 44 }; wake();
    await wait(140);
    held = null; wake();
    swapTheme();
  }
  knob.addEventListener('click', e => { if (e.detail === 0 && !pulled) tug(); pulled = false; });
  paintTheme(root.dataset.theme);
  layRope();
  if (!calm.matches) { pts.forEach((p, i) => { p.px = p.x + i * .5; }); wake(); }
  setTimeout(() => { if (!used && scrollY < 80 && !current) { cord.classList.add('tip'); setTimeout(() => cord.classList.remove('tip'), 4200); } }, 2600);

  /* ---------- doors, rooms and routes ---------- */
  const homeView = $('#home-view'), wall = $('.wall'), inner = $('.wall-in'), doors = $$('.door'), doorsBox = $('.doors');
  const back = $('.back'), up = $('.up'), curtain = $('.curtain'), enter = $('.enter'), head = $('.head'), navLinks = $$('.nav a');
  const ROOMS = ['projects', 'skills', 'experience', 'certificates'];
  const baseTitle = document.title;
  let current = null, busy = false, homeY = 0;

  const place = e => { enter.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 14}px)`; };
  doors.forEach((d, i) => {
    const on = () => { if (!busy) doorsBox.dataset.on = i; };
    d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { on(); place(e); enter.classList.add('on'); } });
    d.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { place(e); on(); } });
    d.addEventListener('pointerleave', () => { delete doorsBox.dataset.on; enter.classList.remove('on'); });
    d.addEventListener('focus', () => { if (d.matches(':focus-visible')) on(); });
    d.addEventListener('blur', () => { delete doorsBox.dataset.on; });
  });

  function mark() {
    let id = current;
    if (!id) {
      const y = innerHeight * .4;
      id = 'home';
      if ($('#story').getBoundingClientRect().top < y) id = 'story';
      if ($('#contact').getBoundingClientRect().top < y) id = 'contact';
    }
    navLinks.forEach(a => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }

  function showRoom(id) {
    ROOMS.forEach(r => { $('#room-' + r).hidden = r !== id; });
    homeView.hidden = !!id;
    back.hidden = !id;
    cord.hidden = !!id;
    current = id;
    root.style.setProperty('--head-bg', id ? 'var(--room)' : 'var(--bg)');
    document.title = id ? `${$('#room-' + id).dataset.title} | Sreeja Reddy Banda` : baseTitle;
  }

  /* the camera walk: move the chosen doorway to the middle and grow it past the screen edges */
  function walk(door) {
    const v = $('.void', door).getBoundingClientRect(), r = inner.getBoundingClientRect();
    const cx = v.left + v.width * .64, cy = v.top + v.height * .56;
    const scale = Math.max(innerWidth / 2 / (v.width * .33), innerHeight / 2 / (v.height * .4)) * 1.06;
    inner.style.transformOrigin = `${cx - r.left}px ${cy - r.top}px`;
    return `translate(${innerWidth / 2 - cx}px,${innerHeight / 2 - cy}px) scale(${scale})`;
  }
  const OPEN = 'rotateY(76deg)';

  async function enterRoom(id, door) {
    busy = true;
    homeY = scrollY;
    if (door && !calm.matches) {
      const leaf = $('.leaf', door), from = getComputedStyle(leaf).transform;
      delete doorsBox.dataset.on;
      enter.classList.remove('on');
      root.classList.add('locked');
      wall.classList.add('zoom');
      const swing = leaf.animate([{ transform: from === 'none' ? 'rotateY(0)' : from }, { transform: OPEN }], { duration: 720, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
      await wait(330);
      const zoom = inner.animate([{ transform: 'none' }, { transform: walk(door) }], { duration: 900, easing: 'cubic-bezier(.6,0,.35,1)', fill: 'forwards' });
      await wait(640);
      const fade = curtain.animate({ opacity: [0, 1] }, { duration: 260, fill: 'forwards' });
      await fade.finished;
      showRoom(id);
      scrollTo(0, 0);
      swing.cancel(); zoom.cancel();
      wall.classList.remove('zoom');
      root.classList.remove('locked');
      settle();
      await curtain.animate({ opacity: [1, 0] }, { duration: 380, easing: 'ease-out' }).finished;
      fade.cancel();
    } else {
      const fade = curtain.animate({ opacity: [0, 1] }, { duration: calm.matches ? 1 : 200, fill: 'forwards' });
      await fade.finished;
      showRoom(id);
      scrollTo(0, 0);
      settle();
      await curtain.animate({ opacity: [1, 0] }, { duration: calm.matches ? 1 : 320 }).finished;
      fade.cancel();
    }
    busy = false;
    $('#room-' + id + ' h1').focus({ preventScroll: true });
  }

  async function leaveRoom(target) {
    busy = true;
    const door = doors[ROOMS.indexOf(current)];
    const fade = curtain.animate({ opacity: [0, 1] }, { duration: calm.matches ? 1 : 260, fill: 'forwards' });
    await fade.finished;
    showRoom(null);
    layRope();
    if (target === 'doors' && !calm.matches) {
      wall.scrollIntoView({ behavior: 'instant', block: 'start' });
      if (!wide.matches) door.scrollIntoView({ behavior: 'instant', block: 'center' });
      root.classList.add('locked');
      wall.classList.add('zoom');
      const leaf = $('.leaf', door), hold = leaf.animate([{ transform: OPEN }, { transform: OPEN }], { duration: 10, fill: 'forwards' });
      const zoom = inner.animate([{ transform: walk(door) }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' });
      await curtain.animate({ opacity: [1, 0] }, { duration: 300 }).finished;
      fade.cancel();
      await zoom.finished;
      zoom.cancel();
      wall.classList.remove('zoom');
      root.classList.remove('locked');
      hold.cancel();
      leaf.animate([{ transform: OPEN }, { transform: 'rotateY(0)' }], { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)' });
      door.focus({ preventScroll: true });
    } else {
      go(target, true);
      await curtain.animate({ opacity: [1, 0] }, { duration: calm.matches ? 1 : 320 }).finished;
      fade.cancel();
    }
    busy = false;
    settle();
  }

  function go(id, now) {
    const el = $('#' + (id || 'home'));
    const y = id === 'home' ? 0 : el.getBoundingClientRect().top + scrollY + (id === 'doors' ? 26 : id === 'story' && wide.matches ? innerHeight * .12 : 0);
    scrollTo({ top: y, behavior: now || calm.matches ? 'instant' : 'smooth' });
  }

  async function route(id, door) {
    if (busy) return;
    closeMenu();
    if (ROOMS.includes(id)) { if (id !== current) await enterRoom(id, door); }
    else if (id === 'contact' || !current) go(id);
    else await leaveRoom(id);
    mark();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (busy) return;
    if (a.hasAttribute('data-top')) return scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' });
    const id = a.hash.slice(1);
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    route(id, a.classList.contains('door') ? a : null);
  });
  addEventListener('popstate', async () => {
    while (busy) await wait(60);
    const id = location.hash.slice(1);
    if (!id || $('#' + CSS.escape(id)) || ROOMS.includes(id)) route(id || 'home');
  });
  up.addEventListener('click', () => scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }));

  /* ---------- small-screen menu ---------- */
  const menuBtn = $('.menu-btn');
  function closeMenu() { root.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => {
    const open = root.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- story: rolling letters, timeline, glow ---------- */
  const story = $('.story'), items = $$('.line li'), roll = $('.roll'), list = $('.track'), fill = $('.track i'), bead = $('.track b'), rays = $('.rays');
  const words = items.map(li => li.dataset.big.padEnd(4, ' '));
  let at = -1;
  for (let s = 0; s < 4; s++) {
    const slot = document.createElement('span'), col = document.createElement('i');
    slot.style.setProperty('--s', s);
    words.forEach(w => { const b = document.createElement('b'); b.textContent = w[s] === ' ' ? '\u200b' : w[s]; col.append(b); });
    slot.append(col); roll.append(slot);
  }
  rays.innerHTML = Array.from({ length: 60 }, (_, i) => {
    const a = i / 60 * Math.PI * 2, r1 = 168 + (i * 37 % 5) * 5, r2 = r1 + 7 + (i * 53 % 4) * 3;
    return `<line x1="${200 + Math.cos(a) * r1}" y1="${200 + Math.sin(a) * r1}" x2="${200 + Math.cos(a) * r2}" y2="${200 + Math.sin(a) * r2}"/>`;
  }).join('');
  function setStory(i, force) {
    if (i === at && !force) return;
    at = i;
    story.dataset.i = i;
    items.forEach((li, k) => li.classList.toggle('on', k === i));
    $$('span', roll).forEach(slot => {
      const col = slot.firstChild, b = col.children[i];
      slot.style.width = b.getBoundingClientRect().width + 'px';
      col.style.transform = `translateY(${-100 * i / words.length}%)`;
    });
    $('[data-n]').textContent = String(i + 1).padStart(2, '0');
    $('.count .bar i').style.transform = `scaleX(${(i + 1) / items.length})`;
    $('.stamp').textContent = items[i].dataset.stamp;
  }

  /* ---------- scroll ---------- */
  function settle() {
    const y = scrollY, vh = innerHeight;
    head.classList.toggle('solid', y > 30);
    up.classList.toggle('on', y > vh * .7);
    if (current) {
      if (wide.matches && !calm.matches) {
        const cards = $$('#room-' + current + ' .card');
        cards.forEach((c, i) => {
          let depth = 0;
          for (let k = i + 1; k < cards.length; k++) {
            const top = cards[k].getBoundingClientRect().top, stick = 74 + k * 11;
            depth += clamp(1 - (top - stick) / (vh * .7), 0, 1);
          }
          c.style.transform = depth ? `scale(${1 - depth * .018})` : '';
        });
      }
      return;
    }
    heroSeen = y < vh * .8;
    const r = story.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const mark = vh * (wide.matches ? .5 : .62), t = list.getBoundingClientRect();
      const p = clamp((mark - t.top) / t.height, 0, 1);
      fill.style.transform = `scaleY(${p})`;
      bead.style.transform = `translateY(${p * t.height}px)`;
      let i = 0;
      items.forEach((li, k) => { if (li.getBoundingClientRect().top < mark + 24) i = k; });
      setStory(i);
      if (!calm.matches) rays.style.transform = `rotate(${(r.top * -.03).toFixed(2)}deg)`;
    }
  }
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; settle(); mark(); });
  }, { passive: true });
  let lastW = innerWidth;
  addEventListener('resize', () => {
    restTag(); settle(); setStory(at, true);
    if (innerWidth !== lastW) { lastW = innerWidth; layRope(); }
  });

  /* ---------- medals ---------- */
  $$('[data-medal]').forEach((el, n) => {
    const [c, label] = el.dataset.medal.split(',');
    const scallop = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, r = i % 2 ? 72 : 80; return `${(100 + Math.cos(a) * r).toFixed(1)},${(160 + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    el.innerHTML = `<svg class="medal" viewBox="0 0 200 246" aria-hidden="true"><defs><linearGradient id="g${n}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbeaa4"/><stop offset=".45" stop-color="#dcb343"/><stop offset=".7" stop-color="#f8e08a"/><stop offset="1" stop-color="#b08426"/></linearGradient></defs>
      <path d="M48 0h42l34 92-34 14z" fill="${c}"/><path d="M152 0h-42L76 92l34 14z" fill="${c}"/><path d="M152 0h-42L76 92l34 14z" fill="#000" opacity=".22"/>
      <polygon class="spin" points="${scallop}" fill="url(#g${n})"/><circle cx="100" cy="160" r="58" fill="${c}"/><circle cx="100" cy="160" r="58" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="100" cy="160" r="50" fill="none" stroke="#fff" stroke-opacity=".35" stroke-dasharray="2 5" stroke-width="2"/>
      <text x="100" y="167" text-anchor="middle" fill="#fff" font-family="Onest,sans-serif" font-weight="700" font-size="${label.length > 5 ? 19 : 22}" letter-spacing=".5">${label}</text></svg>`;
  });

  /* ---------- email: mail app first, Gmail on the web if nothing opens ---------- */
  $$('[data-mail]').forEach(a => a.addEventListener('click', () => {
    let left = false;
    const gone = () => { left = true; };
    addEventListener('blur', gone, { once: true });
    document.addEventListener('visibilitychange', gone, { once: true });
    setTimeout(() => {
      removeEventListener('blur', gone);
      document.removeEventListener('visibilitychange', gone);
      if (!left && document.hasFocus()) open(`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`, '_blank', 'noopener');
    }, 1400);
  }));
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
    catch { b.textContent = 'Press and hold the address to copy'; }
    setTimeout(() => { b.textContent = 'Copy email'; }, 2200);
  }));

  /* ---------- start ---------- */
  restTag();
  setInterval(flip, 3200);
  const first = location.hash.slice(1);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (ROOMS.includes(first)) { showRoom(first); scrollTo(0, 0); }
  else if (first && $('#' + CSS.escape(first))) go(first, true);
  settle();
  mark();
  document.fonts.ready.then(() => { setStory(Math.max(at, 0), true); restTag(); });
})();
