(function runtimeFormularios(w) {
  var d = w.document;
  var forms = [].slice.call(d.querySelectorAll('form[data-formulario]'));
  if (!forms.length) return;
  var MSG = {
    valueMissing: 'Este campo es obligatorio.',
    typeMismatch: 'Revisa el formato (por ejemplo, nombre@dominio.com).',
    tooShort: 'Es demasiado corto.', tooLong: 'Es demasiado largo.',
    patternMismatch: 'El formato no es válido.'
  };
  var mensajeDe = function (c) {
    var v = c.validity;
    for (var k in MSG) if (v[k]) return (k === 'typeMismatch' && c.type !== 'email') ? 'El formato no es válido.' : MSG[k];
    return c.validationMessage || 'Revisa este campo.';
  };
  forms.forEach(function (f, n) {
    f.setAttribute('novalidate', '');
    var destino = f.getAttribute('data-destino') || 'servicio';
    var endpoint = f.getAttribute('data-endpoint') || '';
    var estado = f.querySelector('.form-estado');
    if (!estado) {
      estado = d.createElement('div');
      estado.className = 'form-estado';
      estado.setAttribute('role', 'status');
      estado.setAttribute('aria-live', 'polite');
      f.appendChild(estado);
    }
    var boton = f.querySelector('[type=submit]') || f.querySelector('button:not([type=button])');
    var trampa = f.querySelector('input[name="_web"]');
    var pedirToken = function () {
      if (destino !== 'servicio' || !endpoint || !w.fetch) return Promise.resolve('');
      return w.fetch(endpoint + '/token').then(function (r) { return r.json(); })
        .then(function (j) { return j.token || ''; })['catch'](function () { return ''; });
    };
    var token = pedirToken();
    var poner = function (clase, texto) { estado.className = 'form-estado ' + clase; estado.textContent = texto; };
    var limpiar = function () {
      [].forEach.call(f.querySelectorAll('[aria-invalid]'), function (c) {
        c.removeAttribute('aria-invalid');
        c.classList.remove('is-invalid');
        var e = d.getElementById(c.getAttribute('data-error-id') || '');
        if (e) e.parentNode.removeChild(e);
        var db = (c.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== c.getAttribute('data-error-id'); }).join(' ');
        if (db) c.setAttribute('aria-describedby', db); else c.removeAttribute('aria-describedby');
      });
    };
    var marcar = function (c, texto) {
      var id = 'err-' + n + '-' + (c.name || c.id || Math.random().toString(36).slice(2, 6));
      c.setAttribute('aria-invalid', 'true');
      c.classList.add('is-invalid');
      c.setAttribute('data-error-id', id);
      c.setAttribute('aria-describedby', ((c.getAttribute('aria-describedby') || '') + ' ' + id).trim());
      var e = d.createElement('div');
      e.className = 'invalid-feedback d-block';
      e.id = id;
      e.textContent = texto;
      c.parentNode.insertBefore(e, c.nextSibling);
    };
    var ocupado = function (si) {
      if (boton) { boton.disabled = si; if (si) boton.setAttribute('aria-busy', 'true'); else boton.removeAttribute('aria-busy'); }
      f.setAttribute('aria-busy', si ? 'true' : 'false');
    };
    var exito = function (t) { ocupado(false); poner('ok', t || f.getAttribute('data-msg-ok') || '¡Gracias! Recibimos tu mensaje y te responderemos pronto.'); };
    var fallo = function (t, errores) {
      ocupado(false);
      var primero = null;
      if (errores) for (var k in errores) {
        var c = f.querySelector('[name="' + k.replace(/"/g, '') + '"]');
        if (c) { marcar(c, errores[k]); primero = primero || c; }
      }
      poner('error', t || f.getAttribute('data-msg-error') || 'No se pudo enviar. Inténtalo de nuevo en unos minutos.');
      if (primero) primero.focus();
    };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      limpiar();
      var malos = [].filter.call(f.elements, function (c) { return c.willValidate && !c.checkValidity(); });
      if (malos.length) {
        malos.forEach(function (c) { marcar(c, mensajeDe(c)); });
        poner('error', malos.length === 1 ? 'Revisa el campo marcado.' : 'Revisa los ' + malos.length + ' campos marcados.');
        malos[0].focus();
        return;
      }
      var campos = {}, requeridos = [];
      [].forEach.call(f.elements, function (c) {
        if (!c.name || c.name.charAt(0) === '_' || c.disabled || c.type === 'file' || c.type === 'submit' || c.type === 'button') return;
        if ((c.type === 'checkbox' || c.type === 'radio') && !c.checked) { if (!(c.name in campos)) campos[c.name] = ''; return; }
        campos[c.name] = campos[c.name] ? campos[c.name] + ', ' + c.value : c.value;
        if (c.required) requeridos.push(c.name);
      });
      ocupado(true);
      poner('enviando', 'Enviando…');
      if (destino === 'previa') {
        setTimeout(function () { exito('Vista previa: el formulario funciona, pero aquí no se envía. En el sitio publicado el mensaje llegará al servidor.'); }, 350);
        return;
      }
      if (destino === 'correo') {
        var cuerpo = Object.keys(campos).map(function (k) { return k + ': ' + campos[k]; }).join('\n');
        w.location.href = endpoint + (endpoint.indexOf('?') < 0 ? '?' : '&') + 'subject=' + encodeURIComponent(d.title) + '&body=' + encodeURIComponent(cuerpo);
        exito('Se abrió tu programa de correo con el mensaje listo para enviar.');
        return;
      }
      if (!endpoint || !w.fetch) { fallo('Este formulario todavía no tiene a dónde enviar los mensajes.'); return; }
      token.then(function (tk) {
        return w.fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ campos: campos, _token: tk, _web: trampa ? trampa.value : '', _requeridos: requeridos,
            _formulario: f.getAttribute('data-formulario'), _pagina: w.location.pathname })
        });
      }).then(function (r) {
        return r.json()['catch'](function () { return {}; }).then(function (j) { return { r: r, j: j }; });
      }).then(function (x) {
        if (x.r.ok && x.j.ok !== false) { f.reset(); exito(); token = pedirToken(); }
        else fallo(x.j.error, x.j.errores);
      })['catch'](function () { fallo('No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.'); });
    });
  });
})(window);
