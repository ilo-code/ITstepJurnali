// ფოტოები (Unsplash, უფასო ლიცენზია) — id → სურათის მისამართი.
// ეს სკრიპტი articles.js-ის შემდეგ და enhance.js-მდე ეშვება, ამიტომ სურათებს დახატვამდე ცვლის.
// ახალ სტატიას აქ ჩამატება არ სჭირდება: თუ id აქ არ არის, articles.js-ის image ველი გამოიყენება.
(function () {
  var U = function (id) { return 'https://images.unsplash.com/' + id + '?w=1400&q=80&auto=format&fit=crop'; };
  var PHOTOS = {
    'school-life-skills': U('photo-1522202176988-66273c2fd55f'),
    'student-habits':     U('photo-1758874573514-92d42374d9a2'),
    'tools-attention':    U('photo-1484788984921-03950022c9ef'),
    'procrastination':    U('photo-1712000155290-ee65c0a82eda'),
    'subjects-talk':      U('photo-1503676260728-1c00da094a0b'),
    'coffee':             U('photo-1603889780734-c4fb812e65e6'),
    'ai-school':          U('photo-1758270705172-07b53627dfcb')
  };
  (window.ARTICLES || []).concat(window.EVENTS || []).forEach(function (a) {
    if (PHOTOS[a.id]) a.image = PHOTOS[a.id];
  });
})();

// Active nav link
(function () {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav a').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
})();

// Hamburger toggle
(function () {
  const btn = document.querySelector('.hamburger');
  const nav = document.querySelector('.site-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    nav.classList.toggle('open');
  });
})();