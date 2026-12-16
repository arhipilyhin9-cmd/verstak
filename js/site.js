(() => {
  const D = window.VERSTAK || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    if (firstCh === 'avito') box.closest('section')?.querySelector('.avito-note')?.removeAttribute('hidden');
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
  $$('[data-ch]').forEach(a => a.addEventListener('click', () => {
    const t = msgFor();
    if (t && navigator.clipboard) navigator.clipboard.writeText(t).then(() => say('Текст скопирован, вставьте его в чат'), () => {});
  }));
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const t = msgFor();
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => say('Текст скопирован'), () => say('Не получилось скопировать, выделите текст вручную'));
  }));
  const syncMsg = () => $$('[data-msg-out]').forEach(el => el.textContent = msgFor());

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
    const L = D.leads && D.leads[n];
    if (L) {
      $$('[data-cap]').forEach(el => {
        const k = el.dataset.cap;
        if (k === 'href') { el.href = L.href; keepFrom(el); }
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

  // ---------- photo -> site ----------
  const js = $('.jstage');
  function joinSet(n) {
    if (!js || !D.join) return;
    const J = D.join[n]; if (!J) return;
    const site = $('.site', js), ph = $('.jphoto', js), img = $('img', ph);
    site.src = J.site; img.src = J.photo;
    js.dataset.box = JSON.stringify(J.box);
    js.classList.add('raw');
    placeJoin(true);
    $$('.jtoggle button', js).forEach((b, i) => b.setAttribute('aria-pressed', i === 0));
    $$('[data-join-cap]').forEach(el => el.textContent = J.cap);
  }
  function placeJoin(raw) {
    if (!js || !js.dataset.box) return;
    const box = JSON.parse(js.dataset.box);
    const phone = $('.phone', js), scr = $('.scr', phone), ph = $('.jphoto', js);
    const sr = scr.getBoundingClientRect(), st = js.getBoundingClientRect();
    const target = { x: sr.left - st.left + box.x * sr.width, y: sr.top - st.top + box.y * sr.height, w: box.w * sr.width, h: box.h * sr.height };
    ph.style.left = target.x + 'px'; ph.style.top = target.y + 'px'; ph.style.width = target.w + 'px'; ph.style.height = target.h + 'px';
    if (raw) {
      const maxW = st.width * (mobile() ? 0.5 : 0.42), maxH = st.height * (mobile() ? 0.48 : 0.6);
      const sx = Math.min(maxW / target.w, maxH / target.h), tx = -target.x, ty = st.height * (mobile() ? 0.06 : 0.12) - target.y;
      ph.style.transformOrigin = '0 0';
      ph.style.transform = `translate(${tx}px,${ty}px) scale(${sx}) rotate(-3deg)`;
    } else ph.style.transform = 'none';
  }
  if (js) {
    $$('.jtoggle button', js).forEach((b, i) => b.addEventListener('click', () => {
      $$('.jtoggle button', js).forEach((x, j) => x.setAttribute('aria-pressed', i === j));
      js.classList.toggle('raw', i === 0); placeJoin(i === 0);
    }));
    $$('.jniche .chip').forEach(c => c.addEventListener('click', () => setNiche(c.dataset.n)));
    addEventListener('resize', () => placeJoin(js.classList.contains('raw')));
    // play once when it comes into view
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { io.disconnect(); setTimeout(() => { $$('.jtoggle button', js)[1].click(); }, 900); }
      }), { threshold: 0.6 });
      io.observe(js);
    }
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
      let lo = +base.dataset.min, hi = +base.dataset.max, m = 0, open = !+base.dataset.max || picked.some(c => c.dataset.from === '1');
      const lines = [base.dataset.name];
      picked.forEach(c => { lo += +c.dataset.min; hi += +c.dataset.max; m += +c.dataset.month; lines.push(c.dataset.name); });
      list.innerHTML = lines.map((t, i) => `<li${i ? '' : ' class="b"'}>${t}</li>`).join('');
      const o = open ? 'от ' + fmt(lo) + ' ₽' : (lo === hi ? fmt(lo) + ' ₽' : fmt(lo) + '-' + fmt(hi) + ' ₽');
      if (once.textContent !== o) { once.textContent = o; anim(once); }
      mrow.hidden = !m; if (m) { const mt = (picked.some(c => c.value === 'direct') ? 'от ' : '') + fmt(m) + ' ₽'; if (mon.textContent !== mt) { mon.textContent = mt; anim(mon); } }
      pay.textContent = base.dataset.pay;
      text = 'Здравствуйте! Посмотрел сайт Верстака. Хочу обсудить вариант: ' + lines.join(', ') + '. Предварительно ' + o + (m ? ' и ' + mon.textContent + ' в месяц' : '') + '.';
    };
    box.addEventListener('change', calc); calc();
    $('[data-cfg-go]', box)?.addEventListener('click', () => {
      document.body.dataset.msg = text; syncMsg();
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => say('Вариант скопирован, выберите, куда написать'), () => {});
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
    }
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
