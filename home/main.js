/* Портфолио Екатерины Величко: цены, контакты, меню, анимации */

/* КОНТАКТЫ. Впиши сюда свои данные — они появятся на всём сайте.
   Пока поле пустое, кнопки ведут к блоку контактов, а в списке написано «скоро». */
const CONTACTS = {
  telegram: 'katunnch', // ник без @
  email: 'katerinanevelichka@yandex.ru', // почта
};

/* УСЛУГИ И ЦЕНЫ. main: true — выделенная чёрным строка. */
const SERVICES = [
  { name: 'Лендинг под ключ', what: 'Дизайн, вёрстка, телефон и планшет, публикация', term: '7–14 дней', cost: 'от 12 000 ₽' },
  { name: 'Сайт-визитка', what: 'Одна страница: о вас, услуги, контакты', term: '5–7 дней', cost: 'от 6 000 ₽' },
  { name: 'Магазин или многостраничный сайт', what: 'Каталог, карточки, корзина, несколько разделов', term: '3–5 недель', cost: 'от 25 000 ₽' },
  { name: 'Дизайн в Figma', what: 'Макет без вёрстки, для вашего разработчика', term: '5–7 дней', cost: 'от 6 000 ₽' },
  { name: 'Редизайн сайта', what: 'Новый вид и понятная структура старого сайта', term: 'от 7 дней', cost: 'от 10 000 ₽' },
  { name: 'Афиша, баннер, обложка', what: 'Для соцсетей, печати или сайта', term: '1–3 дня', cost: 'от 1 500 ₽' },
  { name: 'Оформление соцсетей', what: 'Аватар, обложка, шаблоны постов', term: '2–4 дня', cost: 'от 2 500 ₽' },
  { name: 'Публикация и домен', what: 'Выложу сайт в интернет и подключу адрес. Домен оплачиваете отдельно', term: '1 день', cost: 'от 1 500 ₽' },
];

/* Неразрывный пробел после коротких слов и внутри чисел, чтобы предлоги не висели в конце строки */
const nb = (s) => s
  .replace(/(^|[\s(«])([а-яёА-ЯЁ]{1,2}|от|до|по|за|на|из|без)\s/g, '$1$2 ')
  .replace(/(\d)\s(\d{3})/g, '$1 $2')
  .replace(/\s₽/g, ' ₽')
  .replace(/(\d)\s(дн|дня|день|недел)/g, '$1 $2');

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function renderPrices() {
  const list = document.querySelector('.prices');
  if (!list) return;
  list.innerHTML = SERVICES.map((s) => `
    <li class="price${s.main ? ' price--main' : ''}">
      <h3 class="price__name cond">${esc(nb(s.name))}</h3>
      <p class="price__what">${esc(nb(s.what))}</p>
      <p class="price__term">${esc(nb(s.term))}</p>
      <p class="price__cost" data-term="${esc(nb(s.term))}">${esc(nb(s.cost))}</p>
    </li>`).join('');
}

function contactUrl(kind, v) {
  if (!v) return '';
  if (kind === 'telegram') return `https://t.me/${v.replace(/^@/, '')}`;
  if (kind === 'email') return `mailto:${v}`;
  if (kind === 'threads') return `https://www.threads.net/@${v.replace(/^@/, '')}`;
  return v;
}

function fillLinks() {
  document.querySelectorAll('[data-link]').forEach((a) => {
    const url = contactUrl(a.dataset.link, (CONTACTS[a.dataset.link] || '').trim());
    if (!url) return;
    a.href = url;
    if (!url.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
  });
  document.querySelectorAll('[data-show]').forEach((a) => {
    const v = (CONTACTS[a.dataset.show] || '').trim();
    if (!v) { a.classList.add('is-empty'); a.textContent = 'скоро'; return; }
    a.classList.remove('is-empty');
    a.textContent = a.dataset.show === 'telegram' ? '@' + v.replace(/^@/, '') : v;
  });
}

/* Меню на телефоне и планшете */
function setupMenu() {
  const btn = document.querySelector('.bar__menu');
  const menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const label = btn.querySelector('.bar__menu-text');
  const items = menu.querySelectorAll('nav a, .btn');

  const open = () => {
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    label.textContent = 'Закрыть';
    document.body.style.overflow = 'hidden';
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' });
      gsap.fromTo(items, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out', stagger: Math.min(.06, .4 / items.length) });
    }
  };
  const close = () => {
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    label.textContent = 'Меню';
    document.body.style.overflow = '';
  };
  btn.addEventListener('click', () => (menu.hidden ? open() : close()));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
  matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) close(); });
}

/* Кнопки «Написать мне»: окно с выбором Telegram или почты */
function setupWrite() {
  const dlg = document.getElementById('write');
  if (!dlg || typeof dlg.showModal !== 'function') return; // старый браузер: кнопки просто ведут к контактам
  dlg.querySelectorAll('[data-pick]').forEach((a) => {
    const empty = !(CONTACTS[a.dataset.pick] || '').trim();
    a.classList.toggle('is-empty', empty);
    if (empty) a.setAttribute('aria-disabled', 'true');
  });
  document.querySelectorAll('[data-write]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const menu = document.getElementById('menu');
      if (menu && !menu.hidden) document.querySelector('.bar__menu').click();
      dlg.showModal();
    });
  });
  dlg.querySelector('.write__close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close(); // клик по затемнению
    const a = e.target.closest('[data-pick]');
    if (a && a.classList.contains('is-empty')) { e.preventDefault(); }
  });
}

/* Тень у шапки после прокрутки и подсветка текущего раздела */
function setupBar() {
  const bar = document.querySelector('.bar');
  if (bar) {
    const onTop = () => bar.classList.toggle('is-scrolled', window.scrollY > 8);
    addEventListener('scroll', () => requestAnimationFrame(onTop), { passive: true });
  }
  const links = [...document.querySelectorAll('.bar__nav a')];
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const a = map.get(e.target.id);
      if (!a) return;
      if (e.isIntersecting) { links.forEach((l) => l.classList.remove('is-current')); a.classList.add('is-current'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* Разбить фразу «Обо мне» на слова для подсветки по одному */
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/( )/).forEach((part) => {
          if (part === ' ') frag.append(' ');
          else if (part) { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return el.querySelectorAll('.w');
}

function setupMotion() {
  if (!window.gsap) return; // без GSAP сайт просто виден целиком
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    /* Первый экран: заголовок поднимается из-под маски, остальное проявляется по очереди */
    const line = document.querySelector('[data-hero-line]');
    const photo = document.querySelector('[data-hero-photo] .hero__frame');
    const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } });
    if (line) {
      line.parentElement.style.overflow = 'hidden';
      tl.from(line, { yPercent: 100 }, 0);
    }
    if (photo) tl.fromTo(photo, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3 }, .15)
      .from(photo.querySelector('img'), { scale: 1.12, duration: 1.6 }, .15);
    tl.from('[data-hero]', { y: 24, opacity: 0, duration: .9, stagger: .08 }, .3);

    if (!window.ScrollTrigger) return;

    /* Блоки при прокрутке: поднимаются на 32 px и проявляются, один раз */
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 32, opacity: 0, duration: .8, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });

    /* Фраза «Обо мне»: слова загораются по одному */
    document.querySelectorAll('[data-words]').forEach((el) => {
      const words = splitWords(el);
      gsap.fromTo(words, { opacity: .25 }, {
        opacity: 1, ease: 'none', stagger: .1,
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: .6 },
      });
    });

    /* Строки цен заезжают по очереди */
    gsap.from('.price', {
      y: 24, opacity: 0, duration: .7, ease: 'expo.out', stagger: .05,
      scrollTrigger: { trigger: '.prices', start: 'top 85%', once: true },
    });
  });
}

renderPrices();
fillLinks();
setupMenu();
setupWrite();
setupBar();
setupMotion();
