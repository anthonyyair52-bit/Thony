var props = {"i542vrj":{"tsp-cdn":"https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js"},"ic0dvsn":{"tsp-cdn":"https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js"},"i1dhwy3":{"tsp-cdn":"https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js"},"i6xizjg":{"tsp-cdn":"https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js"},"imbx63f":{"tsp-cdn":"https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js"},"i6tnd7f":{"tsp-cdn":"https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js"},"iea4r9p":{"tsp-cdn":"https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js"}};
          var ids = Object.keys(props).map(function(id) { return '#'+id }).join(',');
          var els = document.querySelectorAll(ids);
          for (var i = 0, len = els.length; i < len; i++) {
            var el = els[i];
            (function (props) {
          var el = this, w = window, d = el.dataset;
          var num = function (v, def) { v = parseFloat(v); return isNaN(v) ? def : v; };
          var color = d.color || '#ffffff';
          var vel = num(d.velocidad, 1.2);
          var enlaces = d.enlaces !== 'no';
          var forma = d.forma || 'circle';
          if (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) vel = 0;
          // Se adapta al tamaño del elemento: en zonas pequeñas, menos
          // partículas, más pequeñas y con líneas más cortas
          var r = el.getBoundingClientRect();
          var ancho = r.width || 800, alto = r.height || 400, lado = Math.min(ancho, alto);
          var proporcion = Math.min(1.5, (ancho * alto) / (1200 * 650));
          var cantidad = Math.max(8, Math.round(num(d.cantidad, 70) * proporcion));
          var distancia = Math.max(45, Math.min(140, lado / 2.6));
          var tam = lado < 220 ? 2.5 : (forma === 'circle' ? 3.5 : 5);
          var opciones = {
            fullScreen: { enable: false },
            background: { color: { value: 'transparent' } },
            detectRetina: true,
            fpsLimit: 60,
            particles: {
              number: { value: cantidad, density: { enable: false } },
              color: { value: color },
              shape: forma === 'triangle' ? { type: 'polygon', options: { polygon: { sides: 3 } } } : { type: forma },
              opacity: { value: { min: 0.3, max: 0.8 } },
              size: { value: { min: 1, max: tam } },
              links: { enable: enlaces, color: color, distance: distancia, opacity: 0.35, width: 1 },
              move: { enable: vel > 0, speed: vel, outModes: { default: 'out' } }
            },
            interactivity: {
              detectsOn: 'window',
              events: { onHover: { enable: vel > 0, mode: enlaces ? 'grab' : 'repulse' }, resize: { enable: true } },
              modes: { grab: { distance: distancia * 1.2, links: { opacity: 0.7 } }, repulse: { distance: Math.min(90, lado / 3) } }
            }
          };
          var arrancar = function () {
            // Quita la animación anterior de este fondo y las que quedaron sin elemento
            w.tsParticles.dom().slice().forEach(function (c) {
              try { var cv = c.canvas && c.canvas.element; if (c === el.__tsp || (cv && !cv.isConnected)) c.destroy(); } catch (e) {}
            });
            if (!w.__tspSlim) w.__tspSlim = w.loadSlim(w.tsParticles);
            w.__tspSlim.then(function () {
              return w.tsParticles.load({ id: el.id || undefined, element: el, options: opciones });
            }).then(function (c) { el.__tsp = c; })['catch'](function (e) { if (w.console) console.warn('Fondo de partículas:', e); });
          };
          if (w.tsParticles && w.loadSlim) return arrancar();
          if (!w.__tspCarga) {
            w.__tspCarga = new Promise(function (ok, mal) {
              var s = document.createElement('script');
              s.src = props['tsp-cdn']; s.onload = ok; s.onerror = mal;
              document.head.appendChild(s);
            });
          }
          w.__tspCarga.then(arrancar, function () { if (w.console) console.warn('No se pudo cargar tsParticles'); });
        }.bind(el))(props[el.id]);
          }