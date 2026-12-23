/* Примерка: фото, название и дело владельца на первом экране, всё остаётся на его устройстве */
(() => {
  const $ = (s, e) => e.querySelector(s), $$ = (s, e) => [...e.querySelectorAll(s)], calm = () => document.documentElement.classList.contains('calm');
  document.querySelectorAll('[data-motion-full]').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('vr-motion', 'full'); } catch (e) {} location.reload(); }));
  document.querySelectorAll('[data-fit]').forEach(f => {
    const file = $('[data-fit-file]', f), go = $('[data-fit-go]', f), inp = { name: $('[data-fit-in=name]', f), job: $('[data-fit-in=job]', f) }, eds = $$('[data-fit-ed]', f), up = $('.up span', f), looks = $$('[data-look-b]', f), kinds = $$('[data-fit-k]', f), imgs = $$('[data-fit-img]', f), tip = $('[data-fit-tip]', f), LN = { 1: 'тёмный', 2: 'светлый', 3: 'яркий' };
    // пока человек сам не назвал своё дело, над его фотографией стоит нейтральное "Ваше дело", а не подпись от примера
    const demo = { name: 'Ваше название', job: inp.job.placeholder }; let url = '', chosen = false;
    const val = k => inp[k].value.trim();
    const fade = (e, a, d) => { if (!calm() && e.animate) e.animate([{ opacity: a }, { opacity: 1 }], { duration: d }); };
    // заголовок на макете: высота по тексту, длинное слово уменьшается, а не рвётся
    const pen = document.createElement('canvas').getContext('2d');
    const fit = () => eds.forEach(e => {
      if (!e.clientWidth) return; e.style.fontSize = ''; const job = e.dataset.fitEd === 'job', cs = getComputedStyle(e); let t = e.value || e.placeholder; if (cs.textTransform === 'uppercase') t = t.toUpperCase();
      const z0 = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0; pen.font = `${cs.fontWeight} ${z0}px ${cs.fontFamily}`;
      const parts = job ? t.split(/[ \n]+/) : [t], w = Math.max(...parts.map(x => pen.measureText(x).width + ls * x.length)) + 3; let z = Math.min(z0, z0 * e.clientWidth / w), n = 12;
      if (z < z0) e.style.fontSize = z + 'px'; if (!job) return;
      const max = e.closest('.fs').clientHeight * (f.dataset.look === '2' && e.closest('.mob') ? .22 : .4), tall = () => { const v = e.value; if (!v) e.value = e.placeholder; e.style.height = '0'; const h = e.scrollHeight; e.value = v; return h; };
      let h = tall(); while (h > max && n--) { z *= .92; e.style.fontSize = z + 'px'; h = tall(); } e.style.height = h + 'px';
    });
    // шрифт стиля догружается позже текста, поэтому после загрузки размер считается ещё раз
    const fresh = () => { fit(); const e = eds.find(x => x.dataset.fitEd === 'job' && x.clientWidth); if (e && document.fonts && document.fonts.load) { const cs = getComputedStyle(e); document.fonts.load(`${cs.fontWeight} 40px ${cs.fontFamily}`, 'Яё Ag').then(fit, () => {}); } };
    const say = () => { if (url && val('name') && val('job')) tip.textContent = 'Готово. Выберите стиль и отправьте этот вариант Архипу'; else if (url) tip.textContent = 'Фото встало. Теперь нажмите на текст и впишите своё'; else tip.textContent = 'Нажмите на название или заголовок и впишите своё'; tip.classList.toggle('on', !!url); };
    const set = from => { eds.forEach(e => { const k = e.dataset.fitEd; e.placeholder = demo[k]; if (e !== from) e.value = inp[k].value; }); fit(); say(); };
    Object.values(inp).forEach(i => i.addEventListener('input', () => set()));
    eds.forEach(e => {
      const k = e.dataset.fitEd;
      e.addEventListener('input', () => { if (/\n/.test(e.value)) e.value = e.value.replace(/\s*\n\s*/g, ' '); inp[k].value = e.value; set(e); });
      e.addEventListener('keydown', x => { if (x.key === 'Enter') { x.preventDefault(); e.blur(); } });
      e.addEventListener('blur', () => { inp[k].value = val(k).replace(/\s+/g, ' '); set(); });
    });
    const kind = b => { kinds.forEach(x => x.setAttribute('aria-pressed', x === b)); const own = b.dataset.fitK === 'other'; demo.job = own ? 'Ваше дело' : b.dataset.job; inp.job.placeholder = own ? 'Например, тапочки ручной работы' : b.dataset.job; if (!url) { f.classList.toggle('empty', own); if (!own) imgs.forEach(i => { i.src = b.dataset.src; fade(i, .2, 420); }); } set(); };
    kinds.forEach(b => b.addEventListener('click', () => { chosen = true; kind(b); }));
    // светлое фото затемняем сильнее, чтобы текст читался
    const light = im => { try { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; return s / 576 > 118; } catch (e) { return true; } };
    file.addEventListener('change', () => { const x = file.files[0]; if (!x) return; const u = URL.createObjectURL(x), t = new Image(); t.onload = () => { f.classList.remove('empty'); f.classList.toggle('bright', light(t)); imgs.forEach(i => { i.src = u; fade(i, 0, 500); }); if (url) URL.revokeObjectURL(url); url = u; up.textContent = 'Выбрать другое фото'; if (!chosen) { const o = kinds.find(b => b.dataset.fitK === 'other'); if (o) kind(o); } set(); }; t.onerror = () => { URL.revokeObjectURL(u); up.textContent = 'Это фото не открылось, попробуйте JPG или PNG'; }; t.src = u; });
    $$('[data-fit-pick]', f).forEach(b => b.addEventListener('click', () => file.click()));
    looks.forEach(b => b.addEventListener('click', () => { f.dataset.look = b.dataset.lookB; looks.forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.fs', f).forEach(s => fade(s, .3, 320)); fresh(); }));
    go.addEventListener('click', () => { const n = val('name'), j = val('job') || (chosen && demo.job !== 'Ваше дело' ? demo.job : ''); go.dataset.setmsg = `Здравствуйте, Архип! ${n ? `Меня интересует сайт для "${n}"` : 'Меня интересует сайт'}${j ? `, наше дело: ${j.replace(/^./, c => c.toLowerCase())}` : ''}. Понравился ${LN[f.dataset.look]} стиль. Хочу бесплатный пример на своих фотографиях, фото пришлю следующим сообщением.`.replace(/\u00a0/g, ' '); });
    {
      const de = document.documentElement, still = de.classList.contains('calm'), soft = de.classList.contains('soft'), job = eds.filter(e => e.dataset.fitEd === 'job'), btns = $$('.fs-h i', f), view = $('.fit-v', f), wait = ms => new Promise(r => setTimeout(r, ms));
      let tok = 0, busy = false, hands = false, seen = false, k = 0; const reel = kinds.filter(b => b.dataset.fitK !== 'other'); while (reel.length && reel[0].getAttribute('aria-pressed') !== 'true') reel.push(reel.shift());
      const halt = () => { if (hands) return; hands = true; tok++; set(); };
      const scene = async () => { // фото падает в экран, заголовок печатается, кнопка встаёт на место
        const t = ++tok, b = reel.length ? reel[k % reel.length] : null; if (b && k) { const im = new Image(); im.src = b.dataset.src; await (im.decode ? im.decode().catch(() => {}) : wait(200)); if (t !== tok) return; const c = chosen; kind(b); chosen = c; }
        k++; if (soft) return;
        const full = demo.job; fit(); job.forEach(e => { e.placeholder = ''; }); btns.forEach(x => x.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(.5)' }], { duration: 640 + full.length * 42, fill: 'both', id: 'w' }));
        imgs.forEach(i => i.animate([{ opacity: 0, transform: 'translateY(-46%) rotate(-7deg) scale(1.3)' }, { opacity: 1, offset: .35 }, { transform: 'none' }], { duration: 820, easing: 'cubic-bezier(.2,.9,.25,1)' }));
        await wait(560); for (let n = 1; n <= full.length; n++) { if (t !== tok) break; job.forEach(e => { e.placeholder = full.slice(0, n); }); await wait(42); }
        btns.forEach(x => { x.getAnimations().forEach(q => q.cancel()); x.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.08)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' }); }); if (t === tok) job.forEach(e => { e.placeholder = full; });
      };
      const loop = async () => { if (busy || hands || !seen) return; busy = true; while (seen && !hands) { await scene(); if (!reel.length) { hands = true; break; } await wait(3000); } busy = false; };
      if (view && 'IntersectionObserver' in window && (!still || soft)) { ['click', 'focusin', 'input', 'change'].forEach(n => f.addEventListener(n, halt, true)); new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) loop(); }, { threshold: .4 }).observe(view); }
    }
    addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); fit();
  });
  const m = document.querySelector('.mnu'); if (m) { document.addEventListener('click', e => { if (m.open && (!m.contains(e.target) || e.target.closest('a'))) m.open = false; }); document.addEventListener('keydown', e => { if (e.key === 'Escape') m.open = false; }); }
})();
/* Обложка "Верстака": сайт висит разобранным на детали и собирается на глазах */
(() => {
  'use strict';
  const root = document.querySelector('[data-as]'); if (!root) return;
  const DATA = JSON.parse(root.querySelector('script[type="application/json"]').textContent), W = DATA.works, base = DATA.base;
  const $ = (s, e = root) => e.querySelector(s), $$ = (s, e = root) => [...e.querySelectorAll(s)];
  const stage = $('.as-st'), rows = $$('.as-row'), bToggle = $('[data-as-toggle]'), lbTog = $('[data-as-toggle] span'), open = $('[data-as-open]'), note = $('[data-as-note]'), who = $('[data-as-who]'), tags = $('.as-tags');
  const calm = () => document.documentElement.classList.contains('calm'), soft = document.documentElement.classList.contains('soft');
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const mob = () => innerWidth <= 1000;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const io3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out4 = t => 1 - Math.pow(1 - t, 4);
  const back = t => { const c = 1.35, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u };
  const NAT = { d: [1440, 1040], m: [390, 800] };
  // уровни деталей над листом, px макета
  const LV = { d: [0, 110, 240, 380, 510], m: [0, 62, 140, 214, 286] };
  const cache = {};
  const load = src => cache[src] || (cache[src] = new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(ok, ok); i.onerror = ok; i.src = base + src; }));
  const P = (s, f, v) => `_parts/${s}/${f}-${v}.webp`;
  let warm = false, view = mob() ? 'm' : 'd', k = 1, cur = null, old = null, idx = 0, raf = 0, last = 0;
  // e - насколько разобран (0..1), a - поза (0 прямо, 1 изометрия), всё живёт в одном цикле кадров
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, spin = { x: 0, z: 0, tx: 0, tz: 0 };

  // Размеры деталей считаются через --k: слой рисуется сразу в том размере, в каком виден, это в три раза легче для видеокарты
  const K = n => `calc(var(--k)*${n}px)`;
  class Site {
    constructor(i, v) {
      const w = W[i], g = w[v], [NW, NH] = NAT[v], desk = v === 'd'; this.i = i; this.v = v; this.g = g; this.e = 1; this.a = 1; this.o = 0; this.pan = 0; this.flat = 0; this.up = 0;
      const box = this.el = document.createElement('div'); box.className = 'as-box'; box.style.opacity = 0;
      const el = this.sc = document.createElement('div'); el.className = 'as-s as-' + v; el.style.cssText = `width:${K(NW)};height:${K(NH)}`; box.append(el);
      const R = desk ? 18 : 38, pos = q => `width:${K(q[2])};height:${K(q[3])};left:${K(q[0])};top:${K(q[1])}`, rad = q => { const l = q[0] <= 1, r = q[0] + q[2] >= NW - 1, t = q[1] <= 1, b = q[1] + q[3] >= NH - 1; return [t && l, t && r, b && r, b && l].map(x => x ? K(R) : '0').join(' '); };
      const ar = g.p.map(q => q[2] * q[3]), cut = [...ar].sort((x, y) => y - x)[Math.min(ar.length - 1, desk ? 6 : 3)], big = ar.map(x => x >= cut), at = base + P(w.slug, 'parts', v);
      el.innerHTML = `<div class="as-slab"></div><div class="as-base" style="background-image:url(${base + P(w.slug, 'base', v)})"></div>` +
        g.p.map((q, j) => big[j] ? `<i class="as-sh" style="${pos(q)}"></i>` : '').join('') +
        g.p.map(q => `<div class="as-p" style="${pos(q)};border-radius:${rad(q)};--s:#${q[7]};background-image:url(${at});background-size:${K(g.a[0])} ${K(g.a[1])};background-position:${K(-q[4])} ${K(-q[5])}"></div>`).join('') +
        `<div class="as-full"><img alt="" src="${base + P(w.slug, 'full', v)}" width="${NW}" height="${g.f}"></div>` + (desk ? `<div class="as-ph"><img alt="" src="${base + P(w.slug, 'full', 'm')}" width="390" height="${w.m.f}"></div>` : '');
      this.ps = $$('.as-p', el); { const S = $$('.as-sh', el); let n = 0; this.sh = big.map(x => x ? S[n++] : null); } this.full = $('.as-full', el); this.img = $('img', this.full); this.ph = $('.as-ph', el); this.phi = this.ph && $('img', this.ph);
      // порядок посадки: снизу вверх по уровням, внутри уровня слева направо
      const ord = g.p.map((q, j) => [q[6] * 10000 + q[1] + q[0] * .4, j]).sort((x, y) => x[0] - y[0]); this.d = []; ord.forEach(([, j], n) => { this.d[j] = n / Math.max(1, ord.length - 1); });
      stage.prepend(box);
    }
    ready() { const s = W[this.i].slug; return Promise.all([load(P(s, 'base', this.v)), load(P(s, 'parts', this.v))]); }
    draw() {
      const { g, v } = this, L = LV[v], [NW, NH] = NAT[v], a = this.a, desk = v === 'd';
      const rx = (desk ? 55 : 56) * a + spin.x * a - mouse.y * (desk ? 3.2 : 0) * (1 - a), rz = (desk ? -36 : -38) * a + spin.z * a, ry = mouse.x * (desk ? 5 : 0) * (1 - a) + mouse.x * 3 * a;
      const s = mix(1, desk ? .9 : .87, a), dx = (desk ? -10 : -4) * a * k, dy = (desk ? 165 : 48) * a * k + this.up;
      this.sc.style.transform = `translate(-50%,-50%) perspective(${desk ? 3400 : 1500}px) translate3d(${dx}px,${dy}px,0) scale(${s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
      this.el.style.opacity = this.o;
      for (let j = 0; j < g.p.length; j++) {
        const q = g.p[j], dl = this.d[j] * .5, t = clamp((this.e * 1.5 - dl)), ez = this.fall ? Math.abs(1 - back(1 - t)) : io3(t), z = L[q[6]] * ez, dr = this.drop ? this.drop[j] : 0;
        const cx = (q[0] + q[2] / 2 - NW / 2) * .05 * ez * k, cy = (q[1] + q[3] / 2 - NH / 2) * .05 * ez * k;
        this.ps[j].style.transform = `translate3d(${cx}px,${cy}px,${(z + dr * 420) * k + .5}px)`; this.ps[j].style.opacity = dr > .002 ? 1 - dr : '';
        if (!this.sh[j]) continue; const sz = Math.max(0, z) / L[4];
        this.sh[j].style.transform = `translate3d(${cx - sz * (desk ? 70 : 26) * k}px,${cy + sz * (desk ? 60 : 24) * k}px,.3px)`; this.sh[j].style.opacity = clamp(sz * 3) * (1 - dr) * (1 - sz * .5);
      }
      this.full.style.opacity = this.flat; this.full.style.visibility = this.flat > 0 ? 'visible' : 'hidden';
      this.img.style.transform = `translate3d(0,${-this.pan * k}px,0)`;
      if (this.ph) { const q = this.pp || 0; this.ph.style.opacity = clamp(q * 1.6); this.ph.style.visibility = q > .001 ? 'visible' : 'hidden'; this.ph.style.transform = `translate3d(${(1 - q) * -160 * k}px,${(1 - q) * 220 * k}px,${(60 + (1 - q) * 380) * k}px) rotateZ(${(1 - q) * -9}deg)`; const mx = Math.max(0, W[this.i].m.f - 800); this.phi.style.transform = `translate3d(0,${-Math.min(mx, this.pan * .62) * k * .62}px,0)`; }
    }
    kill() { this.el.remove(); }
  }

  // ---- кадры ----
  const jobs = new Set();
  function run(ms, fn, done, ease = t => t) { const j = { t: 0, ms: calm() ? 1 : ms, fn, done, ease }; jobs.add(j); wake(); return j; }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = Math.min(48, now - last); last = now; let live = false;
    jobs.forEach(j => { if (!jobs.has(j)) return; j.t += dt; const p = clamp(j.t / j.ms); j.fn(j.ease(p)); if (p >= 1) { jobs.delete(j); j.done && j.done(); } });
    const f = 1 - Math.pow(.0016, dt / 1000);
    for (const [o, a, b] of [[mouse, 'x', 'tx'], [mouse, 'y', 'ty'], [spin, 'x', 'tx'], [spin, 'z', 'tz']]) { const d = o[b] - o[a]; if (Math.abs(d) > .002) { o[a] += d * f; live = true; } else o[a] = o[b]; }
    old && old.draw(); cur && cur.draw(); if (manual) placeTags();
    raf = (jobs.size || live) && !document.hidden ? requestAnimationFrame(tick) : 0;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  // ---- сценарий ----
  let token = 0, manual = false, timer = 0, seen = true, hold = false, userAt = 0;
  const later = (ms, fn) => { clearTimeout(timer); const t = token; timer = setTimeout(() => { if (t === token) fn(); }, ms); };
  const stop = () => { jobs.clear(); clearTimeout(timer); token++; };
  function info(i) {
    idx = i; const w = W[i]; rows.forEach((r, j) => { r.classList.toggle('on', j === i); r.setAttribute('aria-current', j === i ? 'true' : 'false'); });
    if (note) note.textContent = w.note; if (who) who.textContent = w.title + ', ' + w.city; if (open) open.href = w.href;
    root.style.setProperty('--amb', w.amb); const r = rows[i], box = r && r.parentElement.closest('.as-list');
    if (r && box && box.scrollWidth > box.clientWidth + 4) box.scrollTo({ left: r.offsetLeft - (box.clientWidth - r.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' });
  }
  function setBar(ms) { const r = rows[idx]; if (!r) return; rows.forEach(x => x.style.removeProperty('--run')); if (!ms || calm()) return; r.style.setProperty('--run', ms + 'ms'); r.classList.remove('run'); void r.offsetWidth; r.classList.add('run'); }
  function land(s, ms, then) { // сборка: детали садятся, лист встаёт лицом
    s.fall = true; const e0 = s.e, a0 = s.a, u0 = s.up;
    run(ms, t => { s.e = mix(e0, 0, clamp(t / .86)); s.a = mix(a0, 0, io3(clamp((t - .12) / .88))); s.up = mix(u0, 0, out4(t)); }, () => { s.fall = false; run(160, t => { s.flat = t; }, then); });
    if (s.ph) { const q0 = s.pp || 0; run(ms + 160, t => { s.pp = mix(q0, 1, out4(clamp((t - .55) / .45))); }); }
  }
  function lift(s, ms, then, a1 = 1) { // разборка
    s.fall = false; s.flat = 0; const e0 = s.e, a0 = s.a, p0 = s.pan, q0 = s.pp || 0; if (q0) run(360, t => { s.pp = q0 * (1 - io3(t)); });
    const go = () => run(ms, t => { s.a = mix(a0, a1, io3(clamp(t / .9))); s.e = mix(e0, 1, clamp((t - .08) / .92)); }, then);
    if (p0 > 1) { s.flat = 1; run(Math.min(420, 160 + p0 * .3), t => { s.pan = mix(p0, 0, io3(t)); }, () => { s.flat = 0; go(); }); } else go();
  }
  function pan(s) { // листает сайт, как человек
    const max = Math.max(0, s.g.f - NAT[s.v][1]), step = NAT[s.v][1] * .62, way = []; let y = 0; while (y < max - 40 && way.length < 2) { y = Math.min(max, y + step); way.push(y); }
    const t0 = token, next = () => { if (t0 !== token) return; if (!way.length) return later(900, auto); const a = s.pan, b = way.shift(); run(1150, t => { s.pan = mix(a, b, t); }, () => later(620, next), io3); };
    next();
  }
  function auto() { if (hold || manual || (calm() && !soft) || !seen || Date.now() - userAt < 5000) return later(1400, auto); go((idx + 1) % W.length, { slow: true }); }
  function rest(s) { root.classList.add('as-done'); if (calm()) return; setBar(900 + 2 * 1770 + 900); later(900, () => pan(s)); }

  function go(i, { slow = false, first = false } = {}) {
    if (!first && cur && i === cur.i && cur.v === view && !manual) return;
    stop(); setManual(false); info(i); setBar(0); root.classList.remove('as-done');
    const n = new Site(i, view), t = token; n.pp = calm() ? 1 : 0; if (old) old.kill(); old = cur; cur = n;
    n.e = 1; n.a = slow || first ? 1 : .55; n.o = 0; if (!slow && !first) n.e = .7;
    if (calm()) { // мягкий режим: без полётов, прежний сайт плавно растворяется
      n.e = n.a = 0; n.flat = 1; n.o = 1; n.draw(); const o = old; old = null;
      if (!soft) { o && o.kill(); return; }
      load(P(W[i].slug, 'full', view)).then(() => { if (!o) return; const f = o.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease-in-out', fill: 'forwards' }); f.onfinish = () => o.kill(); });
      return later(4200, auto);
    }
    if (old) { // прежний сайт разлетается и уходит
      const o = old, a0 = o.a, e0 = o.e, q0 = o.pp || 0; o.flat = 0; o.pan = 0; o.fall = false; o.el.classList.add('out');
      run(slow ? 620 : 380, t => { o.pp = q0 * (1 - clamp(t * 1.6)); o.e = mix(e0, 1, t); o.a = mix(a0, slow ? 1 : .4, io3(t)); o.o = 1 - clamp((t - .35) / .65); o.up = -t * 120 * k; }, () => { o.kill(); if (old === o) old = null; });
    }
    n.draw();
    n.ready().then(() => {
      if (t !== token) return; root.classList.add('as-on');
      if (first || slow) { // сначала пустой лист, на него сверху прилетают детали и зависают
        n.drop = n.g.p.map(() => 1); const N = n.g.p.length, D = first ? 1250 : 900;
        run(first ? 700 : 420, x => { n.o = x; n.up = (1 - out4(x)) * 90 * k; });
        run(D, x => { for (let j = 0; j < N; j++) n.drop[j] = 1 - out4(clamp((x - n.d[j] * .55) / .45)); }, () => { n.drop = null; later(first ? 520 : 260, () => land(n, first ? 1350 : 1150, () => rest(n))); });
      } else { run(220, x => { n.o = x; }); land(n, 760, () => rest(n)); }
      if (!warm) { warm = true; const v = view, q = W.map(w => w.slug); setTimeout(async () => { for (const s of [...q.slice(i + 1), ...q.slice(0, i)]) { await load(P(s, 'base', v)); await load(P(s, 'parts', v)); } }, first ? 2600 : 1200); }
    });
  }

  // ---- разобрать руками ----
  function setManual(on) {
    if (manual === on) return; manual = on; root.classList.toggle('as-open', on); if (lbTog) lbTog.textContent = on ? 'Собрать сайт' : 'Разобрать сайт'; bToggle && bToggle.setAttribute('aria-pressed', on);
    if (!on) { spin.tx = spin.tz = 0; tagEls.forEach(t => t.m.remove()); tags.innerHTML = ''; tagEls = []; }
  }
  let tagEls = [];
  function makeTags() {
    const w = W[cur.i], T = (w.tags && w.tags[cur.v]) || []; tags.innerHTML = '';
    tagEls = T.map(([j, side, dx, dy, txt]) => { const el = document.createElement('div'); el.className = 'as-tag ' + side; el.innerHTML = '<i></i><b></b>'; $('b', el).textContent = txt; tags.append(el); const m = document.createElement('u'); m.style.cssText = `position:absolute;width:1px;height:1px;left:${dx * 100}%;top:${dy * 100}%`; cur.ps[j].append(m); return { el, m }; });
    requestAnimationFrame(() => tagEls.forEach((t, n) => setTimeout(() => t.el.classList.add('on'), 120 * n)));
  }
  function placeTags() {
    if (!tagEls.length) return; const b = stage.getBoundingClientRect();
    tagEls.forEach(t => { const r = t.m.getBoundingClientRect(); const x = r.left - b.left, L = t.b || (t.b = $('b', t.el)); t.el.style.transform = `translate(${x}px,${r.top - b.top}px)`; const w = L.offsetWidth, l0 = x + (t.el.classList.contains('v') ? 26 - w : -26), off = Math.min(0, stage.clientWidth - 10 - (l0 + w)) || Math.max(0, 10 - l0); L.style.marginLeft = off + 'px'; L.style.marginRight = -off + 'px'; });
  }
  function toggle() {
    if (!cur) return; userAt = Date.now(); const s = cur;
    if (!manual) { stop(); if (old) { old.kill(); old = null; } s.o = 1; s.drop = null; s.up = 0; setBar(0); setManual(true); root.classList.remove('as-done'); if (calm()) { s.flat = 0; s.pan = 0; s.pp = 0; s.e = s.a = 1; s.draw(); makeTags(); placeTags(); return; } lift(s, 950, makeTags); }
    else { stop(); setManual(false); land(s, 1050, () => { userAt = Date.now(); rest(s); }); if (calm()) { s.e = s.a = 0; s.flat = s.pp = 1; s.draw(); } }
  }
  bToggle && bToggle.addEventListener('click', toggle);

  // ---- список работ ----
  let hv = 0;
  rows.forEach((r, i) => {
    if (fine) { r.addEventListener('pointerenter', () => { clearTimeout(hv); hv = setTimeout(() => { hold = true; userAt = Date.now(); go(i); }, 90); }); r.addEventListener('focus', () => go(i)); }
    else r.addEventListener('click', e => { if (i !== idx) { e.preventDefault(); userAt = Date.now(); go(i); } });
  });
  const list = $('.as-list'); fine && list && list.addEventListener('pointerleave', () => { clearTimeout(hv); hold = false; userAt = Date.now(); });

  // ---- мышь и палец ----
  if (fine) {
    root.addEventListener('pointermove', e => { const b = root.getBoundingClientRect(); mouse.tx = clamp((e.clientX - b.left) / b.width) * 2 - 1; mouse.ty = clamp((e.clientY - b.top) / b.height) * 2 - 1; if (!calm()) wake(); });
    root.addEventListener('pointerleave', () => { mouse.tx = mouse.ty = 0; wake(); });
  }
  let dr = null;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; dr = { x: e.clientX, y: e.clientY, sx: spin.tx, sz: spin.tz, m: 0 }; });
  addEventListener('pointermove', e => { if (!dr) return; const dx = e.clientX - dr.x, dy = e.clientY - dr.y; dr.m = Math.max(dr.m, Math.hypot(dx, dy)); if (manual) { spin.tz = clamp(dr.sz - dx * .18, -42, 60); spin.tx = clamp(dr.sx - (e.pointerType === 'mouse' ? dy * .12 : 0), -26, 14); userAt = Date.now(); wake(); } }, { passive: true });
  addEventListener('pointerup', e => {
    if (!dr) return; const dx = e.clientX - dr.x, dy = e.clientY - dr.y, m = dr.m; dr = null;
    if (m < 8) return toggle();
    if (!manual && Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) { userAt = Date.now(); go((idx + (dx < 0 ? 1 : -1) + W.length) % W.length); }
  });
  addEventListener('pointercancel', () => { dr = null; });

  // ---- размер ----
  function fit() {
    const v = mob() ? 'm' : 'd', b = stage.getBoundingClientRect(), cs = getComputedStyle(stage); k = parseFloat(cs.getPropertyValue('--sw')) ? (b.width * parseFloat(cs.getPropertyValue('--sw'))) / NAT[v][0] : b.width / NAT[v][0];
    const hk = b.height * (parseFloat(cs.getPropertyValue('--sh')) || .9) / NAT[v][1]; k = Math.min(k, hk); stage.style.setProperty('--k', k);
    if (v !== view) { view = v; stop(); if (old) { old.kill(); old = null; } const c = cur; cur = null; c && c.kill(); go(idx, { first: true }); } else { cur && cur.draw(); if (manual) placeTags(); }
  }
  new ResizeObserver(fit).observe(stage);
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; root.classList.toggle('as-off', !seen); if (!seen && !manual) { hold = false; } }, { threshold: .15 }).observe(stage);
  window.__as = { go, toggle, get cur() { return cur; }, stop, draw: () => cur.draw() };
  view = mob() ? 'm' : 'd'; fit(); go(DATA.start || 0, { first: true });
})();

/* Движение по странице: детали садятся на место, когда до них долистали. Без скрипта всё просто стоит на местах */
(() => {
  'use strict';
  const de = document.documentElement, soft = de.classList.contains('soft'), calm = de.classList.contains('calm') && !soft, $$ = (s, e = document) => [...e.querySelectorAll(s)];
  // вопросы раскрываются плавно
  if (!calm && Element.prototype.animate) $$('.faq details').forEach(d => {
    const s = d.querySelector('summary'), p = d.querySelector('p'); let an = null, closing = false;
    s.addEventListener('click', e => {
      e.preventDefault(); const h0 = d.offsetHeight; if (an) an.cancel(); const open = !d.open || closing; closing = !open; if (open) d.open = true; d.classList.toggle('cl', !open);
      const h1 = open ? d.offsetHeight : s.offsetHeight + 1; d.style.overflow = 'hidden';
      an = d.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: soft ? 1 : 300, easing: 'cubic-bezier(.3,.8,.3,1)' }); p && open && p.animate([{ opacity: 0, transform: soft ? 'none' : 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'ease-out' });
      an.onfinish = () => { an = null; d.style.overflow = ''; if (closing) { d.open = false; closing = false; d.classList.remove('cl'); } };
    });
  });
  if (calm || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const KEY = {
    seat: [{ opacity: 0, transform: 'translateY(-26px) scale(1.035)' }, { opacity: 1, offset: .45 }, { opacity: 1, transform: 'none' }], // деталь ложится сверху
    side: [{ opacity: 0, transform: 'translateX(-22px)' }, { opacity: 1, transform: 'none' }],
    pop: [{ opacity: 0, transform: 'scale(.72)' }, { opacity: 1, transform: 'scale(1.05)', offset: .65 }, { opacity: 1, transform: 'none' }],
    fade: [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }]
  }, MS = { seat: 720, side: 520, pop: 420, fade: 600 };
  const PLAN = [['seat', '.shotbtn, .demo-panel, .mgr-app, .base, .cfg-inc, .cfg-sum-in, .f-id, .fin-r .bubble, .works .work, .tm-i, .cpr-card, .cp-ph, .fan-row, .stack-in, .fit-v, .cs-cover, .gi-type'], ['side', '.demo-tabs button, .mgr-steps li, .cfg-inc li, .cfg-row, .faq details, .wl-row, .feat-l li, .cp-steps li, .stage-steps li'], ['pop', '.gal-f .chip, .fit-k .chip, .filters .chip, .fin-r .ch .btn, .gi-pal .sw, .looks button'], ['fade', '.sec-head p, .gal-head .lead, .rev-q blockquote, .rev-who, .rev-acts, .rp-d, .mgr-copy .lead, .founder .txt p, .fin-l p, .fit-c > p, .oc-meta, .stage-say']];
  const kind = new Map(), below = e => e.getBoundingClientRect().top > innerHeight * .92;
  PLAN.forEach(([k, sel]) => $$(sel).forEach(e => { if (!kind.has(e) && !e.closest('.as,[hidden]') && below(e)) kind.set(e, k); }));
  $$('h2').forEach(h => { if (!h.children.length && !h.closest('.as') && !h.matches('.stage-say') && below(h)) kind.set(h, 'head'); });
  const steps = $$('.steps').filter(below); steps.forEach(s => { s.classList.add('st-w'); kind.set(s, 'steps'); });
  const fan = document.querySelector('[data-gstage]'); if (fan && below(fan)) kind.set(fan, 'fan');
  kind.forEach((k, e) => { if (k !== 'steps' && k !== 'fan') e.classList.add('mo'); });
  const words = h => { const t = h.textContent; h.textContent = ''; const W = t.split(' ').filter(Boolean).map((w, i) => { const o = document.createElement('span'), n = document.createElement('span'); o.className = 'hw'; n.textContent = w; o.append(n); if (i) h.append(' '); h.append(o); return n; }); let last; W.forEach((n, i) => { last = n.animate([{ transform: 'translateY(112%) rotate(3deg)' }, { transform: 'none' }], { duration: 760, delay: i * 55, easing: 'cubic-bezier(.2,.85,.2,1)', fill: 'backwards' }); }); if (last) last.onfinish = () => { h.textContent = t; }; else h.textContent = t; };
  const play = (e, i) => {
    const k = kind.get(e), d = Math.min(i * 65, 420); e.classList.remove('mo');
    if (soft) { if (k === 'steps') return e.classList.add('go'); return void e.animate([{ opacity: 0 }, { opacity: k === 'fan' ? 1 : getComputedStyle(e).opacity }], { duration: 700, easing: 'ease-out', fill: 'backwards' }); }
    if (k === 'head') return words(e); if (k === 'steps') return e.classList.add('go');
    if (k === 'fan') return void $$('.gs:not([hidden])', e).forEach(g => { const m = /translateX\((-?[\d.]+)px\)/.exec(g.style.transform), x = m ? +m[1] : 0, o = +g.style.opacity || 0; if (!o) return; g.animate([{ opacity: x ? 0 : .2, transform: `translate(-50%,-50%) translateX(0px) rotateZ(${Math.sign(x) * 7}deg) scale(.8)` }, { opacity: x ? o * .6 : 1, offset: .4 }, { opacity: o, transform: g.style.transform }], { duration: 1050, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); });
    e.animate(KEY[k], { duration: MS[k], delay: d, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' });
  };
  const io = new IntersectionObserver(es => { const q = {}; es.filter(x => x.isIntersecting).forEach(x => { io.unobserve(x.target); const k = kind.get(x.target); q[k] = q[k] || 0; play(x.target, q[k]++); }); }, { rootMargin: '0px 0px -9% 0px', threshold: 0 });
  kind.forEach((k, e) => io.observe(e));
  // всё, что уже проскочили (переход по ссылке вниз), показываем сразу
  addEventListener('scroll', () => { clearTimeout(io.t); io.t = setTimeout(() => $$('.mo').forEach(e => { if (e.getBoundingClientRect().bottom < 0) { e.classList.remove('mo'); io.unobserve(e); } }), 160); }, { passive: true });
  addEventListener('beforeprint', () => $$('.mo').forEach(e => e.classList.remove('mo')));
})();

/* Написать: лист с готовым сообщением открывается на месте из любой части страницы. Без скрипта ссылки ведут в конец страницы */
(() => {
  'use strict';
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], de = document.documentElement;
  $$('[data-works-more]').forEach(b => { b.previousElementSibling.classList.add('few'); b.addEventListener('click', () => { const w = b.previousElementSibling, n = w.children[4]; w.classList.remove('few'); b.remove(); n && n.focus({ preventScroll: true }); }); });
  const dlg = $('[data-wr]'), fab = $('[data-wr-f]'); if (!dlg || !dlg.showModal || !window.VR) return;
  const ta = $('.wr-ta', dlg), note = $('[data-wr-n]', dlg), cp = $('[data-wr-c]', dlg), note0 = note.textContent, calm = de.classList.contains('calm');
  // пришли из чата, где уже идёт разговор: проще вернуться туда
  const src = { avito: 'с Авито', max: 'из MAX' }[VR.from()];
  if (src && !(src === 'из MAX' && $('[data-ch=max]'))) { $$('[data-from-note]').forEach(n => { n.textContent = `Пришли ${src}? Скопируйте текст и вернитесь в наш чат, отвечу там.`; n.hidden = false; }); dlg.classList.add('back'); }
  const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, Math.max(120, innerHeight * .34)) + 'px'; };
  let pushed = false, hiding = 0;
  VR.open = () => {
    if (dlg.open) return; clearTimeout(hiding); dlg.classList.remove('out'); ta.value = VR.msg(); note.textContent = note0; note.classList.remove('ok'); cp.textContent = 'Скопировать текст';
    dlg.showModal(); de.classList.add('wr-on'); grow(); ta.scrollTop = 0; dlg.scrollTop = 0; try { history.pushState({ wr: 1 }, ''); pushed = true; } catch (e) {} upd();
  };
  const hide = () => { if (!dlg.open) return; dlg.classList.add('out'); hiding = setTimeout(() => { dlg.close(); dlg.classList.remove('out'); de.classList.remove('wr-on'); upd(); }, calm ? 0 : 200); };
  const close = () => { if (pushed) { pushed = false; history.back(); } hide(); };
  addEventListener('popstate', () => { if (dlg.open) { pushed = false; hide(); } });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-wr-x]')) close(); });
  ta.addEventListener('input', () => { VR.set(ta.value.trim()); grow(); });
  document.addEventListener('vr:sent', e => { if (!dlg.open) return; const { ch, ok } = e.detail; note.classList.add('ok'); note.textContent = ch === 'tg' || ch === 'wa' ? 'Чат открывается, текст уже в поле сообщения. Осталось отправить.' : ok ? 'Текст скопирован. В чате задержите палец на поле сообщения и нажмите "Вставить".'.replace('задержите палец на поле сообщения и нажмите "Вставить"', matchMedia('(hover:hover)').matches ? 'нажмите Ctrl+V и отправьте' : 'задержите палец на поле сообщения и нажмите "Вставить"') : 'Чат открывается. Скопировать текст не вышло, выделите его выше вручную.'; });
  cp.addEventListener('click', () => VR.copy(VR.msg()).then(ok => { cp.textContent = ok ? 'Текст скопирован' : 'Выделите текст вручную'; if (!ok) { ta.focus(); ta.select(); } }));
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#svyaz"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey) return; e.preventDefault(); const go = fab.classList.contains('sum') && a === fab && $('[data-cfg-go]'); go ? go.click() : VR.open(); });
  // клавиатура телефона не должна закрывать лист
  if (window.visualViewport) visualViewport.addEventListener('resize', () => dlg.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'));

  // ---- кнопка под рукой: есть, пока на экране нет другой такой же ----
  const seen = new Set(), t = $('[data-wr-t]', fab); let cfg = null, typing = false, soon = () => {}, fw = 0;
  function upd() {
    const on = !seen.size && !typing && !dlg.open; fab.classList.toggle('on', on); fab.tabIndex = on ? 0 : -1;
    const sum = !!cfg, txt = sum ? 'Обсудить сайт ' + $('[data-out-once]', cfg).textContent.replace(/ /g, '\u00a0') : 'Написать'; fab.classList.toggle('sum', sum); if (t.textContent !== txt) { t.textContent = txt; fw = 0; fab.classList.remove('min'); }
    if (on) soon();
  }
  const io = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)); upd(); }, { threshold: .7 });
  $$('.top .write, main a.btn[href="#svyaz"], [data-cfg-go]').forEach(e => io.observe(e));
  const end = $('.fin-r .ch'); if (end) new IntersectionObserver(([x]) => { x.isIntersecting || x.boundingClientRect.top < 0 ? seen.add(end) : seen.delete(end); upd(); }, { rootMargin: '0px 0px 40px 0px' }).observe(end);
  $$('[data-cfg]').forEach(c => { new IntersectionObserver(([x]) => { cfg = x.isIntersecting ? c : null; upd(); }, { rootMargin: '-45% 0px -45% 0px' }).observe($('.cfg-main', c)); c.addEventListener('change', () => setTimeout(upd)); });
  // не закрываем собой чужие кнопки: над ними сжимается до значка, над мелкими уходит
  const CTRL = 'a,button,input,select,textarea,summary,label,[role=button]'; let ct = 0;
  const under = (x, y) => { for (const e of document.elementsFromPoint(x, y)) { if (fab.contains(e)) continue; const q = e.closest(CTRL); if (!q) return null; const r = q.getBoundingClientRect(); return r.height <= 130 ? r : null; } return null; };
  const clear = () => {
    ct = 0; if (!fab.classList.contains('on') || fab.classList.contains('sum') || dlg.open) return fab.classList.remove('min', 'away');
    if (!fw) { if (fab.classList.contains('min')) return; fw = fab.offsetWidth; }
    const cs = getComputedStyle(fab), R = innerWidth - parseFloat(cs.right), B = innerHeight - parseFloat(cs.bottom), hit = [], small = [];
    for (const y of [B - 50, B - 27, B - 4]) { for (const x of [R - fw + 4, R - fw * .5, R - 60]) { const r = under(x, y); r && hit.push(r); } for (const x of [R - 48, R - 27, R - 6]) { const r = under(x, y); if (r) { hit.push(r); if (r.width < 110) small.push(r); } } }
    fab.classList.toggle('min', hit.length > 0); fab.classList.toggle('away', small.length > 0);
  };
  soon = () => { if (!ct) ct = setTimeout(clear, 130); };
  ['scroll', 'resize', 'click', 'transitionend'].forEach(n => addEventListener(n, soon, { passive: true }));
  addEventListener('resize', () => { fw = 0; fab.classList.remove('min'); });
  const field = e => e.matches && e.matches('input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=file]),textarea') && !dlg.contains(e);
  document.addEventListener('focusin', e => { typing = field(e.target); upd(); }); document.addEventListener('focusout', () => { typing = false; setTimeout(upd, 120); });
  upd();
})();
