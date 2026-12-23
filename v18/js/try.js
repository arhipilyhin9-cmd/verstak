/* Верстак: кейсы "Попробуйте как покупатель", плеер записи, просмотр целиком. Грузится только на страницах кейсов. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = document.documentElement.classList.contains('calm');
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';
  const hw = n => n % 10 === 1 && n % 100 !== 11 ? 'час' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'часа' : 'часов');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const kznDay = (add = 0) => { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(Date.now() + add * 864e5)).forEach(x => p[x.type] = x.value); return +p.day + ' ' + MONTHS[+p.month - 1]; };
  const DATA = (() => { try { return JSON.parse(($('#try-data') || {}).textContent || '{}'); } catch (e) { return {}; } })();
  const ROOT = ($('#try-data') || {}).dataset ? $('#try-data').dataset.root || '' : '';

  // a number that changes without jumping: old value slides out, new slides in
  function setNum(el, text) {
    if (!el || el.textContent === text) return;
    if (calm || !el.animate) { el.textContent = text; return; }
    el.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-35%)', opacity: 0 }], { duration: 110, easing: 'ease-in' }).onfinish = () => {
      el.textContent = text;
      el.animate([{ transform: 'translateY(35%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
  }
  async function copy(text, btn) {
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) {}
    if (!ok) { const a = document.createElement('textarea'); a.value = text; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:-1000px;opacity:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); }
    if (btn) { const t = btn.dataset.label || btn.textContent; btn.dataset.label = t; btn.textContent = ok ? 'Скопировано' : 'Выделите текст и скопируйте'; btn.classList.toggle('done', ok); setTimeout(() => { btn.textContent = t; btn.classList.remove('done'); }, 1600); }
    return ok;
  }

  // ---------- rental calculator (logic of the customer's site) ----------
  function rentApp(d) {
    const T = d.t;
    const S = { h: T.minHours, day: false, rot: 0, ecc: 0, paste: 0, when: 'tomorrow' };
    const calc = () => {
      let total, lines = [];
      if (S.day) { total = T.day + S.paste * T.paste; lines.push('Сутки со всем оборудованием'); }
      else { total = S.h * T.hour + (S.rot + S.ecc) * T.machineHour + S.paste * T.paste; lines.push(`Бокс ${S.h} ч × ${rub(T.hour)}`); if (S.rot) lines.push(`роторная ${S.rot} ч`); if (S.ecc) lines.push(`эксцентрик ${S.ecc} ч`); }
      if (S.paste) lines.push(`паста ${S.paste * T.pasteGrams} г`);
      return { total, lines };
    };
    const msg = () => {
      const r = calc();
      const dur = S.day ? 'сутки (со всем оборудованием)' : `${S.h} ${hw(S.h)}`;
      const ex = [S.rot && !S.day ? `роторная машинка на ${S.rot} ч` : '', S.ecc && !S.day ? `эксцентрик на ${S.ecc} ч` : '', S.paste ? `паста ${S.paste * T.pasteGrams} г` : ''].filter(Boolean);
      const when = S.when === 'today' ? `${kznDay(0)}, с 18:00` : S.when === 'tomorrow' ? `${kznDay(1)}, с 18:00` : 'пока не знаю, хочу узнать свободные дни';
      return `Здравствуйте! Хочу арендовать детейлинг-бокс.\nКогда: ${when}\nНа сколько: ${dur}\n` + (ex.length ? `Дополнительно: ${ex.join(', ')}\n` : '') + `По расчёту на сайте: ${rub(r.total)}.\nПодскажите, свободно ли это время?`;
    };
    const qty = (k, label, sub, price, unit) => `<div class="ta-opt" data-k="${k}"><span class="t">${label}<small>${sub}</small></span><span class="p">${price}</span><span class="q"><button type="button" data-q="${k}" data-v="-1" aria-label="${label}: меньше">−</button><output data-o="${k}">0 ${unit}</output><button type="button" data-q="${k}" data-v="1" aria-label="${label}: больше">+</button></span></div>`;
    const views = [
      () => `<div class="ta-head"><b>${rub(T.hour)}</b><span>за час аренды бокса</span></div><p class="ta-min">Минимум ${T.minHours} ${hw(T.minHours)}, это <b>${rub(T.hour * T.minHours)}</b></p>
<p class="ta-lbl">Сколько нужно времени</p><div class="ta-chips">${T.chips.map(h => `<button type="button" class="ta-chip" data-h="${h}">${h} ч<small>${rub(T.hour * h)}</small></button>`).join('')}<button type="button" class="ta-chip" data-h="day">Сутки<small>${rub(T.day)}</small></button></div>
<div class="ta-step"><button type="button" data-hm aria-label="Меньше на час">−</button><span>Аренда: <output data-hv></output></span><button type="button" data-hp aria-label="Больше на час">+</button></div>`,
      () => `<p class="ta-lbl">Для полировки, за отдельную плату</p>${qty('rot', 'Роторная машинка', 'для коррекции лака, нужен навык', rub(T.machineHour) + '/ч', 'ч')}${qty('ecc', 'Эксцентриковая машинка', 'мягче и проще в освоении', rub(T.machineHour) + '/ч', 'ч')}${qty('paste', 'Полировальная паста', `порция ${T.pasteGrams} г`, rub(T.paste), 'г')}<p class="ta-note" data-dayno hidden>В сутки машинки уже входят.</p>`,
      () => `<p class="ta-lbl">Что выбрано</p><ul class="ta-sum" data-sumlist></ul><p class="ta-hint" data-hint hidden></p>`,
      () => `<p class="ta-lbl">Когда удобно</p><div class="ta-chips c3"><button type="button" class="ta-chip" data-w="today">Сегодня</button><button type="button" class="ta-chip" data-w="tomorrow">Завтра</button><button type="button" class="ta-chip" data-w="none">Не знаю</button></div>
<p class="ta-lbl">Текст запроса</p><div class="ta-msg" data-msg></div><button type="button" class="ta-copy" data-copy>Скопировать запрос</button>`
    ];
    return {
      S, msg, total: () => rub(calc().total), lines: () => calc().lines.join(', '),
      foot: () => `<div class="ta-total"><span>Итого</span><b data-total>${rub(calc().total)}</b></div><p class="ta-lines" data-lines>${esc(calc().lines.join(', '))}</p>`,
      view: i => views[i](),
      bind(root, rerender) {
        root.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b || b.disabled) return;
          if (b.dataset.h) { if (b.dataset.h === 'day') S.day = true; else { S.day = false; S.h = +b.dataset.h; } }
          else if ('hm' in b.dataset) { if (S.day) { S.day = false; S.h = T.maxHours; } else S.h = Math.max(T.minHours, S.h - 1); }
          else if ('hp' in b.dataset) { if (!S.day) S.h = Math.min(T.maxHours, S.h + 1); }
          else if (b.dataset.q) { const k = b.dataset.q, v = +b.dataset.v; if (k === 'paste') S.paste = Math.max(0, Math.min(10, S.paste + v)); else if (!S.day) S[k] = Math.max(0, Math.min(S.h, S[k] + v)); }
          else if (b.dataset.w) S.when = b.dataset.w;
          else if ('todays' in b.dataset) S.day = true;
          else if ('copy' in b.dataset) { copy(msg(), b); return; }
          else return;
          rerender();
        });
      },
      sync(root) {
        const ch = $$('[data-h]', root); ch.forEach(c => c.setAttribute('aria-pressed', S.day ? c.dataset.h === 'day' : +c.dataset.h === S.h));
        const hv = $('[data-hv]', root); if (hv) setNum(hv, S.day ? 'сутки' : `${S.h} ${hw(S.h)}`);
        const hm = $('[data-hm]', root), hp = $('[data-hp]', root); if (hm) hm.disabled = !S.day && S.h <= T.minHours; if (hp) hp.disabled = S.day || S.h >= T.maxHours;
        S.rot = Math.min(S.rot, S.day ? 0 : S.h); S.ecc = Math.min(S.ecc, S.day ? 0 : S.h);
        $$('[data-o]', root).forEach(o => { const k = o.dataset.o; setNum(o, k === 'paste' ? `${S.paste * T.pasteGrams} г` : (S.day ? 'в цене' : `${S[k]} ч`)); });
        $$('.ta-opt', root).forEach(o => o.classList.toggle('dis', S.day && o.dataset.k !== 'paste'));
        const dn = $('[data-dayno]', root); if (dn) dn.hidden = !S.day;
        $$('[data-w]', root).forEach(c => c.setAttribute('aria-pressed', c.dataset.w === S.when));
        const sl = $('[data-sumlist]', root);
        if (sl) {
          const rows = S.day ? [['Сутки со всем оборудованием', rub(T.day)]] : [[`Бокс ${S.h} ${hw(S.h)} × ${rub(T.hour)}`, rub(S.h * T.hour)]];
          if (!S.day && S.rot) rows.push([`Роторная машинка, ${S.rot} ч`, rub(S.rot * T.machineHour)]);
          if (!S.day && S.ecc) rows.push([`Эксцентрик, ${S.ecc} ч`, rub(S.ecc * T.machineHour)]);
          if (S.paste) rows.push([`Паста, ${S.paste * T.pasteGrams} г`, rub(S.paste * T.paste)]);
          sl.innerHTML = rows.map(r => `<li><span>${esc(r[0])}</span><b>${r[1]}</b></li>`).join('');
          const hourly = S.h * T.hour + (S.rot + S.ecc) * T.machineHour, hint = $('[data-hint]', root);
          if (!S.day && hourly > T.day) { hint.hidden = false; hint.innerHTML = `Сутки со всем оборудованием стоят ${rub(T.day)}, это на ${rub(hourly - T.day)} меньше. <button type="button" data-todays>Выбрать сутки</button>`; }
          else hint.hidden = true;
        }
        const m = $('[data-msg]', root); if (m) m.textContent = msg();
        setNum($('[data-total]', root), rub(calc().total));
        const l = $('[data-lines]', root); if (l) l.textContent = calc().lines.join(', ');
      },
      auto: [[0, r => r.querySelector('[data-h="4"]')], [0, r => r.querySelector('[data-hp]')], ['next'], [1, r => r.querySelector('[data-q="ecc"][data-v="1"]')], [1, r => r.querySelector('[data-q="ecc"][data-v="1"]')], [1, r => r.querySelector('[data-q="paste"][data-v="1"]')], ['next'], ['next'], [3, r => r.querySelector('[data-w="tomorrow"]')]]
    };
  }

  // ---------- flower shop: budget, bouquet, occasion, message ----------
  function flowerApp(d) {
    const S = { b: null, item: null, occ: null, when: 'tomorrow', get: 'delivery' };
    const item = () => d.items.find(x => x.no === S.item);
    const msg = () => {
      const L = ['Здравствуйте! Пишу с сайта.'], x = item();
      if (x) { L.push(`Хочу заказать букет № ${x.no} из каталога: ${x.title}.`); L.push(`Цена на сайте: ${rub(x.price)}.`); }
      else { L.push('Хочу букет на вкус флориста.'); const b = d.budgets.find(b => b[0] === S.b); if (b) L.push(`Бюджет: ${b[1]}.`); }
      if (S.occ) L.push(`Повод: ${S.occ.toLowerCase()}.`);
      L.push(S.when === 'today' ? `Когда: сегодня, ${kznDay(0)}.` : `Когда: завтра, ${kznDay(1)}.`);
      L.push(S.get === 'pickup' ? 'Заберу сам(а).' : 'Нужна доставка по Казани, адрес напишу здесь.');
      L.push(x ? 'Подскажите, можно ли собрать его на мою дату?' : 'Подскажите, что можно собрать?');
      return L.join('\n');
    };
    const del = () => { const x = item(); if (S.get === 'pickup') return 'Самовывоз'; return x && x.price >= d.delivery.freeFrom ? 'Доставка бесплатно' : `Доставка ${rub(d.delivery.price)}, от ${rub(d.delivery.freeFrom)} бесплатно`; };
    const views = [
      () => `<p class="tf-lbl">Выберите бюджет</p><div class="tf-bud">${d.budgets.map(b => `<button type="button" data-b="${b[0]}"><b>${b[1]}</b><small>${b[2]} букетов в каталоге</small></button>`).join('')}</div>`,
      () => `<p class="tf-lbl" data-blbl></p><div class="tf-grid" data-grid></div>`,
      () => `<div class="tf-pick" data-pick></div><p class="tf-lbl">Повод</p><div class="tf-chips">${d.occasions.map(o => `<button type="button" data-occ="${esc(o)}">${esc(o)}</button>`).join('')}</div>
<p class="tf-lbl">Когда</p><div class="tf-chips"><button type="button" data-w="today">Сегодня</button><button type="button" data-w="tomorrow">Завтра</button></div>
<p class="tf-lbl">Как получить</p><div class="tf-chips"><button type="button" data-g="delivery">Доставка</button><button type="button" data-g="pickup">Самовывоз</button></div><p class="tf-del" data-del></p>`,
      () => `<div class="tf-pick" data-pick></div><p class="tf-lbl">Сообщение флористу</p><div class="tf-msg" data-msg></div><button type="button" class="tf-copy" data-copy>Скопировать сообщение</button>`
    ];
    return {
      S, msg,
      foot: () => `<div class="tf-total"><span data-sel>Букет не выбран</span><b data-total></b></div>`,
      view: i => views[i](),
      bind(root, rerender, go) {
        root.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.b) { S.b = b.dataset.b; const x = item(); if (x && x.b !== S.b) S.item = null; rerender(); setTimeout(() => go(1), calm ? 0 : 260); return; }
          if (b.dataset.no) { S.item = +b.dataset.no; rerender(); setTimeout(() => go(2), calm ? 0 : 320); return; }
          if (b.dataset.occ) S.occ = S.occ === b.dataset.occ ? null : b.dataset.occ;
          else if (b.dataset.w) S.when = b.dataset.w;
          else if (b.dataset.g) S.get = b.dataset.g;
          else if ('copy' in b.dataset) { copy(msg(), b); return; }
          else return;
          rerender();
        });
      },
      sync(root) {
        $$('[data-b]', root).forEach(c => c.setAttribute('aria-pressed', c.dataset.b === S.b));
        const g = $('[data-grid]', root);
        if (g) {
          const bud = d.budgets.find(b => b[0] === (S.b || d.budgets[1][0]));
          if (!S.b) S.b = bud[0];
          $('[data-blbl]', root).textContent = `Букеты ${bud[1]} - ${bud[2]} в каталоге, вот несколько`;
          const list = d.items.filter(x => x.b === S.b);
          if (g.dataset.b !== S.b) { g.dataset.b = S.b; g.innerHTML = list.map(x => `<button type="button" data-no="${x.no}"><img src="${ROOT}${x.img}" width="360" height="480" alt="${esc(x.title)}" loading="lazy" decoding="async"><span class="n">№ ${x.no}</span><b>${esc(x.title)}</b><span class="pr">${rub(x.price)}</span></button>`).join(''); }
          $$('[data-no]', g).forEach(c => c.setAttribute('aria-pressed', +c.dataset.no === S.item));
        }
        $$('[data-pick]', root).forEach(p => { const x = item(); p.innerHTML = x ? `<img src="${ROOT}${x.img}" width="360" height="480" alt=""><span><small>№ ${x.no}</small><b>${esc(x.title)}</b><em>${rub(x.price)}</em></span>` : '<span><b>Букет на вкус флориста</b></span>'; });
        $$('[data-occ]', root).forEach(c => c.setAttribute('aria-pressed', c.dataset.occ === S.occ));
        $$('[data-w]', root).forEach(c => c.setAttribute('aria-pressed', c.dataset.w === S.when));
        $$('[data-g]', root).forEach(c => c.setAttribute('aria-pressed', c.dataset.g === S.get));
        const dl = $('[data-del]', root); if (dl) dl.textContent = del();
        const m = $('[data-msg]', root); if (m) m.textContent = msg();
        const x = item(); const sel = $('[data-sel]', root); if (sel) sel.textContent = x ? `№ ${x.no}, ${x.title}` : 'Букет не выбран';
        setNum($('[data-total]', root), x ? rub(x.price) : '');
      },
      auto: [[0, r => r.querySelector('[data-b="3to5"]')], ['wait'], [1, r => r.querySelector('[data-no]')], ['wait'], [2, r => r.querySelector('[data-occ="Маме"]')], [2, r => r.querySelector('[data-g="delivery"]')], ['next']]
    };
  }

  // ---------- the tryout shell: steps, progress, buyer / owner ----------
  function initTry(sec) {
    const slug = sec.dataset.try, d = DATA[slug]; if (!d) return;
    const app = d.kind === 'rent' ? rentApp(d) : flowerApp(d);
    const surf = $('[data-app]', sec), owner = $('[data-owner]', sec), q = $('[data-q]', sec), prog = $$('[data-prog] i', sec);
    const back = $('[data-back]', sec), next = $('[data-next]', sec), auto = $('[data-auto]', sec), roles = $$('[data-role]', sec);
    let step = 0, role = 'buyer', autoT = null, busy = false;
    const N = d.steps.length;
    surf.innerHTML = `<div class="ta-view" data-view></div><div class="ta-foot" data-foot>${app.foot()}</div>`;
    const viewEl = $('[data-view]', surf);
    const render = (dir = 0) => {
      const html = app.view(step);
      const swap = () => { viewEl.innerHTML = html; app.sync(surf); };
      if (dir && !calm && viewEl.animate) {
        viewEl.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${dir * -18}px)` }], { duration: 140, easing: 'ease-in' }).onfinish = () => { swap(); viewEl.animate([{ opacity: 0, transform: `translateX(${dir * 22}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
      } else swap();
      q.textContent = `Шаг ${step + 1} из ${N}. ${d.steps[step]}`;
      prog.forEach((p, i) => { p.classList.toggle('on', i <= step); p.classList.toggle('cur', i === step); });
      back.disabled = step === 0;
      next.textContent = step === N - 1 ? 'Посмотреть глазами владельца' : 'Дальше';
      sec.dataset.step = step;
    };
    const go = (i) => { if (i === step || i < 0 || i >= N) return; const dir = i > step ? 1 : -1; step = i; if (role === 'owner') setRole('buyer', true); render(dir); };
    const ownerHtml = () => `<p class="to-k">${esc(d.owner.title)}</p><p class="to-lead">${esc(d.owner.lead)}</p><div class="to-bubble" data-ob>${esc(app.msg())}</div><ul class="to-pts">${d.owner.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><p class="to-after">${esc(d.owner.after)}</p>${d.owner.extra ? `<div class="to-extra"><b>${esc(d.owner.extra.t)}</b><p>${esc(d.owner.extra.d)}</p><a class="link" href="${ROOT}#demo-h">${esc(d.owner.extra.link)}</a></div>` : ''}<p class="to-note">Демонстрация: сообщение никуда не отправляется.</p>`;
    function setRole(r, silent) {
      if (r === role) return; role = r;
      roles.forEach(b => b.setAttribute('aria-selected', b.dataset.role === r));
      sec.classList.toggle('as-owner', r === 'owner');
      if (r === 'owner') {
        owner.innerHTML = ownerHtml(); owner.hidden = false;
        if (!calm && owner.animate) { surf.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.94) translateY(-6px)', opacity: .35 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }); owner.animate([{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
        else surf.style.opacity = .35;
        if (!silent && matchMedia('(max-width: 1000px)').matches) owner.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
      } else {
        surf.getAnimations().forEach(a => a.cancel()); surf.style.opacity = '';
        owner.hidden = true;
      }
    }
    app.bind(surf, () => { app.sync(surf); if (role === 'owner') { const ob = $('[data-ob]', owner); if (ob) ob.textContent = app.msg(); } }, go);
    back.addEventListener('click', () => { stopAuto(); go(step - 1); });
    next.addEventListener('click', () => { stopAuto(); if (step === N - 1) setRole('owner'); else go(step + 1); });
    roles.forEach(b => b.addEventListener('click', () => { stopAuto(); setRole(b.dataset.role); }));
    $$('[data-prog] button', sec).forEach((p, i) => { p.addEventListener('click', () => { stopAuto(); go(i); }); });
    function stopAuto() { if (autoT) { clearTimeout(autoT); autoT = null; auto.textContent = 'Показать автоматически'; sec.classList.remove('auto'); } }
    auto.addEventListener('click', () => {
      if (autoT) { stopAuto(); return; }
      setRole('buyer', true); step = 0; render(); sec.classList.add('auto'); auto.textContent = 'Остановить показ';
      let k = 0;
      const tick = () => {
        if (k >= app.auto.length) { autoT = setTimeout(() => { setRole('owner'); stopAuto(); }, 900); return; }
        const [s, f] = app.auto[k++];
        if (s === 'next') { go(Math.min(N - 1, step + 1)); autoT = setTimeout(tick, 1100); return; }
        if (s === 'wait') { autoT = setTimeout(tick, 700); return; }
        if (s !== step) go(s);
        const el = f(surf);
        if (el) { el.classList.add('tap'); setTimeout(() => el.classList.remove('tap'), 260); el.click(); }
        autoT = setTimeout(tick, 900);
      };
      autoT = setTimeout(tick, 600);
    });
    render();
    // the first visit gets a gentle hint on the first control
    if (!calm && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); const c = $('.ta-chip, [data-b]', surf); if (c) { c.classList.add('hint'); setTimeout(() => c.classList.remove('hint'), 2400); } } }), { threshold: .6 });
      io.observe(surf);
    }
  }

  // ---------- "do it yourself / leave it to the master" switch ----------
  $$('[data-master]').forEach(box => {
    const bs = $$('[data-mm]', box), panes = $$('[data-mp]', box);
    bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.setAttribute('aria-selected', x === b)); panes.forEach(p => { p.hidden = p.dataset.mp !== b.dataset.mm; if (!p.hidden && !calm && p.animate) p.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); }); }));
  });

  // ---------- recording player for cases without a tryout ----------
  $$('[data-cplayer]').forEach(pl => {
    let steps = []; try { steps = JSON.parse(pl.dataset.steps); } catch (e) { return; }
    const img = $('img', pl), cap = $('[data-cp-cap]', pl), dots = $$('[data-cp-dot]', pl), tog = $('[data-cp-tog]', pl);
    let i = 0, t = null, playing = false;
    const show = (k) => { i = k; const s = steps[k]; const im = new Image(); im.src = s.src; const done = () => { img.src = s.src; img.alt = s.cap; if (!calm && img.animate) img.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 240 }); }; im.decode ? im.decode().then(done, done) : (im.onload = done); cap.textContent = s.cap; dots.forEach((d, j) => d.setAttribute('aria-current', j === k ? 'step' : 'false')); };
    const stop = (l) => { clearTimeout(t); playing = false; tog.textContent = l; };
    const play = (k) => { playing = true; tog.textContent = 'Пауза'; show(k); t = setTimeout(function n() { if (i < steps.length - 1) { show(i + 1); t = setTimeout(n, 2200); } else stop('Ещё раз'); }, 2200); };
    dots.forEach((d, j) => d.addEventListener('click', () => { stop('Продолжить'); show(j); }));
    tog.addEventListener('click', () => playing ? stop('Продолжить') : play(i >= steps.length - 1 ? 0 : i));
    if (!calm && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); play(0); } }), { threshold: .5 }); io.observe(pl); }
  });

  // ---------- full view: phone / computer, scrollable, back to where you were ----------
  const dlg = $('#cs-view');
  if (dlg) {
    const tabs = $$('[data-vt]', dlg), panes = $$('[data-vp]', dlg);
    const setT = k => { tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.vt === k)); panes.forEach(p => { p.hidden = p.dataset.vp !== k; if (!p.hidden) $$('img[data-src]', p).forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); }); }); };
    tabs.forEach(t => t.addEventListener('click', () => setT(t.dataset.vt)));
    let from = null;
    $$('[data-view-open][role=button]').forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }));
    $$('[data-view-open]').forEach(b => b.addEventListener('click', () => { from = b; setT(b.dataset.viewOpen || (matchMedia('(max-width: 760px)').matches ? 'm' : 'd')); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); $('.cv-body', dlg).scrollTop = 0; }));
    $$('[data-view-close]', dlg).forEach(b => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (from) from.focus({ preventScroll: true }); });
  }

  // ---------- turn a model from the catalogue: drag or slider ----------
  $$('[data-rot]').forEach(box => {
    let fr = []; try { fr = JSON.parse(box.dataset.rot); } catch (e) { return; }
    const img = $('img', box), rng = $('input[type=range]', box), hint = $('.rx-hint', box);
    const pre = fr.map(src => { const im = new Image(); im.decoding = 'async'; return im; });
    let loaded = false; const load = () => { if (loaded) return; loaded = true; pre.forEach((im, i) => im.src = fr[i]); };
    const set = (i) => { i = ((i % fr.length) + fr.length) % fr.length; img.src = fr[i]; rng.value = i; };
    rng.addEventListener('input', () => { load(); set(+rng.value); hint && hint.remove(); });
    let x0 = null, i0 = 0;
    const area = $('.rx-img', box);
    area.addEventListener('pointerdown', e => { load(); x0 = e.clientX; i0 = +rng.value; area.setPointerCapture(e.pointerId); hint && hint.remove(); });
    area.addEventListener('pointermove', e => { if (x0 === null) return; const step = area.clientWidth / fr.length / 1.2; set(i0 + Math.round((x0 - e.clientX) / step)); });
    const up = () => { x0 = null; }; area.addEventListener('pointerup', up); area.addEventListener('pointercancel', up);
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); load(); if (!calm) { let k = 0; const t = setInterval(() => { if (x0 !== null || ++k > fr.length) { clearInterval(t); return; } set(k % fr.length); }, 140); } } }), { rootMargin: '200px' }); io.observe(box); }
  });

  $$('[data-try]').forEach(initTry);
})();
