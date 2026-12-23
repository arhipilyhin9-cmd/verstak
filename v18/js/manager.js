/* Верстак: демонстрация модуля "Менеджер в сообщениях" для цветочного магазина.
   Готовый сценарий без ИИ и без отправки данных. Цены и фото из обезличенного каталога. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('[data-mgr]'), src = $('#mgr-data');
  if (!app || !src) return;
  let D; try { D = JSON.parse(src.textContent); } catch (e) { return; }
  const ROOT = src.dataset.root || '';
  const root = app.closest('.mgr');
  const calm = () => document.documentElement.classList.contains('calm');
  const feed = $('[data-mfeed]', app), owner = $('[data-mowner]', app), year = $('[data-myear]', app), quick = $('[data-mquick]', app);
  const clock = $('[data-mclock]', app), nm = $('[data-mname]', app), stat = $('[data-mstat]', app);
  const steps = $$('[data-mstep]', root);
  const ITEMS = D.items;
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
  const rub = n => fmt(n) + '\u00a0₽';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/(\d) (\d)/g, '$1\u00a0$2').replace(/ ₽/g, '\u00a0₽').replace(/№ /g, '№\u00a0');
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  const NUM = ['', 'один', 'два', 'три'];

  let run = 0, S = null, fast = false, phase = 'eve', minute = 21 * 60 + 40;
  const wait = ms => new Promise(res => setTimeout(res, fast || calm() ? 0 : ms));
  const tstr = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const scroll = () => feed.scrollTo({ top: feed.scrollHeight, behavior: fast || calm() ? 'auto' : 'smooth' });
  const scrollActive = () => requestAnimationFrame(() => { const el = phase === 'morn' ? owner : phase === 'year' ? year : feed; el.scrollTo({ top: el.scrollHeight, behavior: calm() ? 'auto' : 'smooth' }); });
  const deliv = it => it.price >= D.delivery.freeFrom ? 0 : D.delivery.price;

  function add(cls, html) {
    const el = document.createElement('div'); el.className = 'mg ' + cls; el.innerHTML = html;
    feed.appendChild(el); scroll(); return el;
  }
  function me(html) { minute += 1; return add('me', `<div class="mgb">${html}</div><time>${tstr(minute)}</time>`); }
  async function bot(text, id, extra = '') {
    if (id !== run) return null;
    if (!fast && !calm()) { const ty = add('bot typing', '<div class="mgb"><i></i><i></i><i></i></div>'); await wait(Math.min(500, 300 + text.length * 2)); ty.remove(); }
    if (id !== run) return null;
    minute += 1;
    return add('bot', `<div class="mgb">${esc(text).replace(/\n/g, '<br>')}${extra}</div><time>${tstr(minute)}</time>`);
  }
  // quick replies: resolves with the picked option
  function ask(opts, id, auto = 0) {
    quick.innerHTML = opts.map((o, i) => `<button type="button" class="${o.main ? 'mq-main' : ''}" data-q="${i}">${esc(o.label)}</button>`).join('');
    quick.hidden = false; if (!fast) scrollActive();
    return new Promise(res => {
      if (fast) { quick.innerHTML = ''; return res(opts[auto]); }
      $$('button', quick).forEach(b => b.addEventListener('click', () => { if (id !== run) return; quick.innerHTML = ''; res(opts[+b.dataset.q]); }));
    });
  }
  function options(limit) { return ITEMS.filter(x => x.price <= limit).sort((a, b) => b.price - a.price).slice(0, 3); }
  async function cards(list, id) {
    const el = add('bot cards', `<div class="mgc">${list.map(x => `<button type="button" data-no="${x.no}"><span class="mgc-im"><img src="${ROOT}${x.img}" width="360" height="480" alt="" loading="lazy"></span><b>${esc(x.title)}</b><span class="mgc-p">№ ${x.no}, ${rub(x.price)}</span><em>Выбрать</em></button>`).join('')}</div>`);
    return new Promise(res => {
      const pick = b => { if (id !== run || S.item) return; S.item = ITEMS.find(x => x.no === +b.dataset.no); b.classList.add('on'); $$('button', el).forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', x === b); }); res(); };
      if (fast) return pick($('button', el));
      $$('button', el).forEach(b => b.addEventListener('click', () => pick(b)));
    });
  }

  function setPhase(p) {
    phase = p; app.dataset.phase = p;
    steps.forEach((b, i) => { const k = ['eve', 'morn', 'year'][i]; b.setAttribute('aria-current', k === p ? 'step' : 'false'); });
    feed.hidden = p !== 'eve'; owner.hidden = p !== 'morn'; year.hidden = p !== 'year';
    nm.textContent = p === 'morn' ? 'Заявки магазина' : 'Цветочный магазин';
    stat.textContent = p === 'eve' ? 'Магазин закрыт. Отвечает менеджер' : p === 'morn' ? 'Это видит только флорист' : 'Отвечает менеджер';
    if (p !== 'morn') clock.textContent = p === 'year' ? 'Через год' : tstr(minute);
  }

  function intro() {
    run++; S = null; fast = false; minute = 21 * 60 + 40; quick.innerHTML = '';
    setPhase('eve'); steps.forEach(b => b.classList.remove('done'));
    feed.innerHTML = `<p class="mday">Сегодня, 21:40</p><p class="mhint">Выберите, что напишет покупатель</p><div class="mpicks">${D.scenarios.map((s, i) => `<button type="button" data-sc="${i}">${esc(s.chip || s.user)}</button>`).join('')}</div>`;
    $$('[data-sc]', feed).forEach(b => b.addEventListener('click', () => chat(D.scenarios[+b.dataset.sc])));
    fit();
  }
  // крупный шрифт в системе: панель растёт, чтобы первые фразы помещались целиком
  function fit() { const over = feed.scrollHeight - feed.clientHeight; if (over > 2) app.style.minHeight = app.offsetHeight + over + 'px'; }
  addEventListener('resize', () => { if (S === null) { app.style.minHeight = ''; fit(); } });

  async function chat(sc, quickly = false) {
    const id = ++run; fast = quickly;
    S = { sc, item: null, card: null, withDel: true, done: false, conf: null, remind: null };
    minute = 21 * 60 + 40; setPhase('eve');
    feed.innerHTML = `<p class="mday">Сегодня, 21:40</p>`;
    me(esc(sc.user)); await wait(250);
    await bot(sc.greet, id);
    const a = await ask([{ label: 'Вместе с доставкой', v: true }, { label: 'Только на букет', v: false }], id); if (id !== run) return;
    S.withDel = a.v; me(esc(a.label));
    const limit = a.v ? sc.budget - D.delivery.price : sc.budget, list = options(limit), n = list.length;
    const head = a.v ? `Доставка по городу стоит ${rub(D.delivery.price)}. Тогда на букет остаётся ${rub(limit)}.` : `Тогда смотрю букеты до ${rub(limit)}. Доставка по городу ${rub(D.delivery.price)} добавится отдельно.`;
    await bot(n >= 3 ? `${head} Вот три варианта по этой сумме:` : `${head} Под эту сумму ${n === 1 ? 'подходит один букет' : 'подходят ' + NUM[n] + ' ' + plural(n, 'букет', 'букета', 'букетов')}:`, id); if (id !== run) return;
    await cards(list, id); if (id !== run) return;
    await wait(200); me(`Беру букет №&nbsp;${S.item.no}`);
    let ci = 0;
    for (;;) {
      await bot(`Записал. Хотите добавить несколько слов ${sc.forWhom}? Можно так:\n"${sc.cards[ci]}"`, id); if (id !== run) return;
      const c = await ask([{ label: 'Оставить этот текст', v: 'keep' }, { label: 'Другой вариант', v: 'next' }, { label: 'Без открытки', v: 'none' }], id); if (id !== run) return;
      me(esc(c.label));
      if (c.v === 'next') { ci = (ci + 1) % sc.cards.length; continue; }
      S.card = c.v === 'keep' ? sc.cards[ci] : null; break;
    }
    await bot('Подскажите, куда доставить букет и по какому номеру курьер сможет связаться с получателем.', id); if (id !== run) return;
    await ask([{ label: 'Подставить данные для примера' }], id); if (id !== run) return;
    me(`<dl class="mdata"><dt>Получатель</dt><dd>${esc(sc.recipient)}</dd><dt>Адрес</dt><dd>адрес для примера</dd><dt>Телефон</dt><dd>+7 (•••) •••-••-••</dd><dt>Когда</dt><dd>${esc(sc.whenEve)}</dd></dl>`);
    const it = S.item, dv = deliv(it);
    await bot(`Всё записал. Итого ${rub(it.price + dv)}: букет ${rub(it.price)} и доставка ${dv ? rub(dv) : 'бесплатно'}. Утром флорист проверит наличие цветов и время доставки. После подтверждения пришлю ссылку на оплату.`, id); if (id !== run) return;
    S.done = true; S.min = minute; steps[0].classList.add('done');
    if (quickly) return;
    endChat(id);
  }
  function endChat(id) {
    quick.innerHTML = `<button type="button" class="mq-main" data-go="morn">Посмотреть, что увидит флорист утром</button><button type="button" data-go="again">Другой покупатель</button>`;
    quick.hidden = false; scrollActive();
    $('[data-go=morn]', quick).addEventListener('click', () => { if (id === run) morning(); });
    $('[data-go=again]', quick).addEventListener('click', intro);
  }

  function ownerHTML() {
    const { sc, item: it } = S, dv = deliv(it);
    return `<div class="mo-head"><b>Новая заявка за ночь</b><span class="mo-st" data-mst>Ожидает подтверждения</span></div>
<div class="mo-item"><span class="mo-im"><img src="${ROOT}${it.img}" width="360" height="480" alt="${esc(it.title)}"></span><div><small>№ ${it.no}</small><b>${esc(it.title)}</b><span>${rub(it.price)} по каталогу</span></div></div>
<dl class="mo-dl"><dt>Повод</dt><dd>${esc(sc.occ)}</dd><dt>Когда</dt><dd>${esc(sc.whenMorning)}</dd><dt>Открытка</dt><dd>${S.card ? '"' + esc(S.card) + '"' : 'без открытки'}</dd><dt>Доставка</dt><dd>${dv ? rub(dv) : 'бесплатно'}</dd><dt>Покупатель</dt><dd>${esc(sc.buyer)}</dd><dt>Получатель</dt><dd>данные для примера</dd><dt class="mo-sum">Итого</dt><dd class="mo-sum">${rub(it.price + dv)}</dd></dl>
<div class="mo-res" data-mres hidden></div>`;
  }
  async function morning() {
    if (!S || !S.done) { await chat(S ? S.sc : D.scenarios[0], true); fast = false; }
    const id = ++run;
    const from = $('.mgc button.on img', feed), r0 = from && !feed.hidden ? from.getBoundingClientRect() : null;
    const box = feed.getBoundingClientRect();
    quick.innerHTML = '';
    // time-lapse 21:4x -> 09:00
    app.classList.add('lapse');
    const end = 33 * 60, start = minute;
    if (!calm()) {
      const t0 = performance.now(), dur = 900;
      await new Promise(res => { const f = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); clock.textContent = tstr(Math.round((start + (end - start) * e) / 5) * 5); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
    }
    if (id !== run) return;
    clock.textContent = '09:00'; minute = end;
    owner.innerHTML = ownerHTML(); setPhase('morn'); app.classList.remove('lapse');
    const to = $('.mo-im img', owner);
    if (r0 && to && !calm() && r0.bottom > box.top && r0.top < box.bottom && to.animate) {
      const r1 = to.getBoundingClientRect();
      to.animate([{ transform: `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${r0.width / r1.width},${r0.height / r1.height})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.15,1)' });
      $$('.mo-head,.mo-dl', owner).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 260 + i * 90, easing: 'ease-out', fill: 'backwards' }));
    }
    const res = $('[data-mres]', owner), st = $('[data-mst]', owner);
    quick.innerHTML = '<button type="button" class="mq-main" data-mx="ok">Подтвердить заказ</button><button type="button" data-mx="ask">Уточнить детали</button>'; quick.hidden = false;
    $$('[data-mx]', quick).forEach(b => b.addEventListener('click', () => {
      if (id !== run) return;
      const ok = b.dataset.mx === 'ok'; S.conf = ok ? 'ok' : 'ask';
      st.textContent = ok ? 'Подтверждено' : 'Уточняем у покупателя'; st.classList.add(ok ? 'ok' : 'wait');
      res.innerHTML = ok ? `<p>Менеджер отправит покупателю ссылку на оплату, а после сборки фото букета.</p>` : `<p class="mo-k">Менеджер напишет покупателю:</p><div class="mo-q">${esc(S.sc.clarify)}</div><p>Ответ покупателя придёт вам сюда же.</p>`;
      res.hidden = false; steps[1].classList.add('done'); scrollActive();
      quick.innerHTML = '<button type="button" class="mq-main" data-go="year">Что будет после доставки?</button>'; quick.hidden = false;
      $('[data-go=year]', quick).addEventListener('click', yearView);
      if (!calm() && res.animate) res.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'ease-out' });
    }));
  }

  async function yearView() {
    if (!S || !S.done) { await chat(S ? S.sc : D.scenarios[0], true); fast = false; }
    const id = ++run; quick.innerHTML = '';
    setPhase('year');
    const sc = S.sc;
    year.innerHTML = `<p class="mday">После доставки</p>`;
    const say = (cls, html) => { const el = document.createElement('div'); el.className = 'mg ' + cls; el.innerHTML = html; year.appendChild(el); year.scrollTo({ top: year.scrollHeight, behavior: calm() ? 'auto' : 'smooth' }); return el; };
    if (!calm()) { const ty = say('bot typing', '<div class="mgb"><i></i><i></i><i></i></div>'); await wait(400); ty.remove(); }
    if (id !== run) return;
    say('bot', `<div class="mgb">${esc(sc.remindQ)}</div>`);
    const a = await ask([{ label: 'Да, напомнить', v: true }, { label: 'Не нужно', v: false }], id); if (id !== run) return;
    S.remind = a.v; say('me', `<div class="mgb">${esc(a.label)}</div>`);
    if (!a.v) {
      say('bot', `<div class="mgb">Хорошо, без напоминаний.</div>`);
      say('sys', `<p>Без согласия покупателя менеджер не пишет ему первым.</p>`);
    } else {
      say('bot', `<div class="mgb">Напоминание сохранено.</div>`);
      await wait(500); if (id !== run) return;
      const cal = say('cal', `<div class="mcal"><b>Через год</b><span>${esc(sc.remindAt)}</span></div>`);
      if (!calm() && cal.animate) cal.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.15,1)' });
      await wait(650); if (id !== run) return;
      if (!calm()) { const ty = say('bot typing', '<div class="mgb"><i></i><i></i><i></i></div>'); await wait(450); ty.remove(); }
      if (id !== run) return;
      say('bot', `<div class="mgb">${esc(sc.remindMsg.replace('{title}', S.item.title))}</div>`);
    }
    steps[2].classList.add('done');
    quick.innerHTML = `<a class="mq-main" href="#svyaz" data-setmsg="${esc(D.ctaMsg)}">${esc(D.cta)}</a><button type="button" data-go="again">Другой покупатель</button>`;
    quick.hidden = false; scrollActive();
    $('[data-go=again]', quick).addEventListener('click', intro);
  }

  steps.forEach((b, i) => b.addEventListener('click', () => {
    if (i === 0) { if (S && S.done) { run++; minute = S.min; setPhase('eve'); endChat(run); scroll(); } else if (!S) intro(); else setPhase('eve'); }
    else if (i === 1) morning();
    else yearView();
  }));
  intro();
})();
