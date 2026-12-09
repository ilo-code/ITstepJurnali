(function () {
  var A = window.ARTICLES || [];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // if an image file is missing, show the grey placeholder instead of a broken icon
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-img')) {
      var d = document.createElement('div');
      d.className = t.className + ' img-placeholder'; d.textContent = 'სურათი';
      t.replaceWith(d);
    }
  }, true);

  function img(a, cls) {
    return a.image
      ? '<img class="' + cls + '" src="' + a.image + '" alt="' + a.title.replace(/"/g, '&quot;') + '" loading="lazy" decoding="async" data-img>'
      : '<div class="' + cls + ' img-placeholder">სურათი</div>';
  }
  var curId = new URLSearchParams(location.search).get('id');
  function href(a) { return 'article.html?id=' + encodeURIComponent(a.id); }

  var E = window.EVENTS || [];
  function fhref(a) { return href(a); }

  var T = {
    event: function (a) {
      return '<div class="card">' + img(a, 'card-img') + '<div class="card-body">' +
        '<span class="card-tag ' + a.tagClass + '">' + a.category + '</span>' +
        '<h3 class="card-title"><a href="' + href(a) + '">' + a.title + '</a></h3><p class="card-excerpt">' + a.excerpt + '</p>' +
        '<span class="card-date">' + a.date + '</span><p class="event-location">' + a.location + '</p></div></div>';
    },
    feed: function (a, i) {
      return '<article class="post' + (i === 0 ? ' post-big' : '') + '" data-type="' + a.type + '">' +
        '<a class="post-media" href="' + fhref(a) + '">' + img(a, 'post-img') + '</a>' +
        '<div class="post-body"><span class="card-tag ' + a.tagClass + '">' + a.category + '</span>' +
        '<h3 class="post-title"><a href="' + fhref(a) + '">' + a.title + '</a></h3>' +
        '<p class="post-excerpt">' + a.excerpt + '</p>' +
        '<div class="post-meta"><span>' + (a.author || a.location || '') + '</span><span>' + a.date + '</span></div></div></article>';
    },
    card: function (a) {
      return '<div class="card">' + img(a, 'card-img') + '<div class="card-body">' +
        '<span class="card-tag ' + a.tagClass + '">' + a.category + '</span>' +
        '<h3 class="card-title"><a href="' + href(a) + '">' + a.title + '</a></h3>' +
        '<p class="card-excerpt">' + a.excerpt + '</p><span class="card-date">' + a.date + '</span></div></div>';
    },
    item: function (a) {
      return '<div class="article-item">' + img(a, 'article-item-img') + '<div class="article-item-body">' +
        '<span class="card-tag ' + a.tagClass + '" style="margin-bottom:8px;">' + a.category + '</span>' +
        '<h2 class="article-item-title"><a href="' + href(a) + '">' + a.title + '</a></h2>' +
        '<p class="article-item-excerpt">' + a.excerpt + '</p>' +
        '<div class="article-meta"><span>' + a.author + '</span><span>' + a.date + '</span></div></div></div>';
    },
    mini: function (a) {
      return '<div class="mini-card">' + img(a, 'mini-card-img') + '<div class="mini-card-body">' +
        '<p class="mini-card-title"><a href="' + href(a) + '">' + a.title + '</a></p>' +
        '<span class="mini-card-date">' + a.date + '</span></div></div>';
    }
  };

  // 1) render lists from articles.js
  document.querySelectorAll('[data-render]').forEach(function (el) {
    var p = el.getAttribute('data-render').split(':');
    var kind = p[0], type = p[1];
    var src = kind === 'event' ? E : kind === 'feed' ? A.concat(E) : A;
    var L = type ? src.filter(function (a) { return a.type === type; }) : src;
    if (el.hasAttribute('data-exclude-current')) L = L.filter(function (a) { return a.id !== curId; });
    var lim = parseInt(el.getAttribute('data-limit'), 10);
    if (lim) L = L.slice(0, lim);
    var html;
    if (kind === 'popular') {
      html = L.map(function (a, i) {
        return '<li><span class="popular-num">0' + (i + 1) + '</span><a href="' + href(a) + '">' + a.title + '</a></li>';
      }).join('');
    } else if (kind === 'tags') {
      var seen = {};
      html = L.filter(function (a) { return !seen[a.category] && (seen[a.category] = 1); })
        .map(function (a) { return '<a href="articles.html">' + a.category + '</a>'; }).join('');
    } else {
      html = L.map(T[kind]).join('');
    }
    el.innerHTML = html || '<p class="empty-note">მალე დაემატება...</p>';
  });

  // 1b) home feed filter tabs
  var tabs = document.querySelectorAll('.feed-tabs button'), feed = document.querySelector('.feed');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.toggle('on', x === b); });
      var f = b.getAttribute('data-f'), first = true;
      feed.querySelectorAll('.post').forEach(function (p) {
        var show = f === 'all' || p.getAttribute('data-type') === f;
        p.hidden = !show;
        p.classList.remove('post-big', 'pin');
        if (show) { if (first) { p.classList.add('post-big'); first = false; } void p.offsetWidth; p.classList.add('pin'); }
      });
    });
  });

  // 2) single article page
  var box = document.getElementById('article-view');
  if (box) {
    var id = new URLSearchParams(location.search).get('id');
    var a = A.concat(E).filter(function (x) { return x.id === id; })[0];
    if (!a) {
      box.innerHTML = '<p class="empty-note">სტატია ვერ მოიძებნა. <a href="articles.html">← სტატიებზე დაბრუნება</a></p>';
    } else {
      document.title = a.title + ' — ჟურნალი Step';
      box.innerHTML =
        '<a class="article-back" href="' + (a.type === 'fun' ? 'entertainment.html' : a.type === 'event' ? 'events.html' : 'articles.html') + '">← უკან</a><br>' +
        '<span class="card-tag ' + a.tagClass + '">' + a.category + '</span>' +
        '<h1>' + a.title + '</h1><p class="article-lead">' + a.lead + '</p>' +
        '<div class="article-meta"><span>' + a.author + '</span><span>' + a.date + '</span></div>' +
        img(a, 'article-cover') + '<div class="article-body">' + a.body + '</div>';
    }
  }

  // 3) intro (home page only)
  var isIndex = /(^|\/)(index\.html)?$/.test(location.pathname);
  var wait = 0;
  if (isIndex && !reduce) {
    // logo.png is 700x698; every piece below is cut out of it by pixel box [x0, y0, x1, y1]
    var LW = 700, LH = 698;
    var pc = function (v, d) { return (v / d * 100).toFixed(3) + '%'; };
    var box = function (b) { // clip-path that keeps only this box of the image
      return 'inset(' + pc(b[1], LH) + ' ' + pc(LW - b[2], LW) + ' ' + pc(LH - b[3], LH) + ' ' + pc(b[0], LW) + ')';
    };
    var piece = function (cls, b, win, delay) { // win = the "window" the piece moves through
      return '<div class="ip-win" style="clip-path:' + box(win) + '">' +
        '<img class="ip ' + cls + '" src="logo.png" alt="" style="clip-path:' + box(b) + ';animation-delay:' + delay + 's"></div>';
    };
    var FLOOR = 536, ALL = [0, 0, LW, LH];
    var bars = [[86, 323, 207, FLOOR], [219, 275, 340, FLOOR], [353, 222, 474, FLOOR], [486, 174, 607, FLOOR]];       // S T E P
    var it = [[91, 556, 117, 653], [119, 556, 172, 653]];                                                         // I T
    var aca = [[189, 556, 249], [250, 556, 307], [307, 556, 368], [369, 556, 426], [430, 556, 474], [477, 556, 551], [552, 556, 609]]; // A C A D E M Y
    var band = [80, 554, 620, 655];
    // the man: tight outline traced around the silhouette (the PNG has a faint haze, so no rectangle cut)
    var man = 'polygon(27.71% 2.72%,25.86% 2.72%,25.00% 3.58%,24.43% 5.16%,24.71% 7.74%,19.43% 12.89%,18.71% 13.90%,18.14% 15.19%,18.14% 18.05%,16.71% 18.34%,14.71% 19.20%,15.86% 24.21%,16.00% 26.22%,16.71% 26.36%,16.86% 26.79%,17.57% 26.79%,17.86% 27.22%,18.71% 27.22%,20.14% 26.65%,21.71% 26.65%,21.86% 27.65%,22.29% 28.22%,22.00% 34.67%,19.00% 41.69%,18.57% 43.55%,18.43% 46.42%,20.86% 46.42%,21.00% 46.13%,21.86% 46.42%,24.14% 46.42%,25.43% 45.70%,25.43% 44.99%,25.14% 44.70%,24.00% 44.56%,23.14% 44.13%,22.57% 43.41%,23.14% 41.83%,25.86% 36.82%,26.57% 34.10%,27.00% 28.94%,27.57% 28.37%,29.43% 28.08%,34.29% 29.51%,34.14% 36.39%,34.43% 38.68%,34.86% 39.54%,36.43% 39.54%,37.00% 38.97%,39.86% 38.83%,41.29% 38.11%,41.29% 37.39%,41.00% 37.11%,39.57% 37.11%,38.29% 36.25%,38.29% 31.66%,38.86% 28.08%,38.57% 26.93%,36.43% 25.07%,31.00% 22.49%,30.71% 21.78%,29.14% 21.20%,29.14% 20.34%,29.71% 20.20%,33.14% 21.35%,35.43% 21.49%,35.86% 20.77%,36.00% 19.20%,30.29% 16.76%,28.71% 12.32%,27.43% 9.74%,27.71% 9.17%,29.00% 9.03%,29.29% 7.59%,29.57% 7.31%,29.14% 3.44%)';

    var html = '<div class="intro-panels"><i></i><i></i><i></i><i></i></div><div class="intro-logo">' +
      '<span class="ip-floor" style="left:' + pc(86, LW) + ';right:' + pc(LW - 607, LW) + ';top:' + pc(FLOOR, LH) + '"></span>';
    bars.forEach(function (b, i) { html += piece('ip-bar', b, [0, 0, LW, FLOOR], 0.35 + i * 0.16); });
    html += '<div class="ip-win"><img class="ip ip-man" src="logo.png" alt="" style="clip-path:' + man + '"></div>';
    it.forEach(function (b, i) { html += piece('ip-it', b, band, 1.75 + i * 0.09); });
    aca.forEach(function (b, i) { html += piece('ip-aca', [b[0], b[1], b[2], 653], band, 1.95 + i * 0.065); });
    html += '<span class="ip-shine"></span></div>';

    var o = document.createElement('div');
    o.id = 'intro';
    o.setAttribute('aria-hidden', 'true');
    o.innerHTML = html;
    document.body.appendChild(o);
    document.body.classList.add('intro-lock');
    setTimeout(function () { o.classList.add('hide'); }, 3300);
    setTimeout(function () { o.remove(); document.body.classList.remove('intro-lock'); }, 4500);
    wait = window.__introMs = 3400;
  }

  // 4) scroll reveal — elements pop up from below
  if (!reduce && 'IntersectionObserver' in window) {
    var sel = '.page-header .container>p,.category-preview-banner,.card,.mini-card,' +
      '.article-item,.post,.team-card,.sidebar-widget,.about-text,.about-cover,.article-full>*,.footer-col';
    var els = document.querySelectorAll(sel);
    els.forEach(function (el) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = (idx % 3) * 0.12 + 's';
      el.classList.add('reveal');
    });
    setTimeout(function () {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var t = e.target;
          t.classList.add('in');
          io.unobserve(t);
          setTimeout(function () { t.classList.remove('reveal', 'in'); t.style.transitionDelay = ''; }, 1900);
        });
      }, { threshold: 0.1 });
      els.forEach(function (el) { io.observe(el); });
    }, wait);
  }
})();