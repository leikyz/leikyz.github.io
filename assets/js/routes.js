// Clean URLs for the one-page home: /about, /projects, /stack, /experience, /contact.
// Clicking a section link scrolls smoothly and updates the address bar without reloading;
// scrolling keeps the address in step with the section in view. Opening one of these
// addresses directly serves a copy of the home page (see _tools/build_routes.py), and
// this script jumps straight to the section before the page is shown.
(function () {
  var ROUTES = { about: 'about', projects: 'projects', skills: 'stack', experience: 'experience', contact: 'contact' };
  var IDS = {};
  Object.keys(ROUTES).forEach(function (id) { IDS[ROUTES[id]] = id; });

  var pathFor = function (id) { return '/' + ROUTES[id]; };
  var idFromLocation = function () {
    var seg = location.pathname.replace(/\/index\.html$/, '').replace(/^\/+|\/+$/g, '');
    if (IDS[seg]) return IDS[seg];
    var h = location.hash.slice(1);
    return ROUTES[h] ? h : null;
  };

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // Opened on /stack (or an old #skills link): jump there instantly, then show the page.
  var start = idFromLocation();
  if (start) {
    var el = document.getElementById(start);
    if (el) {
      var html = document.documentElement, prev = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      el.scrollIntoView({ block: 'start' });
      html.style.scrollBehavior = prev;
    }
    history.replaceState(null, '', pathFor(start));
  }
  document.documentElement.classList.remove('route-jump');

  // Section links: smooth scroll + address change, no reload.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var id = a.getAttribute('href').slice(1);
    if (!ROUTES[id]) return;
    var target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (location.pathname !== pathFor(id)) history.pushState(null, '', pathFor(id));
  });

  // Back / forward between sections.
  addEventListener('popstate', function () {
    var id = idFromLocation();
    if (id) document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
    else scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Keep the address in step with the section in view (follows the nav's active link).
  var ticking = false;
  addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    setTimeout(function () {
      ticking = false;
      var active = document.querySelector('#main-nav a.active[href^="#"]');
      var path = scrollY < 40 ? '/' : active && ROUTES[active.getAttribute('href').slice(1)] ? pathFor(active.getAttribute('href').slice(1)) : null;
      if (path && path !== location.pathname) history.replaceState(null, '', path);
    }, 150);
  }, { passive: true });
})();
