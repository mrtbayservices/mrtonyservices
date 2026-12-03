(function () {
  var SB = 'https://fdzxqwtenqfommrtdlvg.supabase.co';
  var KEY = 'sb_publishable_yfjJyP561U0tiQjTQW81kg_vEr131_r';
  var CATS = { gutter: 'Gutter', chimney: 'Chimney', dryer: 'Dryer Vent', painting: 'Painting', handyman: 'Handyman', plumbing: 'Plumbing' };
  // Supabase əlçatmaz olarsa göstərilən ehtiyat məzmun
  var FALLBACK = [{ src: '/images/chimneyPage.jpeg', title: 'Before and after chimney cleaning', cat: 'chimney', place: 'East Bay',
    text: 'Soot and build-up removed from the flue, plus a quick safety check.', in_gallery: true, in_projects: true }];
  var EMPTY = '<p class="center lead">New photos are being added. Call us for examples of our work.</p>';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function load() {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    return fetch(SB + '/rest/v1/work_items?select=file,cat,title,place,text,in_gallery,in_projects&visible=eq.true&order=created_at.desc',
      { headers: { apikey: KEY }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rows) {
        if (!rows.length) return FALLBACK;
        return rows.map(function (r) {
          r.src = SB + '/storage/v1/object/public/work/' + encodeURIComponent(r.file);
          return r;
        });
      })
      .catch(function () { return FALLBACK; })
      .then(function (items) { clearTimeout(timer); return items; });
  }

  function start(items) {
    var PHOTOS = items.filter(function (i) { return i.in_gallery; });
    var PROJECTS = items.filter(function (i) { return i.in_projects; });

    var pl = document.getElementById('projects-list');
    if (pl) pl.innerHTML = PROJECTS.length ? PROJECTS.map(function (p) {
      return '<article class="card work-card"><div class="ph"><img src="' + esc(p.src) + '" alt="' + esc(p.title) + '" loading="lazy" onerror="this.remove()"></div>' +
        '<h3>' + esc(p.title) + '</h3><p class="work-meta">' + esc(CATS[p.cat] || '') + (p.place ? ' · ' + esc(p.place) : '') + '</p><p>' + esc(p.text) + '</p></article>';
    }).join('') : EMPTY;

    var gg = document.getElementById('gallery-grid'), fb = document.getElementById('gallery-filters');
    if (!gg) return;
    var cur = 'all', dlg;
    function draw() {
      var html = PHOTOS.map(function (p, i) {
        return (cur === 'all' || p.cat === cur) ? '<button type="button" class="g-item" data-i="' + i + '"><img src="' + esc(p.src) + '" alt="' + esc(p.title) + '" loading="lazy"></button>' : '';
      }).join('');
      gg.innerHTML = html || EMPTY;
    }
    var cats = [];
    PHOTOS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    if (fb && cats.length > 1) {
      fb.innerHTML = '<button type="button" class="on" data-c="all">All</button>' + cats.map(function (c) { return '<button type="button" data-c="' + c + '">' + esc(CATS[c] || c) + '</button>'; }).join('');
      fb.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        cur = b.getAttribute('data-c');
        fb.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
        draw();
      });
    }
    gg.addEventListener('click', function (e) {
      var b = e.target.closest('.g-item'); if (!b || typeof HTMLDialogElement === 'undefined') return;
      var p = PHOTOS[+b.getAttribute('data-i')];
      if (!dlg) {
        dlg = document.createElement('dialog'); dlg.className = 'lightbox'; dlg.innerHTML = '<img alt="">';
        dlg.addEventListener('click', function () { dlg.close(); });
        document.body.appendChild(dlg);
      }
      var im = dlg.querySelector('img'); im.src = p.src; im.alt = p.title; dlg.showModal();
    });
    draw();
  }

    // Supabase cavab verənə qədər "skeleton" göstər
  function skeleton(n, tpl) { var s = ''; for (var i = 0; i < n; i++) s += tpl; return s; }
  var pl0 = document.getElementById('projects-list');
  if (pl0) pl0.innerHTML = skeleton(3, '<article class="card work-card" aria-hidden="true"><div class="ph sk"></div><div class="sk sk-line"></div><div class="sk sk-line s"></div></article>');
  var gg0 = document.getElementById('gallery-grid');
  if (gg0) gg0.innerHTML = skeleton(6, '<div class="g-sk sk" aria-hidden="true"></div>');

  load().then(start);
})();