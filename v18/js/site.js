const TOYS_SRC = document.currentScript && document.currentScript.src;
(() => {
  const D = window.VERSTAK || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = document.documentElement.classList.contains('calm');
  const mobile = () => matchMedia('(max-width: 1000px)').matches;
  const NICHES = ['avto', 'mebel', 'cvety', 'pamyatniki'];
  const SERVICE_NICHE = { fary: 'avto', detailing: 'avto', pdr: 'avto', avtozvuk: 'avto', rul: 'avto', kuhni: 'mebel', catalog: 'cvety', pamyatniki: 'pamyatniki' };
  const qs = new URLSearchParams(location.search);

  // ---------- niche URL parameter ----------
  const urlNiche = qs.get('niche') || qs.get('n');

  // ---------- state: url > page > session ----------
  let niche = document.body.dataset.niche || null;
  const svc = qs.get('service');
  if (!niche && NICHES.includes(urlNiche)) niche = urlNiche;
  if (!niche && svc && SERVICE_NICHE[svc]) niche = SERVICE_NICHE[svc];
  if (!niche) { try { niche = sessionStorage.getItem('vr-niche'); } catch (e) {} }
  if (!NICHES.includes(niche)) niche = D.def || 'cvety';
  const fixed = !!document.body.dataset.niche;

  // ---------- from= : channel order ----------
  const urlFrom = qs.get('from');
  const fromParam = urlFrom || (() => { try { return sessionStorage.getItem('vr-from'); } catch (e) { return null; } })() || '';
  const from = fromParam.toLowerCase();
  if (urlFrom) { try { sessionStorage.setItem('vr-from', fromParam); } catch (e) {} }
  const chMap = { vk: 'vk', tg: 'tg', telegram: 'tg', max: 'max', avito: 'avito' };
  const firstCh = chMap[from];
  $$('.ch').forEach(box => {
    const want = firstCh === 'avito' ? null : firstCh;
    const btns = $$('[data-ch]', box);
    btns.forEach(b => b.classList.remove('first'));
    const lead = want && btns.find(b => b.dataset.ch === want);
    if (lead) { box.prepend(lead); lead.classList.add('first'); }
    else if (btns[0]) btns[0].classList.add('first');
  });

  // ---------- keep from on internal links ----------
  const keepFrom = a => {
    if (!fromParam) return;
    const href = a.getAttribute('href')?.trim();
    if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(href) || a.origin !== location.origin) return;
    const [, path, query = '', hash = ''] = href.match(/^([^?#]*)(\?[^#]*)?(#[\s\S]*)?$/);
    if (new URLSearchParams(query).has('from')) return;
    a.setAttribute('href', path + (query.length > 1 ? query + '&' : '?') + 'from=' + encodeURIComponent(fromParam) + hash);
  };

  // ---------- screenshot lightbox ----------
  let lb, lbImg, lbOpener;
  $$('button[data-lightbox]').forEach(b => b.addEventListener('click', () => {
    if (!lb) {
      lb = document.createElement('dialog');
      lb.className = 'lb';
      lb.innerHTML = '<button class="lb-x" type="button" aria-label="Закрыть">×</button><img alt="">';
      lbImg = $('img', lb);
      $('.lb-x', lb).addEventListener('click', () => lb.close());
      lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
      lb.addEventListener('close', () => {
        document.body.classList.remove('lb-open');
        lbOpener.focus();
      });
      document.body.append(lb);
    }
    if (lb.open) return;
    lbOpener = b;
    lbImg.alt = b.dataset.alt || '';
    lbImg.src = b.dataset.src;
    lb.classList.toggle('wide', 'wide' in b.dataset);
    lb.showModal();
    document.body.classList.add('lb-open');
  }));

  // ---------- toast + copy message ----------
  const toast = $('.toast');
  let tt;
  const say = (t) => { if (!toast) return; toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); };
  const msgFor = () => {
    const base = (D.msg && D.msg[niche]) || D.msgDefault || '';
    const caseMsg = document.body.dataset.msg;
    return caseMsg || base;
  };
  // копирование с запасным способом: во встроенных браузерах приложений буфер бывает закрыт
  const oldCopy = t => { const x = document.createElement('textarea'); x.value = t; x.readOnly = true; x.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px'; const at = document.activeElement; ($('dialog[open]') || document.body).append(x); x.select(); x.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} x.remove(); if (at && at.focus) at.focus({ preventScroll: true }); return ok; };
  const copy = t => navigator.clipboard && isSecureContext ? navigator.clipboard.writeText(t).then(() => true, () => oldCopy(t)) : Promise.resolve(oldCopy(t));
  $$('[data-ch]').forEach(a => { const base = a.href; a.addEventListener('click', () => {
    const t = msgFor(); if (!t) return; const own = a.dataset.ch === 'tg' || a.dataset.ch === 'wa';
    if (own) a.href = base + '?text=' + encodeURIComponent(t);
    copy(t).then(ok => { document.dispatchEvent(new CustomEvent('vr:sent', { detail: { ch: a.dataset.ch, ok } })); if (ok && !own && !a.closest('dialog')) say('Текст скопирован, вставьте его в чат'); });
  }); });
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => { copy(msgFor()).then(ok => say(ok ? 'Текст скопирован' : 'Не получилось скопировать, выделите текст вручную')); }));
  const syncMsg = () => $$('[data-msg-out]').forEach(el => el.textContent = msgFor());
  document.addEventListener('vr:msg', () => syncMsg());
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-setmsg]'); if (!a) return;
    document.body.dataset.msg = a.dataset.setmsg; syncMsg();
  });
  window.VR = { msg: msgFor, copy, set: t => { document.body.dataset.msg = t; syncMsg(); }, from: () => firstCh || (/(^|\.)avito\.ru$/.test((() => { try { return new URL(document.referrer).hostname; } catch (e) { return ''; } })()) ? 'avito' : '') };

  // ---------- hero: ruler + bench ----------
  const ruler = $('.ruler');
  const bench = $('.bench');
  const P = [12.5, 37.5, 62.5, 87.5];
  function layoutBench(i, first) {
    if (!bench) return;
    const slots = $$('.slot', bench);
    const phone = $('.phone', bench);
    const W = bench.clientWidth;
    slots.forEach((s, j) => {
      const p = P[j] / 100;
      s.style.setProperty('--tx', ((p - 0.28) / 0.56 * 100).toFixed(2) + '%');
      const up = Math.min(Math.max(p, 0.28), 0.72);
      s.style.setProperty('--tu', ((up - 0.28) / 0.56 * 100).toFixed(2) + '%');
      s.classList.toggle('up', j === i);
    });
    if (phone && !mobile()) {
      const p = Math.min(Math.max(P[i] / 100, 0.28), 0.72);
      const left = p - 0.28; // fraction of W where display starts
      let x = (left + 0.56 - 0.105) * W; // right edge overlap
      if (left + 0.56 > 0.97) x = (left - 0.035) * W;
      phone.style.setProperty('--px', x + 'px');
    }
    const info = $('.bench-info', bench);
    if (info && !mobile()) {
      const p = Math.min(Math.max(P[i] / 100, 0.28), 0.72), left = p - 0.28;
      let pl = left + 0.56 - 0.105, pr = pl + 0.135;
      if (left + 0.56 > 0.97) { pl = left - 0.035; pr = pl + 0.135; }
      if (i < 2) { const x = Math.max(left + 0.56, pr) + 0.035; info.style.left = x * W + 'px'; info.style.width = Math.min(0.3, 0.98 - x) * W + 'px'; }
      else { const x = Math.min(left, pl) - 0.035; info.style.left = 0.01 * W + 'px'; info.style.width = Math.min(0.3, x - 0.01) * W + 'px'; }
      if (!first && !reduce) info.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 250, easing: 'cubic-bezier(.2,.8,.15,1)', fill: 'backwards' });
    }
    if (phone) {
      const L = D.leads && D.leads[NICHES[i]];
      const img = $('img', phone);
      if (L && img && !img.src.endsWith(L.m)) {
        if (first || reduce) img.src = L.m;
        else { phone.classList.add('swap'); setTimeout(() => { img.src = L.m; img.onload = () => phone.classList.remove('swap'); setTimeout(() => phone.classList.remove('swap'), 500); }, 260); }
      }
    }
  }
  // v3: glint across the raised screen (only on a real change, never a series) + orange trace pointer -> work
  let lastGlint = 0, traceT = null;
  function benchGlint() {
    const now = performance.now(); if (now - lastGlint < 650) return; lastGlint = now;
    $$('.slot', bench).forEach(s => { s.classList.remove('glint'); if (!$('.glint', s)) { const g = document.createElement('span'); g.className = 'glint'; $('.dev', s).appendChild(g); } });
    setTimeout(() => { const up = $('.slot.up', bench); if (up) { void up.offsetWidth; up.classList.add('glint'); } }, 30);
  }
  function benchTrace() {
    const wrap = bench.closest('.wrap'), ptr = ruler && $('.ptr', ruler); if (!wrap || !ptr || mobile()) return;
    clearTimeout(traceT);
    traceT = setTimeout(() => {
      const up = $('.slot.up .dev', bench); if (!up) return;
      let svg = $('svg.trace', wrap);
      if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'trace'); svg.setAttribute('aria-hidden', 'true'); svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); wrap.appendChild(svg); }
      const W = wrap.getBoundingClientRect(), Pr = ptr.getBoundingClientRect(), U = up.getBoundingClientRect(), Sf = $('.surface', bench).getBoundingClientRect();
      const x0 = Pr.left - W.left, y0 = Pr.top - W.top + 30;
      const yS = Sf.top - W.top + 14;
      const x1 = U.left - W.left + U.width / 2, y1 = U.top - W.top + 6;
      const path = $('path', svg);
      const d = `M${x0},${y0} L${x0},${yS} Q${x0},${yS + 18} ${x0 + Math.sign(x1 - x0) * 18},${yS + 18} L${x1 - Math.sign(x1 - x0) * 18},${yS + 18} Q${x1},${yS + 18} ${x1},${Math.min(y1, yS + 36)}`;
      path.setAttribute('d', d);
      const len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.setProperty('--len', len);
      path.classList.remove('go'); void path.getBoundingClientRect(); path.classList.add('go');
    }, 420);
  }
  function setNiche(n, opts = {}) {
    if (!NICHES.includes(n)) return;
    niche = n;
    if (!fixed) { try { sessionStorage.setItem('vr-niche', n); } catch (e) {} }
    const i = NICHES.indexOf(n);
    if (ruler) {
      ruler.style.setProperty('--p', P[i]);
      $$('.tabs button', ruler).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      const bt = $$('.tabs button', ruler)[i];
      const cx = mobile() ? (bt.getBoundingClientRect().left - ruler.getBoundingClientRect().left + bt.offsetWidth / 2) : (P[i] / 100) * ruler.clientWidth;
      if (!opts.keepPtr) $('.ptr', ruler).style.transform = `translateX(${cx}px)`;
      const tr = $('.track', ruler); if (tr) { tr.setAttribute('aria-valuenow', i); tr.setAttribute('aria-valuetext', bt.textContent); }
    }
    layoutBench(i, opts.first);
    if (!opts.first && !reduce && bench) { benchGlint(); benchTrace(); }
    if (typeof stagePlay === 'function') stagePlay(n);
    const L = D.leads && D.leads[n];
    if (L) {
      $$('[data-cap]').forEach(el => {
        const k = el.dataset.cap;
        if (k === 'href') { el.href = L.href; keepFrom(el); }
        else if (k === 'try') { el.hidden = !L.try; if (L.try) { el.href = L.try; keepFrom(el); } }
        else el.textContent = L[k];
      });
    }
    $$('[data-niche-block]').forEach(b => b.hidden = b.dataset.nicheBlock !== n);
    $$('[data-niche-text]').forEach(el => { const t = D.text && D.text[el.dataset.nicheText]; if (t) el.textContent = t[n]; });
    joinSet(n);
    const E = D.ed && D.ed[n];
    if (E) $$('.ed').forEach(ed => {
      $$('[data-ed=name]', ed).forEach(x => x.textContent = E.name);
      const im = $('[data-ed=img]', ed); if (im && E.img) im.src = E.img;
      $('input', ed).value = E.price; $('.pr', ed).textContent = E.price + ' ₽'; $('.ok', ed).textContent = ''; ed.dataset.demo = E.demo;
    });
    $$('.jniche .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.n === n));
    syncMsg();
  }
  const goNiche = (i) => {
    if (fixed && NICHES[i] !== niche && D.pages) { location.href = D.pages[NICHES[i]] + (fromParam ? '?from=' + encodeURIComponent(fromParam) : ''); return; }
    setNiche(NICHES[i]);
  };
  let touched = false;
  if (ruler) {
    const tabs = $$('.tabs button', ruler), track = $('.track', ruler), ptr = $('.ptr', ruler), ghost = $('.ghost', ruler);
    tabs.forEach((b, i) => { b.style.left = P[i] + '%'; b.addEventListener('click', () => { touched = true; goNiche(i); }); });
    const centers = () => tabs.map((b, i) => mobile() ? (b.getBoundingClientRect().left - ruler.getBoundingClientRect().left + b.offsetWidth / 2) : (P[i] / 100) * ruler.clientWidth);
    const nearest = (x) => { const c = centers(); let k = 0; c.forEach((v, j) => { if (Math.abs(v - x) < Math.abs(c[k] - x)) k = j; }); return k; };
    const xOf = (e) => Math.min(Math.max(e.clientX - ruler.getBoundingClientRect().left, 0), ruler.clientWidth);
    let drag = null;
    const start = (e) => {
      if (e.button > 0) return;
      touched = true; drag = { id: e.pointerId, x0: e.clientX, moved: false, i: NICHES.indexOf(niche) };
      ruler.classList.add('dragging'); (e.target.setPointerCapture ? e.target : ruler).setPointerCapture(e.pointerId);
      move(e);
    };
    const move = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (Math.abs(e.clientX - drag.x0) > 4) drag.moved = true;
      const x = xOf(e); ptr.style.transform = `translateX(${x}px)`;
      const k = nearest(x);
      tabs.forEach((b, j) => b.classList.toggle('near', j === k));
      if (k !== drag.i) { drag.i = k; if (!fixed) setNiche(NICHES[k], { keepPtr: true }); }
    };
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const k = drag.i; drag = null; ruler.classList.remove('dragging'); tabs.forEach(b => b.classList.remove('near'));
      goNiche(k); if (!fixed || NICHES[k] === niche) setNiche(NICHES[k]);
    };
    [track, ptr].forEach(el => { el.addEventListener('pointerdown', start); el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
    track.addEventListener('pointermove', (e) => { if (drag || e.pointerType !== 'mouse') return; const x = xOf(e); ghost.style.transform = `translateX(${x}px)`; ruler.classList.add('hovering'); const k = nearest(x); tabs.forEach((b, j) => b.classList.toggle('near', j === k)); });
    track.addEventListener('pointerleave', () => { ruler.classList.remove('hovering'); if (!drag) tabs.forEach(b => b.classList.remove('near')); });
    track.addEventListener('keydown', (e) => {
      const i = NICHES.indexOf(niche); let k = i;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') k = Math.min(3, i + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') k = Math.max(0, i - 1);
      else if (e.key === 'Home') k = 0; else if (e.key === 'End') k = 3; else return;
      e.preventDefault(); touched = true; if (k !== i) goNiche(k);
    });
    // v3: mouse wheel / trackpad over the ruler switches the trade. Wheel notch = one step,
    // trackpad gesture = one step, at the first/last trade the page scrolls as usual. Ctrl+wheel untouched.
    if (!fixed) {
      let acc = 0, lastDir = 0, lastStep = 0, gesture = false, idle = null;
      let hintEl = null, hintSeen = false;
      try { hintSeen = localStorage.getItem('vr-wheel-hint') === '1'; } catch (e) {}
      const hideHint = () => { if (hintEl) { hintEl.classList.remove('on'); } if (!hintSeen) { hintSeen = true; try { localStorage.setItem('vr-wheel-hint', '1'); } catch (e) {} } };
      ruler.addEventListener('pointerenter', (e) => {
        if (hintSeen || e.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        if (!hintEl) { hintEl = document.createElement('div'); hintEl.className = 'wheel-hint'; hintEl.setAttribute('aria-hidden', 'true'); hintEl.textContent = 'Листайте колесом или выберите направление'; ruler.appendChild(hintEl); }
        requestAnimationFrame(() => hintEl.classList.add('on'));
      });
      ruler.addEventListener('pointerleave', () => { if (hintEl) hintEl.classList.remove('on'); });
      ruler.addEventListener('pointerdown', hideHint);
      ruler.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey || drag) return;
        const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        const d = raw * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
        if (!d) return;
        const dir = d > 0 ? 1 : -1;
        const i = NICHES.indexOf(niche), k = i + dir;
        const now = performance.now();
        const notch = Math.abs(d) >= 50 && Number.isInteger(raw);
        clearTimeout(idle); idle = setTimeout(() => { gesture = false; acc = 0; }, notch ? 60 : 220);
        if (gesture) { e.preventDefault(); return; } // swallow trackpad inertia after a step
        if (k < 0 || k > 3) { acc = 0; return; } // edge: page scrolls
        e.preventDefault();
        if (dir !== lastDir) acc = 0; lastDir = dir;
        if (notch) {
          if (now - lastStep < 140) return;
        } else {
          acc += Math.abs(d); if (acc < 60) return; acc = 0; gesture = true;
        }
        lastStep = now; touched = true; hideHint(); goNiche(k);
      }, { passive: false });
    }
    // invite to drag: the pointer nudges once, if nobody touched the ruler yet
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (!en.isIntersecting) return; io.disconnect();
        setTimeout(() => { if (touched) return; const k = $('.knob', ptr); k && k.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(22px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(0)' }], { duration: 1400, easing: 'cubic-bezier(.4,0,.2,1)' }); ruler.classList.add('hint'); setTimeout(() => ruler.classList.remove('hint'), 2600); }, 1600);
      }), { threshold: 0.9 });
      io.observe(ruler);
    }
  }
  // lying screens are clickable, swipe on the bench switches the trade
  if (bench) {
    $$('.slot', bench).forEach((s, i) => s.addEventListener('click', () => { if (!s.classList.contains('up')) { touched = true; goNiche(i); } }));
    let tx = null, ty = null;
    bench.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    bench.addEventListener('touchend', e => {
      if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { const i = NICHES.indexOf(niche); const k = Math.min(3, Math.max(0, i + (dx < 0 ? 1 : -1))); if (k !== i) { touched = true; goNiche(k); } }
    }, { passive: true });
  }
  // service deep link: reorder works so the closest is first
  if (svc) {
    $$('[data-niche-block]').forEach(block => {
      const list = $('.works', block) || block;
      const hit = $$('[data-service]', list).filter(c => c.dataset.service === svc);
      hit.reverse().forEach(c => list.prepend(c));
    });
    if (D.svcLead && D.svcLead[svc] && D.leads) {
      D.leads[SERVICE_NICHE[svc]] = Object.assign({}, D.leads[SERVICE_NICHE[svc]], D.svcLead[svc]);
      const slot = $$('.slot')[NICHES.indexOf(SERVICE_NICHE[svc])]; const im = slot && $('img', slot);
      if (im && D.svcLead[svc].d) im.src = D.svcLead[svc].d;
    }
  }

  // ---------- photo -> site: the page becomes material (v3 part 3b) ----------
  const js = $('.jstage');
  const SCN = js ? js.dataset.scene : '';
  const scene = { id: 0, raf: 0 };
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function floorY() { const ph = $('.phone', js); const y = ph.offsetTop + ph.offsetHeight; js.style.setProperty('--floor', y + 'px'); return y; }
  function pillAt(f) {
    const tg = $('.jtoggle', js), bs = $$('button', tg); if (!bs.length) return;
    const a = bs[0], b = bs[1];
    tg.style.setProperty('--px', (a.offsetLeft + (b.offsetLeft - a.offsetLeft) * f) + 'px');
    tg.style.setProperty('--pw', (a.offsetWidth + (b.offsetWidth - a.offsetWidth) * f) + 'px');
  }
  function stopScene() { scene.id++; cancelAnimationFrame(scene.raf); const tg = js && $('.jtoggle', js); tg && tg.classList.remove('drag'); }
  function joinSet(n) {
    if (!js || !D.join) return;
    const J = D.join[n]; if (!J) return;
    stopScene();
    const site = $('.site', js), ph = $('.jphoto', js), img = $('img', ph);
    site.src = J.site; img.src = J.photo;
    js.dataset.box = JSON.stringify(J.box); js.dataset.niche = n;
    js.classList.add('raw');
    $$('.jtoggle button', js).forEach((b, i) => b.setAttribute('aria-pressed', i === 0));
    $$('[data-join-cap]').forEach(el => el.textContent = J.cap);
    layoutJoin(true);
    petals.hide();
    if (js.dataset.played && !reduce) { clearTimeout(js._t); js._t = setTimeout(() => { const r = js.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) $$('.jtoggle button', js)[1].click(); }, 650); }
  }
  function layoutJoin(raw) {
    if (!js) return;
    floorY(); placeJoin(raw); pillAt(raw ? 0 : 1); wheel.park();
  }
  function placeJoin(raw) {
    if (!js || !js.dataset.box) return;
    const box = JSON.parse(js.dataset.box);
    const phone = $('.phone', js), scr = $('.scr', phone), ph = $('.jphoto', js);
    const sr = scr.getBoundingClientRect(), st = js.getBoundingClientRect();
    const target = { x: sr.left - st.left + box.x * sr.width, y: sr.top - st.top + box.y * sr.height, w: box.w * sr.width, h: box.h * sr.height };
    ph.style.left = target.x + 'px'; ph.style.top = target.y + 'px'; ph.style.width = target.w + 'px'; ph.style.height = target.h + 'px';
    let g = $('.jguide', js); if (!g) { g = document.createElement('span'); g.className = 'jguide'; g.setAttribute('aria-hidden', 'true'); js.appendChild(g); }
    Object.assign(g.style, { left: target.x + 'px', top: target.y + 'px', width: target.w + 'px', height: target.h + 'px' });
    if (raw) {
      // the photo stands on the same surface as the phone, leaning a little
      const fl = parseFloat(js.style.getPropertyValue('--floor')) || st.height;
      const maxW = st.width * (mobile() ? 0.5 : 0.42), maxH = fl * (mobile() ? 0.62 : 0.6);
      const sx = Math.min(maxW / target.w, maxH / target.h);
      const tx = (mobile() ? 0 : st.width * 0.02) - target.x, ty = fl - 3 - target.h * sx - target.y;
      ph.style.transformOrigin = '0 0';
      ph.style.transform = `translate(${tx}px,${ty}px) scale(${sx}) rotate(-2deg)`;
      ph.dataset.left = target.x + tx; ph.dataset.bottom = fl;
    } else ph.style.transform = 'none';
  }
  function reveal(noGuides) {
    js.classList.remove('raw'); placeJoin(false);
    if (!reduce && !noGuides) { js.classList.add('guides'); setTimeout(() => js.classList.remove('guides'), 1300); }
  }

  // --- avto: a real wheel rolls through, knocks the photo into the phone and drags the switch along ---
  const wheel = {
    el: js && $('.jwheel', js),
    loaded: false,
    load() {
      if (this.loaded || !this.el) return; this.loaded = true;
      const src = SCN + (reduce ? 'wheel.webp' : 'wheel-roll.webp');
      $$('.spr,.ref', this.el).forEach(e => e.style.backgroundImage = `url(${src})`);
      if (reduce) this.el.classList.add('still');
    },
    park() {
      const w = this.el; if (!w) return;
      if (js.dataset.niche !== 'avto') return;
      this.load();
      const tread = $('.jtread', js);
      if (reduce) {
        // calm version: the wheel stands half behind the phone, a short trace behind it
        const phone = $('.phone', js), D = w.offsetWidth;
        const x = phone.offsetLeft - D * .62;
        w.style.transform = `translateX(${x}px)`; w.style.opacity = 1;
        Object.assign(tread.style, { left: Math.max(0, x - D * .9) + 'px', width: D * 1.2 + 'px', opacity: .16 });
      } else { w.style.opacity = 0; tread.style.opacity = 0; }
    },
    run(done) {
      const w = this.el, spr = $('.spr', w), ref = $('.ref', w), tread = $('.jtread', js), phone = $('.phone', js), ph = $('.jphoto', js), tg = $('.jtoggle', js);
      this.load();
      const id = ++scene.id;
      const D = w.offsetWidth, R = D / 2, W = js.offsetWidth;
      const cardL = parseFloat(ph.dataset.left || 0);
      const phL = phone.offsetLeft, phW = phone.offsetWidth;
      const x0 = mobile() ? -D - 30 : -D * .7, x1 = W + D * .5;
      const v = mobile() ? 520 : 760;                 // px per second
      const tgL = tg.offsetLeft, bs = $$('button', tg);
      const cA = tgL + bs[0].offsetLeft + bs[0].offsetWidth / 2, cB = tgL + bs[1].offsetLeft + bs[1].offsetWidth / 2;
      let x = x0, last = performance.now(), hit = false, hitT = 0, glint = false, startTread = null;
      tread.getAnimations().forEach(a => a.cancel());
      tread.style.opacity = .2; tread.style.width = 0;
      tg.classList.add('drag');
      const frame = (now) => {
        if (id !== scene.id) return;
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        let sp = v;
        if (hit) { const k = (now - hitT) / 260; sp = v * (k < 1 ? .74 + .26 * k : 1); }   // short check when it hits the photo
        x += sp * dt;
        const cx = x + R;
        // rolling without slipping: angle = distance / radius, 12 frames per 72 degrees
        const deg = ((x - x0) / R) * 180 / Math.PI;
        const fi = Math.floor(((deg % 72) / 72) * 12) % 12;
        const pos = (fi / 11 * 100) + '% 0';
        spr.style.backgroundPosition = pos; ref.style.backgroundPosition = pos;
        const op = Math.min(clamp01((x - x0) / (D * .7)), clamp01((x1 - x) / (D * .6)));
        w.style.opacity = op; w.style.transform = `translateX(${x}px)`;
        if (startTread === null && op > .5) startTread = x + R * .4;
        if (startTread !== null) { tread.style.left = startTread + 'px'; tread.style.width = Math.max(0, x + R * .4 - startTread) + 'px'; }
        if (!hit && x + D * .93 >= cardL) { hit = true; hitT = now; js.classList.add('knock'); reveal(); setTimeout(() => js.classList.remove('knock'), 1400); }
        if (hit) pillAt(clamp01((cx - cA) / (cB - cA)));
        if (!glint && cx > phL + phW * .15) {
          glint = true; phone.classList.add('glinting'); setTimeout(() => phone.classList.remove('glinting'), 950);
          phone.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-1.1deg)', offset: .35 }, { transform: 'rotate(0)' }], { duration: 760, easing: 'cubic-bezier(.3,.7,.2,1)' });
        }
        if (x < x1) scene.raf = requestAnimationFrame(frame);
        else {
          w.style.opacity = 0; tg.classList.remove('drag'); pillAt(1);
          tread.animate([{ opacity: .2 }, { opacity: .07 }], { duration: 1600, easing: 'ease-out', fill: 'forwards' });
          done && done();
        }
      };
      scene.raf = requestAnimationFrame(frame);
    }
  };

  // --- cvety: the page over the phone opens like paper petals (frames rendered in Blender) ---
  const petals = {
    cv: js && $('.jpetals', js), frames: null, loading: false, cur: -1, N: 16, cols: 4, waiters: [],
    whenReady(fn) { if (this.frames) fn(); else this.waiters.push(fn); },
    preload() { if (this.frames || this.loading || reduce || !this.cv) return; this.loading = true; const img = new Image(); img.decoding = 'async'; img.onload = () => { this.frames = img; this.size(); const raw = js.classList.contains('raw'); this.cv.style.opacity = raw ? 1 : 0; this.draw(raw ? 0 : this.N - 1); this.waiters.splice(0).forEach(f => f()); }; img.src = SCN + 'petals.webp'; },
    prepare() {
      const cv = this.cv; if (!cv) return;
      if (reduce) { this.hide(); return; }
      cv.classList.add('on');
      if (this.frames) { this.size(); this.cv.style.opacity = 1; this.draw(0); return; }
      this.preload();
    },
    hide() { if (this.cv) this.cv.classList.remove('on'); },
    size() { const cv = this.cv, r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); this.cur = -1; },
    draw(i) {
      const cv = this.cv, im = this.frames; if (!im) return;
      i = Math.max(0, Math.min(this.N - 1, i));
      const fw = im.naturalWidth / this.cols, fh = im.naturalHeight / Math.ceil(this.N / this.cols);
      const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
      const a = Math.floor(i), f = i - a;
      const sx = (k) => [(k % this.cols) * fw, Math.floor(k / this.cols) * fh];
      const [ax, ay] = sx(a); ctx.globalAlpha = 1; ctx.drawImage(im, ax, ay, fw, fh, 0, 0, cv.width, cv.height);
      if (f > .02 && a + 1 < this.N) { const [bx, by] = sx(a + 1); ctx.globalAlpha = f; ctx.drawImage(im, bx, by, fw, fh, 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
      this.cur = i;
    },
    run(open, done) {
      const id = ++scene.id; const t0 = performance.now(), dur = 1700, from = this.cur < 0 ? (open ? 0 : this.N - 1) : this.cur, to = open ? this.N - 1 : 0;
      const cv = this.cv; cv.getAnimations().forEach(a => a.cancel()); cv.style.opacity = 1;
      let revealed = false;
      const ph = $('.jphoto', js);
      if (open) ph.animate([{ opacity: 1 }, { opacity: 0, transform: ph.style.transform + ' translateY(-4%) scale(.96)' }], { duration: 420, easing: 'ease-in', fill: 'none' });
      const step = (now) => {
        if (id !== scene.id) return;
        const k = clamp01((now - t0) / dur);
        this.draw(from + (to - from) * ease(k));
        if (open && !revealed && k > .18) { revealed = true; reveal(true); }
        // the open flower dissolves at the end, the clean site stays
        if (open && k > .72) cv.style.opacity = 1 - ease(clamp01((k - .72) / .28));
        if (k < 1) scene.raf = requestAnimationFrame(step); else { if (open) cv.style.opacity = 0; done && done(); }
      };
      scene.raf = requestAnimationFrame(step);
    }
  };

  if (js) {
    const tbs = $$('.jtoggle button', js);
    tbs.forEach((b, i) => b.addEventListener('click', () => {
      tbs.forEach((x, j) => x.setAttribute('aria-pressed', i === j));
      const n = js.dataset.niche, wasRaw = js.classList.contains('raw');
      stopScene();
      if (i === 1 && wasRaw && !reduce && n === 'avto') { wheel.run(); return; }
      // cvety: the paper petals were removed (18.12), the photo goes into the phone like in other trades
      if (i === 1) reveal(); else { js.classList.add('raw'); placeJoin(true); }
      pillAt(i);
      if (n === 'avto') wheel.park();
    }));
    $$('.jniche .chip').forEach(c => c.addEventListener('click', () => setNiche(c.dataset.n)));
    addEventListener('resize', () => { layoutJoin(js.classList.contains('raw')); if (petals.frames) { petals.size(); petals.draw(js.classList.contains('raw') ? 0 : petals.N - 1); } });
    // load scene assets when the block gets near, play once when it is in view
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.disconnect(); wheel.load(); } }), { rootMargin: '900px 0px' });
      near.observe(js);
    }
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { io.disconnect(); setTimeout(() => { js.dataset.played = '1'; $$('.jtoggle button', js)[1].click(); }, 700); }
      }), { threshold: 0.55 });
      io.observe(js);
    }
    // calm mode: offer the full motion right where it matters
    const mo = $('.motion-on', js);
    if (mo && reduce) { let pref = null; try { pref = localStorage.getItem('vr-motion'); } catch (e) {} if (pref !== 'calm') { mo.hidden = false; mo.addEventListener('click', () => { try { localStorage.setItem('vr-motion', 'full'); } catch (e) {} location.reload(); }); } }
  }

  // ---------- featured project: the light comes on inside the kitchen ----------
  $$('.feat-shot').forEach(fs => {
    if (reduce || !('IntersectionObserver' in window)) { fs.classList.add('lit'); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.intersectionRatio >= .6) fs.classList.add('lit');
      else if (!e.isIntersecting) fs.classList.remove('lit');   // lights off again while it is out of view, so it plays every time
    }), { threshold: [0, .6] });
    io.observe(fs);
  });

  // ---------- motion preference (footer) ----------
  {
    let pref = 'system'; try { pref = localStorage.getItem('vr-motion') || 'system'; } catch (e) {}
    $$('.motion button').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.motion === pref);
      b.addEventListener('click', () => { try { if (b.dataset.motion === 'system') localStorage.removeItem('vr-motion'); else localStorage.setItem('vr-motion', b.dataset.motion); } catch (e) {} location.reload(); });
    });
  }

  // ---------- demo tabs ----------
  $$('.demo').forEach(d => {
    const tabs = $$('[role=tab]', d), panels = $$('[role=tabpanel]', d);
    const act = (i) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); panels.forEach((p, j) => p.hidden = i !== j); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => act(i));
      t.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); act((i + 1) % tabs.length); tabs[(i + 1) % tabs.length].focus(); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); act((i + tabs.length - 1) % tabs.length); tabs[(i + tabs.length - 1) % tabs.length].focus(); } });
    });
  });
  // price editor
  $$('.ed').forEach(ed => {
    const inp = $('input', ed), pr = $('.pr', ed), ok = $('.ok', ed), btn = $('.save', ed);
    const fmt = v => (Number(String(v).replace(/\D/g, '')) || 0).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽';
    inp.addEventListener('input', () => { const d = inp.value.replace(/\D/g, '').slice(0, 7); inp.value = d ? Number(d).toLocaleString('ru-RU').replace(/ /g, ' ') : ''; });
    btn.addEventListener('click', () => {
      pr.textContent = fmt(inp.value); pr.classList.remove('flash'); void pr.offsetWidth; pr.classList.add('flash');
      ok.textContent = 'Сохранено. Покупатели уже видят новую цену.';
    });
    // self-demo once
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; io.disconnect();
        const target = ed.dataset.demo || '';
        let k = 0; inp.value = '';
        const tick = setInterval(() => { k++; inp.value = target.slice(0, k); if (k >= target.length) { clearInterval(tick); setTimeout(() => btn.click(), 500); } }, 110);
      }), { threshold: 0.7 });
      io.observe(ed);
    }
  });

  // ---------- price configurator ----------
  $$('[data-cfg]').forEach(box => {
    const list = $('.cfg-list', box), once = $('[data-out-once]', box), mrow = $('[data-mrow]', box), mon = $('[data-out-month]', box), pay = $('[data-out-pay]', box);
    if (!list || !once || !mrow || !mon || !pay) return;
    const fmt = v => v.toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
    const anim = el => { if (reduce) return; el.animate([{ transform: 'translateY(6px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.15,1)' }); };
    let text = '';
    const calc = () => {
      const base = $('input[name=base]:checked', box);
      if (!base) return;
      const picked = $$('input[type=checkbox]:checked', box);
      let lo = +base.dataset.min, hi = +base.dataset.max, m = 0, mh = 0, open = !+base.dataset.max || picked.some(c => c.dataset.from === '1');
      const lines = [base.dataset.name], hasMgr = picked.some(c => c.value === 'manager');
      picked.forEach(c => { if (c.value === 'bot' && hasMgr) { lines.push(c.dataset.name + ' (входит в менеджера)'); return; } lo += +c.dataset.min; hi += +c.dataset.max; m += +c.dataset.month; mh += +(c.dataset.mmax || c.dataset.month); lines.push(c.dataset.name); });
      list.innerHTML = lines.map((t, i) => `<li${i ? '' : ' class="b"'}>${t}</li>`).join('');
      const o = open ? 'от ' + fmt(lo) + ' ₽' : (lo === hi ? fmt(lo) + ' ₽' : fmt(lo) + '-' + fmt(hi) + ' ₽');
      if (once.textContent !== o) { once.textContent = o; anim(once); }
      mrow.hidden = !m; if (m) { const mt = (picked.some(c => c.value === 'direct') ? 'от ' : '') + (mh > m ? fmt(m) + '-' + fmt(mh) : fmt(m)) + ' ₽'; if (mon.textContent !== mt) { mon.textContent = mt; anim(mon); } }
      pay.textContent = base.dataset.pay;
      text = 'Здравствуйте, Архип! Хочу обсудить вариант с вашего сайта: ' + lines.map(x => x[0].toLowerCase() + x.slice(1)).join(', ') + '. Предварительно ' + o + (m ? ' и ' + mon.textContent + ' в месяц' : '') + '.';
    };
    box.addEventListener('change', e => {
      const t = e.target, find = v => $(`input[type=checkbox][value=${v}]`, box);
      if (t.value === 'remind' && t.checked && find('manager')) find('manager').checked = true;
      if (t.value === 'manager' && !t.checked && find('remind')) find('remind').checked = false;
      calc();
    }); calc();
    $('[data-cfg-go]', box)?.addEventListener('click', () => {
      document.body.dataset.msg = text; syncMsg();
      if (window.VR && VR.open) return VR.open();
      const t = $('#svyaz'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // ---------- configurator carry-over ----------
  $$('[data-cfg][data-compact]').forEach(box => {
    const link = $('a[data-cfg-full]', box);
    if (!link) return;
    const update = () => {
      const base = $('input[type=radio][name=base]:checked', box);
      if (!base) return;
      const add = $$('input[type=checkbox]:checked', box).map(c => c.value);
      const [, path, query = '', hash = ''] = link.getAttribute('href').match(/^([^?#]*)(\?[^#]*)?(#[\s\S]*)?$/);
      const params = new URLSearchParams(query);
      params.set('base', base.value);
      params.set('add', add.join(','));
      link.setAttribute('href', path + '?' + params + hash);
    };
    $$('input', box).forEach(input => input.addEventListener('change', update));
    update();
  });
  const cfgBase = qs.get('base'), cfgAdd = qs.get('add');
  if (cfgBase !== null || cfgAdd !== null) {
    const add = (cfgAdd || '').split(',').filter(Boolean);
    $$('[data-cfg]:not([data-compact])').forEach(box => {
      const base = $$('input[type=radio][name=base]', box).find(input => input.value === cfgBase);
      if (base) base.checked = true;
      if (cfgAdd !== null) $$('input[type=checkbox]', box).forEach(input => input.checked = add.includes(input.value));
      $$('input', box).forEach(input => input.dispatchEvent(new Event('change', { bubbles: true })));
    });
  }

  // ---------- works filter on /raboty/ ----------
  $$('[data-filter]').forEach(box => {
    const list = $(box.dataset.filter);
    const state = { n: NICHES.includes(urlNiche) ? urlNiche : 'all', t: 'all' };
    if (svc && SERVICE_NICHE[svc]) state.n = SERVICE_NICHE[svc];
    const apply = () => {
      const first = new Map($$('[data-n]', list).map(el => [el, el.getBoundingClientRect()]));
      $$('[data-n]', list).forEach(el => { el.hidden = !((state.n === 'all' || el.dataset.n === state.n) && (state.t === 'all' || el.dataset.t === state.t)); });
      $$('button', box).forEach(b => b.setAttribute('aria-pressed', state[b.dataset.k] === b.dataset.v));
      if (reduce) return;
      $$('[data-n]', list).forEach(el => { if (el.hidden) return; const a = first.get(el), b = el.getBoundingClientRect(); if (!a || !a.height) return; const dy = a.top - b.top; if (dy) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.15,1)' }); });
    };
    $$('button', box).forEach(b => b.addEventListener('click', () => { state[b.dataset.k] = b.dataset.v; apply(); }));
    apply();
  });

  // ---------- case viewer ----------
  $$('.viewer').forEach(v => {
    const bs = $$('.mode button', v), ps = $$('.pane', v);
    bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); ps.forEach((p, j) => p.hidden = i !== j); }));
    if (mobile() && bs[1]) bs[1].click();
  });


  // ---------- v3: /proekty/ personalisation + examples tabs ----------
  {
    const qn = qs.get('niche') || qs.get('n');
    let sess = null; try { sess = sessionStorage.getItem('vr-niche'); } catch (e) {}
    const explicit = NICHES.includes(qn) ? qn : (NICHES.includes(sess) ? sess : null);
    const T = (D.text || {});
    const showEx = (n) => {
      $$('[data-ex]').forEach(b => { b.hidden = b.dataset.ex !== n; });
      $$('[data-ex-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.exBtn === n));
    };
    $$('[data-ex-btn]').forEach(b => b.addEventListener('click', () => showEx(b.dataset.exBtn)));
    if (explicit) {
      showEx(explicit);
      // own niche first among orders (stable order otherwise)
      $$('[data-orders]').forEach(box => {
        const mine = $$(':scope > [data-n]', box).filter(el => el.dataset.n === explicit);
        mine.reverse().forEach(el => box.prepend(el));
      });
      const j = $('[data-jump]');
      if (j && explicit !== 'pamyatniki' && T.jump && T.jump[explicit]) {
        const a = $('[data-jump-a]', j); a.textContent = T.jump[explicit] + ' ↓'; j.hidden = false;
        if (!$$('[data-orders] > [data-n]').some(el => el.dataset.n === explicit)) a.setAttribute('href', '#primery');
      }
      if (T.free && T.free[explicit]) $$('[data-free]').forEach(p => { p.textContent = T.free[explicit]; });
      // the visitor's own trade goes to the middle of the phone fan
      $$('[data-fan]').forEach(f => { const m = $$(':scope > [data-n]', f).find(a => a.dataset.n === explicit), mid = f.children[1]; if (m && mid && m !== mid) { if (m.compareDocumentPosition(mid) & 4) f.insertBefore(mid, m); else f.insertBefore(m, mid); } });
      // a visitor from one niche sees the matching hands-on case first
      const pt = $('[data-prtry]'); if (pt) { const m = $$('[data-prtry-n]', pt).filter(a => a.dataset.prtryN === explicit); if (m.length) $$('[data-prtry-n]', pt).forEach(a => { a.hidden = !m.includes(a); }); }
    }
  }


  // ---------- v3: stage - the chosen trade in action, as a continuation of the showcase ----------
  var stagePlay = null;
  {
    const stage = $('[data-stage]');
    if (stage && D.demo && Object.keys(D.demo).length) {
      const img = $('[data-stage-img]', stage), say = $('[data-stage-say]', stage), list = $('[data-stage-steps]', stage);
      const msg = $('[data-stage-msg]', stage), bubble = $('[data-stage-bubble]', stage), how = $('[data-stage-how]', stage);
      const kk = $('[data-stage-k]', stage), href = $('[data-stage-href]', stage), focus = $('[data-stage-focus]', stage), tog = $('[data-stage-toggle]', stage);
      const escH = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const loaded = new Set();
      const load = (src) => new Promise(res => { if (loaded.has(src)) return res(); const im = new Image(); im.decoding = 'async'; im.onload = im.onerror = () => { loaded.add(src); res(); }; im.src = src; });
      let cur = null, idx = 0, timer = null, playing = false, visible = false, near = false; const played = {};
      const label = (t) => { tog.textContent = t; };
      const show = async (i) => {
        const S = D.demo[cur]; if (!S) return; i = Math.max(0, Math.min(S.steps.length - 1, i)); idx = i;
        const st = S.steps[i]; await load(st.src); if (D.demo[cur] !== S || idx !== i) return;
        if (img.getAttribute('src') !== st.src) { img.src = st.src; if (!reduce) img.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
        img.alt = st.cap; img.height = st.h;
        say.textContent = S.say[Math.min(i, S.say.length - 1)];
        $$('li', list).forEach((li, j) => { li.classList.toggle('on', j === i); li.classList.toggle('done', j < i); });
        if (st.focus) { const [x, y, w, h] = st.focus; Object.assign(focus.style, { left: (x * 100 - 1.5) + '%', top: (y * 100 - .6) + '%', width: (w * 100 + 3) + '%', height: (h * 100 + 1.2) + '%' }); focus.classList.remove('on'); void focus.offsetWidth; focus.classList.add('on'); }
        else focus.classList.remove('on');
        const last = i === S.steps.length - 1; msg.hidden = !last;
        if (last) { bubble.textContent = S.msg; bubble.hidden = !S.msg; bubble.previousElementSibling.hidden = !S.msg; how.textContent = S.how; }
        if (S.steps[i + 1]) load(S.steps[i + 1].src);
      };
      const stop = (t) => { clearTimeout(timer); playing = false; if (t) label(t); };
      const play = (from = 0) => {
        const S = D.demo[cur]; if (!S) return; clearTimeout(timer); playing = true; label('Пауза');
        const step = (i) => { show(i); if (i < S.steps.length - 1) timer = setTimeout(() => step(i + 1), 2100); else { playing = false; played[cur] = true; label('Ещё раз'); } };
        step(from);
      };
      stagePlay = (n) => {
        const S = D.demo[n]; stage.hidden = !S; if (!S || cur === n) return;
        stop(); cur = n; idx = 0;
        kk.textContent = S.k; href.href = S.href; if (typeof keepFrom === 'function') keepFrom(href);
        list.innerHTML = S.steps.map((s, i) => `<li><button type="button" data-step="${i}"><span>${escH(s.cap)}</span></button></li>`).join('');
        if (near) show(0); else { say.textContent = S.say[0]; msg.hidden = true; }
        if (visible && !reduce && !played[n]) play(0); else label(played[n] ? 'Ещё раз' : 'Смотреть');
      };
      list.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; stop('Смотреть'); show(+b.dataset.step); });
      tog.addEventListener('click', () => { if (playing) stop('Продолжить'); else play(idx >= D.demo[cur].steps.length - 1 ? 0 : idx); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && !near) { near = true; show(idx); } }), { rootMargin: '150px 0px' }).observe(stage);
        new IntersectionObserver(es => es.forEach(en => {
          visible = en.intersectionRatio >= .45;
          if (visible && !played[cur] && !playing && !reduce) play(idx);
          if (!visible && playing) stop('Продолжить');
        }), { threshold: [0, .45] }).observe(stage);
      } else { near = true; }
      // scroll link: the bench steps back into shadow while the stage comes up (transform/opacity only)
      if (bench && !reduce) {
        let raf = 0;
        const upd = () => { raf = 0; const r = stage.getBoundingClientRect(), vh = innerHeight; const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .75))); bench.style.setProperty('--dim', p.toFixed(3)); stage.style.setProperty('--sp', p.toFixed(3)); };
        addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
      }
    }
  }


  // ---------- v3: selective reveal of big media (once), 3D turn of the project next to the review ----------
  if (!reduce && 'IntersectionObserver' in window) {
    const els = $$('.oc-shot, .feat-shot, .ex-row .work .shot, .cs-fn .crop, .cs-first img, .cs-mob .frames, .rev-proj .rp-img').filter(el => el.getBoundingClientRect().top > innerHeight * .9);
    els.forEach((el, i) => { el.classList.add('rv-pre'); el.style.setProperty('--rvd', (i % 2 ? 90 : 0) + 'ms'); });
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('rv-on'); io.unobserve(en.target); } }), { threshold: .12 });
    els.forEach(el => io.observe(el));
  }
  if (!reduce && D.rot && D.rot.length > 2 && 'IntersectionObserver' in window) {
    $$('[data-rot]:not(.rx)').forEach(box => {
      const img = $('img', box); if (!img) return; let done = false;
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (!en.isIntersecting || en.intersectionRatio < .6 || done) return; done = true; io.disconnect();
        const frames = D.rot.map(src => { const im = new Image(); im.decoding = 'async'; im.src = src; return im; });
        Promise.all(frames.map(im => im.decode ? im.decode().catch(() => {}) : null)).then(() => {
          const orig = img.src; let k = 0; const tick = () => { img.src = frames[k].src; k++; if (k < frames.length) setTimeout(tick, k < frames.length - 3 ? 120 : 190); else setTimeout(() => { img.src = orig; img.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }); }, 1400); };
          setTimeout(tick, 250);
        });
      }), { threshold: [0, .6] });
      io.observe(box);
    });
  }


  // ---------- screenshots that look like a working interface respond to a tap ----------
  {
    const bp = bench && $('.phone', bench);
    if (bp) { bp.style.cursor = 'pointer'; bp.setAttribute('role', 'link'); bp.setAttribute('tabindex', '0'); bp.setAttribute('aria-label', 'Открыть этот проект');
      const go = () => { const a = $('[data-cap=try]:not([hidden])') || $('.bench-info [data-cap=href]'); if (a) location.href = a.href; };
      bp.addEventListener('click', go); bp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); }
    const jp = js && $('.phone', js);
    if (jp) { jp.style.cursor = 'pointer'; jp.addEventListener('click', () => { const b = $$('.jtoggle button', js)[js.classList.contains('raw') ? 1 : 0]; b && b.click(); }); }
  }

  // ---------- start ----------
  const mark = $('.top .mark');
  setNiche(niche, { first: true });
  if (fromParam) $$('a[href]').forEach(keepFrom);
  if (bench && !reduce) {
    // assembly: everything lies on the bench, then the chosen site stands up
    $$('.slot', bench).forEach(s => s.classList.remove('up'));
    const phone = $('.phone', bench); if (phone) phone.classList.add('swap');
    requestAnimationFrame(() => setTimeout(() => { layoutBench(NICHES.indexOf(niche), true); phone && phone.classList.remove('swap'); mark && mark.classList.remove('apart'); }, 350));
  } else if (mark) mark.classList.remove('apart');
  addEventListener('resize', () => setNiche(niche, { first: true }));
  // lazy upgrade of lying screens
  addEventListener('load', () => $$('img[data-src]').forEach(i => { i.src = i.dataset.src; }));
})();
// v3 part 5b: a lone last card in a two-column grid stretches across the row (no hole on wide screens)
(() => {
  const mark = () => document.querySelectorAll('.works, .ord').forEach(g => {
    const v = [...g.children].filter(el => !el.hidden);
    v.forEach(el => el.classList.remove('solo'));
    if (v.length % 2) v[v.length - 1].classList.add('solo');
  });
  mark();
  document.addEventListener('click', e => { if (e.target.closest('[data-filter] button, [data-ex-btn]')) requestAnimationFrame(mark); });
})();
// v3 part 6: list of works like a news index - hover previews on the right, click pins (desktop), accordion on phones
(() => {
  const box = document.querySelector('[data-wl]'); if (!box) return;
  const rows = [...box.querySelectorAll('.wl-row')], card = box.querySelector('[data-wl-card]'), cap = box.querySelector('[data-wl-cap]'), stamp = box.querySelector('[data-wl-stamp]'), list = box.querySelector('.wl-list');
  const calm = () => document.documentElement.classList.contains('calm');
  const wide = () => matchMedia('(min-width:1000px)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let pinned = rows.find(r => r.classList.contains('on')) || rows[0], shown = pinned, seq = 0, preloaded = false;
  const preload = () => { if (preloaded) return; preloaded = true; rows.forEach(r => { const a = new Image(); a.src = r.dataset.d; const b = new Image(); b.src = r.dataset.m; }); };
  function show(row) {
    if (!row || row === shown) return;
    shown = row; const id = ++seq, d = row.dataset;
    card.href = d.href;
    const layer = document.createElement('div'); layer.className = 'wl-layer';
    layer.innerHTML = `<span class="wl-d"><img src="${d.d}" width="800" height="500" alt=""></span><span class="wl-m"><img src="${d.m}" width="390" height="844" alt=""></span>`;
    const old = [...card.querySelectorAll('.wl-layer')];
    const imgs = [...layer.querySelectorAll('img')];
    card.insertBefore(layer, stamp);
    const go = () => {
      if (id !== seq) { layer.remove(); return; }
      if (calm() || !layer.animate) { old.forEach(o => o.remove()); }
      else {
        layer.animate([{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => old.forEach(o => o.remove());
        stamp.animate([{ transform: 'rotate(-14deg) scale(1.35)', opacity: 0 }, { transform: 'rotate(-14deg) scale(1)', opacity: 1 }], { duration: 300, delay: 90, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' });
      }
      stamp.textContent = d.type === 'order' ? 'Заказ' : 'Пример';
      stamp.classList.toggle('demo', d.type !== 'order');
    };
    Promise.race([Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => {}) : 0)), new Promise(r => setTimeout(r, 260))]).then(go);
    cap.innerHTML = `<small>${esc(d.nn)}, ${esc(d.city)}</small><h3>${esc(d.title)}</h3><p>${esc(d.th)}</p><p class="muted">${esc(d.price)}</p><a class="btn btn-main" href="${d.href}">Открыть проект</a>`;
    if (!calm() && cap.animate) cap.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
  }
  function pin(row) {
    rows.forEach(r => { const on = r === row; r.classList.toggle('on', on); r.querySelector('.wl-b').setAttribute('aria-expanded', on); });
    pinned = row; show(row);
  }
  rows.forEach(row => {
    const b = row.querySelector('.wl-b');
    row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && wide()) { preload(); show(row); } });
    b.addEventListener('focus', () => { if (wide()) show(row); });
    b.addEventListener('click', () => {
      if (wide()) { pin(row); return; }
      const open = !row.classList.contains('on');
      rows.forEach(r => { r.classList.toggle('on', r === row && open); r.querySelector('.wl-b').setAttribute('aria-expanded', r === row && open); });
      if (open) pinned = row;
    });
  });
  list.addEventListener('pointerleave', () => { if (wide()) show(pinned); });
  // filter hid the pinned row: pin the first visible one
  document.addEventListener('click', e => { if (!e.target.closest('[data-filter] button')) return; requestAnimationFrame(() => { if (pinned.hidden) { const v = rows.find(r => !r.hidden); if (v && wide()) pin(v); } }); });
  // entrance: rows one after another, then the preview
  if (!calm() && 'IntersectionObserver' in window && box.animate) {
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect();
      rows.filter(r => !r.hidden).slice(0, 12).forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
      const pv = box.querySelector('.wl-prev'); pv.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    }, { threshold: .15 });
    io.observe(box);
  }
  if (!wide()) rows.forEach(r => { r.classList.remove('on'); r.querySelector('.wl-b').setAttribute('aria-expanded', 'false'); });
})();
