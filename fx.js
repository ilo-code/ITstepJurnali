(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  // 1) inertial smooth scrolling (Lenis, if it loaded)
  if (window.Lenis && !reduce) {
    var L = new Lenis({ lerp: 0.08 }); window.__lenis = L;
    (function r(t) { L.raf(t); requestAnimationFrame(r); })(0);
  }

  // 2) scroll progress bar
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  // 3) hero: words rise from a mask, logo-steps grow behind the title
  var floatBox = null;
  var hero = document.querySelector('.hero'), hi = document.querySelector('.hero-inner'), stepsBox = null;
  if (hero && hi) {
    var h1 = hi.querySelector('h1');
    h1.innerHTML = h1.textContent.trim().split(/\s+/).map(function (w, i) {
      return '<span class="hw"><span style="transition-delay:' + (i * 0.15) + 's">' + w + '</span></span>';
    }).join(' ');
    stepsBox = document.createElement('div');
    stepsBox.className = 'hero-steps';
    for (var i = 0; i < 4; i++) {
      var b = document.createElement('i');
      b.style.setProperty('--h', (32 + i * 20) + '%');
      b.style.transitionDelay = (0.2 + i * 0.3) + 's';
      stepsBox.appendChild(b);
    }
    hero.appendChild(stepsBox);
    var cta = document.createElement('a');
    cta.className = 'hero-cta'; cta.href = '#'; cta.textContent = 'წაიკითხე უახლესი →';
    cta.addEventListener('click', function (e) {
      e.preventDefault();
      var t = document.querySelector('.feed-section');
      if (window.__lenis) window.__lenis.scrollTo(t, { offset: -70 }); else t.scrollIntoView({ behavior: 'smooth' });
    });
    hi.appendChild(cta);
    var AR = window.ARTICLES || [];
    floatBox = document.createElement('div');
    floatBox.className = 'hero-float';
    floatBox.innerHTML = AR.slice(0, 2).map(function (a) {
      return '<a class="fc" href="article.html?id=' + encodeURIComponent(a.id) + '"><span class="card-tag ' + a.tagClass + '">' + a.category + '</span><strong>' + a.title + '</strong><small>' + a.date + '</small></a>';
    }).join('') + '<div class="fc fc-stat"><b>' + AR.length + '</b><span>სტატია ჟურნალში</span></div>';
    floatBox.querySelectorAll('.fc').forEach(function (c, i) { c.style.transitionDelay = (0.1 + i * 0.12) + 's'; });
    hero.appendChild(floatBox);
    setTimeout(function () { hero.classList.add('hero-go'); }, document.getElementById('intro') ? (window.__introMs || 2000) : 100);
  }

  // 4) text that "lights up" word by word while scrolling
  var sc = document.querySelectorAll('.scrub');
  sc.forEach(function (p) {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w, i) {
      return '<span class="hw"><span style="transition-delay:' + (i * 0.07) + 's">' + w + '</span></span>';
    }).join(' ');
  });
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('scrub-go'); sio.unobserve(e.target); } });
    }, { threshold: 0.25 });
    sc.forEach(function (p) { sio.observe(p); });
  } else sc.forEach(function (p) { p.classList.add('scrub-go'); });

  // 5) banners expand from a rounded card to full width
  var banners = document.querySelectorAll('.category-preview-banner');
  var header = document.querySelector('.site-header'), last = 0;

  // 6) floating chapter pill (home page) with a sliding indicator
  var chap = [], links = [], ind = null, toc = null, curAct = -1;
  if (hero) {
    var cp = document.querySelectorAll('.category-preview');
    var defs = [['მთავარი', hero], ['პოსტები', document.querySelector('.feed-section')]].filter(function (d) { return d[1]; });
    toc = document.createElement('nav');
    toc.className = 'toc';
    toc.innerHTML = '<span class="toc-ind"></span>' + defs.map(function (d, i) { return '<a href="#" data-i="' + i + '">' + d[0] + '</a>'; }).join('');
    document.body.appendChild(toc);
    links = toc.querySelectorAll('a'); ind = toc.querySelector('.toc-ind');
    defs.forEach(function (d, i) {
      chap.push(d[1]);
      links[i].addEventListener('click', function (e) {
        e.preventDefault();
        if (window.__lenis) window.__lenis.scrollTo(d[1], { offset: -70 });
        else d[1].scrollIntoView({ behavior: 'smooth' });
      });
    });
  }
  var stmt = document.querySelector('.statement');

  function frame() {
    var y = window.scrollY, vh = window.innerHeight;
    bar.style.transform = 'scaleX(' + (y / Math.max(1, document.documentElement.scrollHeight - vh)) + ')';
    if (header) {
      if (y > 200 && y > last + 4) header.classList.add('hide');
      else if (y < last - 4 || y < 200) header.classList.remove('hide');
    }
    last = y;
    if (stmt) { var sr = stmt.getBoundingClientRect(); document.body.classList.toggle('theme-dark', sr.top < vh * 0.5 && sr.bottom > vh * 0.5); }
    if (chap.length) {
      var act = 0;
      chap.forEach(function (el, i) { if (el.getBoundingClientRect().top <= vh * 0.4) act = i; });
      if (act !== curAct) {
        curAct = act;
        links.forEach(function (a, j) { a.classList.toggle('on', j === act); });
        ind.style.width = links[act].offsetWidth + 'px';
        ind.style.transform = 'translateX(' + links[act].offsetLeft + 'px)';
      }
      toc.classList.toggle('show', y > vh * 0.6);
    }
    if (hero && hi) {
      var hp = clamp(y / hero.offsetHeight, 0, 1);
      hi.style.transform = 'translateY(' + (y * 0.3) + 'px)';
      hi.style.opacity = 1 - hp * 1.1;
      hero.style.transform = 'scale(' + (1 - hp * 0.06) + ')';
      hero.style.borderRadius = (hp * 24) + 'px';
      stepsBox.style.transform = 'translateY(' + (y * 0.12) + 'px)';
      floatBox.style.transform = 'translateY(calc(-50% + ' + (y * 0.18) + 'px))';
    }
    banners.forEach(function (bn) {
      var e = 1 - clamp((vh - bn.getBoundingClientRect().top) / (vh * 0.75), 0, 1);
      bn.style.clipPath = 'inset(0 ' + (e * 9) + '% 0 ' + (e * 9) + '% round ' + (e * 36) + 'px)';
    });
    requestAnimationFrame(frame);
  }
  // marquee band under the hero
  if (hero) {
    var words = ['განვითარდი და განავითარე', 'სტატიები', 'ღონისძიებები', 'გართობა', 'Step School Georgia', 'მოსწავლეების ხმა'];
    var pills = words.map(function (w) { return '<span class="mq-pill">' + w + '</span>'; }).join('');
    var mq = document.createElement('div');
    mq.className = 'marquee';
    mq.innerHTML = '<div class="mq-track">' + pills + pills + pills + pills + '</div>';
    hero.after(mq);
  }

  // masked line reveal for titles
  if (!reduce && 'IntersectionObserver' in window) {
    var tt = document.querySelectorAll('.section-title,.page-header h1');
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('mk-in'); mio.unobserve(e.target); } });
    }, { threshold: 0.3 });
    tt.forEach(function (t) { t.innerHTML = '<span class="mk"><span>' + t.innerHTML + '</span></span>'; mio.observe(t); });
  }


  // ===== TEXT REVEAL (Webflow-style): every word rises out of its own mask =====
  if (!reduce && 'IntersectionObserver' in window) {
    var SKIP = '.hero,.scrub,.section-title,.page-header h1,.fc,.toc,.marquee,.slogan-ribbon';
    var txt = [].filter.call(document.querySelectorAll('h1,h2,h3,h4,p,li'), function (el) {
      return !el.closest(SKIP) && el.textContent.trim();
    });
    txt.forEach(function (el) {
      var n = 0;
      (function walk(node) {
        [].slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            if (!c.nodeValue.trim()) return;
            var f = document.createDocumentFragment();
            c.nodeValue.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { f.appendChild(document.createTextNode(' ')); return; }
              var m = document.createElement('span'), i = document.createElement('span');
              m.className = 'tw'; i.className = 'tw-i';
              i.style.transitionDelay = Math.min(n++ * 0.035, 0.7) + 's';
              i.textContent = part; m.appendChild(i); f.appendChild(m);
            });
            c.parentNode.replaceChild(f, c);
          } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
        });
      })(el);
      el.classList.add('t-split');
    });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('t-in'); tio.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    setTimeout(function () { txt.forEach(function (el) { tio.observe(el); }); },
      document.getElementById('intro') ? (window.__introMs || 2000) : 0);
  }

  if (!reduce) frame();
})();