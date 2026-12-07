(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Año */
  $('#year').textContent = new Date().getFullYear();

  /* Barra de progreso y navegación */
  var nav = $('#nav'), bar = $('#progress');
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', y > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var burger = $('#burger'), links = $('#navLinks');
  function closeMenu() { links.classList.remove('open'); nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', links).forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* Aparición al hacer scroll */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  $$('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* Contadores */
  function count(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null, dur = 1400;
    if (reduce) { el.textContent = end + suf; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (io) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { cio.observe(el); });
  } else { $$('[data-count]').forEach(count); }

  /* Inclinación 3D del hero */
  var tilt = $('#tilt');
  if (tilt && !reduce && window.matchMedia('(hover:hover)').matches) {
    var hero = $('.hero');
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'perspective(1200px) rotateY(' + (x * 9) + 'deg) rotateX(' + (-y * 7) + 'deg)';
    });
    hero.addEventListener('mouseleave', function () { tilt.style.transform = ''; });
  }

  /* Luz que sigue al cursor en tarjetas */
  $$('.spot').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Pestañas de funciones */
  var info = [
    { t: 'Dashboard', u: 'jonytech-panel.vercel.app', p: 'Todo tu blog de un vistazo: entradas publicadas, borradores y lecturas totales, con la actividad de los últimos 7 días.', l: ['Gráfica de lecturas por día', 'Tabla de entradas con estado y acciones', 'Botón para crear una nueva entrada'] },
    { t: 'Editor (MD)', u: 'jonytech-panel.vercel.app/editor', p: 'Escribe en Markdown y revisa cómo se verá tu entrada mientras redactas, con un inspector lateral para sus datos.', l: ['Vista previa en vivo', 'Título, categoría, etiquetas y estado', 'Guardado con un clic'] },
    { t: 'Plantillas', u: 'jonytech-panel.vercel.app/plantillas', p: 'Elige la apariencia de tu blog desde una galería, sin escribir una sola línea de código.', l: ['Galería con vista previa', 'Cambio de plantilla inmediato', 'Aplica a todo el blog al publicar'] },
    { t: 'Estilos por niveles', u: 'jonytech-panel.vercel.app/plantillas/estilos', p: 'Ajusta el estilo de la plantilla en tres capas jerárquicas y ve el resultado antes de guardarlo.', l: ['Ajustes ordenados por capas', 'Vista previa del resultado', 'Cambios sin tocar código'] },
    { t: 'Categorías y etiquetas', u: 'jonytech-panel.vercel.app/categorias', p: 'Organiza tu contenido para que tus lectores encuentren lo que buscan.', l: ['Alta, edición y borrado', 'Ambas taxonomías en una pantalla', 'Se asignan desde el editor'] },
    { t: 'Páginas', u: 'jonytech-panel.vercel.app/paginas', p: 'Crea y administra las páginas fijas de tu blog, como «Acerca de».', l: ['Páginas separadas de las entradas', 'Edición en Markdown', 'Se publican junto con el blog'] },
    { t: 'Medios', u: 'jonytech-panel.vercel.app/medios', p: 'Una biblioteca para tus imágenes y archivos, siempre a la mano.', l: ['Subir y previsualizar', 'Copiar la dirección del archivo', 'Eliminar lo que ya no uses'] },
    { t: 'Publicar blog', u: 'jonytech-panel.vercel.app/publicar', p: 'Un solo botón para construir y publicar el sitio. Verás el estado de la última construcción y el flujo completo.', l: ['Estado de la última construcción', 'Cuántas entradas, páginas y archivos incluye', 'Flujo: panel, API, generador y blog'] }
  ];
  var tabs = $$('#tabs [role=tab]'), imgs = $$('#stack img'), txt = $('#tabText'), url = $('#tabUrl'), cur = 0, timer = null, touched = false;
  function show(i, user) {
    cur = i; if (user) touched = true;
    tabs.forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    imgs.forEach(function (m, k) { m.classList.toggle('on', k === i); });
    var d = info[i];
    txt.innerHTML = '<h3>' + d.t + '</h3><p>' + d.p + '</p><ul>' + d.l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    txt.classList.remove('fade-in'); void txt.offsetWidth; txt.classList.add('fade-in');
    url.textContent = d.u;
    if (user) { var b = tabs[i]; if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(i, true); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; show(n, true); tabs[n].focus();
      }
    });
  });
  show(0, false);
  /* Rotación automática mientras es visible y el usuario no interviene */
  if (!reduce && io) {
    var sc = $('.showcase'), visible = false;
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.35 }).observe(sc);
    timer = setInterval(function () { if (visible && !touched) show((cur + 1) % tabs.length, false); }, 4500);
  }
})();
