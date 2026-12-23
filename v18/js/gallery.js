/* Верстак: галерея "У каждого дела свой характер". Сцена с соседями, свайп, режим "Все 20",
   настоящие палитры и шрифты сайтов, примерка своего названия, "Мне нравится этот стиль". */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('#galereya'), src = $('#gal-data');
  if (!root || !src) return;
  let D; try { D = JSON.parse(src.textContent); } catch (e) { return; }
  const calm = () => document.documentElement.classList.contains('calm');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stage = $('[data-gstage]', root), track = $('[data-gtrack]', root), info = $('[data-ginfo]', root), grid = $('[data-ggrid]', root);
  const slides = $$('.gs', track), tiles = $$('.gt', grid), lights = $$('[data-glight] i', root);
  const cur = $('[data-gcur]', root), tot = $('[data-gtot]', root), hint = $('[data-ghint]', root);
  const I = D.items;
  const mob = () => matchMedia('(max-width:760px)').matches;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  let filter = 'all', list = I.map((_, i) => i), pos = 0, dev = 'm', drag = 0, light = 0, typed = store.get('vr-gname', ''), picked = store.get('vr-gcol', {}), liked = store.get('vr-liked', []).filter(s => I.some(x => x.slug === s)).slice(0, 3);
  const ni = (() => { try { const q = new URLSearchParams(location.search).get('niche'); if (q) return q; return sessionStorage.getItem('vr-niche') || ''; } catch (e) { return ''; } })();
  let startSlug = D.start;
  if (ni && I.some(x => x.n === ni)) { const o = I.find(x => x.n === ni && x.t === 'order') || I.find(x => x.n === ni); startSlug = o.slug; }
  pos = Math.max(0, I.findIndex(x => x.slug === startSlug));
  const msg0 = document.body.dataset.msg || '';

  // цвет карточки с названием: текст и черта подбираются так, чтобы читались на любом фоне
  const lum = h => { const c = [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  function look(it) {
    const base = it.s.map(k => it.pal[k][0]), bg = picked[it.slug] || base[0];
    if (bg === base[0]) return base;
    const own = it.pal.map(p => p[0]).filter(c => c !== bg), best = [...own].sort((a, b) => con(b, bg) - con(a, bg))[0];
    const ink = best && con(best, bg) >= 4.5 ? best : (con('#FFFFFF', bg) >= con('#17130F', bg) ? '#FFFFFF' : '#17130F');
    const acc = [base[2], ...own].find(c => c !== bg && c !== ink && con(c, bg) >= 1.8) || ink;
    return [bg, ink, acc];
  }
  const ICO = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

  // place slides around the current one
  function layout(anim = true) {
    const w = stage.clientWidth, m = mob();
    const step = m ? (dev === 'd' ? w * 0.8 : w * 0.7) : Math.min(w * 0.5, 900);
    slides.forEach(el => {
      const i = +el.dataset.i, k = list.indexOf(i);
      if (k < 0) { el.hidden = true; return; }
      el.hidden = false;
      let o = k - pos; const n = list.length;
      if (n > 2) { if (o > n / 2) o -= n; if (o < -n / 2) o += n; }
      const a = Math.abs(o), x = o * step + drag;
      const sc = o === 0 ? 1 : (m ? 0.86 : 0.74);
      const ry = m ? 0 : Math.max(-1, Math.min(1, o)) * -9;
      el.style.transition = anim && !calm() ? '' : 'none';
      el.style.transform = `translate(-50%,-50%) translateX(${x}px) rotateY(${ry}deg) scale(${sc})`;
      el.style.opacity = a > 1.5 ? 0 : (a === 0 ? 1 : 0.55);
      el.style.zIndex = 10 - a;
      el.classList.toggle('on', o === 0);
      el.tabIndex = o === 0 ? 0 : -1;
      el.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
      el.style.pointerEvents = a > 1.5 ? 'none' : '';
    });
  }

  // scene light takes the colour of the current site
  function tint(it) {
    const acc = it.pal[it.s[2]] ? it.pal[it.s[2]][0] : it.pal[0][0], bg = it.pal[it.s[0]][0];
    const next = lights[light ^ 1], prev = lights[light]; light ^= 1;
    next.style.background = `radial-gradient(closest-side at 50% 48%, ${acc}33, transparent), radial-gradient(farthest-side at 50% 55%, ${bg}2e, transparent)`;
    next.style.opacity = 1; prev.style.opacity = 0;
  }

  // palette chips, type sample, actions
  let flipT = 0;
  function render(first) {
    const it = I[list[pos]];
    cur.textContent = String(list.indexOf(list[pos]) + 1).padStart(2, '0'); tot.textContent = list.length;
    const [bg, ink, acc] = look(it), own = picked[it.slug] && !it.pal.some(p => p[0] === picked[it.slug]) ? picked[it.slug] : '';
    const fam = `'g-${it.h}', serif`;
    const isLiked = liked.includes(it.slug);
    const html = `<div class="gi-txt"><p class="gi-k"><span class="gi-st ${it.t === 'order' ? 'o' : 'd'}">${it.t === 'order' ? 'Заказ' : 'Пример'}</span>${esc(it.nn)}, ${esc(it.city)}</p>
<h3>${esc(it.title)}</h3><p class="gi-why">${esc(it.why)}</p>${it.can ? `<p class="gi-can"><b>Что умеет:</b> ${esc(it.can)}</p>` : ''}
<div class="gi-acts"><a class="btn btn-main" href="${it.href}"><span>Рассмотреть проект</span>${ICO}</a><button type="button" class="gi-like" data-glike aria-pressed="${isLiked}">${isLiked ? 'Нравится' : 'Мне нравится этот стиль'}</button></div>
<p class="gi-liked" data-gliked>${liked.length ? `Выбрано ${liked.length} из 3. <a class="link" href="#svyaz">Обсудить похожий стиль</a>` : 'Отметьте до трёх понравившихся стилей, они попадут в сообщение Архипу.'}</p></div>
<div class="gi-style"><div class="gi-pal" data-gpal role="group" aria-label="Цвет карточки">${it.pal.map(([hx, role], k) => `<button type="button" class="sw" style="--c:${hx};--d:${k * 40}ms" data-c="${hx}" data-role="${esc(role)}" aria-label="${esc(role)}, ${hx}" aria-pressed="${hx === bg}"></button>`).join('')}<label class="sw sw-own" style="${own ? `--c:${own};` : ''}--d:${it.pal.length * 40}ms" data-on="${own ? 1 : 0}"><input type="color" value="${(own || acc).toLowerCase()}" aria-label="Свой цвет" data-gown></label></div>
<p class="gi-cap" data-gcap></p>
<label class="gi-type" style="--bg:${bg};--ink:${ink};--acc:${acc}" data-gcard><input class="gi-name" type="text" maxlength="28" placeholder="Ваше название" aria-label="Впишите своё название" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="done" value="${esc(typed)}" style="font-family:${fam};font-weight:${it.hw};${it.up ? 'text-transform:uppercase;' : ''}${it.ls ? `letter-spacing:${it.ls};` : ''}" data-gname><span class="gi-bar"></span></label>
<a class="link gi-want" href="#svyaz" data-gwant${typed || picked[it.slug] ? '' : ' hidden'}>Отправить Архипу такой вариант</a>
<details class="gi-more"><summary>Цвета и шрифты</summary><ul>${it.pal.map(([hx, role]) => `<li><button type="button" data-c="${hx}" data-role="${esc(role)}" aria-pressed="${hx === bg}"><i style="background:${hx}"></i>${esc(role)} <code>${hx}</code></button></li>`).join('')}</ul><p>Заголовки - ${esc(D.fonts[it.h])}. Основной текст - ${esc(it.b)}.</p></details></div>`;
    const go = () => {
      info.innerHTML = html;
      if (!first && !calm()) {
        $$('.sw', info).forEach(sw => sw.animate([{ transform: 'perspective(400px) rotateY(90deg)' }, { transform: 'none' }], { duration: 420, delay: parseInt(sw.style.getPropertyValue('--d')) || 0, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
        $$('.gi-txt > *, .gi-type', info).forEach((el, k) => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 60 + k * 30, easing: 'ease-out', fill: 'backwards' }));
      }
      bindInfo(it);
    };
    clearTimeout(flipT);
    if (first || calm()) go(); else flipT = setTimeout(go, 120);
    tint(it); lit(it);
  }
  function bindInfo(it) {
    const inp = $('[data-gname]', info), more = $('.gi-more', info), card = $('[data-gcard]', info), cap = $('[data-gcap]', info), ownIn = $('[data-gown]', info), ownSw = ownIn.parentElement, want = $('[data-gwant]', info);
    if (more && store.get('vr-gmore', false)) more.open = true;
    if (more) more.addEventListener('toggle', () => store.set('vr-gmore', more.open));
    // длинное название не обрезаем, а уменьшаем, чтобы влезло целиком
    const ruler = document.createElement('canvas').getContext('2d');
    const fitName = () => {
      inp.style.fontSize = ''; const cs = getComputedStyle(inp), fs = parseFloat(cs.fontSize), v = inp.value || inp.placeholder, t = it.up ? v.toUpperCase() : v;
      ruler.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; const w = ruler.measureText(t).width + (parseFloat(cs.letterSpacing) || 0) * t.length, room = inp.clientWidth - 4;
      if (w > room) inp.style.fontSize = Math.max(17, Math.floor(fs * room / w * 10) / 10) + 'px';
    };
    const paint = move => {
      const [bg, ink, acc] = look(it), was = getComputedStyle(card).backgroundColor, p = it.pal.find(x => x[0] === bg), own = picked[it.slug] && !p;
      card.style.setProperty('--bg', bg); card.style.setProperty('--ink', ink); card.style.setProperty('--acc', acc);
      $$('[data-c]', info).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === bg)); ownSw.dataset.on = own ? 1 : 0; if (own) ownSw.style.setProperty('--c', bg);
      cap.textContent = picked[it.slug] ? (own ? `Свой цвет, ${bg.toUpperCase()}` : `${p[1]}, ${bg}`) : 'Нажмите на цвет и впишите своё название';
      if (move && !calm() && card.animate) card.animate([{ backgroundColor: was }, { backgroundColor: bg }], { duration: 260, easing: 'ease-out' });
    };
    const changed = () => { want.hidden = !(typed || picked[it.slug]); syncLiked(); };
    const pick = c => { picked[it.slug] = c; store.set('vr-gcol', picked); paint(true); changed(); };
    $$('[data-c]', info).forEach(b => b.addEventListener('click', () => pick(b.dataset.c)));
    ownIn.addEventListener('input', () => pick(ownIn.value.toUpperCase()));
    inp.addEventListener('input', () => {
      const old = typed; typed = inp.value.replace(/\s+/g, ' ').trim().slice(0, 28); store.set('vr-gname', typed); fitName(); changed();
      // то же название сразу стоит и в примерке на своё фото, если там не вписали другое
      const f = $('[data-fit-in=name]'); if (f && (!f.value || f.value === old)) { f.value = typed; f.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    inp.addEventListener('gfit', fitName);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    want.addEventListener('click', () => { if (!liked.includes(it.slug)) lk.click(); });
    paint(false); fitName(); if (document.fonts && document.fonts.load) { const cs = getComputedStyle(inp); document.fonts.load(`${cs.fontWeight} 30px ${cs.fontFamily}`, 'Ая').then(fitName, () => {}); }
    const lk = $('[data-glike]', info);
    lk.addEventListener('click', () => {
      const has = liked.includes(it.slug);
      if (has) liked = liked.filter(s => s !== it.slug);
      else { if (liked.length >= 3) liked.shift(); liked.push(it.slug); }
      store.set('vr-liked', liked); syncLiked();
      lk.setAttribute('aria-pressed', !has); lk.textContent = !has ? 'Нравится' : 'Мне нравится этот стиль';
      if (!has && !calm() && lk.animate) lk.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 300 });
      const p = $('[data-gliked]', info); p.innerHTML = liked.length ? `Выбрано ${liked.length} из 3. <a class="link" href="#svyaz">Обсудить похожий стиль</a>` : 'Отметьте до трёх понравившихся стилей, они попадут в сообщение Архипу.';
    });
  }

  // liked styles go to the message in the final block
  const pl = it => `"${it.title}, ${it.city}"${picked[it.slug] ? ` (цвет ${picked[it.slug]})` : ''}`;
  function syncLiked() {
    const box = $('[data-liked]');
    const its = liked.map(s => I.find(x => x.slug === s)).filter(Boolean);
    if (box) {
      box.hidden = !its.length;
      box.innerHTML = its.length ? `<p class="fin-k">Понравившиеся стили</p><div class="fl-row">${its.map(it => `<span class="fl"><img src="${it.m}" width="390" height="844" alt="">${esc(it.title)}, ${esc(it.city)}<button type="button" data-unlike="${it.slug}" aria-label="Убрать">×</button></span>`).join('')}</div>` : '';
      $$('[data-unlike]', box).forEach(b => b.addEventListener('click', () => { liked = liked.filter(s => s !== b.dataset.unlike); store.set('vr-liked', liked); syncLiked(); render(true); }));
    }
    if (its.length) {
      const names = its.map(pl);
      const list2 = names.length > 1 ? names.slice(0, -1).join(', ') + ' и ' + names[names.length - 1] : names[0];
      document.body.dataset.msg = `Здравствуйте, Архип! Пишу с вашего сайта. Больше всего понравилось оформление: ${list2}. ${typed ? `Название для примера: "${typed}". ` : ''}Хочу обсудить похожую подачу для своего дела.`;
    } else if (document.body.dataset.msg && document.body.dataset.msg.startsWith('Здравствуйте, Архип! Пишу с вашего сайта. Больше всего')) { if (msg0) document.body.dataset.msg = msg0; else delete document.body.dataset.msg; }
    document.dispatchEvent(new Event('vr:msg'));
  }

  // one live moment: the kitchen in Chelny switches its light on
  let litDone = false, litT = 0;
  function lit(it) {
    clearTimeout(litT);
    const el = slides.find(s => +s.dataset.i === list[pos]), dk = el && $('.gs-dark', el);
    if (!dk) return;
    if (calm() || litDone) { dk.style.opacity = 0; return; }
    dk.style.opacity = 1; dk.classList.remove('go');
    litT = setTimeout(() => { if (I[list[pos]].slug !== it.slug || !inView) return; dk.classList.add('go'); litDone = true; }, 900);
  }
  let inView = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView && !litDone) lit(I[list[pos]]); }, { threshold: .5 }).observe(stage);

  function go(k, anim = true) {
    pos = (k + list.length) % list.length; drag = 0;
    layout(anim); render(false);
    if (hint && !hint.hidden && anim) { hint.hidden = true; store.set('vr-ghint', 1); }
  }
  $('[data-gprev]', root).addEventListener('click', () => go(pos - 1));
  $('[data-gnext]', root).addEventListener('click', () => go(pos + 1));
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(pos - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(pos + 1); } });
  // tap a neighbour: it comes to the centre; tap the centre: open the case
  slides.forEach(el => el.addEventListener('click', e => {
    if (moved) { e.preventDefault(); return; }
    const k = list.indexOf(+el.dataset.i);
    if (k !== pos) { e.preventDefault(); go(k); }
  }));
  // swipe and drag
  let sx = 0, sy = 0, st = 0, dragging = false, moved = false, lock = '';
  stage.addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; st = performance.now(); dragging = true; moved = false; lock = ''; });
  stage.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!lock) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) lock = 'x'; else if (Math.abs(dy) > 8) { lock = 'y'; dragging = false; return; } else return; }
    moved = true; drag = dx; layout(false);
  });
  const end = e => {
    if (!dragging) return; dragging = false;
    const dx = e.clientX - sx, v = dx / Math.max(1, performance.now() - st);
    if (lock === 'x') { if (dx < -60 || v < -0.45) go(pos + 1); else if (dx > 60 || v > 0.45) go(pos - 1); else { drag = 0; layout(true); } }
    setTimeout(() => { moved = false; }, 0);
  };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('dragstart', e => e.preventDefault());

  // filters
  $$('[data-gf]', root).forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.gf;
    $$('[data-gf]', root).forEach(x => x.setAttribute('aria-pressed', x === b));
    const keep = I[list[pos]];
    list = I.map((x, i) => [x, i]).filter(([x]) => filter === 'all' || (filter === 'order' ? x.t === 'order' : x.n === filter)).map(([, i]) => i);
    const k = list.indexOf(I.indexOf(keep));
    tiles.forEach(t => { t.hidden = !list.includes(+t.dataset.i); });
    $$('.gal-grid h3', root).forEach(h => { const row = h.nextElementSibling; h.hidden = row.querySelectorAll('.gt:not([hidden])').length === 0; });
    go(k >= 0 ? k : 0);
  }));

  // phone or computer view on phones
  $$('[data-gdev]', root).forEach(b => b.addEventListener('click', () => {
    dev = b.dataset.gdev; stage.classList.toggle('show-d', dev === 'd');
    $$('[data-gdev]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); layout(false);
  }));

  // all 20 at once, with the chosen site flying to its tile and back
  function flip(fromEl, toEl, dur = 520) {
    if (calm() || !fromEl || !toEl || !toEl.animate) return;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return;
    toEl.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: dur, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  const tileImg = i => { const t = tiles.find(x => +x.dataset.i === i); return t && (mob() ? $('.gt-m', t) : $('.gt-d', t)); };
  const centerImg = () => { const s = slides.find(x => +x.dataset.i === list[pos]); return s && (mob() && dev === 'm' ? $('.gs-m img', s) : $('.gs-d img', s)); };
  function mode(m) {
    $$('[data-gmode]', root).forEach(x => x.setAttribute('aria-pressed', x.dataset.gmode === m));
    if (m === 'all') {
      const from = centerImg();
      stage.hidden = true; info.hidden = true; grid.hidden = false;
      flip(from, tileImg(list[pos]));
      if (!calm()) tiles.filter(t => !t.hidden && +t.dataset.i !== list[pos]).forEach((t, k) => t.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 40 + k * 22, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    } else {
      const from = tileImg(list[pos]);
      grid.hidden = true; stage.hidden = false; info.hidden = false; layout(false);
      flip(from, centerImg(), 560);
    }
  }
  $$('[data-gmode]', root).forEach(b => b.addEventListener('click', () => mode(b.dataset.gmode)));
  tiles.forEach(t => t.addEventListener('click', () => { const k = list.indexOf(+t.dataset.i); if (k < 0) return; const from = $(mob() ? '.gt-m' : '.gt-d', t); pos = k; grid.hidden = true; stage.hidden = false; info.hidden = false; $$('[data-gmode]', root).forEach(x => x.setAttribute('aria-pressed', x.dataset.gmode === 'one')); layout(false); render(false); flip(from, centerImg(), 560); stage.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }));

  // direct link to the grid: ?view=grid#galereya
  try { if (new URLSearchParams(location.search).get('view') === 'grid') requestAnimationFrame(() => mode('all')); } catch (e) {}
  if (store.get('vr-ghint', 0) || calm()) hint.hidden = true;
  addEventListener('resize', () => { layout(false); const n = $('[data-gname]', info); n && n.dispatchEvent(new Event('gfit')); });
  stage.tabIndex = 0; stage.setAttribute('aria-roledescription', 'галерея'); stage.setAttribute('aria-label', 'Работы: стрелки влево и вправо листают');
  layout(false); render(true); syncLiked();
  // neighbours' pictures are loaded right away, the rest when needed
  const near = [pos - 1, pos, pos + 1].map(k => list[(k + list.length) % list.length]);
  slides.forEach(s => { if (near.includes(+s.dataset.i)) $$('img', s).forEach(im => im.loading = 'eager'); });
})();
