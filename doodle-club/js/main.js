/* Doodle Club — поведение всех трёх страниц. */
(function () {
  var DC = window.DC;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var params = new URLSearchParams(location.search);
  var courseUrl = function (id) { return 'course.html?id=' + id; };
  var levelName = function (c) { return c.level === 'zero' ? 'профессия с нуля' : 'навык для себя'; };
  var plural = function (n, one, few, many) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
  var projects = function (c) { return c.folio.length + ' ' + plural(c.folio.length, 'проект', 'проекта', 'проектов'); };

  /* ---------- всплывашка для демо-ссылок ---------- */
  var toast = $('[data-toast]'), toastT;
  function say(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.hidden = true; }, 2600);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-demo]');
    if (a) { e.preventDefault(); say(a.getAttribute('data-demo') || 'Это демо: сайт сделан для портфолио, ссылка никуда не ведёт.'); }
    var t = e.target.closest('[data-top]');
    if (t) { e.preventDefault(); window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });

  var storyCard = function (k) {
    var s = DC.stories[k], d = DC.dirs[k], c = DC.byId(s.course);
    return '<figure class="story" style="--c:' + d.color + ';--ci:' + d.ink + '" data-rise>' +
      '<p class="story__course">' + esc(d.name) + ' · <a href="' + courseUrl(c.id) + '">' + esc(c.title) + '</a></p>' +
      '<blockquote><p>' + esc(s.quote) + '</p></blockquote>' +
      '<figcaption><b>' + esc(s.name) + '</b><span><em class="story__k">Было:</em> ' + esc(s.was) + '</span><span><em class="story__k">Стало:</em> ' + esc(s.now) + '</span></figcaption></figure>';
  };

  /* ---------- меню на телефоне ---------- */
  $$('.nav').forEach(function (nav) {
    var links = $('.nav__links', nav); if (!links) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'nav__toggle'; btn.textContent = 'Меню';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mnav');
    nav.appendChild(btn);
    var panel = document.createElement('div');
    panel.className = 'mnav'; panel.id = 'mnav'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Меню');
    var cta = $('.btn', nav);
    panel.innerHTML = '<div class="mnav__top wrap"><a class="nav__mark" href="index.html">Doodle Club</a><button type="button" class="nav__toggle mnav__close">Закрыть</button></div>' +
      '<nav class="mnav__links wrap" aria-label="Разделы">' + $$('a', links).map(function (a) { return '<a href="' + a.getAttribute('href') + '">' + a.textContent + '</a>'; }).join('') +
      '<a href="catalog.html">Все 12 курсов</a></nav>' +
      (cta ? '<div class="wrap mnav__cta">' + cta.outerHTML.replace('btn--light', '') + '</div>' : '');
    document.body.appendChild(panel);
    var open = function (on) {
      panel.hidden = !on; btn.setAttribute('aria-expanded', String(on));
      document.documentElement.classList.toggle('is-locked', on);
      if (on) $('.mnav__links a', panel).focus(); else btn.focus();
    };
    btn.addEventListener('click', function () { open(true); });
    $('.mnav__close', panel).addEventListener('click', function () { open(false); });
    panel.addEventListener('click', function (e) { if (e.target.closest('.mnav__links a, .mnav__cta a')) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) open(false); });
  });

  /* ---------- главная: истории выпускников ---------- */
  var storiesBox = $('[data-stories]');
  if (storiesBox) storiesBox.innerHTML = ['ill', 'gd', 'mo', 'ux'].map(storyCard).join('');

  /* ---------- главная: работы приколоты вокруг заголовка ---------- */
  var drop = $('[data-drop]');
  if (drop) {
    // по углам, в стороне от букв: настоящие картинки ремёсел, с которых начинались профессии
    var spots = [
      { dir: 'ill', src: 'images/studio.jpg', cap: 'Художники в мастерской, XVIII век', d: ['2%', '8%'], m: ['5%', '3%'], r: '-7deg' },
      { dir: 'mo', zoe: true, cap: 'Лента зоотропа, 1860-е', d: ['87%', '6%'], m: ['60%', '7%'], r: '5deg' },
      { dir: 'gd', src: 'images/poster.jpg', cap: 'Плакат, 1890-е', d: ['3%', '56%'], r: '6deg' },
      { dir: 'ph', src: 'images/camera.jpg', cap: 'Автопортрет с камерой, 1886', d: ['85%', '54%'], r: '-5deg' }
    ];
    drop.innerHTML = spots.map(function (s) {
      var dn = DC.dirs[s.dir].name;
      var pic = s.zoe ? '<span class="zoe" role="img" aria-label="' + esc(s.cap) + '"><img src="images/zoetrope.jpg" alt="" width="3840" height="489" loading="lazy"></span>'
                      : '<span class="drop__crop"><img src="' + s.src + '" alt="' + esc(s.cap) + '" loading="lazy"' + (s.pos ? ' style="transform-origin:' + s.pos + ';transform:scale(2.2)"' : '') + '></span>';
      return '<a class="drop__print print" data-cap="' + esc(s.cap + ' · ' + dn) + '" href="catalog.html?dir=' + s.dir + '" style="--r:' + s.r + '">' + pic + '</a>';
    }).join('');
    var phone = matchMedia('(max-width: 760px)');
    var place = function () {
      $$('.drop__print', drop).forEach(function (el, i) {
        var p = phone.matches ? spots[i].m : spots[i].d;
        el.hidden = !p;
        if (p) { el.style.left = p[0]; el.style.top = p[1]; }
      });
    };
    place();
    phone.addEventListener('change', place);
  }

  /* ---------- главная: тест на профессию ---------- */
  var quiz = $('[data-quiz]');
  if (quiz) {
    var Q = [
      ['Что делаешь на скучной паре?', {
        ill: 'Рисую человечков на полях', gd: 'Мысленно переделываю слайды преподавателя',
        mo: 'Представляю, как бы это выглядело в мультике', ux: 'Ругаюсь на неудобное приложение с расписанием',
        td: 'Кручу ручку и думаю, как она устроена внутри', ph: 'Снимаю, как свет падает из окна' }],
      ['Какая похвала приятнее всего?', {
        ill: '«Как классно ты рисуешь»', gd: '«Очень стильно и аккуратно»', mo: '«Пересмотрел пять раз — смешно»',
        ux: '«Удобно, сразу разобрался»', td: '«Как настоящее, хочется потрогать»', ph: '«Как ты поймал этот момент?»' }],
      ['Как тебе удобнее работать?', {
        ill: 'Свободно, от руки', gd: 'По сетке, чтобы всё было выровнено', mo: 'С ритмом и таймингом, как в музыке',
        ux: 'Решая задачу для конкретных людей', td: 'Кропотливо, деталь за деталью', ph: 'В движении, с камерой и людьми' }],
      ['Что хочется сделать первым?', {
        ill: 'Обложку для любимой книги', gd: 'Логотип для проекта друга', mo: 'Анимированный стикерпак',
        ux: 'Приложение, которого не хватает', td: 'Персонажа для игры', ph: 'Клип или фотозин' }],
      ['Что раздражает тебя сильнее?', {
        ill: 'Скучная книга без единой картинки', gd: 'Три разных шрифта на одной афише', mo: 'Застывшая скучная заставка',
        ux: 'Кнопка, которую невозможно найти', td: 'Плоская картинка там, где просится объём', ph: 'Красивый закат, который не успел снять' }]
    ];
    var WHY = {
      ill: 'Тебе нравится придумывать от руки и рассказывать истории картинками.',
      gd: 'Ты замечаешь порядок, шрифты и детали, которые другие пропускают.',
      mo: 'Ты думаешь движением и чувствуешь ритм.',
      ux: 'Тебе важно, чтобы вещи были удобными для людей.',
      td: 'Тебе интересно, как устроены вещи в объёме.',
      ph: 'Ты ловишь моменты и видишь историю в кадре.'
    };
    var keys = Object.keys(DC.dirs);
    var answers = [], step = 0;
    var countEl = $('[data-quiz-count]');
    var show = function (focus) {
      if (step < Q.length) {
        countEl.textContent = 'Вопрос ' + (step + 1) + ' из ' + Q.length;
        // порядок ответов сдвигается, чтобы одно направление не стояло всегда на одном месте
        var order = keys.slice(step % keys.length).concat(keys.slice(0, step % keys.length));
        quiz.style.removeProperty('--qc'); quiz.style.removeProperty('--qi');
        quiz.className = 'quiz';
        quiz.innerHTML = '<fieldset class="quiz__q"><legend class="h-sub" tabindex="-1">' + Q[step][0] + '</legend>' +
          '<div class="quiz__opts">' + order.map(function (k) {
            return '<button type="button" class="quiz__opt" data-a="' + k + '"' + (answers[step] === k ? ' aria-pressed="true"' : '') + '>' + Q[step][1][k] + '</button>';
          }).join('') + '</div>' +
          (step ? '<button type="button" class="link quiz__back" data-back>← Предыдущий вопрос</button>' : '') + '</fieldset>';
      } else {
        var score = {};
        answers.forEach(function (k, i) { score[k] = (score[k] || 0) + 1 + (i === 3 ? 0.5 : 0); });
        var win = Object.keys(score).sort(function (a, b) { return score[b] - score[a]; })[0];
        var d = DC.dirs[win];
        var list = DC.courses.filter(function (c) { return c.dir === win; });
        countEl.textContent = 'Результат готов';
        quiz.className = 'quiz is-done';
        quiz.style.setProperty('--qc', d.color); quiz.style.setProperty('--qi', d.ink);
        quiz.innerHTML = '<div class="quiz__res"><h3 class="h-sub" tabindex="-1">Тебе ближе: ' + (/^.[a-zа-яё]/.test(d.name) ? d.name.charAt(0).toLowerCase() + d.name.slice(1) : d.name) + '</h3>' +
          '<p>' + WHY[win] + ' ' + d.pitch + '</p>' +
          '<div class="quiz__courses">' + list.map(function (c) {
            return '<a class="quiz__course" href="' + courseUrl(c.id) + '"><b>' + esc(c.title) + '</b>' + DC.months(c.months) + ' · ' + levelName(c) + ' · ' + projects(c) + '</a>';
          }).join('') + '</div>' +
          '<div class="quiz__row"><a class="btn" href="catalog.html?dir=' + win + '">Все курсы направления</a>' +
          '<button type="button" class="link quiz__back" data-restart>Пройти заново</button></div></div>';
      }
      if (focus) { var h = $('legend, h3', quiz); if (h) h.focus({ preventScroll: true }); }
    };
    quiz.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]');
      if (a) { answers[step] = a.dataset.a; answers.length = step + 1; step++; show(true); return; }
      if (e.target.closest('[data-back]')) { step = Math.max(0, step - 1); show(true); return; }
      if (e.target.closest('[data-restart]')) { answers = []; step = 0; show(true); }
    });
    show(false);
  }

  /* ---------- главная: меню курсов ---------- */
  var menu = $('[data-menu]');
  if (menu) {
    menu.innerHTML = Object.keys(DC.dirs).map(function (k) {
      var d = DC.dirs[k], list = DC.courses.filter(function (c) { return c.dir === k; });
      return '<h3 class="menu__cat"><span class="h-sub"><span class="dot" style="--c:' + d.color + '"></span>' + esc(d.name) + '</span>' +
        '<a class="small link" href="catalog.html?dir=' + k + '">' + list.length + ' программы</a></h3>' +
        '<div class="menu__items">' + list.map(function (c) {
          return '<a class="item" href="' + courseUrl(c.id) + '" data-rise>' +
            '<div><p class="item__top"><span>' + esc(c.title) + '</span><span>' + DC.months(c.months) + '</span></p>' +
            '<p>' + esc(c.lead) + '</p>' +
            '<p class="item__meta">' + levelName(c).replace(/^./, function (x) { return x.toUpperCase(); }) + (c.job ? ' · с трудоустройством' : '') + ' · ' + projects(c) + ' в портфолио</p></div></a>';
        }).join('') + '</div>';
    }).join('');
  }

  /* ---------- главная: гармошка «как проходит учёба» ---------- */
  var steps = $('[data-steps]');
  if (steps) {
    steps.addEventListener('click', function (e) {
      var b = e.target.closest('.step__btn'); if (!b) return;
      var step = b.parentElement;
      var wasOpen = step.classList.contains('is-open');
      var narrow = matchMedia('(max-width: 860px)').matches;
      if (wasOpen && !narrow) return;
      $$('.step', steps).forEach(function (s) { s.classList.remove('is-open'); $('.step__btn', s).setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) { step.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
      if (!narrow) { var h = $('.h-sub', step); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    });
  }

  /* ---------- каталог ---------- */
  var rows = $('[data-rows]');
  if (rows) {
    // в каждой строке можно отметить несколько вариантов; пустой список = «все»
    var list = function (k) { return (params.get(k) || '').split(',').filter(Boolean); };
    var state = { dir: list('dir'), len: list('len'), level: list('level'), job: false };
    if (params.get('job') === '1' && !state.level.length) state.level = ['zero'];
    var lenOf = function (m) { return m <= 4 ? 's' : m <= 8 ? 'm' : 'l'; };
    var fit = function (c) {
      if (state.dir.length && state.dir.indexOf(c.dir) < 0) return false;
      if (state.level.length && state.level.indexOf(c.level) < 0) return false;
      if (state.len.length && state.len.indexOf(lenOf(c.months)) < 0) return false;
      if (state.job && !c.job) return false;
      return true;
    };
    rows.innerHTML = DC.courses.map(function (c) {
      var d = DC.dirs[c.dir];
      return '<div class="row-w"><a class="row-c" href="' + courseUrl(c.id) + '" data-id="' + c.id + '" data-rise style="--c:' + d.color + '">' +
        '<span class="row-c__title">' + esc(c.title) + '</span>' +
        '<span class="row-c__price">' + DC.months(c.months) + '</span>' +
        '<span class="row-c__meta"><span>' + esc(d.name) + '</span><span>' + levelName(c) + '</span>' + (c.job ? '<span>с трудоустройством</span>' : '') + '</span></a>' +
        '<a class="row-free" href="' + courseUrl(c.id) + '#free">Попробовать бесплатно</a></div>';
    }).join('');

    var frame = $('[data-preview]'), cap = $('[data-preview-cap]');
    if (frame) {
      frame.innerHTML = DC.courses.map(function (c) {
        var cd = DC.dirs[c.dir];
        return '<div class="preview__card" data-for="' + c.id + '" style="--c:' + cd.color + ';--ci:' + cd.ink + '">' +
          '<p class="preview__dir">' + esc(cd.name) + '</p><p class="preview__title">' + esc(c.title) + '</p>' +
          '<p class="preview__num"><b>' + c.folio.length + '</b>' + plural(c.folio.length, 'проект', 'проекта', 'проектов') + ' в портфолио</p>' +
          '<ul>' + c.folio.map(function (p) { return '<li>' + esc(p[0]) + '</li>'; }).join('') + '</ul>' +
          '<a class="btn btn--light" href="' + courseUrl(c.id) + '#free">Попробовать бесплатно</a></div>';
      }).join('');
    }
    var show = function (id) {
      var c = DC.byId(id);
      $$('[data-for]', frame).forEach(function (el) { el.classList.toggle('is-on', el.dataset.for === id); });
      if (cap) cap.textContent = DC.months(c.months) + ' · ' + levelName(c) + (c.job ? ' · с трудоустройством' : '');
    };
    var fine = matchMedia('(hover: hover) and (pointer: fine)');
    rows.addEventListener('pointerover', function (e) {
      if (!fine.matches) return;
      var r = e.target.closest('.row-c'); if (!r) return;
      rows.classList.add('is-pointing');
      $$('.row-c', rows).forEach(function (x) { x.classList.toggle('is-active', x === r); });
      show(r.dataset.id);
    });
    rows.addEventListener('focusin', function (e) {
      var r = e.target.closest('.row-c'); if (r) show(r.dataset.id);
    });
    rows.addEventListener('pointerleave', function () { rows.classList.remove('is-pointing'); });

    if (params.get('free')) {
      var hint = document.createElement('p');
      hint.className = 'free-hint';
      hint.textContent = 'Первый урок любого курса бесплатный. Выбери курс и нажми «Попробовать бесплатно».';
      rows.parentElement.insertBefore(hint, rows);
    }
    var apply = function () {
      $$('[data-f]').forEach(function (b) {
        var k = b.dataset.f, v = b.dataset.v, on;
        if (k === 'job') on = state.job;
        else on = v === 'all' ? !state[k].length : state[k].indexOf(v) > -1;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var n = 0, first = null;
      $$('.row-c', rows).forEach(function (r) {
        var ok = fit(DC.byId(r.dataset.id));
        r.parentElement.hidden = !ok;
        if (ok) { n++; if (!first) first = r.dataset.id; }
      });
      $('[data-found]').textContent = n + ' ' + (n === 1 ? 'программа' : (n > 1 && n < 5) ? 'программы' : 'программ');
      $('[data-empty]').hidden = n > 0;
      if (first && frame) show(first);
      var q = new URLSearchParams();
      ['dir', 'len', 'level'].forEach(function (k) { if (state[k].length) q.set(k, state[k].join(',')); });
      if (state.job) q.set('job', '1');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString().replace(/%2C/g, ',') : ''));
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]');
      if (b) {
        var k = b.dataset.f, v = b.dataset.v;
        if (k === 'job') state.job = !state.job;
        else if (v === 'all') state[k] = [];
        else {
          var i = state[k].indexOf(v);
          if (i > -1) state[k].splice(i, 1); else state[k].push(v);
        }
        apply();
      }
      if (e.target.closest('[data-reset]')) { state = { dir: [], len: [], level: [], job: false }; apply(); }
    });
    apply();
  }

  /* ---------- страница курса ---------- */
  var page = $('[data-course]');
  if (page && !DC.byId(params.get('id'))) {
    // неверная ссылка: честно говорим и даём выход
    document.title = 'Курс не найден — Doodle Club';
    $('h1[data-c="title"]').textContent = 'Такого курса нет';
    $('[data-c="lead"]').textContent = 'Похоже, ссылка устарела или в ней опечатка. Все двенадцать курсов — в каталоге.';
    $('.c-hero__act').innerHTML = '<a class="btn" href="catalog.html">Открыть каталог</a><a class="link" href="index.html#pick">Пройти тест на профессию</a>';
    $$('[data-c="art"], [data-c="facts"], main').forEach(function (el) { el.hidden = true; });
    $$('a[href="#free"]').forEach(function (l) { l.setAttribute('href', 'catalog.html?free=1'); });
    page = null;
  }
  if (page) {
    var c = DC.byId(params.get('id'));
    var d = DC.dirs[c.dir];
    var tone = 'f-' + c.dir;
    document.title = c.title + ' — Doodle Club';
    $('meta[name="description"]').setAttribute('content', c.lead);
    $('[data-c-hero]').classList.add(tone);
    $('meta[name="theme-color"]').setAttribute('content', d.color);
    $$('[data-c="title"]').forEach(function (el) { el.textContent = c.title; });
    // название курса уменьшается, пока самое длинное слово не поместится в свою колонку
    var h1 = $('h1[data-c="title"]');
    var fitTitle = function () {
      h1.style.removeProperty('font-size'); h1.style.removeProperty('line-height');
      var size = parseFloat(getComputedStyle(h1).fontSize), n = 0;
      // уменьшаем шагом 4 px, интерлиньяж тоже кратен 4 — по базовой единице
      while (h1.scrollWidth > h1.clientWidth + 1 && n++ < 40) {
        size -= 4;
        h1.style.setProperty('font-size', size + 'px', 'important');
        h1.style.setProperty('line-height', Math.round(size * 0.92 / 4) * 4 + 'px', 'important');
      }
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);
    fitTitle();
    window.addEventListener('resize', fitTitle);
    $$('[data-c="dir"]').forEach(function (el) { el.textContent = d.name; });
    $('[data-c="lead"]').textContent = c.lead;
    var plaque = $('[data-c="art"]');
    plaque.style.setProperty('--c', d.color); plaque.style.setProperty('--ci', d.ink);
    plaque.innerHTML = '<b>' + c.folio.length + '</b><span>' + plural(c.folio.length, 'проект', 'проекта', 'проектов') + ' в портфолио' + (c.job ? ' и помощь с первой работой' : ', которые останутся с тобой') + '</span>';
    $('[data-c="facts"]').innerHTML = [
      ['Длительность', DC.months(c.months)],
      ['Уровень', levelName(c).replace(/^./, function (s) { return s.toUpperCase(); })],
      ['Старт', '1 декабря'],
      ['Формат', 'Онлайн, в записи']
    ].map(function (f) { return '<div class="fact"><span>' + f[0] + '</span><b>' + f[1] + '</b></div>'; }).join('');
    $('[data-c="skills"]').innerHTML = c.skills.map(function (s) { return '<li data-rise>' + esc(s) + '</li>'; }).join('');
    $('[data-c="program"]').innerHTML = c.program.map(function (p, i) {
      return '<details class="q" name="prog"' + (i === 0 ? ' open' : '') + '><summary><span><small>Модуль ' + (i + 1) + ' из ' + c.program.length + '</small>' + esc(p[0]) + '</span><span class="plus" aria-hidden="true"></span></summary><p>' + esc(p[1]) + '</p></details>';
    }).join('');
    $('[data-c="modcount"]').textContent = c.program.length + ' ' + (c.program.length < 5 ? 'модуля' : 'модулей') + ', в каждом — теория, задания и разбор наставника.';
    $('[data-c="wall-field"]').classList.add(tone);
    $('[data-c="folio-lead"]').textContent = (c.job ? 'С этими проектами можно откликаться на вакансии и заказы. ' : 'Они останутся у тебя и пригодятся в работе. ') + 'Каждый проверит и разберёт наставник.';
    $('[data-c="story"]').innerHTML = storyCard(c.dir);
    $('[data-c="folio"]').innerHTML = c.folio.map(function (p) {
      return '<li class="folio__item" data-rise><b>' + esc(p[0]) + '</b><span>Модуль «' + esc(p[1]) + '»</span><p>' + esc(p[2]).replace(/^./, function (x) { return x.toUpperCase(); }) + '.</p></li>';
    }).join('');
    // два тарифа: цена целиком, рассрочка на срок курса и студенческая цена
    var round = function (n, step) { return Math.round(n / step) * step; };
    var tariffs = [
      { name: 'Базовый', total: c.total, dark: false, incl: ['Все уроки и задания', 'Разбор каждой работы наставником', 'Чат группы', 'Сертификат Doodle Club'] },
      { name: c.job ? 'С карьерой' : 'С ментором', total: round(c.total * 1.3, 1000), dark: true,
        incl: c.job ? ['Всё из базового', 'Личный карьерный консультант', 'Разбор резюме и портфолио', 'Учебный заказ от партнёров', 'Полгода поддержки после выпуска']
                    : ['Всё из базового', 'Три личные встречи с ментором', 'Разбор портфолио', 'Доступ к урокам навсегда'] }
    ];
    var free = '<article class="tariff tariff--free" id="free">' +
      '<h3 class="h-sub">Бесплатный урок</h3>' +
      '<p class="tariff__month"><b>0 ₽</b> без карты</p>' +
      '<p>Попробуй курс до оплаты: пройди первый урок и сдай первое задание.</p>' +
      '<ul><li>Первый урок курса</li><li>Первое задание</li><li>Разбор работы наставником</li><li>Без звонков менеджера</li></ul>' +
      '<a class="btn" href="#" data-demo="Это демо: первый урок курса «' + esc(c.title) + '» здесь не открывается.">Начать бесплатный урок</a></article>';
    $('[data-c="tariffs"]').innerHTML = free + tariffs.map(function (t) {
      return '<article class="tariff' + (t.dark ? ' tariff--dark' : '') + '">' +
        '<h3 class="h-sub">' + t.name + '</h3>' +
        '<p class="tariff__month"><b>' + DC.rub(round(t.total / c.months, 100)) + '</b> в месяц</p>' +
        '<p>рассрочка на ' + DC.months(c.months) + ' без переплат, или ' + DC.rub(t.total) + ' одним платежом</p>' +
        '<p class="tariff__student">Студентам: <s>' + DC.rub(t.total) + '</s> <b>' + DC.rub(round(t.total * 0.85, 100)) + '</b></p>' +
        '<ul>' + t.incl.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
        '<a class="btn' + (t.dark ? ' btn--light' : '') + '" href="#" data-enroll>Выбрать тариф</a></article>';
    }).join('');
    // ссылка вида course.html?id=…#free: карточка урока появляется после загрузки, поэтому прокручиваем к ней сами
    if (location.hash === '#free') {
      var freeCard = $('#free');
      if (freeCard) setTimeout(function () { window.scrollTo({ top: freeCard.getBoundingClientRect().top + window.scrollY - 16, behavior: 'instant' }); }, 0);
    }
    $$('[data-enroll]').forEach(function (b) { b.setAttribute('data-demo', 'Это демо: запись на курс «' + c.title + '» не отправляется.'); });
    var next = DC.courses.filter(function (x) { return x.id !== c.id && (x.dir === c.dir || x.level === c.level); }).slice(0, 2);
    $('[data-c="next"]').innerHTML = next.map(function (x) {
      var xd = DC.dirs[x.dir];
      return '<a href="' + courseUrl(x.id) + '" style="--c:' + xd.color + ';--ci:' + xd.ink + '"><span><span>' + esc(xd.name) + ' · ' + DC.months(x.months) + '</span><b>' + esc(x.title) + '</b></span></a>';
    }).join('');
  }

  /* ---------- появление при прокрутке ---------- */
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var risers = $$('[data-rise]');
  if (reduce || !('IntersectionObserver' in window)) {
    risers.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    // соседи внутри одного блока появляются лесенкой
    var groups = new Map();
    risers.forEach(function (el) {
      var p = el.closest('section, header, footer') || document.body;
      var g = groups.get(p) || 0;
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(g, 6) * 70 + 'ms');
      groups.set(p, g + 1);
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px 15% 0px' });
    risers.forEach(function (el) { io.observe(el); });
    // при быстрой прокрутке или прыжке по якорю показываем и то, что уже осталось выше экрана
    var ticking = false;
    var sweep = function () {
      ticking = false;
      var limit = window.innerHeight * 1.15;
      risers.forEach(function (el) { if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < limit) { el.classList.add('is-in'); io.unobserve(el); } });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }, { passive: true });
    // у самого низа страницы показываем всё, что ещё не появилось
    var atEnd = function () {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      risers.forEach(function (el) { el.classList.add('is-in'); io.unobserve(el); });
      window.removeEventListener('scroll', atEnd);
    };
    window.addEventListener('scroll', atEnd, { passive: true });
  }
})();
