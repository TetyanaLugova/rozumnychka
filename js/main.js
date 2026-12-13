/* Розумничка — логіка лендінгу (без залежностей) */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* =========================================================
     Дані напрямків (джерело — описи від центру)
     schedule: групи рядків; title групи — необов'язковий
     ========================================================= */
  const COURSES = [
    { id: 'early', title: 'Ранній розвиток', age: '1,5–3 роки', bg: '#FCE8F2', img: 'assets/img/early.jpg',
      short: 'Мовлення, моторика, пам’ять і перші математичні уявлення — через гру.',
      program: 'Розвиток мовлення та дрібної моторики; розвиток математичних уявлень, пам’яті та мислення; музична, пальчикова гімнастика; вправи на крупну моторику.',
      duration: '45 хв', group: 'до 5 дітей', from: '250 грн',
      schedule: [{ rows: [['Пн, Ср', '10:00', '1,5–2 роки'], ['Пн, Ср', '11:00', '2–3 роки']] }],
      prices: [['Перше пробне заняття', '250 грн'], ['Абонемент · 8 занять', '2300 грн'], ['Разове відвідування', '400 грн']] },

    { id: 'nursery', title: 'Міні-ясла', age: '1,8–3,5 року', bg: '#FFF1CC', img: 'assets/img/nursery.jpg',
      short: 'Два розвивальні заняття з перервою на перекус — під наглядом педагога, без мами.',
      program: 'Два розвивальні за віком спарені заняття (по 45 хв) з невеликою перервою (15 хв) для перекусу. Перебування під наглядом педагога, без супроводу мами.',
      duration: '1 год 45 хв', group: 'до 5 дітей', from: '300 грн',
      schedule: [{ rows: [['Вт, Чт, Пт', '10:00–11:45']] }],
      prices: [['Перше пробне заняття · 1 год', '300 грн'], ['Перше пробне заняття · 2 год', '400 грн'], ['Абонемент · 24 заняття', '3800 грн'], ['Разове відвідування', '500 грн']] },

    { id: 'minisad', title: 'Міні-сад', age: '3,5–6 років', bg: '#EAF4E1', img: 'assets/img/minisad.jpg',
      short: 'Читання, математика, англійська, лего й прогулянки — 4 години щодня.',
      program: 'Вивчення букв, навчання читанню; розуміння простих математичних понять; лего-конструювання; англійська мова; малювання та творчість; вільна гра та прогулянки на свіжому повітрі.',
      duration: '4 год', group: 'до 7 дітей', from: '400 грн',
      schedule: [{ rows: [['Пн–Пт', '09:30–13:30']] }],
      prices: [['Перший пробний день', '400 грн'], ['Разове відвідування · день', '600 грн'], ['Абонемент · 20 днів', '6800 грн']] },

    { id: 'lego', title: 'LEGO LAND', age: '3,5–5 років', bg: '#FFF1CC', img: 'assets/img/lego.jpg',
      short: 'Будуємо з Lego Duplo, вигадуємо історії та граємо в сюжетні ігри.',
      program: 'На заняттях діти стають будівельниками, архітекторами й творцями: вчаться вибудовувати сюжетно-рольову гру з кубиками та пластинками Lego Duplo. Конструювання розвиває моторику рук, логічне мислення, увагу й посидючість, творчий підхід, математичні навички та орієнтування в просторі, а ще вчить працювати в команді.',
      from: '250 грн',
      prices: [['Перше пробне заняття', '250 грн'], ['Абонемент · 4 заняття', '1300 грн'], ['Разове заняття', '400 грн'], ['Індивідуальне заняття', '400 грн']] },

    { id: 'travel', title: 'Мандрівка навколо світу', age: '4–6 років', bg: '#E3E9F8', img: 'assets/img/about.jpg',
      short: 'Щоразу — нова країна: глобус, мапа, прапори, традиції та творчі завдання.',
      program: 'Діти «подорожують» країнами світу: знайомляться з їхньою природою, тваринами, традиціями та символами, працюють з глобусом, мапою й прапорами та виконують тематичні творчі завдання.',
      from: '250 грн',
      prices: [['Перше пробне заняття', '250 грн'], ['Абонемент · 4 заняття', '1300 грн'], ['Разове заняття', '400 грн'], ['Індивідуальне заняття', '400 грн']] },

    { id: 'drawing', title: 'Малювання', age: '4–6 років', bg: '#FCE8F2', img: 'assets/img/drawing.jpg',
      short: 'Творчі заняття різними техніками для фантазії, моторики та відчуття кольору.',
      program: 'Малювання різними матеріалами й техніками. Творчість розвиває фантазію, дрібну моторику, відчуття кольору та впевненість у власних ідеях.',
      from: '250 грн',
      prices: [['Перше пробне заняття', '250 грн'], ['Абонемент · 4 заняття', '1300 грн'], ['Разове заняття', '400 грн'], ['Індивідуальне заняття', '400 грн']] },

    { id: 'school-prep', title: 'Підготовка до школи', age: '4–6 років', bg: '#E3E9F8', img: 'assets/img/school.jpg',
      short: 'Букви й читання, письмо в зошитах, склад числа та задачі в межах 10.',
      program: 'Вивчення букв, навчання читанню; письмо в зошитах у косу лінію та клітинку; вивчення складу числа, розв’язування задач і прикладів у межах 10.',
      duration: '45 хв', group: 'до 8 дітей', from: '250 грн',
      schedule: [
        { title: 'За два роки до 1 класу (4–5 років)', rows: [['Вт, Чт', '17:00']] },
        { title: 'За рік до 1 класу (5–6 років)', rows: [['Пн, Ср', '17:00'], ['Пн, Ср', '18:00'], ['Вт, Чт', '16:00'], ['Вт, Чт', '18:00']] },
      ],
      prices: [['Перше пробне заняття', '250 грн'], ['Абонемент · 8 занять', '2300 грн'], ['Разове заняття', '400 грн'], ['Індивідуальне заняття', '500 грн']] },

    { id: 'english', title: 'Англійська мова', age: '3–9 років', bg: '#FCE8F2', img: 'assets/img/english.jpg',
      short: 'Лексика, граматика, читання й письмо — для дошкільнят і учнів 1–3 класів.',
      program: 'Вивчення лексики за темами; граматики та відповідних конструкцій; письмо, читання та переклад.',
      duration: '45 хв', group: 'до 8 дітей', from: '250 грн',
      schedule: [
        { title: 'Дошкільнята (3,5–5 років)', rows: [['Вт, Чт', '18:00']] },
        { title: 'За рік до 1 класу (5–6 років)', rows: [['Пн, Ср', '16:00'], ['Вт, Чт', '17:00']] },
        { title: '1 клас', rows: [['Пн, Ср', '15:45'], ['Вт, Чт', '15:00']] },
        { title: '2 клас', rows: [['Вт, Чт', '14:00'], ['Ср, Пт', '14:00']] },
        { title: '3 клас', rows: [['Вт, Пт', '08:50']] },
      ],
      prices: [['Перше пробне заняття', '250 грн'], ['Абонемент · 8 занять', '2300 грн'], ['Разове заняття', '400 грн'], ['Індивідуальне заняття', '500 грн'], ['Парне заняття', '800 грн']] },
    { id: 'gpd', title: 'Група продовженого дня', age: 'молодші школярі', bg: '#EAF4E1', img: 'assets/img/gpd.jpg',
      short: 'Після уроків — домашні завдання під наглядом педагога, відпочинок і спілкування.',
      program: 'Зручно для батьків, які працюють допізна: після шкільного дня дитина перебуває під наглядом педагогів, виконує домашні завдання з їхньою допомогою, відпочиває та спілкується з однолітками.',
      duration: '3 год', from: '400 грн',
      schedule: [{ rows: [['Пн–Пт', '13:00–16:00']] }],
      prices: [['Перший пробний день', '400 грн'], ['Абонемент · 20 днів', '5100 грн'], ['Разове відвідування', '600 грн']] },
  ];
  // Порядок показу: пріоритетні → садочок → творчі додаткові
  const ORDER = ['school-prep', 'english', 'gpd', 'minisad', 'nursery', 'early', 'lego', 'travel', 'drawing'];
  // У WordPress напрямки приходять з адмінки (<script id="courses-data">) уже в потрібному порядку
  const readJSON = (sel) => { try { return JSON.parse(($(sel) || {}).textContent || 'null'); } catch (e) { return null; } };
  const wpCourses = readJSON('#courses-data');
  const allCourses = Array.isArray(wpCourses)
    ? wpCourses
    : ORDER.map((id) => COURSES.find((c) => c.id === id)).filter(Boolean);

  /* =========================================================
     HERO: слова заголовка + сад
     ========================================================= */
  $$('.hero__title .w').forEach((w, i) => w.style.setProperty('--i', i));

  const BRAND = ['#E06BAA', '#253F8C', '#FFC94A', '#F49BC6', '#5B7FD6', '#FFFFFF'];
  const CENTER = { '#E06BAA': '#FFC94A', '#253F8C': '#FFC94A', '#FFC94A': '#E06BAA', '#F49BC6': '#FFFFFF', '#5B7FD6': '#FFFFFF', '#FFFFFF': '#FFC94A' };

  // Голівки квітів (у координатах 0..100, центр 50,50)
  const HEADS = {
    daisy: (c) => {
      let s = '';
      for (let i = 0; i < 8; i++) s += `<ellipse cx="50" cy="26" rx="10" ry="22" fill="${c}" transform="rotate(${i * 45} 50 50)"${c === '#FFFFFF' ? ' stroke="#E6E9F2" stroke-width="2"' : ''}/>`;
      return s + `<circle cx="50" cy="50" r="13" fill="${CENTER[c]}"/>`;
    },
    round: (c) => {
      let s = '';
      for (let i = 0; i < 6; i++) { const a = (i * 60 * Math.PI) / 180; s += `<circle cx="${50 + Math.cos(a) * 20}" cy="${50 + Math.sin(a) * 20}" r="16" fill="${c}"/>`; }
      return s + `<circle cx="50" cy="50" r="12" fill="#fff"/><circle cx="50" cy="50" r="6" fill="${c === '#FFFFFF' ? '#E06BAA' : c}"/>`;
    },
    tulip: (c) => `<path d="M28 34 Q26 76 50 80 Q74 76 72 34 L61 48 L50 26 L39 48 Z" fill="${c === '#FFFFFF' ? '#F49BC6' : c}"/>`,
    star: (c) => {
      let s = '';
      for (let i = 0; i < 5; i++) s += `<path d="M50 50 C40 34 42 16 50 8 C58 16 60 34 50 50Z" fill="${c}" transform="rotate(${i * 72} 50 50)"${c === '#FFFFFF' ? ' stroke="#E6E9F2" stroke-width="2"' : ''}/>`;
      return s + `<circle cx="50" cy="50" r="10" fill="${CENTER[c]}"/>`;
    },
  };
  const HEAD_TYPES = Object.keys(HEADS);

  function flowerSVG(i) {
    const type = HEAD_TYPES[i % HEAD_TYPES.length];
    const color = BRAND[(i * 5 + 1) % BRAND.length];
    const bend = rand(-14, 14);
    const leafY = rand(170, 220);
    const leafSide = i % 2 ? 'r' : 'l';
    const leaf = leafSide === 'r'
      ? `<path class="leaf leaf--r" d="M52 ${leafY} Q74 ${leafY - 26} 92 ${leafY - 18} Q76 ${leafY + 6} 52 ${leafY}Z"/>`
      : `<path class="leaf leaf--l" d="M48 ${leafY} Q26 ${leafY - 26} 8 ${leafY - 18} Q24 ${leafY + 6} 48 ${leafY}Z"/>`;
    return `<svg viewBox="0 0 100 320" preserveAspectRatio="xMidYMax meet">
      <path class="stem" pathLength="1" d="M50 320 C ${50 - bend} 250, ${50 + bend} 150, 50 62"/>
      ${leaf}
      <g class="head"><g class="head__in">${HEADS[type](color)}</g></g>
    </svg>`;
  }

  const garden = $('#garden');
  function buildGarden() {
    const w = innerWidth;
    const count = w < 560 ? 6 : w < 900 ? 8 : w < 1300 ? 11 : 13;
    garden.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'flower';
      // крайні квіти вищі, середні нижчі — щоб не перекривати текст
      const edge = Math.abs(i - (count - 1) / 2) / ((count - 1) / 2);
      el.style.setProperty('--f', (0.5 + edge * 0.45 + rand(-0.06, 0.06)).toFixed(2));
      el.style.setProperty('--d', `${(0.6 + i * 0.12 + rand(0, 0.15)).toFixed(2)}s`);
      el.style.setProperty('--sway', `${rand(2.6, 4.2).toFixed(2)}s`);
      el.style.setProperty('--sd', `${rand(-3, 0).toFixed(2)}s`);
      el.style.setProperty('--amp', `${rand(1.5, 3.5).toFixed(1)}deg`);
      el.innerHTML = `<div class="flower__lean">${flowerSVG(i)}</div>`;
      garden.appendChild(el);
    }
  }
  buildGarden();
  let lastW = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - lastW) > 120) { lastW = innerWidth; buildGarden(); } });

  // Клік / наведення на квітку — голівка крутиться
  function twirl(flower) {
    const h = $('.head__in', flower);
    if (!h || h.classList.contains('is-spin')) return;
    h.classList.add('is-spin');
    h.addEventListener('animationend', () => h.classList.remove('is-spin'), { once: true });
  }
  garden.addEventListener('pointerover', (e) => { const f = e.target.closest('.flower'); if (f) twirl(f); });
  garden.addEventListener('click', (e) => { const f = e.target.closest('.flower'); if (f) twirl(f); });

  // Квіти тягнуться до курсора, небо злегка рухається (паралакс)
  const hero = $('.hero');
  const skyItems = $$('[data-depth]');
  if (finePointer && !reduce) {
    let raf = 0;
    hero.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        skyItems.forEach((el) => { const d = +el.dataset.depth; el.style.translate = `${-nx * d * 2}px ${-ny * d * 2}px`; });
        $$('.flower', garden).forEach((f) => {
          const fr = f.getBoundingClientRect();
          const dx = e.clientX - (fr.left + fr.width / 2);
          const dist = Math.abs(dx);
          const lean = dist < 320 ? Math.sign(dx) * (1 - dist / 320) * 14 : 0;
          f.style.setProperty('--lean', `${lean.toFixed(1)}deg`);
        });
      });
    });
    hero.addEventListener('pointerleave', () => {
      skyItems.forEach((el) => { el.style.translate = ''; });
      $$('.flower', garden).forEach((f) => f.style.setProperty('--lean', '0deg'));
    });
  }

  // Сонце обертається при скролі
  const sun = $('.sun');
  if (sun) addEventListener('scroll', () => { if (scrollY < innerHeight * 1.2) sun.style.rotate = `${scrollY * 0.15}deg`; }, { passive: true });

  /* =========================================================
     Напрямки: таби + картки + модалка
     ========================================================= */
  const SHAPES = [
    (c) => `<span style="left:18%;top:34%;width:72px;height:72px;border-radius:18px;background:${c[0]}"></span>
            <span style="left:44%;top:22%;width:64px;height:64px;border-radius:50%;background:${c[1]}"></span>
            <span style="right:12%;top:12%;width:74px;height:74px;border-radius:50%;background:#fff;opacity:.85"></span>`,
    (c) => `<span style="left:20%;top:30%;width:84px;height:84px;border-radius:50%;background:${c[1]}"></span>
            <span style="left:46%;top:44%;width:80px;height:56px;border-radius:16px;background:${c[0]}"></span>
            <span style="right:14%;top:14%;width:70px;height:70px;border-radius:50%;background:#fff;opacity:.85"></span>`,
    (c) => `<span style="left:22%;top:30%;width:0;height:0;border-left:46px solid transparent;border-right:46px solid transparent;border-bottom:80px solid ${c[0]}"></span>
            <span style="left:52%;top:40%;width:62px;height:62px;border-radius:50%;background:${c[1]}"></span>
            <span style="right:12%;top:12%;width:66px;height:66px;border-radius:50%;background:#fff;opacity:.85"></span>`,
  ];
  const PALETTE = [['#6AAA45', '#E06BAA'], ['#FFC94A', '#253F8C'], ['#E06BAA', '#6AAA45']];

  const cardsEl = $('#cards') || document.createElement('div');
  const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function renderCards() {
    cardsEl.innerHTML = allCourses.map((c, i) => `
      <button class="card reveal" data-course="${esc(c.id)}" aria-haspopup="dialog" style="--i:${i}">
        <div class="card__art" style="--c:${esc(c.bg || '#E3E9F8')}" aria-hidden="true">${c.img
          ? `<img src="${esc(c.img)}" alt="" loading="lazy" decoding="async">`
          : SHAPES[i % 3](PALETTE[i % 3])}${c.age ? `<span class="card__badge">${esc(c.age)}</span>` : ''}</div>
        <div class="card__body">
          <h3>${esc(c.title)}</h3>
          <p class="card__desc">${esc(c.short)}</p>
          ${c.duration || c.group ? `<ul class="card__meta">
            ${c.duration ? `<li><svg class="ic"><use href="#i-clock"/></svg>${esc(c.duration)}</li>` : ''}
            ${c.group ? `<li><svg class="ic"><use href="#i-users"/></svg>${esc(c.group)}</li>` : ''}
          </ul>` : ''}
          <span class="card__more"><span>${c.from ? `Пробне — <b>${esc(c.from)}</b>` : ''}</span><span class="card__link">Детальніше <svg class="ic"><use href="#i-up"/></svg></span></span>
        </div>
      </button>`).join('');
  }
  renderCards();

  // Мобільна «колода»: кожна наступна картка наїжджає на попередню.
  // Над верхньою видно лише 2 краї попередніх; глибші плавно зникають.
  const deckMq = matchMedia('(max-width: 560px)');
  let deckRaf = 0;
  const updateDeck = () => {
    deckRaf = 0;
    const cards = $$('.card', cardsEl);
    const on = deckMq.matches && !reduce;
    const rects = on ? cards.map((c) => c.getBoundingClientRect()) : [];
    cards.forEach((c, k) => {
      let depth = 0;
      if (on) {
        for (let j = k + 1; j < cards.length; j++) {
          depth += Math.min(1, Math.max(0, (rects[k].bottom - rects[j].top) / rects[k].height));
        }
        depth = Math.min(depth, 3);
      }
      c.style.setProperty('--d', depth.toFixed(3));
      c.style.setProperty('--s', (1 - Math.min(depth, 2) * 0.04).toFixed(3));
      c.style.setProperty('--b', (1 - Math.min(depth, 2) * 0.03).toFixed(3));
      c.style.setProperty('--o', Math.max(0, Math.min(1, 3 - depth)).toFixed(3));
    });
  };
  const queueDeck = () => { if (!deckRaf) deckRaf = requestAnimationFrame(updateDeck); };
  addEventListener('scroll', queueDeck, { passive: true });
  addEventListener('resize', queueDeck);
  deckMq.addEventListener('change', queueDeck);
  queueDeck();

  let lastFocus = null;
  function openModal(modal) {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    setTimeout(() => $('.modal__close', modal).focus(), 50);
  }
  function closeModal(modal, restoreFocus = true) {
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (restoreFocus && lastFocus) lastFocus.focus();
  }
  const courseModal = $('#course-modal');
  courseModal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(courseModal); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !courseModal.hidden) closeModal(courseModal); });

  let currentCourse = null;
  cardsEl.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card || !card.dataset.course) return;
    const c = allCourses.find((x) => x.id === card.dataset.course);
    currentCourse = c;
    $('#cm-head').style.background = c.bg || '';
    $('#cm-title').textContent = c.title;
    $('#cm-age-sub').textContent = !c.age ? '' : /\d/.test(c.age) ? `Для дітей ${c.age}` : `Для дітей: ${c.age}`;
    $('#cm-desc').textContent = c.program;
    $('#cm-duration').textContent = c.duration || '';
    $('#cm-group').textContent = c.group || '';
    $('#cm-duration').parentElement.hidden = !c.duration;
    $('#cm-group').parentElement.hidden = !c.group;
    $('.facts', courseModal).hidden = !c.duration && !c.group;
    $('#cm-schedule').innerHTML = !(c.schedule && c.schedule.length) ? '<p class="sched__none">Розклад уточнюйте в адміністратора — підберемо зручний час.</p>' : c.schedule.map((g) => `
      ${g.title ? `<p class="sched__title">${esc(g.title)}</p>` : ''}
      <ul class="sched__rows">${(g.rows || []).map(([d, t, note]) => `<li><b>${esc(d)}</b><span>${esc(t)}</span>${note ? `<small>${esc(note)}</small>` : ''}</li>`).join('')}</ul>`).join('');
    const hasPrices = !!(c.prices && c.prices.length);
    $('#cm-price').hidden = !hasPrices;
    $('#cm-price').previousElementSibling.hidden = !hasPrices;
    $('#cm-price').innerHTML = (c.prices || []).map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('');
    openModal(courseModal);
  });

  /* =========================================================
     Слайдер «Простір»: дублюємо стрічку для безшовного циклу
     ========================================================= */
  const track = $('.slider__track');
  if (track && !reduce) {
    [...track.children].forEach((li) => {
      const clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    track.style.setProperty('--dur', `${track.children.length / 2 * 5}s`);
  }

  /* =========================================================
     Карусель відгуків: безкінечна (зациклена), кнопки, крапки, автопрокрутка.
     Відгуки дублюються до і після оригіналів; коли стрічка доїжджає до копії,
     вона непомітно перестрибує на такий самий оригінал.
     ========================================================= */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.carousel__track', root);
    const originals = [...track.children];
    const n = originals.length;
    const dotsEl = $('.carousel__dots', root);
    if (n < 2) return;

    const clone = (el) => { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('is-clone'); return c; };
    originals.slice().reverse().forEach((el) => track.prepend(clone(el)));
    originals.forEach((el) => track.append(clone(el)));
    const all = [...track.children]; // [копії n] [оригінали n] [копії n]

    const step = () => {
      const d = all[1].offsetLeft - all[0].offsetLeft;
      return d > 0 ? d : (track.clientWidth || 1);
    };
    const pos = () => Math.round(track.scrollLeft / step()) || 0;      // індекс у всій стрічці
    const real = () => ((pos() - n) % n + n) % n;                        // індекс відгуку 0..n-1

    const jump = (i) => {                                                // миттєво, без анімації
      track.style.scrollBehavior = 'auto';
      track.style.scrollSnapType = 'none';
      track.scrollLeft = i * step();
      track.offsetLeft; // примусовий reflow
      track.style.scrollSnapType = '';
      track.style.scrollBehavior = '';
    };
    const go = (i) => track.scrollTo({ left: i * step(), behavior: reduce ? 'auto' : 'smooth' });

    // Коли прокрутка зупинилась у зоні копій — повертаємось у середину (оригінали)
    const normalize = () => {
      const p = pos();
      if (p < n) jump(p + n);
      else if (p >= 2 * n) jump(p - n);
    };

    dotsEl.innerHTML = originals.map(() => '<span></span>').join('');
    const updateDots = () => { const i = real(); [...dotsEl.children].forEach((d, k) => d.classList.toggle('is-active', k === i)); };

    let idle = 0, raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf); raf = requestAnimationFrame(updateDots);
      clearTimeout(idle); idle = setTimeout(normalize, 140);
    }, { passive: true });

    const move = (dir) => { normalize(); go(pos() + dir); };
    $$('.carousel__btn', root).forEach((b) => b.addEventListener('click', () => { move(Number(b.dataset.dir)); restart(); }));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); restart(); }
    });

    const init = () => { jump(n + real()); updateDots(); };
    jump(n);
    addEventListener('load', init);
    addEventListener('resize', init);
    updateDots();

    // Автопрокрутка кожні 6 с; пауза при наведенні, фокусі та дотику
    let timer = 0, paused = false;
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!paused && !document.hidden) move(1); }, 6000); };
    root.addEventListener('mouseenter', () => { paused = true; });
    root.addEventListener('mouseleave', () => { paused = false; });
    root.addEventListener('focusin', () => { paused = true; });
    root.addEventListener('focusout', () => { paused = false; });
    track.addEventListener('touchstart', () => { paused = true; restart(); }, { passive: true });
    track.addEventListener('touchend', () => { setTimeout(() => { paused = false; }, 4000); }, { passive: true });
    restart();
  });

  /* =========================================================
     Форма запису
     ========================================================= */
  const form = $('#signup-form');
  const select = $('#course-select');
  select.insertAdjacentHTML('beforeend', allCourses.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join(''));

  /* =========================================================
     Анонс майстер-класу (дані з #promo-data, у WP — з адмінки)
     ========================================================= */
  (() => {
    const box = $('#promo');
    let data = null;
    try { data = JSON.parse(($('#promo-data') || {}).textContent || 'null'); } catch (e) { data = null; }
    if (!box || !data || !data.title) return;
    if (data.ends && new Date(data.ends) < new Date()) return;

    const KEY = `rz-promo-min:${data.id || data.title}`;
    const store = {
      // sessionStorage: згорнуте вікно пам'ятається лише до закриття вкладки,
      // при новому заході на сайт анонс знову відкритий
      get: () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } },
      set: (v) => { try { v ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch (e) { /* ігноруємо */ } },
    };

    box.innerHTML = `
      <div class="promo__card" role="dialog" aria-labelledby="promo-title">
        <button class="promo__close" type="button" aria-label="Згорнути анонс">✕</button>
        ${data.image ? `<div class="promo__img"${data.imagePosition ? ` style="--pos:${esc(data.imagePosition)}"` : ''}><img src="${esc(data.image)}" alt="" loading="lazy" decoding="async"></div>` : ''}
        <div class="promo__body">
          <span class="promo__tag">✨ Майстер-клас${data.date ? ` · ${esc(data.date)}` : ''}</span>
          <h3 id="promo-title">${esc(data.title)}</h3>
          ${data.description ? `<p>${esc(data.description)}</p>` : ''}
          <div class="promo__foot">
            ${data.price ? `<b class="promo__price">${esc(data.price)}</b>` : ''}
            <button class="btn btn--pink promo__btn" type="button">Записатися <svg class="ic"><use href="#i-arrow"/></svg></button>
          </div>
        </div>
      </div>
      <button class="promo__pill" type="button" aria-label="Відкрити анонс: ${esc(data.title)}">
        <span class="promo__pill-dot" aria-hidden="true"></span>🎨 Майстер-клас
      </button>`;

    const setMin = (min) => { box.classList.toggle('is-min', min); store.set(min); };
    $('.promo__close', box).addEventListener('click', () => setMin(true));
    $('.promo__pill', box).addEventListener('click', () => setMin(false));

    // «Записатися»: додаємо подію в список напрямків форми й переходимо до форми
    $('.promo__btn', box).addEventListener('click', () => {
      const val = `promo:${data.id || 'event'}`;
      if (!select.querySelector(`option[value="${CSS.escape(val)}"]`)) {
        select.insertAdjacentHTML('afterbegin', `<option value="${esc(val)}">Майстер-клас: ${esc(data.title)}</option>`);
      }
      form.hidden = false; $('.form-success').hidden = true;
      select.value = val;
      setMin(true);
      $('#signup').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700);
    });

    box.classList.toggle('is-min', store.get());
    setTimeout(() => { box.hidden = false; requestAnimationFrame(() => box.classList.add('is-in')); }, reduce ? 0 : 2500);
  })();

  const cardsCta = $('#cards-cta');
  if (cardsCta) cardsCta.addEventListener('click', () => {
    form.hidden = false; $('.form-success').hidden = true;
    select.value = '';
  });

  $('#cm-signup').addEventListener('click', () => {
    closeModal(courseModal, false);
    form.hidden = false; $('.form-success').hidden = true;
    select.value = currentCourse ? currentCourse.id : '';
    $('#signup').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700);
  });

  // Маска телефону: +38 (0XX) XXX-XX-XX
  const phone = form.elements.phone;
  phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+38 (0'; });
  phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '');
    if (d.startsWith('38')) d = d.slice(2);
    if (d && d[0] !== '0') d = '0' + d;
    d = d.slice(0, 10);
    let out = '+38 (' + d.slice(0, 3);
    if (d.length >= 3) out += ') ' + d.slice(3, 6);
    if (d.length >= 6) out += '-' + d.slice(6, 8);
    if (d.length >= 8) out += '-' + d.slice(8, 10);
    phone.value = out;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    const checks = [
      [form.elements.name, (v) => v.trim().length >= 2],
      [phone, (v) => v.replace(/\D/g, '').length === 12],
      [form.elements.agree, (_, el) => el.checked],
    ];
    checks.forEach(([el, test]) => {
      const bad = !test(el.value, el);
      const target = el.type === 'checkbox' ? el.closest('label') : el;
      target.classList.remove('is-invalid');
      void target.offsetWidth; // перезапуск анімації shake
      target.classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) return;

    const btn = $('.btn--send', form);
    if (btn.disabled) return;
    btn.classList.add('is-sending');
    btn.disabled = true;
    const errEl = $('.form__error', form);
    if (errEl) errEl.hidden = true;

    const done = () => {
      form.hidden = true;
      $('.form-success').hidden = false;
      const r = $('.form-card').getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + 80);
    };
    const finish = () => { btn.classList.remove('is-sending'); btn.disabled = false; };

    // У WordPress форма має data-endpoint (admin-ajax) — заявка йде на сервер, звідти в Telegram.
    // Без endpoint (статична демо-версія) — лише показуємо «Дякуємо».
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { setTimeout(() => { finish(); done(); }, reduce ? 0 : 700); return; }

    const fd = new FormData(form);
    const opt = select.selectedOptions[0];
    fd.append('course_title', opt && opt.value ? opt.textContent.trim() : '');
    const minDelay = new Promise((r) => setTimeout(r, reduce ? 0 : 700));
    fetch(endpoint, { method: 'POST', body: fd, credentials: 'same-origin' })
      .then((r) => r.json().catch(() => ({})))
      .then((res) => minDelay.then(() => {
        finish();
        if (res && res.success) { done(); return; }
        const msg = (res && res.data && res.data.message) || 'Не вдалося надіслати заявку. Спробуйте ще раз або напишіть нам у Viber / Telegram.';
        if (errEl) { errEl.textContent = msg; errEl.hidden = false; } else alert(msg);
      }))
      .catch(() => minDelay.then(() => {
        finish();
        const msg = 'Немає зв’язку із сервером. Перевірте інтернет і спробуйте ще раз.';
        if (errEl) { errEl.textContent = msg; errEl.hidden = false; } else alert(msg);
      }));
  });
  $('#form-again').addEventListener('click', () => {
    form.reset(); form.hidden = false; $('.form-success').hidden = true;
  });

  /* ---------- Конфеті (canvas, без бібліотек) ---------- */
  const cvs = $('#confetti');
  const ctx = cvs.getContext('2d');
  function confetti(x, y) {
    if (reduce) return;
    const dpr = devicePixelRatio || 1;
    cvs.width = innerWidth * dpr; cvs.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const colors = ['#6AAA45', '#253F8C', '#E06BAA', '#FFC94A', '#5B7FD6'];
    const parts = Array.from({ length: 140 }, () => ({
      x, y, vx: rand(-9, 9), vy: rand(-15, -4), g: 0.38, s: rand(6, 11), r: rand(0, 6.28), vr: rand(-.3, .3),
      c: colors[(Math.random() * colors.length) | 0], shape: Math.random() < .5 ? 'rect' : 'circle', life: 0,
    }));
    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += p.g; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.shape === 'rect') ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        else { ctx.beginPath(); ctx.arc(0, 0, p.s / 2.4, 0, 6.28); ctx.fill(); }
        ctx.restore();
      });
      if (++frame < 170) requestAnimationFrame(tick);
      else { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cvs.width, cvs.height); }
    })();
  }

  /* =========================================================
     Мікро-взаємодії: magnetic-кнопки, 3D-нахил карток
     ========================================================= */
  if (finePointer && !reduce) {
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = `translate(${x}px, ${y - 2}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest('.tilt, .card:not(.card--cta)');
      $$('.is-tilting').forEach((t) => { if (t !== el) { t.classList.remove('is-tilting'); t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); } });
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add('is-tilting');
      el.style.setProperty('--ry', `${(px * 10).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-py * 10).toFixed(2)}deg`);
    }, { passive: true });
  }

  /* =========================================================
     Меню, хедер, активний пункт
     ========================================================= */
  const burger = $('#burger');
  const nav = $('#nav');
  const closeMenu = () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('is-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', closeMenu));

  const header = $('#header');
  const navLinks = $$('.nav a[href^="#"]:not(.btn)');
  const spyIds = ['about', 'directions', 'team', 'reviews', 'contacts'];
  function onScroll() {
    header.classList.toggle('is-scrolled', scrollY > 20);
    const y = scrollY + innerHeight * 0.4;
    let current = '';
    spyIds.forEach((id) => { const s = document.getElementById(id); if (s && s.offsetTop <= y) current = id; });
    const su = $('#signup'), ct = $('#contacts');
    if (su && ct && su.offsetTop <= y && ct.offsetTop > y) current = '';
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${current}`));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* =========================================================
     Reveal + лічильники
     ========================================================= */
  function countUp(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const siblings = $$(':scope > .reveal', el.parentElement);
      el.style.transitionDelay = `${Math.min(Math.max(siblings.indexOf(el), 0), 4) * 90}ms`;
      el.classList.add('is-visible');
      setTimeout(() => { el.style.transitionDelay = ''; }, 1400); // щоб не гальмувати hover-ефекти
      const num = $('[data-count]', el);
      if (num) countUp(num);
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach((el) => io.observe(el));

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
