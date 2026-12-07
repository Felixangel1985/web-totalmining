(function () {
  'use strict';

  var CORREO = 'inversionestotalmining@gmail.com';
  var IDIOMA = document.documentElement.lang === 'en' ? 'en' : 'es';
  var TXT = {
    es: {
      abrir: 'Abrir menú', cerrar: 'Cerrar menú',
      revisar: 'Revise los campos marcados: necesitamos su nombre, un correo válido y una breve descripción del proyecto.',
      enviando: 'Enviando…', enviar: 'Enviar consulta', asunto: 'Consulta web ITM: ',
      ok: 'Gracias. Hemos recibido su consulta y le responderemos a la mayor brevedad.',
      fallo: 'No pudimos enviar el formulario en este momento. Puede <a href="{m}">enviarlo por correo</a> o <a href="https://wa.me/584123050651" target="_blank" rel="noopener">escribirnos por WhatsApp</a>.'
    },
    en: {
      abrir: 'Open menu', cerrar: 'Close menu',
      revisar: 'Please check the highlighted fields: we need your name, a valid email and a short description of the project.',
      enviando: 'Sending…', enviar: 'Send enquiry', asunto: 'ITM website enquiry: ',
      ok: 'Thank you. We have received your enquiry and will get back to you shortly.',
      fallo: 'We could not send the form right now. You can <a href="{m}">send it by email</a> or <a href="https://wa.me/584123050651" target="_blank" rel="noopener">message us on WhatsApp</a>.'
    }
  }[IDIOMA];

  // Cabecera: sombra al bajar
  var cab = document.querySelector('.cab');
  function sombra() { cab.classList.toggle('con-sombra', window.scrollY > 8); }
  window.addEventListener('scroll', sombra, { passive: true });
  sombra();

  // Menú móvil
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  function cerrar() { menu.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', TXT.abrir); }
  btn.addEventListener('click', function () {
    var abierto = menu.classList.toggle('abierto');
    btn.setAttribute('aria-expanded', String(abierto));
    btn.setAttribute('aria-label', abierto ? TXT.cerrar : TXT.abrir);
  });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', cerrar); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrar(); } });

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
      aviso(TXT.revisar, 'error');
      malos[0].focus();
      return;
    }
    var d = {
      nombre: form.nombre.value.trim(),
      empresa: form.empresa.value.trim(),
      email: form.correo.value.trim(),
      telefono: form.telefono.value.trim(),
      mensaje: form.mensaje.value.trim(),
      _subject: TXT.asunto + (form.empresa.value.trim() || form.nombre.value.trim()),
      _template: 'table',
      _captcha: 'false',
      _honey: form._honey.value
    };
    boton.disabled = true;
    boton.textContent = TXT.enviando;
    fetch('https://formsubmit.co/ajax/' + CORREO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(d)
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (String(r.success) === 'true') {
        form.reset();
        aviso(TXT.ok, 'ok');
      } else { throw new Error(r.message || 'error'); }
    }).catch(function () {
      var cuerpo = d.mensaje + '\n\n--\n' + d.nombre + (d.empresa ? ' · ' + d.empresa : '') + '\n' + d.email + (d.telefono ? '\n' + d.telefono : '');
      var mailto = 'mailto:' + CORREO + '?subject=' + encodeURIComponent(d._subject) + '&body=' + encodeURIComponent(cuerpo);
      aviso(TXT.fallo.replace('{m}', mailto), 'error');
    }).then(function () {
      boton.disabled = false;
      boton.textContent = TXT.enviar;
    });
  });

  document.getElementById('anio').textContent = new Date().getFullYear();
})();
