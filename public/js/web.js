(function () {
  'use strict';

  // Servicios: la misma lista se muestra en ITM Venezuela y en ITM España
  var tpl = document.getElementById('servicios');
  document.querySelectorAll('[data-plantilla="servicios"]').forEach(function (hueco) {
    var copia = tpl.content.cloneNode(true);
    copia.querySelectorAll('.toggle').forEach(function (d) {
      d.id = hueco.dataset.prefijo + '-' + d.dataset.id;
    });
    hueco.appendChild(copia);
  });

  // Pestañas del laboratorio
  document.querySelectorAll('.pestanas').forEach(function (caja) {
    var botones = caja.querySelectorAll('[role="tab"]');
    var paneles = caja.querySelectorAll('[role="tabpanel"]');
    botones.forEach(function (b, i) {
      b.addEventListener('click', function () {
        botones.forEach(function (x, j) { x.setAttribute('aria-selected', String(i === j)); });
        paneles.forEach(function (p, j) { p.hidden = i !== j; });
      });
    });
  });

  // Enlaces del menú que abren un servicio concreto
  document.querySelectorAll('[data-abrir]').forEach(function (a) {
    a.addEventListener('click', function () {
      var d = document.getElementById(a.dataset.abrir);
      if (d) { d.open = true; }
      cerrarMenu();
    });
  });

  // Menú móvil
  var btnMenu = document.querySelector('.menu-movil');
  var menu = document.getElementById('menu');
  function cerrarMenu() {
    menu.classList.remove('abierto');
    btnMenu.setAttribute('aria-expanded', 'false');
  }
  btnMenu.addEventListener('click', function () {
    var abierto = menu.classList.toggle('abierto');
    btnMenu.setAttribute('aria-expanded', String(abierto));
  });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });

  // Botón de WhatsApp (Venezuela / España)
  var wa = document.querySelector('.wa-boton');
  var waLista = document.getElementById('wa-lista');
  wa.addEventListener('click', function (e) {
    e.stopPropagation();
    waLista.hidden = !waLista.hidden;
    wa.setAttribute('aria-expanded', String(!waLista.hidden));
  });
  document.addEventListener('click', function () { waLista.hidden = true; wa.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { waLista.hidden = true; wa.setAttribute('aria-expanded', 'false'); cerrarMenu(); }
  });

  // Tarjetas que giran: en pantallas táctiles se giran con un toque
  document.querySelectorAll('.flip').forEach(function (f) {
    f.addEventListener('click', function (e) {
      if (e.target.closest('a')) { return; }
      if (window.matchMedia('(hover: none)').matches) { f.classList.toggle('girada'); }
    });
  });

  // Carrusel
  var slides = document.querySelectorAll('.slide');
  var puntos = document.querySelector('.slider-puntos');
  var actual = 0, temporizador;
  slides.forEach(function (s, i) {
    var p = document.createElement('button');
    p.type = 'button';
    p.setAttribute('role', 'tab');
    p.setAttribute('aria-label', 'Diapositiva ' + (i + 1));
    p.addEventListener('click', function () { ir(i); reiniciar(); });
    puntos.appendChild(p);
  });
  function ir(n) {
    actual = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('activo', i === actual); });
    puntos.querySelectorAll('button').forEach(function (p, i) { p.setAttribute('aria-selected', String(i === actual)); });
  }
  function reiniciar() {
    clearInterval(temporizador);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      temporizador = setInterval(function () { ir(actual + 1); }, 6000);
    }
  }
  document.querySelector('.slider-flecha.prev').addEventListener('click', function () { ir(actual - 1); reiniciar(); });
  document.querySelector('.slider-flecha.next').addEventListener('click', function () { ir(actual + 1); reiniciar(); });
  ir(0); reiniciar();

  // Formulario: abre el correo del visitante con el mensaje ya escrito
  var form = document.getElementById('form-contacto');
  var err = form.querySelector('.f-error');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = form.nombre.value.trim();
    var correo = form.correo.value.trim();
    if (!nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) {
      err.textContent = 'Escribe tu nombre y un correo válido para poder responderte.';
      err.hidden = false;
      (nombre ? form.correo : form.nombre).focus();
      return;
    }
    err.hidden = true;
    var asunto = form.asunto.value.trim() || 'Consulta desde la web';
    var cuerpo = form.mensaje.value.trim() + '\n\n--\n' + nombre + '\n' + correo;
    window.location.href = 'mailto:info@invtotalmining.com?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo);
  });
  ['nombre', 'correo'].forEach(function (n) {
    form[n].addEventListener('input', function () { err.hidden = true; });
  });

  document.getElementById('anio').textContent = new Date().getFullYear();
})();
