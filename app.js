/* Конспект тренера — статичное приложение без внешних зависимостей.
   Контент: content/index.json + content/<id>.md (формат описан в README.md). */
(function () {
  'use strict';

  var APP_VERSION = '1.8.4';
  var STORE_KEY = 'bcs:v1';
  var DAY = 86400000;
  var INTERVALS = [0, 1, 3, 7, 16, 35, 90]; // дни по «коробкам» Лейтнера
  var NEW_PER_SESSION = 20;

  var $app = document.getElementById('app');
  var $title = document.getElementById('pageTitle');
  var $back = document.getElementById('backBtn');
  var $dueDot = document.getElementById('dueDot');

  var DATA = { sections: [], modules: {}, order: [], articles: [], links: {}, scenes: [] };
  var session = null; // текущая сессия карточек или теста

  /* ---------- Хранилище прогресса ---------- */
  var store = loadStore();
  function loadStore() {
    var empty = { cards: {}, quiz: {}, wrong: {} };
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return empty;
      var s = JSON.parse(raw);
      s.cards = s.cards || {}; s.quiz = s.quiz || {}; s.wrong = s.wrong || {};
      return s;
    } catch (e) { return empty; }
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* приватный режим и т.п. */ }
  }

  /* ---------- Утилиты ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }
  function now() { return Date.now(); }

  /* ---------- Мини-Markdown ---------- */
  function inline(s) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\[([^\]]+)\]\(((?:karta|anatomiya|mehanika)\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
    return s;
  }
  function md(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    var out = [], i = 0;
    function isTableRow(l) { return /^\s*\|.*\|\s*$/.test(l); }
    while (i < lines.length) {
      var l = lines[i];
      if (/^\s*$/.test(l)) { i++; continue; }
      if (/^```svg\s*$/.test(l)) {
        var svg = []; i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) { svg.push(lines[i]); i++; }
        i++;
        var cap = '';
        if (i < lines.length && /^\s*\^\s+/.test(lines[i])) { cap = '<figcaption>' + inline(lines[i].replace(/^\s*\^\s+/, '')) + '</figcaption>'; i++; }
        out.push('<figure class="fig">' + svg.join('\n') + cap + '</figure>');
        continue;
      }
      var h = /^(#{2,4})\s+(.*)$/.exec(l);
      if (h) { var lvl = Math.min(h[1].length, 3); out.push('<h' + lvl + '>' + inline(h[2]) + '</h' + lvl + '>'); i++; continue; }
      if (/^\s*---+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*>/.test(l)) {
        var q = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
        var cls = /^\s*⚠/.test(q[0] || '') ? ' class="warn"' : '';
        out.push('<blockquote' + cls + '>' + md(q.join('\n')) + '</blockquote>');
        continue;
      }
      if (isTableRow(l)) {
        var rows = [];
        while (i < lines.length && isTableRow(lines[i])) { rows.push(lines[i]); i++; }
        var cells = function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
        var html = '<div class="tablewrap"><table>';
        var start = 0;
        if (rows.length > 1 && /^\s*\|?[\s:\-|]+\|?\s*$/.test(rows[1])) {
          html += '<thead><tr>' + cells(rows[0]).map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead>';
          start = 2;
        }
        html += '<tbody>';
        for (var r = start; r < rows.length; r++) {
          html += '<tr>' + cells(rows[r]).map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
        }
        out.push(html + '</tbody></table></div>');
        continue;
      }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) {
        var ordered = /^\s*\d+[.)]\s+/.test(l);
        var items = [];
        while (i < lines.length && /^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) {
          var item = lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, '');
          i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) { item += ' ' + lines[i].trim(); i++; }
          items.push('<li>' + inline(item) + '</li>');
        }
        out.push((ordered ? '<ol>' : '<ul>') + items.join('') + (ordered ? '</ol>' : '</ul>'));
        continue;
      }
      var p = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{2,4})\s/.test(lines[i]) && !/^\s*>/.test(lines[i]) && !isTableRow(lines[i]) && !/^\s*([-*•]|\d+[.)])\s+/.test(lines[i]) && !/^\s*---+\s*$/.test(lines[i])) {
        p.push(lines[i].trim()); i++;
      }
      out.push('<p>' + inline(p.join(' ')) + '</p>');
    }
    return out.join('\n');
  }

  /* ---------- Парсер файла модуля ---------- */
  function parseModule(id, text) {
    text = text.replace(/\r/g, '');
    var meta = {};
    var fm = /^---\n([\s\S]*?)\n---\n?/.exec(text);
    if (fm) {
      fm[1].split('\n').forEach(function (l) {
        var m = /^(\w+)\s*:\s*(.*)$/.exec(l);
        if (m) meta[m[1]] = m[2].trim();
      });
      text = text.slice(fm[0].length);
    }
    var parts = {}, cur = null, buf = [];
    text.split('\n').forEach(function (l) {
      var m = /^#\s+(.+?)\s*$/.exec(l);
      if (m) { if (cur) parts[cur] = buf.join('\n'); cur = m[1].toLowerCase(); buf = []; }
      else buf.push(l);
    });
    if (cur) parts[cur] = buf.join('\n');

    var mod = {
      id: id,
      title: meta.title || id,
      short: meta.short || '',
      source: meta.source || '',
      summary: parts['конспект'] || '',
      allExtra: meta.extra === 'true',
      extra: parts['сверх курса'] || '',
      cards: [],
      quiz: []
    };
    parseCards(parts['карточки'] || '', false, mod);
    parseCards(parts['карточки сверх курса'] || '', true, mod);
    parseQuiz(parts['тест'] || '', false, mod);
    parseQuiz(parts['тест сверх курса'] || '', true, mod);
    if (mod.allExtra) { mod.cards.forEach(function (c) { c.extra = true; }); mod.quiz.forEach(function (q) { q.extra = true; }); }
    return mod;
  }
  function parseCards(text, extra, mod) {
    var cur = null, field = null;
    function push() {
      if (cur && cur.q && cur.a) {
        cur.q = cur.q.trim(); cur.a = cur.a.trim();
        cur.id = mod.id + ':' + hash(cur.q);
        mod.cards.push(cur);
      }
    }
    text.split('\n').forEach(function (l) {
      var mq = /^Q(\+)?:\s*(.*)$/.exec(l);
      var ma = /^A:\s*(.*)$/.exec(l);
      if (mq) { push(); cur = { q: mq[2], a: '', extra: extra || !!mq[1], module: mod.id }; field = 'q'; }
      else if (ma && cur) { cur.a = ma[1]; field = 'a'; }
      else if (cur && field && l.trim() !== '') { cur[field] += '\n' + l; }
      else if (cur && field === 'a' && l.trim() === '') { cur.a += '\n'; }
    });
    push();
  }
  function parseQuiz(text, extra, mod) {
    var cur = null;
    function push() {
      if (cur && cur.q && cur.options.length >= 2 && cur.options.some(function (o) { return o.ok; })) {
        cur.explain = cur.explain.trim();
        cur.id = mod.id + ':q' + hash(cur.q);
        mod.quiz.push(cur);
      }
    }
    text.split('\n').forEach(function (l) {
      var mq = /^\?(\+)?\s+(.*)$/.exec(l);
      if (mq) { push(); cur = { q: mq[2], options: [], explain: '', extra: extra || !!mq[1], module: mod.id }; return; }
      if (!cur) return;
      var mo = /^([+-])\s+(.*)$/.exec(l);
      if (mo) { cur.options.push({ t: mo[2], ok: mo[1] === '+' }); return; }
      var me = /^>\s?(.*)$/.exec(l);
      if (me) { cur.explain += (cur.explain ? '\n' : '') + me[1]; }
    });
    push();
  }

  /* ---------- Загрузка контента ---------- */
  function load() {
    return fetch('content/index.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (idx) {
      DATA.sections = idx.sections;
      var ids = [];
      idx.sections.forEach(function (s) { s.modules.forEach(function (m) { ids.push(m); }); });
      DATA.order = ids;
      var arts = fetch('content/articles.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; })
        .then(function (a) { DATA.articles = a.slice().sort(function (x, y) { return y.n - x.n; }); }).catch(function () {});
      var tri = fetch('content/3d.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })
        .then(function (d) { DATA.links = d.links; DATA.scenes = d.scenes; }).catch(function () {});
      return Promise.all([arts, tri].concat(ids.map(function (id) {
        return fetch('content/' + id + '.md', { cache: 'no-cache' }).then(function (r) {
          if (!r.ok) throw new Error(id);
          return r.text();
        }).then(function (t) { DATA.modules[id] = parseModule(id, t); }).catch(function () { /* пропускаем битый файл */ });
      })));
    });
  }

  /* ---------- Логика интервального повторения ---------- */
  function cardState(id) { return store.cards[id]; }
  function isDue(id) { var s = cardState(id); return !!s && s.due <= now(); }
  function allCards() {
    var list = [];
    DATA.order.forEach(function (id) { var m = DATA.modules[id]; if (m) list = list.concat(m.cards); });
    return list;
  }
  function dueCount() { return allCards().filter(function (c) { return isDue(c.id); }).length; }
  function grade(card, g) {
    var s = store.cards[card.id] || { box: 0, due: 0, n: 0 };
    s.n = (s.n || 0) + 1;
    if (g === 'again') { s.box = 0; s.due = now(); }
    else if (g === 'hard') { s.box = Math.max(1, s.box); s.due = now() + Math.max(1, Math.round(INTERVALS[s.box] / 2)) * DAY; }
    else { s.box = Math.min(INTERVALS.length - 1, s.box + 1); s.due = now() + INTERVALS[s.box] * DAY; }
    store.cards[card.id] = s;
    saveStore();
  }
  function moduleProgress(mod) {
    if (!mod.cards.length) return 0;
    var learned = mod.cards.filter(function (c) { var s = cardState(c.id); return s && s.box >= 2; }).length;
    return Math.round(100 * learned / mod.cards.length);
  }
  function ring(pct) {
    var r = 15, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle class="bg" cx="18" cy="18" r="' + r + '"/>' +
      '<circle class="fg" cx="18" cy="18" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '<text x="18" y="18">' + pct + '</text></svg>';
  }
  function updateDot() {
    var n = dueCount();
    if (n > 0) { $dueDot.hidden = false; $dueDot.textContent = n > 99 ? '99+' : n; } else $dueDot.hidden = true;
  }

  /* ---------- Роутинг ---------- */
  function setHeader(title, backHref) {
    $title.textContent = title;
    if (backHref) { $back.hidden = false; $back.onclick = function () { location.hash = backHref; }; }
    else { $back.hidden = true; $back.onclick = null; }
    document.title = title === 'Конспект тренера' ? title : title + ' · Конспект тренера';
  }
  function setNav(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.bottomnav a'), function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === name);
    });
  }
  function route() {
    var h = location.hash.replace(/^#/, '') || '/';
    var parts = h.split('?')[0].split('/').filter(Boolean);
    session = null;
    window.scrollTo(0, 0);
    updateDot();
    if (parts[0] === 'm' && DATA.modules[parts[1]]) return viewModule(DATA.modules[parts[1]], parts[2] || 'summary');
    if (parts[0] === 'review') return viewReview();
    if (parts[0] === 'mistakes') return viewMistakes();
    if (parts[0] === 'search') return viewSearch(decodeURIComponent((h.split('?q=')[1] || '')));
    if (parts[0] === 'about') return viewAbout();
    if (parts[0] === '3d') return view3d();
    if (parts[0] === 'articles') return viewArticles(decodeURIComponent((h.split('?k=')[1] || '')));
    return viewHome();
  }

  /* ---------- Экраны ---------- */
  function viewHome() {
    setHeader('Конспект тренера'); setNav('home');
    var cards = allCards();
    var learned = cards.filter(function (c) { var s = cardState(c.id); return s && s.box >= 2; }).length;
    var due = dueCount();
    var wrongN = Object.keys(store.wrong).length;
    var html = '<section class="card hero">' +
      '<p class="sign">Лёша Лагодич сделал это во имя знаний и адекватного тренинга<br>' +
      '<a href="https://www.instagram.com/britvalagodich/" target="_blank" rel="noopener">@britvalagodich</a></p>' +
      '<h2>Учимся вместе</h2>' +
      '<p class="muted small">Шпаргалки, карточки и тесты к лекциям Body Coach. Работает без интернета после первого открытия.</p>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + due + '</b><span>повторить</span></div>' +
      '<div class="stat"><b>' + learned + '</b><span>из ' + cards.length + ' выучено</span></div>' +
      '<div class="stat"><b>' + wrongN + '</b><span>ошибок</span></div>' +
      '</div>' +
      (due ? '<a class="btn" href="#/review">Повторить ' + due + ' ' + plural(due, 'карточку', 'карточки', 'карточек') + '</a>'
           : '<a class="btn secondary" href="#/review">Учить новые карточки</a>') +
      '</section>';
    html += '<a class="card big3" href="#/3d"><img src="mehanika/t/osi.jpg" alt="" width="480" height="270"><span><span class="kicker">Новое · 3D</span><b>Посмотреть, как это работает</b>' +
      '<span class="muted small">Суставы, мышцы, упражнения и энергия в движении. С подсказкой, с чего начать</span></span></a>';
    if (DATA.articles.length) {
      var last = DATA.articles[0];
      html += '<a class="card artcard" href="#/articles"><span class="kicker">Статьи · ' + DATA.articles.length + '</span>' +
        '<b>Разборы с рисунками и исследованиями</b><span class="muted small">Новая: ' + esc(last.t) + '</span></a>';
    }
    DATA.sections.forEach(function (s) {
      html += '<h2 class="section">' + esc(s.title) + '</h2><ul class="modlist">';
      s.modules.forEach(function (id) {
        var m = DATA.modules[id]; if (!m) return;
        var info = m.cards.length + ' ' + plural(m.cards.length, 'карточка', 'карточки', 'карточек') +
          ' · ' + m.quiz.length + ' ' + plural(m.quiz.length, 'вопрос', 'вопроса', 'вопросов');
        if (m.extra) info += ' · <span style="color:var(--extra)">+ сверх курса</span>';
        html += '<li><a href="#/m/' + id + '">' + ring(moduleProgress(m)) +
          '<span class="t"><b>' + esc(m.title) + '</b><span>' + info + '</span></span><span class="chev">›</span></a></li>';
      });
      html += '</ul>';
    });
    html += '<p class="muted small" style="text-align:center;margin-top:28px">Неофициальный конспект однокурсников. Не заменяет лекции.<br><a href="#/about">Как установить на телефон и как учиться</a></p>';
    $app.innerHTML = html;
  }

  /* ---------- Раздел 3D: один вход во всё, что двигается ---------- */
  function tile3d(href, img, t, d, tag) {
    return '<a class="t3" href="' + href + '"><img src="' + img + '" alt="" loading="lazy" width="480" height="270"><span><b>' + t + '</b><small>' + d + '</small>' + (tag ? '<i>' + tag + '</i>' : '') + '</span></a>';
  }
  function view3d() {
    setHeader('3D: посмотреть'); setNav('3d');
    var T = 'mehanika/t/', M = 'mehanika/#';
    $app.innerHTML = '<section class="card md first3"><h2>С чего начать</h2><p class="small muted">Иди по порядку, сверху вниз. Один экран занимает полминуты, движение можно остановить ползунком.</p>' +
      '<ol class="path"><li><a href="' + M + 'karta-1">Суставы</a>: какая форма что разрешает</li><li><a href="' + M + 'mzhivot-1">Мышцы</a>: кто куда тянет</li><li><a href="' + M + 'prised-1">Упражнения</a>: кто двигает, а кто держит</li><li><a href="' + M + 'dva-1">Пропорции</a>: почему у всех разный присед</li><li><a href="' + M + 'plosk-1">Оси и плоскости</a>: вокруг чего всё крутится</li><li><a href="' + M + 'gruz-1">Рычаги</a>: где тяжело и почему</li><li><a href="' + M + 'rollezha-1">Трение</a>: куда на самом деле давят ноги и что это меняет</li></ol></section>' +
      '<div class="g3 body3">' + tile3d('anatomiya/', T + 'telo.jpg', 'Тело целиком', 'Мышцы, кости и связки, нервы. Покрути, нажми, посмотри в движении') + '</div>' +
      '<h2 class="section">Как двигается тело</h2><div class="g3">' +
      tile3d(M + 'karta-1', T + 'sust.jpg', 'Суставы', 'Петля, кольцо, седло, шар: кость и рядом деталь') +
      tile3d(M + 'prised-1', T + 'upr.jpg', 'Упражнения', 'Присед, тяги, жимы, кор: кто двигает, а кто держит') +
      tile3d(M + 'dva-1', T + 'prop.jpg', 'Пропорции', 'Присед, становая, румынская и жим под разные руки и ноги') +
      tile3d(M + 'plosk-1', T + 'osi.jpg', 'Оси и плоскости', 'Копьё сквозь сустав показывает, куда он может крутиться') +
      tile3d(M + 'gruz-1', T + 'rych.jpg', 'Рычаги', 'Где тяжело и как сделать тяжелее, не меняя вес') +
      tile3d(M + 'rollezha-1', T + 'tren.jpg', 'Трение', 'Куда на самом деле давит нога и что это меняет') +
      '</div><h2 class="section">Мышцы</h2><div class="g3">' +
      tile3d(M + 'mzhivot-1', T + 'mysh.jpg', 'Каждая мышца отдельно', '43 главные мышцы: откуда, куда и что делают') +
      tile3d('anatomiya/#cards-all', T + 'kart.jpg', 'Карточки', 'Вопрос, а на обороте мышца в 3D. Есть и на латыни', 'проверь себя') +
      tile3d(M + 'kugadai-1', T + 'ugad.jpg', 'Угадай', 'Где копьё? <u data-h="' + M + 'mugadai-1">А какая мышца?</u>', 'проверь себя') +
      '</div><h2 class="section">Энергия</h2><div class="g3">' +
      tile3d('karta/#films', 'karta/p-mito.jpg', 'Мультики', 'Гликоген, жир, лактат, митохондрия, нерв') +
      tile3d('karta/', 'karta/p-all.jpg', 'Карта метро', 'Все пути целиком, 48 станций, три уровня') +
      '</div>';
    Array.prototype.forEach.call(document.querySelectorAll('[data-h]'), function (u) { u.onclick = function (e) { e.preventDefault(); e.stopPropagation(); location.href = u.getAttribute('data-h'); }; });
  }
  function links3d(id) {
    var l = DATA.links[id];
    return l ? '<nav class="look" aria-label="Посмотреть в 3D"><span>Посмотреть</span>' + l.map(function (x) { return '<a href="' + x[1] + '">' + esc(x[0]) + '</a>'; }).join('') + '</nav>' : '';
  }

  function viewModule(mod, tab) {
    setHeader(mod.title, '#/'); setNav('home');
    var tabs = [['summary', 'Конспект'], ['cards', 'Карточки'], ['quiz', 'Тест']];
    if (mod.extra) tabs.push(['extra', '＋Сверх курса']);
    var best = store.quiz[mod.id] && store.quiz[mod.id].best;
    var head = '<div class="modhead"><div class="kicker">' + esc(sectionOf(mod.id)) + '</div><h2>' + esc(mod.title) + '</h2>' +
      (mod.short ? '<div class="muted small">' + esc(mod.short) + '</div>' : '') +
      '<div class="muted small" style="margin-top:4px">Выучено ' + moduleProgress(mod) + '%' + (best != null ? ' · лучший тест ' + best + '%' : '') + '</div></div>';
    var nav = '<nav class="tabs">' + tabs.map(function (t) {
      return '<a href="#/m/' + mod.id + '/' + t[0] + '" class="' + (t[0] === tab ? 'active ' : '') + (t[0] === 'extra' ? 'extra-tab' : '') + '">' + t[1] + '</a>';
    }).join('') + '</nav>';
    $app.innerHTML = head + nav + '<div id="tabBody"></div>';
    var body = document.getElementById('tabBody');
    if (tab === 'cards') return startCards(body, mod.cards, { scope: mod.id, back: '#/m/' + mod.id });
    if (tab === 'quiz') return startQuiz(body, mod.quiz, { scope: mod.id });
    if (tab === 'extra') {
      body.innerHTML = '<div class="extra-banner"><span>＋</span><div><b>Сверх курса.</b> Учебники, исследования и наши заметки. На тесте Body Coach это могут не спросить, а где курс и данные расходятся, это отмечено.</div></div>' +
        '<div class="card md">' + md(mod.extra) + '</div>';
      return;
    }
    body.innerHTML = links3d(mod.id) + '<article class="card md">' + md(mod.summary) + '</article>' +
      (mod.source ? '<p class="muted small">Источник: ' + esc(mod.source) + '</p>' : '') +
      '<div class="row"><a class="btn secondary" href="#/m/' + mod.id + '/cards">Карточки</a><a class="btn secondary" href="#/m/' + mod.id + '/quiz">Тест</a></div>';
  }
  function sectionOf(id) {
    for (var i = 0; i < DATA.sections.length; i++) if (DATA.sections[i].modules.indexOf(id) >= 0) return DATA.sections[i].title;
    return '';
  }

  /* ----- Карточки ----- */
  function startCards(el, cards, opts) {
    var due = cards.filter(function (c) { return isDue(c.id); });
    var fresh = cards.filter(function (c) { return !cardState(c.id); });
    var queue = shuffle(due).concat(shuffle(fresh).slice(0, NEW_PER_SESSION));
    if (!queue.length && opts.allowAll) queue = [];
    if (!queue.length) {
      var nextDue = cards.map(function (c) { var s = cardState(c.id); return s ? s.due : Infinity; }).reduce(function (a, b) { return Math.min(a, b); }, Infinity);
      var when = nextDue === Infinity ? '' : ' Следующее повторение: ' + new Date(nextDue).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + '.';
      el.innerHTML = '<div class="empty"><span class="big">✓</span>На сегодня всё повторено.' + when + '</div>' +
        '<button class="btn ghost" id="cramBtn">Пролистать все карточки ещё раз</button>';
      document.getElementById('cramBtn').onclick = function () { runCards(el, shuffle(cards), opts, true); };
      return;
    }
    runCards(el, queue, opts, false);
  }
  function runCards(el, queue, opts, cram) {
    var s = session = { kind: 'cards', queue: queue.slice(), done: 0, total: queue.length, flipped: false, stats: { again: 0, hard: 0, good: 0 } };
    function render() {
      if (session !== s) return;
      if (!s.queue.length) {
        el.innerHTML = '<div class="card score"><b>✓</b><p>Сессия закончена: ' + s.total + ' ' + plural(s.total, 'карточка', 'карточки', 'карточек') + '.</p>' +
          '<p class="muted small">Помню: ' + s.stats.good + ' · Сомневаюсь: ' + s.stats.hard + ' · Не помню: ' + s.stats.again + '</p></div>' +
          '<a class="btn secondary" href="' + (opts.back || '#/') + '">Готово</a>';
        updateDot();
        return;
      }
      var c = s.queue[0];
      var mod = DATA.modules[c.module];
      var pct = Math.round(100 * s.done / s.total);
      el.innerHTML = '<div class="fc-progress"><span>' + (s.done + 1 > s.total ? s.total : s.done + 1) + ' из ' + s.total + (cram ? ' · без учёта прогресса' : '') + '</span>' +
        (c.extra ? '<span class="badge">сверх курса</span>' : '') + '</div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="flash" id="flash" role="button" tabindex="0"><div class="src"><span>' + esc(mod ? mod.title : '') + '</span></div>' +
        '<div class="q">' + inline(c.q) + '</div>' +
        (s.flipped ? '<div class="a"><div class="md">' + md(c.a) + '</div></div>' : '<div class="hint">Нажми, чтобы увидеть ответ</div>') +
        '</div>' +
        (s.flipped ? '<div class="grade"><button class="g-again" data-g="again">Не помню<small>ещё раз</small></button>' +
          '<button class="g-hard" data-g="hard">Сомневаюсь<small>скоро</small></button>' +
          '<button class="g-good" data-g="good">Помню<small>' + nextLabel(c) + '</small></button></div>' : '');
      var f = document.getElementById('flash');
      f.onclick = function () { if (!s.flipped) { s.flipped = true; render(); } };
      Array.prototype.forEach.call(el.querySelectorAll('.grade button'), function (b) {
        b.onclick = function () {
          var g = b.getAttribute('data-g');
          s.stats[g]++;
          if (!cram) grade(c, g);
          s.queue.shift();
          if (g === 'again') s.queue.splice(Math.min(3, s.queue.length), 0, c); // вернём через пару карточек
          else s.done++;
          s.flipped = false;
          render();
        };
      });
    }
    render();
  }
  function nextLabel(c) {
    var st = cardState(c.id);
    var box = Math.min(INTERVALS.length - 1, (st ? st.box : 0) + 1);
    var d = INTERVALS[box];
    return 'через ' + d + ' ' + plural(d, 'день', 'дня', 'дней');
  }

  /* ----- Тест ----- */
  function startQuiz(el, questions, opts) {
    if (!questions.length) { el.innerHTML = '<div class="empty"><span class="big">?</span>Вопросов пока нет.</div>'; return; }
    var s = session = { kind: 'quiz', list: shuffle(questions), i: 0, right: 0, answered: false, wrongList: [] };
    function render() {
      if (session !== s) return;
      if (s.i >= s.list.length) {
        var pct = Math.round(100 * s.right / s.list.length);
        if (opts.scope) {
          var prev = store.quiz[opts.scope] || {};
          store.quiz[opts.scope] = { best: Math.max(prev.best || 0, pct), last: pct, at: now() };
          saveStore();
        }
        el.innerHTML = '<div class="card score"><b>' + pct + '%</b><p>' + s.right + ' из ' + s.list.length + ' верно</p>' +
          (s.wrongList.length ? '<p class="muted small">Вопросы с ошибками попали в раздел «Ошибки»</p>' : '<p class="muted small">Без ошибок 🎉</p>') + '</div>' +
          '<div class="stack"><button class="btn" id="again">Пройти ещё раз</button>' +
          (s.wrongList.length ? '<button class="btn secondary" id="redo">Повторить только ошибки</button>' : '') + '</div>';
        document.getElementById('again').onclick = function () { startQuiz(el, questions, opts); };
        var rd = document.getElementById('redo');
        if (rd) rd.onclick = function () { startQuiz(el, s.wrongList, { scope: null }); };
        return;
      }
      var q = s.list[s.i];
      if (!q._opts) q._opts = shuffle(q.options);
      var mod = DATA.modules[q.module];
      var letters = 'АБВГДЕЖ';
      var html = '<div class="fc-progress"><span>Вопрос ' + (s.i + 1) + ' из ' + s.list.length + '</span>' +
        (q.extra ? '<span class="badge">сверх курса</span>' : (opts.showModule && mod ? '<span>' + esc(mod.title) + '</span>' : '')) + '</div>' +
        '<div class="bar"><i style="width:' + Math.round(100 * s.i / s.list.length) + '%"></i></div>' +
        '<div class="qtext">' + inline(q.q) + '</div><div class="opts">';
      q._opts.forEach(function (o, k) {
        var cls = '';
        if (s.answered) { if (o.ok) cls = ' right'; else if (k === s.picked) cls = ' wrong'; }
        html += '<button class="opt' + cls + '" data-k="' + k + '"' + (s.answered ? ' disabled' : '') + '><span class="l">' + letters[k] + '</span><span>' + inline(o.t) + '</span></button>';
      });
      html += '</div>';
      if (s.answered) {
        var ok = q._opts[s.picked].ok;
        html += '<div class="explain"><div class="verdict ' + (ok ? 'ok">Верно' : 'no">Неверно') + '</div>' + (q.explain ? '<div class="md">' + md(q.explain) + '</div>' : '') + '</div>' +
          '<button class="btn" id="next" style="margin-top:14px">' + (s.i + 1 < s.list.length ? 'Дальше' : 'Результат') + '</button>';
      }
      el.innerHTML = html;
      Array.prototype.forEach.call(el.querySelectorAll('.opt'), function (b) {
        b.onclick = function () {
          if (s.answered) return;
          s.picked = +b.getAttribute('data-k');
          s.answered = true;
          if (q._opts[s.picked].ok) { s.right++; delete store.wrong[q.id]; }
          else { s.wrongList.push(q); store.wrong[q.id] = now(); }
          saveStore();
          render();
        };
      });
      var nx = document.getElementById('next');
      if (nx) nx.onclick = function () { s.i++; s.answered = false; s.picked = null; render(); window.scrollTo(0, 0); };
    }
    render();
  }

  function viewReview() {
    setHeader('Повторить'); setNav('review');
    var cards = allCards();
    var due = cards.filter(function (c) { return isDue(c.id); });
    if (due.length) {
      $app.innerHTML = '<p class="muted small">Карточки из всех тем, у которых подошёл срок.</p><div id="rv"></div>';
      return runCards(document.getElementById('rv'), shuffle(due), { back: '#/' }, false);
    }
    var started = DATA.order.filter(function (id) {
      var m = DATA.modules[id]; return m && m.cards.some(function (c) { return cardState(c.id); }) && m.cards.some(function (c) { return !cardState(c.id); });
    });
    var html = '<div class="empty"><span class="big">✓</span>Сроки повторения ещё не подошли.</div>';
    html += '<h2 class="section">Начать новую тему</h2><ul class="modlist">';
    var list = started.concat(DATA.order.filter(function (id) { return started.indexOf(id) < 0; }));
    list.slice(0, 8).forEach(function (id) {
      var m = DATA.modules[id]; if (!m) return;
      var fresh = m.cards.filter(function (c) { return !cardState(c.id); }).length;
      if (!fresh) return;
      html += '<li><a href="#/m/' + id + '/cards">' + ring(moduleProgress(m)) + '<span class="t"><b>' + esc(m.title) + '</b><span>новых карточек: ' + fresh + '</span></span><span class="chev">›</span></a></li>';
    });
    $app.innerHTML = html + '</ul>';
  }

  function viewMistakes() {
    setHeader('Ошибки'); setNav('mistakes');
    var all = [];
    DATA.order.forEach(function (id) { var m = DATA.modules[id]; if (m) all = all.concat(m.quiz); });
    var wrong = all.filter(function (q) { return store.wrong[q.id]; });
    if (!wrong.length) {
      $app.innerHTML = '<div class="empty"><span class="big">✓</span>Ошибок нет. Вопросы, на которые ответишь неверно в тестах, будут собираться здесь.</div>' +
        '<h2 class="section">Тест по всем темам</h2><button class="btn secondary" id="mix">Случайные 20 вопросов</button>';
      document.getElementById('mix').onclick = function () {
        $app.innerHTML = '<div id="qz"></div>';
        startQuiz(document.getElementById('qz'), shuffle(all).slice(0, 20), { scope: null, showModule: true });
      };
      return;
    }
    $app.innerHTML = '<p class="muted small">' + wrong.length + ' ' + plural(wrong.length, 'вопрос', 'вопроса', 'вопросов') + ' с ошибками. Ответишь верно — вопрос уйдёт из списка.</p><div id="qz"></div>';
    startQuiz(document.getElementById('qz'), wrong, { scope: null, showModule: true });
  }

  function viewArticles(k) {
    setHeader('Статьи'); setNav('articles');
    var cats = [];
    DATA.articles.forEach(function (a) { if (a.k && cats.indexOf(a.k) < 0) cats.push(a.k); });
    var list = DATA.articles.filter(function (a) { return !k || a.k === k; });
    var html = '<p class="muted small">Разборы одной темы на 5–8 минут: механизмы, исследования, рисунки и вопросы для самопроверки. Новые сверху.</p>' +
      '<div class="chips"><a href="#/articles" class="' + (!k ? 'on' : '') + '">Все</a>' +
      cats.map(function (c) { return '<a href="#/articles?k=' + encodeURIComponent(c) + '" class="' + (k === c ? 'on' : '') + '">' + esc(c) + '</a>'; }).join('') + '</div>';
    if (!list.length) html += '<div class="empty">Статей пока нет</div>';
    else html += '<ul class="modlist">' + list.map(function (a) {
      return '<li><a href="articles/' + a.n + '.html"><span class="num">' + a.n + '</span><span class="t"><b>' + esc(a.t) + '</b>' +
        '<span>' + esc(a.k) + (a.min ? ' · ' + a.min + ' мин' : '') + (a.d ? ' · ' + esc(a.d) : '') + '</span>' +
        (a.desc ? '<span class="desc">' + esc(a.desc) + '</span>' : '') + '</span><span class="chev">›</span></a></li>';
    }).join('') + '</ul>';
    $app.innerHTML = html;
  }

  function viewSearch(q) {
    setHeader('Поиск'); setNav('search');
    $app.innerHTML = '<div class="search"><input id="sq" type="search" placeholder="Например: тропонин, ротаторная манжета, RIR" autocomplete="off" value="' + esc(q) + '"></div><div id="res" style="margin-top:14px"></div>';
    var input = document.getElementById('sq');
    var t = null;
    input.oninput = function () { clearTimeout(t); t = setTimeout(function () { doSearch(input.value); history.replaceState(null, '', '#/search?q=' + encodeURIComponent(input.value)); }, 150); };
    if (q) doSearch(q); else input.focus();
  }
  function doSearch(q) {
    var res = document.getElementById('res');
    q = q.trim().toLowerCase();
    if (q.length < 2) { res.innerHTML = ''; return; }
    var hits = [];
    function snippet(text) {
      var plain = text.replace(/```svg[\s\S]*?```/g, ' ').replace(/^\s*\^\s+/gm, '').replace(/[#*`>|]/g, ' ').replace(/\s+/g, ' ');
      var i = plain.toLowerCase().indexOf(q);
      if (i < 0) return null;
      var s = Math.max(0, i - 60), e = Math.min(plain.length, i + q.length + 80);
      var frag = (s > 0 ? '…' : '') + plain.slice(s, e) + (e < plain.length ? '…' : '');
      return esc(frag).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), function (m) { return '<mark>' + m + '</mark>'; });
    }
    DATA.order.forEach(function (id) {
      var m = DATA.modules[id]; if (!m) return;
      var sn;
      if (m.title.toLowerCase().indexOf(q) >= 0) hits.push({ href: '#/m/' + id, t: m.title, s: 'Тема' });
      if ((sn = snippet(m.summary))) hits.push({ href: '#/m/' + id + '/summary', t: m.title + ' · конспект', s: sn });
      if ((sn = snippet(m.extra))) hits.push({ href: '#/m/' + id + '/extra', t: m.title + ' · сверх курса', s: sn });
      m.cards.forEach(function (c) {
        var s2 = snippet(c.q + ' — ' + c.a);
        if (s2) hits.push({ href: '#/m/' + id + '/cards', t: m.title + ' · карточка', s: s2 });
      });
    });
    DATA.scenes.forEach(function (x) {
      var sn = snippet(x.h + ' — ' + x.t);
      if (sn) hits.push({ href: x.u, t: '3D · ' + x.h, s: sn });
    });
    DATA.articles.forEach(function (a) {
      var sn = snippet(a.t + ' — ' + (a.desc || ''));
      if (sn) hits.push({ href: 'articles/' + a.n + '.html', t: 'Статья ' + a.n + ' · ' + a.t, s: sn });
    });
    if (!hits.length) { res.innerHTML = '<div class="empty">Ничего не нашлось</div>'; return; }
    res.innerHTML = '<div class="card" style="padding:0">' + hits.slice(0, 60).map(function (h) {
      return '<a class="hit" href="' + h.href + '"><b>' + esc(h.t) + '</b><span>' + h.s + '</span></a>';
    }).join('') + '</div>';
  }

  function viewAbout() {
    setHeader('Инфо'); setNav('about');
    $app.innerHTML =
      '<section class="card md">' +
      '<h2>Что это</h2><p>Конспекты, карточки и тесты по лекциям курса Body Coach, собранные однокурсником. Это неофициальное дополнение к видео и конспектам курса. Оно их не заменяет.</p>' +
      '<p><span class="badge course">курс</span> — то, что даёт Body Coach. <span class="badge">сверх курса</span> — учебники, исследования и наши заметки. Где курс и данные расходятся, это отмечено.</p>' +
      '<h2>Как учиться</h2><ol><li>Посмотри лекцию.</li><li>Прочитай «Конспект» темы.</li><li>Открой кнопки «Посмотреть» вверху темы: там то же самое движется в 3D.</li><li>Пройди «Карточки»: честно отмечай «помню / сомневаюсь / не помню». Приложение само напомнит повторить в нужный день.</li><li>Перед тестом курса пройди «Тест» и раздел «Ошибки».</li></ol>' +
      '<h2>Как поставить на экран телефона</h2><p><b>iPhone:</b> открой ссылку в Safari → «Поделиться» → «На экран „Домой“».<br><b>Android:</b> Chrome → меню ⋮ → «Добавить на главный экран».</p><p>После первого открытия всё работает без интернета. Прогресс хранится только на твоём телефоне.</p>' +
      '<h2>Нашёл ошибку?</h2><p>Напиши в общий чат курса: тему и что не так. Исправим.</p>' +
      '</section>' +
      '<button class="btn danger" id="reset">Сбросить мой прогресс</button>' +
      '<p class="muted small" style="text-align:center;margin-top:16px">Версия ' + APP_VERSION + '</p>';
    document.getElementById('reset').onclick = function () {
      if (confirm('Удалить весь прогресс карточек и тестов на этом устройстве?')) {
        store = { cards: {}, quiz: {}, wrong: {} }; saveStore(); route();
      }
    };
  }

  window.__konspekt = DATA; // для проверок

  /* ---------- Старт ---------- */
  window.addEventListener('hashchange', route);
  load().then(route).catch(function () {
    $app.innerHTML = '<div class="empty"><span class="big">⚠</span>Не получилось загрузить конспекты. Проверь интернет и обнови страницу.</div>';
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () {});
    /* 3D-файлы для офлайна докачиваем в фоне, когда главная уже открылась */
    navigator.serviceWorker.ready.then(function (r) { setTimeout(function () { if (r.active) r.active.postMessage('heavy'); }, 5000); }).catch(function () {});
  }
})();
