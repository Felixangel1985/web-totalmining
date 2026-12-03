(function () {
  'use strict';

  var CORREO = 'inversionestotalmining@gmail.com';

  // Cabecera: sombra al bajar
  var cab = document.querySelector('.cab');
  function sombra() { cab.classList.toggle('con-sombra', window.scrollY > 8); }
  window.addEventListener('scroll', sombra, { passive: true });
  sombra();

  // Menú móvil
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  function cerrar() { menu.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menú'); }
  btn.addEventListener('click', function () {
    var abierto = menu.classList.toggle('abierto');
    btn.setAttribute('aria-expanded', String(abierto));
    btn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', cerrar); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrar(); } });

  // Mapa de proyectos (ubicaciones aproximadas, a nivel de municipio)
  var zonas = [
    { n: 'El Callao, Bolívar', c: [7.35, -61.82], t: 'Exploración de oro: Nacupay y Belén', k: '#c98a00' },
    { n: 'Piar (Upata), Bolívar', c: [8.01, -62.40], t: 'Prospección de oro en las cercanías de Upata', k: '#c98a00' },
    { n: 'Cedeño (Guaniamo), Bolívar', c: [6.55, -65.90], t: 'Exploración de diamante: Bermúdez–Natal y La Ceniza. Exploración de oro: Sipao', k: '#2f5d8f' },
    { n: 'Cedeño (Villacoa), Bolívar', c: [6.45, -67.00], t: 'Exploración de coltán y otros minerales', k: '#6a4795' },
    { n: 'Cojedes', c: [9.55, -68.35], t: 'Exploración de oro y otros minerales en los ríos Chirgua y Pao', k: '#55663f' }
  ];
  function iniciarMapa() {
    var el = document.getElementById('mapa');
    if (!el || !window.L) { return; }
    var mapa = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView([7.6, -65], 6);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 12, subdomains: 'abcd',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(mapa);
    var grupo = [];
    zonas.forEach(function (z) {
      var m = L.circleMarker(z.c, { radius: 11, color: '#fff', weight: 2, fillColor: z.k, fillOpacity: .95 })
        .addTo(mapa)
        .bindPopup('<b>' + z.n + '</b><br>' + z.t + '<br><small>Ubicación aproximada</small>');
      grupo.push(m);
    });
    mapa.fitBounds(L.featureGroup(grupo).getBounds().pad(0.25));
  }
  if (window.L) { iniciarMapa(); } else { window.addEventListener('load', iniciarMapa); }

  // Formulario: envío real por FormSubmit; si falla, se ofrece correo o WhatsApp
  var form = document.getElementById('form-contacto');
  var estado = form.querySelector('.f-estado');
  var boton = form.querySelector('button[type="submit"]');
  function aviso(txt, tipo) {
    estado.className = 'f-estado ancho ' + (tipo || '');
    estado.innerHTML = txt;
    estado.hidden = false;
  }
  function validar(campo) {
    var v = campo.value.trim();
    var ok = campo.type === 'email' ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) : (!campo.required || v.length > 0);
    campo.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  form.querySelectorAll('[required]').forEach(function (c) {
    c.addEventListener('blur', function () { if (c.value) { validar(c); } });
    c.addEventListener('input', function () { c.removeAttribute('aria-invalid'); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var malos = Array.prototype.filter.call(form.querySelectorAll('[required]'), function (c) { return !validar(c); });
    if (malos.length) {
      aviso('Revise los campos marcados: necesitamos su nombre, un correo válido y una breve descripción del proyecto.', 'error');
      malos[0].focus();
      return;
    }
    var d = {
      nombre: form.nombre.value.trim(),
      empresa: form.empresa.value.trim(),
      email: form.correo.value.trim(),
      telefono: form.telefono.value.trim(),
      mensaje: form.mensaje.value.trim(),
      _subject: 'Consulta web ITM: ' + (form.empresa.value.trim() || form.nombre.value.trim()),
      _template: 'table',
      _captcha: 'false',
      _honey: form._honey.value
    };
    boton.disabled = true;
    boton.textContent = 'Enviando…';
    fetch('https://formsubmit.co/ajax/' + CORREO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(d)
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (String(r.success) === 'true') {
        form.reset();
        aviso('Gracias. Hemos recibido su consulta y le responderemos a la mayor brevedad.', 'ok');
      } else { throw new Error(r.message || 'error'); }
    }).catch(function () {
      var cuerpo = d.mensaje + '\n\n--\n' + d.nombre + (d.empresa ? ' · ' + d.empresa : '') + '\n' + d.email + (d.telefono ? '\n' + d.telefono : '');
      var mailto = 'mailto:' + CORREO + '?subject=' + encodeURIComponent(d._subject) + '&body=' + encodeURIComponent(cuerpo);
      aviso('No pudimos enviar el formulario en este momento. Puede <a href="' + mailto + '">enviarlo por correo</a> o <a href="https://wa.me/584123050651" target="_blank" rel="noopener">escribirnos por WhatsApp</a>.', 'error');
    }).then(function () {
      boton.disabled = false;
      boton.textContent = 'Enviar consulta';
    });
  });

  document.getElementById('anio').textContent = new Date().getFullYear();
})();
