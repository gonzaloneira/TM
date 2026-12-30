/*
 * datx viewer-runtime (formato datx/1)
 *
 * Se carga dentro del iframe aislado del visor. Los bloques NO pueden hacer peticiones de red:
 * los datos se piden por nombre de consulta (datx.query) o de archivo adjunto (datx.adjunto) declarados en el manifiesto.
 *
 * API pública (window.datx):
 *   datx.query(nombre, parametros?)            -> Promise<{columnas, filas, truncado}>
 *   datx.adjunto(nombre, {hoja, modulo}?)      -> Promise<{columnas, filas, truncado, hoja, hojas}> o {texto} si es .txt
 *   datx.kpi(el, opciones)                     -> tarjeta KPI
 *   datx.grafico(el, opciones)                 -> gráfico ECharts (barras, lineas, area, tarta, ...)
 *   datx.tabla(el, opciones)                   -> tabla con ordenación, paginación y exportación (exportar: ['xlsx', ...])
 *   datx.personalizado(el, {consulta, render}) -> ECharts con opción construida a mano
 *     Los componentes leen de { consulta: 'x' } o de { adjunto: 'x', hoja?, modulo? }; filtrar(filas, valores) filtra en el navegador.
 *   datx.filtros(el, {vistas?, recordar?})     -> controles de los filtros del manifiesto (componentes datx.ui), con el
 *                                                 botón Vistas; recuerda los últimos filtros de cada usuario
 *   datx.vistas                                -> vistas de filtros con nombre: listar(), aplicar(id), guardar(nombre, o), restablecer()
 *   datx.preferencias                          -> estado propio de cada usuario en el bloque: leer(clave), guardar(clave, valor)
 *   datx.alCambiarFiltros(fn)                  -> suscripción a cambios de filtros
 *   datx.valoresFiltros()                      -> valores actuales
 *   datx.exportar(datos, {formato, ...})       -> descarga csv, txt, xlsx, pdf o docx (datos: filas, resultado, {consulta} o {adjunto});
 *                                                 con formato 'png' o completo: true, el bloque (o un elemento) tal como se ve
 *   datx.tablaAvanzada(el, opciones)            -> tabla con filtro por columna, agrupación, totales, columnas fijas y edición
 *   datx.markdown(el, texto | {adjunto})        -> texto con formato, saneado
 *   datx.mapa(el, opciones)                     -> mapa coropleta (ECharts, mapa local)
 *   datx.lib(nombre)                            -> librería del visor para usarla directamente: xlsx, pdfmake, docx, tabulator,
 *                                                  marked, dompurify, imagen (html-to-image), fechas (date-fns en español), topojson, echarts
 *   datx.descargar(blob, archivo), datx.capturar(el?) -> descarga un archivo generado; imagen (canvas) de lo que se ve
 *   datx.ui.*                                  -> componentes con la estética del portal: fecha, select, input, boton, badge,
 *                                                  alerta, confirmar (modal), aviso (toast). Úsalos siempre en lugar de controles nativos.
 *   datx.formato(valor, formato, opciones?)    -> texto formateado (es-ES)
 *   datx.texto(clave, vars?)                   -> texto del catálogo (manifest.textos) con {marcadores} interpolados.
 *                                                 En el HTML: data-texto="clave" (contenido) y data-texto-placeholder|title|aria-label.
 *                                                 Son los textos que el propietario edita desde el portal («Editar textos»).
 *   datx.marca, datx.paleta, datx.tema       -> tokens de marca de la empresa y tema ('claro' | 'oscuro')
 *
 * Escritura (bloques con acciones en el manifiesto):
 *   datx.accion(nombre, parametros)            -> Promise<{filas_afectadas, columnas, filas}> escribe en la base propia
 *   datx.recargar(consulta?)                   -> vuelve a cargar los componentes (de esa consulta, o todos)
 *   datx.puedeEscribir                         -> false si el usuario solo tiene lectura o en la vista previa de la IA (las acciones fallan)
 *   datx.usuario                               -> { email, nombre } de quien usa el bloque
 */
(function () {
  'use strict';

  var boot = window.__DATX__ || {};
  var marca = boot.marca || {};
  var consultasParams = boot.consultas || {};
  var locale = 'es-ES';
  var tema = boot.tema === 'oscuro' ? 'oscuro' : 'claro';

  function css(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }

  var primario = marca.colorPrimario || css('--dx-primario', '#0f766e');
  var secundario = marca.colorSecundario || css('--dx-secundario', '#f59e0b');
  var paleta = [primario, secundario, '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#14b8a6', '#f97316', '#64748b', '#ec4899'];

  // ---------- utilidades ----------

  function $(el) {
    if (typeof el === 'string') {
      var found = document.querySelector(el);
      if (!found) throw new Error('datx: no existe el elemento ' + el);
      return found;
    }
    return el;
  }

  function h(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] == null) return;
        if (k === 'class') e.className = attrs[k];
        else if (k === 'text') e.textContent = attrs[k];
        else e.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }

  function iso(d) {
    return d.toISOString().slice(0, 10);
  }

  /** Mismos tokens de fecha que el servidor (hoy, inicio_mes, inicio_trimestre, hace_30_dias…). */
  function resolverFecha(v) {
    if (!v || typeof v !== 'string') return v;
    var now = new Date();
    var y = now.getUTCFullYear(), m = now.getUTCMonth(), d = now.getUTCDate();
    var D = function (yy, mm, dd) { return iso(new Date(Date.UTC(yy, mm, dd))); };
    switch (v) {
      case 'hoy': return D(y, m, d);
      case 'ayer': return D(y, m, d - 1);
      case 'inicio_semana': return D(y, m, d - ((now.getUTCDay() + 6) % 7));
      case 'inicio_mes': return D(y, m, 1);
      case 'inicio_mes_anterior': return D(y, m - 1, 1);
      case 'inicio_trimestre': return D(y, Math.floor(m / 3) * 3, 1);
      case 'inicio_anio': return D(y, 0, 1);
      case 'inicio_anio_anterior': return D(y - 1, 0, 1);
    }
    var r = /^hace_(\d+)_(dias|meses|anios)$/.exec(v);
    if (r) {
      var k = Number(r[1]);
      if (r[2] === 'dias') return D(y, m, d - k);
      if (r[2] === 'meses') return D(y, m - k, d);
      return D(y - k, m, d);
    }
    return v;
  }

  function formato(valor, fmt, opts) {
    opts = opts || {};
    if (valor === null || valor === undefined || valor === '') return '—';
    var n = typeof valor === 'number' ? valor : Number(valor);
    switch (fmt) {
      case 'moneda':
        return new Intl.NumberFormat(locale, { style: 'currency', currency: opts.moneda || 'EUR', maximumFractionDigits: opts.decimales != null ? opts.decimales : 0 }).format(n);
      case 'porcentaje':
        return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: opts.decimales != null ? opts.decimales : 1 }).format(opts.base100 ? n / 100 : n);
      case 'compacto':
        return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
      case 'entero':
        return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n);
      case 'numero':
        return new Intl.NumberFormat(locale, { maximumFractionDigits: opts.decimales != null ? opts.decimales : 2 }).format(n);
      case 'fecha': {
        var dt = new Date(String(valor).length === 10 ? valor + 'T00:00:00' : valor);
        return isNaN(dt) ? String(valor) : dt.toLocaleDateString(locale);
      }
      case 'mes': {
        var dm = new Date(String(valor).slice(0, 10) + 'T00:00:00');
        return isNaN(dm) ? String(valor) : dm.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
      }
      default:
        if (typeof valor === 'number') return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(valor);
        return String(valor);
    }
  }

  /** Formato por defecto de una columna según su tipo (consultas y adjuntos). */
  function formatoColumna(tipo) {
    if (/^(number|integer|numeric|bigint|int|decimal|double|real|float|numero)/i.test(tipo || '')) return 'numero';
    if (/^(date|fecha)$/i.test(tipo || '')) return 'fecha';
    return undefined;
  }


  // ---------- textos (catálogo del manifiesto) ----------
  //
  // Los textos visibles del bloque viven en manifest.textos para que su propietario los edite desde el portal sin
  // tocar el código. Con ?editar=1 (modo «Editar textos» del portal) cada texto que se pinta lleva marcas invisibles
  // con su clave: el runtime las convierte en elementos marcados que se pueden elegir con un clic y actualizar en vivo.

  var textos = Object.assign({}, boot.textos || {});
  var editandoTextos = !!boot.editarTextos;
  /** Modo edición: qué texto pintó cada marca ({clave, vars}); la marca lleva el índice. */
  var registroTextos = [];
  var M_INI = '⁣', M_SEP = '⁤', M_FIN = '⁢';
  var RE_MARCA = /⁣([​‌]+)⁤([\s\S]*?)⁢/g;
  var ATRIBUTOS_TEXTO = ['placeholder', 'title', 'aria-label'];

  function quitarMarcas(s) {
    return String(s).replace(RE_MARCA, '$2');
  }

  function interpolar(s, vars) {
    if (!vars) return s;
    return s.replace(/\{([a-z0-9_]+)\}/gi, function (m, k) {
      var v = vars[k];
      if (v == null) return m;
      return typeof v === 'number' ? formato(v) : quitarMarcas(v);
    });
  }

  function texto(clave, vars) {
    var v = Object.prototype.hasOwnProperty.call(textos, clave) ? textos[clave] : null;
    if (v == null) {
      console.warn('datx: falta el texto "' + clave + '" en manifest.textos');
      return String(clave);
    }
    var s = interpolar(v, vars);
    if (!editandoTextos) return s;
    registroTextos.push({ clave: clave, vars: vars || null });
    var bits = (registroTextos.length - 1).toString(2).replace(/0/g, '​').replace(/1/g, '‌');
    return M_INI + bits + M_SEP + s + M_FIN;
  }

  /** Etiqueta de un filtro del manifiesto: la del catálogo (filtro_<id>) o la del filtro. */
  function etiquetaFiltro(f) {
    return Object.prototype.hasOwnProperty.call(textos, 'filtro_' + f.id) ? texto('filtro_' + f.id) : f.etiqueta;
  }

  function rellenarTextos() {
    document.querySelectorAll('[data-texto]').forEach(function (el) { el.textContent = texto(el.getAttribute('data-texto')); });
    ATRIBUTOS_TEXTO.forEach(function (a) {
      document.querySelectorAll('[data-texto-' + a + ']').forEach(function (el) { el.setAttribute(a, texto(el.getAttribute('data-texto-' + a))); });
    });
  }

  function indiceMarca(bits) {
    return parseInt(bits.replace(/​/g, '0').replace(/‌/g, '1'), 2);
  }

  /** Elementos donde no cabe un <span>: se quitan las marcas y se marca el propio elemento. */
  var SIN_SPAN = { OPTION: 1, TITLE: 1, TEXTAREA: 1, SCRIPT: 1, STYLE: 1 };

  function marcarNodo(nodo) {
    var t = nodo.nodeValue;
    var padre = nodo.parentNode;
    if (!t || t.indexOf(M_INI) === -1 || !padre) return;
    if (SIN_SPAN[padre.nodeName]) {
      var primero = null;
      nodo.nodeValue = t.replace(RE_MARCA, function (m, bits, s) {
        if (primero == null) primero = indiceMarca(bits);
        return s;
      });
      if (padre.nodeType === 1 && primero != null) padre.setAttribute('data-dx-texto', String(primero));
      return;
    }
    var frag = document.createDocumentFragment();
    var ultimo = 0;
    var m;
    RE_MARCA.lastIndex = 0;
    while ((m = RE_MARCA.exec(t))) {
      if (m.index > ultimo) frag.appendChild(document.createTextNode(t.slice(ultimo, m.index)));
      frag.appendChild(h('span', { 'data-dx-texto': String(indiceMarca(m[1])), text: m[2] }));
      ultimo = RE_MARCA.lastIndex;
    }
    if (ultimo < t.length) frag.appendChild(document.createTextNode(t.slice(ultimo)));
    padre.replaceChild(frag, nodo);
  }

  function marcarAtributos(el) {
    if (!el.getAttribute) return;
    ATRIBUTOS_TEXTO.forEach(function (a) {
      var v = el.getAttribute(a);
      if (!v || v.indexOf(M_INI) === -1) return;
      var i = null;
      el.setAttribute(a, v.replace(RE_MARCA, function (m, bits, s) {
        if (i == null) i = indiceMarca(bits);
        return s;
      }));
      el.setAttribute('data-dx-texto-attr', a + ':' + i);
    });
  }

  function marcarArbol(raiz) {
    if (raiz.nodeType === 3) return marcarNodo(raiz);
    if (raiz.nodeType !== 1) return;
    marcarAtributos(raiz);
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    var nodos = [];
    while (w.nextNode()) if (w.currentNode.nodeValue.indexOf(M_INI) !== -1) nodos.push(w.currentNode);
    nodos.forEach(marcarNodo);
    raiz.querySelectorAll('[placeholder],[title],[aria-label]').forEach(marcarAtributos);
  }

  /** Registro del texto que pintó un elemento marcado (contenido o atributo). */
  function registroDe(el) {
    var i = el.hasAttribute('data-dx-texto') ? el.getAttribute('data-dx-texto') : String(el.getAttribute('data-dx-texto-attr')).split(':')[1];
    return registroTextos[Number(i)] || null;
  }

  /** Textos cambiados desde el portal: se actualizan en vivo los elementos marcados (y lo que se pinte después). */
  function aplicarTextos(nuevos) {
    Object.keys(nuevos || {}).forEach(function (k) {
      if (typeof nuevos[k] === 'string') textos[k] = nuevos[k];
    });
    document.querySelectorAll('[data-dx-texto]').forEach(function (el) {
      var r = registroDe(el);
      if (r && textos[r.clave] != null) el.textContent = interpolar(textos[r.clave], r.vars);
    });
    document.querySelectorAll('[data-dx-texto-attr]').forEach(function (el) {
      var r = registroDe(el);
      if (r && textos[r.clave] != null) el.setAttribute(String(el.getAttribute('data-dx-texto-attr')).split(':')[0], interpolar(textos[r.clave], r.vars));
    });
  }

  /** Resalta los elementos de una clave y le dice al portal dónde está el primero (el iframe no tiene scroll propio). */
  function resaltarTexto(clave) {
    var primero = null;
    document.querySelectorAll('.dx-texto-resaltado').forEach(function (el) { el.classList.remove('dx-texto-resaltado'); });
    document.querySelectorAll('[data-dx-texto],[data-dx-texto-attr]').forEach(function (el) {
      var r = registroDe(el);
      if (!r || r.clave !== clave) return;
      el.classList.add('dx-texto-resaltado');
      if (!primero) primero = el;
    });
    if (primero) window.parent.postMessage({ tipo: 'datx:texto-posicion', y: primero.getBoundingClientRect().top + window.scrollY }, '*');
  }

  document.addEventListener('DOMContentLoaded', function () {
    rellenarTextos();
    if (!editandoTextos) return;
    document.body.classList.add('dx-editando');
    marcarArbol(document.body);
    new MutationObserver(function (cambios) {
      cambios.forEach(function (c) {
        if (c.type === 'characterData') marcarNodo(c.target);
        else if (c.type === 'attributes') marcarAtributos(c.target);
        else c.addedNodes.forEach(marcarArbol);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS_TEXTO });
    // Un clic sobre un texto lo elige para editarlo (y no dispara lo que haría en el bloque).
    document.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-dx-texto],[data-dx-texto-attr]') : null;
      var r = el && registroDe(el);
      if (!r) return;
      ev.preventDefault();
      ev.stopPropagation();
      resaltarTexto(r.clave);
      window.parent.postMessage({ tipo: 'datx:texto-elegido', clave: r.clave }, '*');
    }, true);
  });

  // ---------- filtros ----------

  var filtrosDef = boot.filtros || [];
  var valores = {};
  var suscriptores = [];
  var defectos = {};
  // Preferencias del usuario y vistas de filtros: llegan en el arranque, así el bloque carga una sola vez con ellas.
  var preferencias = Object.assign({}, boot.preferencias || {});
  var vistas = (boot.vistasFiltros || []).slice();
  var CLAVE_FILTROS = 'filtros';

  filtrosDef.forEach(function (f) {
    var p = (boot.parametros || {})[f.id];
    defectos[f.id] = p && p.defecto !== undefined ? p.defecto : null;
  });

  /** Para guardar: solo los filtros declarados; una fecha igual a su valor por defecto relativo guarda el token (inicio_mes…). */
  function codificar(vals) {
    var r = {};
    filtrosDef.forEach(function (f) {
      var v = vals[f.id] === undefined ? null : vals[f.id];
      var def = defectos[f.id];
      if (f.tipo === 'date' && typeof def === 'string' && resolverFecha(def) !== def && v === resolverFecha(def)) v = def;
      r[f.id] = v;
    });
    return r;
  }

  /** Valores guardados → valores de los filtros: los que faltan toman su valor por defecto y los tokens de fecha se resuelven. */
  function decodificar(guardados) {
    var r = {};
    filtrosDef.forEach(function (f) {
      var v = guardados && Object.prototype.hasOwnProperty.call(guardados, f.id) ? guardados[f.id] : defectos[f.id];
      r[f.id] = f.tipo === 'date' ? resolverFecha(v) : v;
    });
    return r;
  }

  /** Vista predeterminada: la del usuario o, si no tiene, la del bloque. */
  function predeterminada() {
    var de = function (paraTodos) { return vistas.filter(function (v) { return v.predeterminada && !!v.para_todos === paraTodos; })[0]; };
    return de(false) || de(true) || null;
  }

  /** Iniciales: los últimos que usó el usuario, su vista predeterminada, la del bloque o los del manifiesto. */
  function valoresIniciales(conUltimos) {
    var u = preferencias[CLAVE_FILTROS];
    if (conUltimos && u && typeof u === 'object' && !Array.isArray(u)) return decodificar(u);
    var v = predeterminada();
    return decodificar(v ? v.valores : null);
  }

  Object.assign(valores, valoresIniciales(true));

  function notificar() {
    suscriptores.forEach(function (fn) {
      try { fn(Object.assign({}, valores)); } catch (e) { console.error(e); }
    });
  }

  var recordar = true;
  var temporizador = null;

  /** Recuerda los filtros del usuario 1 s después del último cambio, sin bloquearle. */
  function programarRecordar() {
    if (!recordar) return;
    clearTimeout(temporizador);
    temporizador = setTimeout(function () {
      temporizador = null;
      guardarPreferencia(CLAVE_FILTROS, codificar(valores)).catch(function (e) { console.warn('datx: no se pudieron recordar los filtros', e); });
    }, 1000);
  }

  // Si el usuario se va antes de que venza la espera, se guardan igual.
  window.addEventListener('pagehide', function () {
    if (!temporizador) return;
    clearTimeout(temporizador);
    temporizador = null;
    guardarPreferencia(CLAVE_FILTROS, codificar(valores), true).catch(function () { /* ya se fue */ });
  });

  function setFiltro(id, v) {
    valores[id] = v === '' ? null : v;
    notificar();
    programarRecordar();
  }

  var controles = {};

  /** Cambia todos los filtros a la vez (vista o restablecer): actualiza los controles y avisa una sola vez. */
  function aplicarValores(nuevos, sinRecordar) {
    filtrosDef.forEach(function (f) { valores[f.id] = nuevos[f.id] === undefined ? null : nuevos[f.id]; });
    Object.keys(controles).forEach(function (id) {
      try { controles[id].establecer(valores[id]); } catch (e) { console.error(e); }
    });
    notificar();
    if (!sinRecordar) programarRecordar();
  }

  function alCambiarFiltros(fn) {
    suscriptores.push(fn);
  }

  // ---------- datos ----------

  var enCurso = {};

  function peticion(ruta, cuerpo, keepalive) {
    return window
      .fetch(boot.api + ruta, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + boot.token },
        body: JSON.stringify(cuerpo),
        keepalive: !!keepalive,
      })
      .then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok) {
            var err = new Error(j.message || 'Error ' + r.status);
            err.status = r.status;
            err.detalle = j.detalle;
            throw err;
          }
          return j;
        });
      });
  }

  /** Escritura en la base propia: ejecuta una acción declarada en el manifiesto. */
  function accion(nombre, parametros) {
    if (!(boot.acciones || {})[nombre]) return Promise.reject(new Error('La acción "' + nombre + '" no está declarada en el manifiesto'));
    return peticion('/action', { nombre: nombre, parametros: parametros || {} });
  }

  /** Envía un correo declarado en el manifiesto: destinatarios y textos los fija el manifiesto, aquí solo van parámetros. */
  function correo(nombre, parametros) {
    if (!(boot.correos || {})[nombre]) return Promise.reject(new Error('El correo "' + nombre + '" no está declarado en el manifiesto'));
    return peticion('/correo', { nombre: nombre, parametros: parametros || {} });
  }

  /** Guarda (o, con null, borra) una preferencia del usuario en el bloque. */
  function guardarPreferencia(clave, valor, keepalive) {
    if (valor === null || valor === undefined) delete preferencias[clave];
    else preferencias[clave] = valor;
    return peticion('/preferencias', { clave: clave, valor: valor === undefined ? null : valor }, keepalive);
  }

  function query(nombre, extra) {
    var decl = consultasParams[nombre] || [];
    var params = {};
    decl.forEach(function (p) {
      if (valores[p] !== undefined && valores[p] !== null) params[p] = valores[p];
    });
    Object.assign(params, extra || {});
    var key = nombre + '|' + JSON.stringify(params);
    if (enCurso[key]) return enCurso[key];
    var p = peticion('/query', { nombre: nombre, parametros: params })
      .finally(function () {
        delete enCurso[key];
      });
    enCurso[key] = p;
    return p;
  }

  var adjuntosCache = {};

  /** Archivo adjunto declarado en el manifiesto. No cambia mientras el bloque está abierto: se pide una vez. */
  function adjunto(nombre, o) {
    o = o || {};
    var declarado = (boot.adjuntos || []).some(function (a) { return a.nombre === nombre && (a.modulo || null) === (o.modulo || null); });
    if (!declarado) return Promise.reject(new Error('El adjunto "' + nombre + '" no está declarado en el manifiesto'));
    var key = (o.modulo || '') + '/' + nombre + '/' + (o.hoja || '');
    if (!adjuntosCache[key]) {
      adjuntosCache[key] = peticion('/adjunto', { nombre: nombre, modulo: o.modulo, hoja: o.hoja }).catch(function (e) {
        delete adjuntosCache[key];
        throw e;
      });
    }
    return adjuntosCache[key];
  }

  function snapshot(nombre) {
    return boot.snapshot && boot.snapshot[nombre] ? boot.snapshot[nombre] : null;
  }

  /** De dónde lee un componente: una consulta (se recarga con los filtros) o un adjunto. */
  function origen(o) {
    if (o.adjunto) {
      return {
        clave: o.adjunto,
        reactivo: !!o.filtrar,
        snapshot: null,
        cargar: function () { return adjunto(o.adjunto, { hoja: o.hoja, modulo: o.modulo }); },
      };
    }
    if (!o.consulta) throw new Error('datx: indica "consulta" o "adjunto"');
    return {
      clave: o.consulta,
      reactivo: true,
      snapshot: snapshot(o.consulta),
      cargar: function (vals) {
        return query(o.consulta, typeof o.parametros === 'function' ? o.parametros(vals) : o.parametros);
      },
    };
  }

  function filtrados(o, datos) {
    if (!o.filtrar || !datos.filas) return datos;
    return Object.assign({}, datos, { filas: o.filtrar(datos.filas, Object.assign({}, valores)) });
  }

  var montados = [];

  /** Monta un componente que se recarga al cambiar los filtros y se vuelve a pintar al cambiar el tema. */
  function montar(el, o, render) {
    var root = $(el);
    var src = origen(o);
    var ultimo = null;
    root.classList.add('dx-componente');
    if (src.snapshot) {
      try { render(filtrados(o, src.snapshot), root); } catch (e) { console.error(e); }
    } else {
      root.classList.add('dx-cargando');
    }
    function pintar(datos) {
      ultimo = datos;
      root.classList.remove('dx-cargando', 'dx-error');
      var prev = root.querySelector(':scope > .dx-error-msg');
      if (prev) prev.remove();
      render(filtrados(o, datos), root);
      avisarAltura();
    }
    function cargar() {
      root.classList.add('dx-cargando');
      return src
        .cargar(Object.assign({}, valores))
        .then(pintar)
        .catch(function (e) {
          root.classList.remove('dx-cargando');
          root.classList.add('dx-error');
          var msg = root.querySelector(':scope > .dx-error-msg');
          if (!msg) root.appendChild((msg = h('div', { class: 'dx-error-msg' })));
          msg.textContent = e.status === 401 ? 'La sesión del visor ha caducado. Recarga el bloque.' : 'No se pudieron cargar los datos: ' + e.message;
          avisarAltura();
        });
    }
    if (src.reactivo) {
      alCambiarFiltros(function () {
        // Los adjuntos no dependen de los filtros: solo se vuelven a filtrar en el navegador.
        if (o.adjunto) { if (ultimo) pintar(ultimo); } else cargar();
      });
    }
    montados.push({ consulta: src.clave, cargar: cargar, repintar: function () { if (ultimo) pintar(ultimo); } });
    cargar();
    return { recargar: cargar };
  }

  /** Vuelve a cargar los componentes montados (los de una consulta, o todos), p. ej. tras una acción. */
  function recargar(consulta) {
    return Promise.all(
      montados
        .filter(function (m) { return !consulta || m.consulta === consulta; })
        .map(function (m) { return m.cargar(); }),
    );
  }

  // ---------- componentes ----------

  function kpi(el, o) {
    return montar(el, o, function (datos, root) {
      var fila = datos.filas[0] || {};
      var campo = o.campo || (datos.columnas[0] && datos.columnas[0].nombre);
      root.innerHTML = '';
      root.classList.add('dx-kpi');
      root.appendChild(h('div', { class: 'dx-kpi-etiqueta', text: o.etiqueta || campo }));
      root.appendChild(h('div', { class: 'dx-kpi-valor', text: formato(fila[campo], o.formato || 'numero', o) }));
      if (o.comparar && fila[o.comparar.campo] != null) {
        var v = Number(fila[o.comparar.campo]);
        var cls = v > 0 ? 'dx-sube' : v < 0 ? 'dx-baja' : '';
        var txt = (v > 0 ? '▲ ' : v < 0 ? '▼ ' : '') + formato(v, o.comparar.formato || 'porcentaje', o.comparar);
        root.appendChild(h('div', { class: 'dx-kpi-comparacion ' + cls }, [txt, o.comparar.etiqueta ? ' ' + o.comparar.etiqueta : '']));
      }
      if (o.nota) root.appendChild(h('div', { class: 'dx-kpi-nota', text: o.nota }));
    });
  }

  var charts = [];
  window.addEventListener('resize', function () {
    charts.forEach(function (c) { c.resize(); });
  });

  function echartsEn(root, altura) {
    var box = root.querySelector(':scope > .dx-chart');
    if (!box) {
      box = h('div', { class: 'dx-chart' });
      box.style.height = (altura || 320) + 'px';
      root.appendChild(box);
    }
    var inst = window.echarts.getInstanceByDom(box) || window.echarts.init(box, null, { renderer: 'canvas' });
    if (charts.indexOf(inst) === -1) charts.push(inst);
    return inst;
  }

  function titulo(root, t) {
    if (!t) return;
    var e = root.querySelector(':scope > .dx-titulo');
    if (!e) root.insertBefore((e = h('div', { class: 'dx-titulo' })), root.firstChild);
    e.textContent = t;
  }

  /** Opciones comunes de ECharts con los colores del tema actual. */
  function base(o) {
    var texto = css('--dx-texto-suave', '#64748b');
    var borde = css('--dx-borde', '#e2e8f0');
    return {
      backgroundColor: 'transparent',
      color: o.colores || paleta,
      textStyle: { fontFamily: css('--dx-fuente', 'system-ui, sans-serif'), color: texto },
      tooltip: {
        trigger: 'axis',
        backgroundColor: css('--dx-superficie', '#fff'),
        borderColor: borde,
        textStyle: { color: css('--dx-texto', '#0f172a') },
        valueFormatter: function (v) { return formato(v, o.formato || 'numero', o); },
      },
      legend: { type: 'scroll', bottom: 0, textStyle: { color: texto } },
      grid: { left: 8, right: 16, top: 16, bottom: 40, containLabel: true },
    };
  }

  function ejes(eje) {
    var borde = css('--dx-borde', '#e2e8f0');
    return Object.assign({ axisLine: { lineStyle: { color: borde } }, splitLine: { lineStyle: { color: borde } } }, eje);
  }

  function merge(a, b) {
    if (!b) return a;
    Object.keys(b).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], b[k]);
      else a[k] = b[k];
    });
    return a;
  }

  /** Pivota filas largas (x, serie, y) a series por valor de "serie". */
  function pivotar(filas, x, serie, y) {
    var xs = [], series = {};
    filas.forEach(function (f) {
      var kx = f[x];
      if (xs.indexOf(kx) === -1) xs.push(kx);
      var ks = f[serie] == null ? '(vacío)' : String(f[serie]);
      (series[ks] = series[ks] || {})[kx] = f[y];
    });
    return {
      xs: xs,
      series: Object.keys(series).map(function (k) {
        return { nombre: k, datos: xs.map(function (vx) { return series[k][vx] == null ? null : series[k][vx]; }) };
      }),
    };
  }

  function grafico(el, o) {
    var tipo = o.tipo || 'barras';
    return montar(el, o, function (datos, root) {
      titulo(root, o.titulo);
      var chart = echartsEn(root, o.altura);
      var filas = datos.filas;
      var x = o.x || (datos.columnas[0] && datos.columnas[0].nombre);
      var ys = o.y ? [].concat(o.y) : datos.columnas.slice(1).map(function (c) { return c.nombre; });
      var fmtX = o.formatoX ? function (v) { return formato(v, o.formatoX); } : function (v) { return v; };
      var opt = base(o);

      if (tipo === 'tarta' || tipo === 'dona') {
        opt.tooltip = merge(opt.tooltip, { trigger: 'item' });
        opt.series = [{
          type: 'pie',
          radius: tipo === 'dona' ? ['45%', '72%'] : '72%',
          itemStyle: { borderColor: css('--dx-superficie', '#fff'), borderWidth: 2 },
          label: { color: css('--dx-texto-suave', '#64748b') },
          data: filas.map(function (f) { return { name: String(fmtX(f[x])), value: f[ys[0]] }; }),
        }];
      } else if (tipo === 'dispersion') {
        opt.tooltip = merge(opt.tooltip, { trigger: 'item', valueFormatter: undefined });
        opt.xAxis = ejes({ type: 'value', scale: true });
        opt.yAxis = ejes({ type: 'value', scale: true });
        opt.series = [{ type: 'scatter', data: filas.map(function (f) { return [f[x], f[ys[0]]]; }) }];
      } else {
        var horizontal = tipo === 'barras_horizontales';
        var serieTipo = tipo === 'lineas' || tipo === 'area' ? 'line' : 'bar';
        var cat, series;
        if (o.serie) {
          var pv = pivotar(filas, x, o.serie, ys[0]);
          cat = pv.xs;
          series = pv.series;
        } else {
          cat = filas.map(function (f) { return f[x]; });
          series = ys.map(function (y) {
            var col = (o.etiquetas && o.etiquetas[y]) || y;
            return { nombre: col, datos: filas.map(function (f) { return f[y]; }) };
          });
        }
        var catAxis = ejes({ type: 'category', data: cat.map(fmtX), axisLabel: { hideOverlap: true } });
        var valAxis = ejes({ type: 'value', axisLabel: { formatter: function (v) { return formato(v, o.formatoEje || 'compacto', o); } } });
        opt.xAxis = horizontal ? valAxis : catAxis;
        opt.yAxis = horizontal ? catAxis : valAxis;
        opt.series = series.map(function (s) {
          return {
            name: s.nombre,
            type: serieTipo,
            data: s.datos,
            smooth: serieTipo === 'line',
            stack: tipo === 'barras_apiladas' || (tipo === 'area' && o.apilado) ? 'total' : undefined,
            areaStyle: tipo === 'area' ? { opacity: 0.25 } : undefined,
            barMaxWidth: 48,
            showSymbol: filas.length < 40,
          };
        });
        if (series.length < 2) opt.legend = { show: false };
      }
      chart.setOption(merge(opt, o.opciones), true);
    });
  }

  function personalizado(el, o) {
    return montar(el, o, function (datos, root) {
      titulo(root, o.titulo);
      var chart = echartsEn(root, o.altura);
      chart.setOption(merge(base(o), o.render(datos, { formato: formato, paleta: paleta, tema: tema })), true);
    });
  }

  function columnasDe(o, datos) {
    return o.columnas || datos.columnas.map(function (c) {
      return { campo: c.nombre, etiqueta: c.nombre, formato: formatoColumna(c.tipo) };
    });
  }

  var ETIQUETAS_FORMATO = { xlsx: 'Excel (.xlsx)', csv: 'CSV', pdf: 'PDF', docx: 'Word (.docx)', txt: 'Texto (.txt)' };

  function tabla(el, o) {
    var estado = { pagina: 0, orden: null, desc: false };
    var porPagina = o.paginacion || 20;
    return montar(el, o, function (datos, root) {
      function ordenadas() {
        var filas = datos.filas.slice();
        if (estado.orden) {
          filas.sort(function (a, b) {
            var va = a[estado.orden], vb = b[estado.orden];
            var r = va == null ? -1 : vb == null ? 1 : va < vb ? -1 : va > vb ? 1 : 0;
            return estado.desc ? -r : r;
          });
        }
        return filas;
      }
      function pintar() {
        root.innerHTML = '';
        var cols = columnasDe(o, datos);
        if (o.titulo || o.exportar) {
          var cab = h('div', { class: 'dx-tabla-cabecera' }, [h('div', { class: 'dx-titulo', text: o.titulo || '' })]);
          if (o.exportar && o.exportar.length) {
            cab.appendChild(menu('Exportar', o.exportar.map(function (f) {
              return {
                texto: ETIQUETAS_FORMATO[f] || f,
                accion: function () {
                  return exportar({ columnas: datos.columnas, filas: ordenadas() }, { formato: f, nombre: o.titulo, titulo: o.titulo, columnas: cols });
                },
              };
            })));
          }
          root.appendChild(cab);
        }
        var filas = ordenadas();
        var total = filas.length;
        var pag = filas.slice(estado.pagina * porPagina, (estado.pagina + 1) * porPagina);
        var thead = h('thead', null, [h('tr', null, cols.map(function (c) {
          var th = h('th', { class: c.formato && c.formato !== 'fecha' ? 'dx-num' : '' }, [c.etiqueta || c.campo, estado.orden === c.campo ? (estado.desc ? ' ▼' : ' ▲') : '']);
          th.addEventListener('click', function () {
            estado.desc = estado.orden === c.campo ? !estado.desc : false;
            estado.orden = c.campo;
            pintar();
          });
          return th;
        }))]);
        var tbody = h('tbody', null, pag.map(function (f) {
          return h('tr', null, cols.map(function (c) {
            return h('td', { class: c.formato && c.formato !== 'fecha' ? 'dx-num' : '', text: formato(f[c.campo], c.formato, c) });
          }));
        }));
        root.appendChild(h('div', { class: 'dx-tabla-scroll' }, [h('table', { class: 'dx-tabla' }, [thead, tbody])]));
        if (total > porPagina || datos.truncado) {
          var paginas = Math.ceil(total / porPagina);
          var prev = boton(null, { texto: '‹', variante: 'secundario', tamano: 'sm', alHacerClick: function () { estado.pagina--; pintar(); } });
          var next = boton(null, { texto: '›', variante: 'secundario', tamano: 'sm', alHacerClick: function () { estado.pagina++; pintar(); } });
          prev.disabled = estado.pagina === 0;
          next.disabled = estado.pagina >= paginas - 1;
          root.appendChild(h('div', { class: 'dx-paginacion' }, [
            prev, h('span', { text: (estado.pagina + 1) + ' / ' + paginas + ' · ' + total + ' filas' + (datos.truncado ? ' (truncado)' : '') }), next,
          ]));
        }
        avisarAltura();
      }
      estado.pagina = 0;
      pintar();
    });
  }

  // ---------- exportación ----------

  var libs = {};

  /** Carga bajo demanda una librería servida por el visor (/runtime/lib). */
  function cargarLib(archivo) {
    if (!libs[archivo]) {
      libs[archivo] = new Promise(function (ok, ko) {
        var css = /\.css$/.test(archivo);
        var e = css ? h('link', { rel: 'stylesheet', href: boot.runtime + '/lib/' + archivo }) : h('script', { src: boot.runtime + '/lib/' + archivo });
        e.onload = function () { ok(); };
        e.onerror = function () { delete libs[archivo]; ko(new Error('No se pudo cargar ' + archivo)); };
        document.head.appendChild(e);
      });
    }
    return libs[archivo];
  }

  /**
   * Librerías que un bloque puede usar directamente con datx.lib(nombre): las sirve el propio visor (sin CDN)
   * y se cargan la primera vez que se piden. Los archivos se cargan en orden (p. ej. el idioma después de la base).
   */
  var LIBS = {
    echarts: { archivos: [], global: 'echarts' },
    xlsx: { archivos: ['xlsx.full.min.js'], global: 'XLSX' },
    pdfmake: { archivos: ['pdfmake.min.js', 'vfs_fonts.js'], global: 'pdfMake' },
    docx: { archivos: ['docx.umd.js'], global: 'docx' },
    tabulator: { archivos: ['tabulator.min.css', 'tabulator.min.js'], global: 'Tabulator' },
    marked: { archivos: ['marked.umd.js'], global: 'marked' },
    dompurify: { archivos: ['purify.min.js'], global: 'DOMPurify' },
    // html-to-image y no html2canvas: html2canvas copia la página en un iframe, y en el visor aislado (origen null)
    // el navegador no deja leer ese iframe.
    imagen: { archivos: ['html-to-image.js'], global: 'htmlToImage' },
    fechas: { archivos: ['date-fns.min.js', 'date-fns-es.min.js'], global: 'dateFns' },
    topojson: { archivos: ['topojson-client.min.js'], global: 'topojson' },
  };

  /** Promesa con la librería pedida (ver LIBS). "fechas" es date-fns, ya configurada en español. */
  function lib(nombre) {
    var l = Object.prototype.hasOwnProperty.call(LIBS, nombre) ? LIBS[nombre] : null;
    if (!l) return Promise.reject(new Error('datx.lib: librería desconocida "' + nombre + '". Disponibles: ' + Object.keys(LIBS).join(', ')));
    return l.archivos
      .reduce(function (p, a) { return p.then(function () { return cargarLib(a); }); }, Promise.resolve())
      .then(function () {
        var g = window[l.global];
        if (nombre === 'fechas' && g && g.locale && g.locale.es) g.setDefaultOptions({ locale: g.locale.es, weekStartsOn: 1 });
        return g;
      });
  }

  function descargar(blob, archivo) {
    var url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: archivo });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  }

  function nombreArchivo(nombre, ext) {
    var base = String(nombre || boot.titulo || 'datos')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') || 'datos';
    return base + '.' + ext;
  }

  function resolverDatos(datos) {
    if (Array.isArray(datos)) return Promise.resolve({ columnas: Object.keys(datos[0] || {}).map(function (n) { return { nombre: n }; }), filas: datos });
    if (datos && datos.filas) return Promise.resolve(datos);
    if (datos && datos.consulta) return query(datos.consulta, datos.parametros);
    if (datos && datos.adjunto) return adjunto(datos.adjunto, { hoja: datos.hoja, modulo: datos.modulo });
    return Promise.reject(new Error('datx.exportar: indica filas, un resultado, { consulta } o { adjunto }'));
  }

  function celdaTexto(v, c) {
    return v == null ? '' : c.formato ? formato(v, c.formato, c) : String(v);
  }

  /** CSV para Excel en español: separador ";", coma decimal y BOM UTF-8. */
  function csv(cols, filas, sep, decimal) {
    var q = function (v) {
      if (v == null) return '';
      var s = typeof v === 'number' ? String(v).replace('.', decimal) : String(v);
      return /["\n\r]/.test(s) || s.indexOf(sep) !== -1 ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return [cols.map(function (c) { return q(c.etiqueta || c.campo); }).join(sep)]
      .concat(filas.map(function (f) { return cols.map(function (c) { return q(f[c.campo]); }).join(sep); }))
      .join('\r\n');
  }

  /**
   * Exporta datos a un archivo y lo descarga. opciones: formato (csv | txt | xlsx | pdf | docx), nombre, titulo,
   * columnas [{campo, etiqueta, formato}], graficos (selectores de gráficos para incluir en el PDF),
   * separador y decimal (CSV).
   */
  function exportar(datos, opciones) {
    var o = opciones || {};
    var fmt = o.formato || 'xlsx';
    if (fmt === 'png' || o.completo) return exportarCaptura(o);
    return resolverDatos(datos).then(function (d) {
      if (d.texto != null) {
        descargar(new Blob([d.texto], { type: 'text/plain;charset=utf-8' }), nombreArchivo(o.nombre, 'txt'));
        return;
      }
      var cols = o.columnas || columnasDe({}, d);
      var filas = d.filas;
      var titulo = o.titulo || boot.titulo || '';
      switch (fmt) {
        case 'csv':
          return descargar(new Blob(['﻿' + csv(cols, filas, o.separador || ';', o.decimal || ',')], { type: 'text/csv;charset=utf-8' }), nombreArchivo(o.nombre, 'csv'));
        case 'txt':
          return descargar(new Blob(['﻿' + csv(cols, filas, '\t', o.decimal || ',')], { type: 'text/plain;charset=utf-8' }), nombreArchivo(o.nombre, 'txt'));
        case 'xlsx':
          return cargarLib('xlsx.full.min.js').then(function () {
            var X = window.XLSX;
            var ws = X.utils.aoa_to_sheet([cols.map(function (c) { return c.etiqueta || c.campo; })].concat(
              filas.map(function (f) { return cols.map(function (c) { return f[c.campo] == null ? null : f[c.campo]; }); }),
            ));
            var wb = X.utils.book_new();
            X.utils.book_append_sheet(wb, ws, String(o.hoja || titulo || 'Datos').slice(0, 31).replace(/[\\/?*[\]:]/g, ' '));
            var out = X.write(wb, { type: 'array', bookType: 'xlsx' });
            descargar(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), nombreArchivo(o.nombre, 'xlsx'));
          });
        case 'pdf':
          return cargarLib('pdfmake.min.js').then(function () { return cargarLib('vfs_fonts.js'); }).then(function () {
            var contenido = [];
            if (titulo) contenido.push({ text: titulo, style: 'titulo' });
            (o.graficos || []).forEach(function (sel) {
              var box = $(sel).querySelector('.dx-chart');
              var inst = box && window.echarts.getInstanceByDom(box);
              if (inst) contenido.push({ image: inst.getDataURL({ pixelRatio: 2, backgroundColor: '#ffffff' }), width: 500, margin: [0, 0, 0, 12] });
            });
            contenido.push({
              table: {
                headerRows: 1,
                widths: cols.map(function () { return '*'; }),
                body: [cols.map(function (c) { return { text: c.etiqueta || c.campo, style: 'cabecera' }; })].concat(
                  filas.map(function (f) {
                    return cols.map(function (c) {
                      return { text: celdaTexto(f[c.campo], c), alignment: c.formato && c.formato !== 'fecha' ? 'right' : 'left' };
                    });
                  }),
                ),
              },
              layout: 'lightHorizontalLines',
            });
            // pdfmake 0.3: getBlob() devuelve una promesa.
            return window.pdfMake
              .createPdf({
                pageOrientation: cols.length > 6 ? 'landscape' : 'portrait',
                content: contenido,
                defaultStyle: { fontSize: 8 },
                styles: { titulo: { fontSize: 14, bold: true, margin: [0, 0, 0, 10] }, cabecera: { bold: true } },
                info: { title: titulo },
              })
              .getBlob()
              .then(function (blob) { descargar(blob, nombreArchivo(o.nombre, 'pdf')); });
          });
        case 'docx':
          return cargarLib('docx.umd.js').then(function () {
            var D = window.docx;
            var celda = function (t, negrita) {
              return new D.TableCell({ children: [new D.Paragraph({ children: [new D.TextRun({ text: t, bold: !!negrita, size: 18 })] })] });
            };
            var doc = new D.Document({
              sections: [{
                children: [
                  new D.Paragraph({ text: titulo, heading: D.HeadingLevel.HEADING_1 }),
                  new D.Table({
                    width: { size: 100, type: D.WidthType.PERCENTAGE },
                    rows: [new D.TableRow({ tableHeader: true, children: cols.map(function (c) { return celda(c.etiqueta || c.campo, true); }) })].concat(
                      filas.map(function (f) { return new D.TableRow({ children: cols.map(function (c) { return celda(celdaTexto(f[c.campo], c)); }) }); }),
                    ),
                  }),
                ],
              }],
            });
            return D.Packer.toBlob(doc).then(function (blob) { descargar(blob, nombreArchivo(o.nombre, 'docx')); });
          });
        default:
          throw new Error('Formato de exportación no soportado: ' + fmt);
      }
    }).catch(function (e) {
      aviso('No se pudo exportar: ' + e.message, { tipo: 'error' });
      throw e;
    });
  }

  /** Imagen de un elemento (o del bloque entero) tal como se ve, con el fondo del tema. */
  function capturar(el) {
    return lib('imagen').then(function (img) {
      return img.toCanvas(el ? $(el) : document.body, {
        backgroundColor: css('--dx-fondo', '#ffffff'),
        pixelRatio: 2,
        // Las fuentes web no se pueden incrustar (la CSP no deja pedirlas): la imagen usa la del sistema.
        skipFonts: true,
        // Sin los avisos ni los modales que estén abiertos.
        filter: function (n) { return !(n.classList && (n.classList.contains('dx-toasts') || n.classList.contains('dx-modal-fondo'))); },
      });
    });
  }

  /** Exporta lo que se ve: formato "png", o "pdf" con completo: true. elemento: selector de una parte (por defecto, todo). */
  function exportarCaptura(o) {
    var fmt = o.formato || 'pdf';
    return capturar(o.elemento)
      .then(function (canvas) {
        if (fmt === 'png') {
          return new Promise(function (ok) { canvas.toBlob(ok, 'image/png'); }).then(function (b) { descargar(b, nombreArchivo(o.nombre, 'png')); });
        }
        return lib('pdfmake').then(function (P) {
          var horizontal = canvas.width > canvas.height;
          return P.createPdf({
            pageSize: 'A4',
            pageOrientation: horizontal ? 'landscape' : 'portrait',
            pageMargins: [20, 20, 20, 20],
            content: [{ image: canvas.toDataURL('image/png'), fit: horizontal ? [800, 555] : [555, 800] }],
            info: { title: o.titulo || boot.titulo || '' },
          })
            .getBlob()
            .then(function (b) { descargar(b, nombreArchivo(o.nombre, 'pdf')); });
        });
      })
      .catch(function (e) {
        aviso('No se pudo exportar: ' + e.message, { tipo: 'error' });
        throw e;
      });
  }

  // ---------- más componentes: tabla avanzada, texto con formato y mapa ----------

  var IDIOMA_TABULATOR = {
    es: {
      data: { loading: 'Cargando', error: 'Error' },
      groups: { item: 'fila', items: 'filas' },
      pagination: {
        page_size: 'Filas', page_title: 'Mostrar página', first: '«', first_title: 'Primera página', last: '»', last_title: 'Última página',
        prev: '‹', prev_title: 'Página anterior', next: '›', next_title: 'Página siguiente', all: 'Todas', counter: { showing: 'Mostrando', of: 'de', rows: 'filas', pages: 'páginas' },
      },
      headerFilters: { default: 'Filtrar…' },
    },
  };

  /**
   * Tabla avanzada (Tabulator): filtro por columna, agrupación, totales, columnas fijas y edición en la celda.
   * Columnas: {campo, etiqueta, formato, total ('sum' | 'avg' | 'count' | 'max' | 'min'), fija, editable, ancho}.
   * Opciones: agrupar (campo), paginacion (filas por página, false = sin paginar), filtros (false = sin filtro por
   * columna), exportar (formatos del menú), alEditar(fila, campo, valor) → promesa (si falla, se deshace el cambio).
   */
  function tablaAvanzada(el, o) {
    var tabla = null;
    var cuerpo = null;
    return montar(el, o, function (datos, root) {
      if (!cuerpo) {
        root.innerHTML = '';
        if (o.titulo || o.exportar) {
          var cab = h('div', { class: 'dx-tabla-cabecera' }, [h('div', { class: 'dx-titulo', text: o.titulo || '' })]);
          if (o.exportar && o.exportar.length) {
            cab.appendChild(menu('Exportar', o.exportar.map(function (f) {
              return {
                texto: ETIQUETAS_FORMATO[f] || f,
                accion: function () {
                  var cols = columnasDe(o, datos);
                  return exportar({ columnas: datos.columnas, filas: tabla ? tabla.getData('active') : datos.filas }, { formato: f, nombre: o.titulo, titulo: o.titulo, columnas: cols });
                },
              };
            })));
          }
          root.appendChild(cab);
        }
        cuerpo = h('div', { class: 'dx-tabulator' });
        root.appendChild(cuerpo);
      }
      lib('tabulator').then(function (Tabulator) {
        if (tabla) {
          tabla.replaceData(datos.filas);
          return;
        }
        var cols = columnasDe(o, datos).map(function (c) {
          var num = c.formato && c.formato !== 'fecha' && c.formato !== 'mes';
          var fmt = function (cell) { var v = cell.getValue(); return v == null ? '' : formato(v, c.formato, c); };
          return {
            title: c.etiqueta || c.campo,
            field: c.campo,
            formatter: c.formato ? fmt : undefined,
            hozAlign: num ? 'right' : 'left',
            headerHozAlign: num ? 'right' : 'left',
            headerFilter: o.filtros === false ? undefined : 'input',
            bottomCalc: c.total || undefined,
            bottomCalcFormatter: c.total ? fmt : undefined,
            frozen: !!c.fija,
            editor: c.editable ? (num ? 'number' : 'input') : undefined,
            width: c.ancho || undefined,
          };
        });
        tabla = new Tabulator(cuerpo, {
          data: datos.filas,
          columns: cols,
          layout: 'fitColumns',
          groupBy: o.agrupar || false,
          pagination: o.paginacion !== false,
          paginationSize: typeof o.paginacion === 'number' ? o.paginacion : 20,
          placeholder: 'Sin datos',
          locale: 'es',
          langs: IDIOMA_TABULATOR,
        });
        tabla.on('renderComplete', avisarAltura);
        tabla.on('cellEdited', function (cell) {
          if (!o.alEditar) return;
          Promise.resolve(o.alEditar(cell.getRow().getData(), cell.getField(), cell.getValue())).catch(function (e) {
            cell.restoreOldValue();
            aviso('No se pudo guardar: ' + e.message, { tipo: 'error' });
          });
        });
      });
    });
  }

  /** Texto con formato (markdown) saneado con DOMPurify. fuente: el texto, o { adjunto, modulo? } de un .txt. */
  function markdown(el, fuente) {
    var root = $(el);
    root.classList.add('dx-markdown');
    var texto = typeof fuente === 'string'
      ? Promise.resolve(fuente)
      : adjunto(fuente.adjunto, { modulo: fuente.modulo }).then(function (d) { return d.texto != null ? d.texto : ''; });
    return Promise.all([texto, lib('marked'), lib('dompurify')]).then(function (r) {
      root.innerHTML = r[2].sanitize(r[1].parse(r[0]));
      avisarAltura();
    });
  }

  /** Registra en ECharts un mapa servido por el visor (por ahora: "mundo", países de Natural Earth). */
  function registrarMapa(nombre) {
    var id = 'datx-' + nombre;
    if (window.echarts.getMap(id)) return Promise.resolve(id);
    return Promise.all([lib('topojson'), cargarLib('mapa-' + nombre + '.js')]).then(function (r) {
      var topo = (window.__datxMapas || {})[nombre];
      if (!topo) throw new Error('Mapa no disponible: ' + nombre);
      window.echarts.registerMap(id, r[0].feature(topo, topo.objects[Object.keys(topo.objects)[0]]));
      return id;
    });
  }

  /**
   * Mapa coropleta: colorea cada región según un valor. Opciones: mapa ('mundo'), region (campo con el nombre de
   * la región, en inglés como en el mapa), valor, nombres ({ 'Brasil': 'Brazil' } para traducir), formato, zoom.
   */
  function mapa(el, o) {
    return montar(el, o, function (datos, root) {
      titulo(root, o.titulo);
      var chart = echartsEn(root, o.altura || 420);
      registrarMapa(o.mapa || 'mundo').then(function (id) {
        var region = o.region || (datos.columnas[0] && datos.columnas[0].nombre);
        var campo = o.valor || (datos.columnas[1] && datos.columnas[1].nombre);
        var serie = datos.filas.map(function (f) {
          var n = f[region];
          return { name: (o.nombres && o.nombres[n]) || n, value: f[campo] == null ? null : Number(f[campo]) };
        });
        var max = Math.max.apply(null, serie.map(function (d) { return d.value; }).filter(isFinite).concat([0]));
        var opt = base(o);
        opt.tooltip = merge(opt.tooltip, {
          trigger: 'item',
          valueFormatter: undefined,
          formatter: function (p) { return p.name + ': ' + (p.value == null || isNaN(p.value) ? '—' : formato(p.value, o.formato || 'numero', o)); },
        });
        opt.legend = { show: false };
        opt.visualMap = {
          min: 0,
          max: max || 1,
          left: 'left',
          bottom: 8,
          calculable: true,
          inRange: { color: [css('--dx-superficie-2', '#f8fafc'), primario] },
          textStyle: { color: css('--dx-texto-suave', '#64748b') },
          formatter: function (v) { return formato(v, o.formatoEje || 'compacto', o); },
        };
        opt.series = [{
          type: 'map',
          map: id,
          roam: !!o.zoom,
          data: serie,
          itemStyle: { areaColor: css('--dx-superficie-2', '#f8fafc'), borderColor: css('--dx-borde', '#e2e8f0') },
          emphasis: { label: { show: false }, itemStyle: { areaColor: secundario } },
        }];
        chart.setOption(merge(opt, o.opciones), true);
      });
    });
  }

  // ---------- componentes de interfaz (datx.ui) ----------

  function contenedor(el) {
    if (!el) return null;
    var root = $(el);
    return root;
  }

  /** Botón. variante: primario | secundario | peligro | fantasma; tamano: sm | md. */
  function boton(el, o) {
    o = o || {};
    var b = h('button', { type: 'button', class: 'dx-boton dx-boton-' + (o.variante || 'primario') + (o.tamano === 'sm' ? ' dx-boton-sm' : '') });
    b.textContent = o.texto || '';
    if (o.alHacerClick) {
      b.addEventListener('click', function (ev) {
        var r = o.alHacerClick(ev);
        // Si devuelve una promesa, el botón queda deshabilitado mientras dura.
        if (r && typeof r.then === 'function') {
          b.disabled = true;
          b.classList.add('dx-boton-cargando');
          r.then(fin, fin);
        }
        function fin() { b.disabled = false; b.classList.remove('dx-boton-cargando'); }
      });
    }
    var root = contenedor(el);
    if (root) root.appendChild(b);
    return b;
  }

  /** Campo con etiqueta opcional alrededor de un control. */
  function campo(root, etiqueta, control) {
    if (!etiqueta) {
      root.appendChild(control);
      return;
    }
    root.appendChild(h('label', { class: 'dx-campo' }, [h('span', { class: 'dx-campo-etiqueta', text: etiqueta }), control]));
  }

  /** Entrada de texto o número. tipo: text | number | email | search | textarea. */
  function input(el, o) {
    o = o || {};
    var tag = o.tipo === 'textarea' ? 'textarea' : 'input';
    var i = h(tag, { class: 'dx-input', placeholder: o.placeholder, name: o.nombre, step: o.paso, min: o.minimo, max: o.maximo });
    if (tag === 'input') i.type = o.tipo || 'text';
    if (o.requerido) i.required = true;
    if (o.valor != null) i.value = o.valor;
    var leer = function () {
      if (i.value === '') return null;
      return o.tipo === 'number' ? Number(i.value) : i.value;
    };
    if (o.alCambiar) i.addEventListener(o.tipo === 'number' || tag === 'textarea' ? 'change' : 'input', function () { o.alCambiar(leer()); });
    campo($(el), o.etiqueta, i);
    return {
      el: i,
      valor: leer,
      establecer: function (v) { i.value = v == null ? '' : v; },
      limpiar: function () { i.value = ''; },
    };
  }

  /**
   * Selector de fecha (Vanilla Calendar Pro): simple o rango, con hora opcional. Valor en ISO (AAAA-MM-DD; con hora,
   * AAAA-MM-DDTHH:mm). alCambiar recibe el valor, o [desde, hasta] si es un rango.
   */
  function fecha(el, o) {
    o = o || {};
    var root = $(el);
    var i = h('input', { class: 'dx-input dx-input-fecha', placeholder: o.placeholder || (o.rango ? 'Desde – hasta' : 'Selecciona una fecha'), name: o.nombre });
    if (o.requerido) i.required = true;
    campo(root, o.etiqueta, i);
    var ini = o.valor == null ? [] : [].concat(o.valor).map(resolverFecha).filter(Boolean).map(String);
    var VC = window.VanillaCalendarPro;
    if (!VC) {
      // Respaldo si la librería no cargó.
      i.type = 'date';
      if (ini[0]) i.value = ini[0].slice(0, 10);
      i.addEventListener('change', function () { if (o.alCambiar) o.alCambiar(i.value || null); });
      return { el: i, valor: function () { return i.value || null; }, establecer: function (v) { i.value = v || ''; }, limpiar: function () { i.value = ''; } };
    }
    i.readOnly = true;

    var sel = { fechas: ini.map(function (v) { return v.slice(0, 10); }), hora: o.hora && ini[0] && ini[0].length > 10 ? ini[0].slice(11, 16) : '00:00' };
    var dmy = function (d) { return d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4); };
    var leer = function () {
      var f = sel.fechas.slice().sort();
      if (o.rango) return f.length ? [f[0], f[f.length - 1]] : null;
      if (!f.length) return null;
      return o.hora ? f[0] + 'T' + sel.hora : f[0];
    };
    var pintar = function () {
      var v = leer();
      i.value = !v ? '' : o.rango ? dmy(v[0]) + ' – ' + dmy(v[1]) : dmy(v.slice(0, 10)) + (o.hora ? ' ' + sel.hora : '');
    };
    var emitir = function () { if (o.alCambiar) o.alCambiar(leer()); };

    var opciones = {
      inputMode: true,
      positionToInput: 'auto',
      selectedTheme: 'light', // los colores salen de los tokens del tema del visor (datx.css)
      locale: 'es',
      firstWeekday: 1,
      selectedWeekends: [],
      selectionDatesMode: o.rango ? 'multiple-ranged' : 'single',
      selectedDates: sel.fechas,
      onClickDate: function (self) {
        sel.fechas = self.context.selectedDates.slice();
        if (o.rango && sel.fechas.length === 1) return; // falta el final del rango
        pintar();
        emitir();
        if (!o.hora) self.hide();
      },
      onShow: avisarAltura,
    };
    if (sel.fechas[0]) {
      opciones.selectedMonth = Number(sel.fechas[0].slice(5, 7)) - 1;
      opciones.selectedYear = Number(sel.fechas[0].slice(0, 4));
    }
    if (o.hora) {
      opciones.selectionTimeMode = 24;
      opciones.selectedTime = sel.hora;
      opciones.onChangeTime = function (self) {
        sel.hora = self.context.selectedTime;
        pintar();
        emitir();
      };
    }
    if (o.minimo) opciones.dateMin = resolverFecha(o.minimo);
    if (o.maximo) opciones.dateMax = resolverFecha(o.maximo);
    var cal = new VC.Calendar(i, opciones);
    cal.init();
    pintar();

    return {
      el: i,
      valor: leer,
      establecer: function (v) {
        var arr = v == null ? [] : [].concat(v).map(resolverFecha).filter(Boolean).map(String);
        sel.fechas = arr.map(function (x) { return x.slice(0, 10); });
        if (o.hora && arr[0] && arr[0].length > 10) sel.hora = arr[0].slice(11, 16);
        cal.set(o.hora ? { selectedDates: sel.fechas, selectedTime: sel.hora } : { selectedDates: sel.fechas });
        pintar();
      },
      limpiar: function () {
        sel.fechas = [];
        cal.set({ selectedDates: [] });
        pintar();
      },
      destruir: function () { cal.destroy(); },
    };
  }

  function normalizarOpciones(ops) {
    return (ops || []).map(function (op) {
      return typeof op === 'object' ? { value: String(op.valor), text: String(op.etiqueta != null ? op.etiqueta : op.valor) } : { value: String(op), text: String(op) };
    });
  }

  /**
   * Selector (tom-select) simple o múltiple, con búsqueda. opciones: [valor] o [{valor, etiqueta}];
   * también una consulta del manifiesto (primera columna valor, segunda etiqueta).
   */
  function select(el, o) {
    o = o || {};
    var root = $(el);
    var s = h('select', { name: o.nombre, class: 'dx-select' });
    if (o.multiple) s.multiple = true;
    if (o.requerido) s.required = true;
    campo(root, o.etiqueta, s);
    var inicial = o.valor == null ? [] : [].concat(o.valor).map(String);
    var emitir = function (v) {
      if (!o.alCambiar) return;
      if (o.multiple) o.alCambiar(v && v.length ? v : null);
      else o.alCambiar(v === '' || v == null ? null : v);
    };
    if (!window.TomSelect) {
      // Respaldo si la librería no cargó.
      if (!o.multiple) s.appendChild(h('option', { value: '', text: o.placeholder || 'Todos' }));
      var nativo = {
        el: s,
        opciones: function (ops) { normalizarOpciones(ops).forEach(function (op) { var e = h('option', { value: op.value, text: op.text }); e.selected = inicial.indexOf(op.value) !== -1; s.appendChild(e); }); },
        valor: function () { return o.multiple ? Array.prototype.filter.call(s.options, function (x) { return x.selected; }).map(function (x) { return x.value; }) : s.value || null; },
        establecer: function (v) { s.value = v == null ? '' : v; },
        limpiar: function () { s.value = ''; },
      };
      s.addEventListener('change', function () { emitir(nativo.valor()); });
      nativo.opciones(o.opciones);
      return nativo;
    }
    var ts = new window.TomSelect(s, {
      options: normalizarOpciones(o.opciones),
      items: inicial,
      placeholder: o.placeholder || (o.multiple ? 'Selecciona…' : 'Todos'),
      allowEmptyOption: !o.requerido,
      maxOptions: 500,
      plugins: o.multiple ? ['remove_button', 'clear_button'] : o.requerido ? [] : ['clear_button'],
      hidePlaceholder: false,
      controlInput: o.buscar === false ? null : undefined,
      render: { no_results: function () { return '<div class="no-results">Sin resultados</div>'; } },
      onChange: function (v) { emitir(v); },
      onDropdownOpen: avisarAltura,
    });
    var api = {
      el: s,
      opciones: function (ops) {
        ts.clearOptions();
        ts.addOptions(normalizarOpciones(ops));
        ts.setValue(inicial, true);
        ts.refreshOptions(false);
      },
      valor: function () { var v = ts.getValue(); return o.multiple ? (v.length ? v : null) : v || null; },
      establecer: function (v) {
        inicial = v == null ? [] : [].concat(v).map(String);
        ts.setValue(inicial, true);
      },
      limpiar: function () { ts.clear(true); },
      destruir: function () { ts.destroy(); },
    };
    if (o.consulta) {
      query(o.consulta).then(function (d) {
        var c0 = d.columnas[0] && d.columnas[0].nombre, c1 = d.columnas[1] && d.columnas[1].nombre;
        api.opciones(d.filas.map(function (r) { return { valor: r[c0], etiqueta: c1 ? r[c1] : r[c0] }; }));
      });
    }
    return api;
  }

  /** Insignia. color: primario | neutro | exito | aviso | error. */
  function badge(texto, color) {
    return h('span', { class: 'dx-badge dx-badge-' + (color || 'neutro'), text: texto });
  }

  /** Mensaje en bloque. tipo: info | exito | aviso | error. */
  function alerta(el, o) {
    o = typeof o === 'string' ? { texto: o } : o || {};
    var a = h('div', { class: 'dx-alerta dx-alerta-' + (o.tipo || 'info'), role: o.tipo === 'error' ? 'alert' : 'status' }, [
      o.titulo ? h('div', { class: 'dx-alerta-titulo', text: o.titulo }) : null,
      o.texto ? h('div', { text: o.texto }) : null,
    ]);
    var root = contenedor(el);
    if (root) root.appendChild(a);
    avisarAltura();
    return a;
  }

  var toasts;

  /** Aviso temporal arriba a la derecha. tipo: info | exito | aviso | error. */
  function aviso(texto, o) {
    o = o || {};
    if (!toasts) document.body.appendChild((toasts = h('div', { class: 'dx-toasts', 'aria-live': 'polite' })));
    var t = h('div', { class: 'dx-toast dx-alerta dx-alerta-' + (o.tipo || 'exito') }, [h('div', { text: texto })]);
    toasts.appendChild(t);
    setTimeout(function () { t.classList.add('dx-toast-sale'); setTimeout(function () { t.remove(); }, 300); }, o.duracion || 4000);
    return t;
  }

  /**
   * Modal con la estética del portal. Escape (si es el de arriba) y el clic fuera llaman a alSalir.
   * Devuelve la función que lo cierra.
   */
  function modal(titulo, hijos, alSalir) {
    var fondo = h('div', { class: 'dx-modal-fondo' }, [
      h('div', { class: 'dx-modal', role: 'dialog', 'aria-modal': 'true' }, [h('div', { class: 'dx-modal-titulo', text: titulo })].concat(hijos)),
    ]);
    var tecla = function (ev) {
      var abiertos = document.querySelectorAll('.dx-modal-fondo');
      if (ev.key === 'Escape' && abiertos[abiertos.length - 1] === fondo) alSalir();
    };
    fondo.addEventListener('click', function (ev) { if (ev.target === fondo) alSalir(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(fondo);
    return function () { fondo.remove(); document.removeEventListener('keydown', tecla); };
  }

  /** Confirmación en un modal. Devuelve una promesa con true o false. */
  function confirmar(o) {
    o = typeof o === 'string' ? { texto: o } : o || {};
    return new Promise(function (resolver) {
      var fin = function (r) { cerrar(); resolver(r); };
      var aceptar = boton(null, { texto: o.aceptar || 'Aceptar', variante: o.peligro ? 'peligro' : 'primario', alHacerClick: function () { fin(true); } });
      var cerrar = modal(o.titulo || 'Confirmar', [
        o.texto ? h('div', { class: 'dx-modal-texto', text: o.texto }) : null,
        h('div', { class: 'dx-modal-pie' }, [boton(null, { texto: o.cancelar || 'Cancelar', variante: 'secundario', alHacerClick: function () { fin(false); } }), aceptar]),
      ], function () { fin(false); });
      aceptar.focus();
    });
  }

  /** Menú desplegable de acciones (p. ej. exportar). */
  function menu(texto, items) {
    var cont = h('div', { class: 'dx-menu' });
    var lista = h('div', { class: 'dx-menu-lista', role: 'menu' });
    var abrir = boton(cont, { texto: texto + ' ▾', variante: 'secundario', tamano: 'sm' });
    var cerrar = function () { lista.classList.remove('dx-abierto'); document.removeEventListener('click', fuera); };
    var fuera = function (ev) { if (!cont.contains(ev.target)) cerrar(); };
    abrir.addEventListener('click', function () {
      if (lista.classList.toggle('dx-abierto')) { document.addEventListener('click', fuera); avisarAltura(); }
    });
    items.forEach(function (it) {
      var b = h('button', { type: 'button', class: 'dx-menu-item', role: 'menuitem', text: it.texto });
      b.addEventListener('click', function () {
        cerrar();
        var r = it.accion();
        if (r && r.catch) r.catch(function () { /* el aviso ya se mostró */ });
      });
      lista.appendChild(b);
    });
    cont.appendChild(lista);
    return cont;
  }

  // ---------- vistas de filtros y preferencias del usuario ----------

  /** Respuesta del servidor con una vista: la incorpora a la lista (una sola predeterminada por alcance). */
  function incorporarVista(v) {
    vistas = vistas.filter(function (x) { return x.id !== v.id; });
    if (v.predeterminada) {
      vistas.forEach(function (x) { if (!!x.para_todos === !!v.para_todos) x.predeterminada = false; });
    }
    vistas.push(v);
    vistas.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, locale); });
    return Object.assign({}, v);
  }

  function enviarVista(cuerpo) {
    return peticion('/vistas', cuerpo).then(function (r) {
      if (!r.guardado) {
        aviso(r.motivo || 'No se guardó la vista', { tipo: 'info' });
        return null;
      }
      return incorporarVista(r.vista);
    });
  }

  /** Guarda los filtros actuales como vista. opciones: predeterminada, paraTodos (solo quien diseña el bloque). */
  function guardarVista(nombre, o) {
    o = o || {};
    return enviarVista({ nombre: nombre, valores: codificar(valores), predeterminada: !!o.predeterminada, para_todos: !!o.paraTodos });
  }

  function marcarPredeterminada(id, si) {
    return enviarVista({ id: id, predeterminada: si });
  }

  function eliminarVista(id) {
    return peticion('/vistas/eliminar', { id: id }).then(function (r) {
      if (!r.eliminado) {
        aviso(r.motivo || 'No se eliminó la vista', { tipo: 'info' });
        return false;
      }
      vistas = vistas.filter(function (x) { return x.id !== id; });
      return true;
    });
  }

  function aplicarVista(id) {
    var v = vistas.filter(function (x) { return x.id === id; })[0];
    if (!v) return false;
    aplicarValores(decodificar(v.valores));
    return true;
  }

  /** Vuelve a la vista predeterminada (o a los valores por defecto) y olvida los últimos filtros del usuario. */
  function restablecer() {
    clearTimeout(temporizador);
    temporizador = null;
    aplicarValores(valoresIniciales(false), true);
    return Object.prototype.hasOwnProperty.call(preferencias, CLAVE_FILTROS) ? guardarPreferencia(CLAVE_FILTROS, null).then(function () {}) : Promise.resolve();
  }

  function casilla(root, etiqueta) {
    var c = h('input', { type: 'checkbox' });
    root.appendChild(h('label', { class: 'dx-casilla' }, [c, h('span', { text: etiqueta })]));
    return c;
  }

  /** Modal "Guardar vista actual": nombre, predeterminada y, si puede diseñar el bloque, para todos. */
  function modalGuardarVista() {
    var campos = h('div', { class: 'dx-modal-campos' });
    var nombre = input(campos, { etiqueta: 'Nombre', placeholder: 'Por ejemplo: Norte, último trimestre' });
    var pred = casilla(campos, 'Predeterminada: abrir el bloque con esta vista');
    var todos = boot.puedeVistasModulo ? casilla(campos, 'Para todos los usuarios del bloque') : null;
    var guardar = function () {
      var n = String(nombre.valor() || '').trim();
      if (!n) {
        aviso('Ponle un nombre a la vista', { tipo: 'aviso' });
        nombre.el.focus();
        return;
      }
      var paraTodos = !!(todos && todos.checked);
      var existe = vistas.some(function (v) { return v.nombre === n && !!v.para_todos === paraTodos; });
      return (existe ? confirmar({ titulo: 'Reemplazar la vista', texto: 'Ya hay una vista "' + n + '". ¿Reemplazarla con los filtros actuales?', aceptar: 'Reemplazar' }) : Promise.resolve(true))
        .then(function (ok) {
          if (!ok) return;
          return guardarVista(n, { predeterminada: pred.checked, paraTodos: paraTodos }).then(function (v) {
            cerrar();
            if (v) aviso('Vista "' + v.nombre + '" guardada');
          });
        })
        .catch(function (e) { aviso('No se pudo guardar la vista: ' + e.message, { tipo: 'error' }); });
    };
    var cerrar = modal('Guardar vista actual', [
      h('div', { class: 'dx-modal-texto', text: 'Guarda los filtros actuales con un nombre para volver a ellos con un clic.' }),
      campos,
      h('div', { class: 'dx-modal-pie' }, [
        boton(null, { texto: 'Cancelar', variante: 'secundario', alHacerClick: function () { cerrar(); } }),
        boton(null, { texto: 'Guardar', alHacerClick: guardar }),
      ]),
    ], function () { cerrar(); });
    nombre.el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') guardar(); });
    nombre.el.focus();
  }

  /** Botón "Vistas" con su panel: mis vistas, las del bloque, guardar la actual y restablecer. */
  function panelVistas(root) {
    var cont = h('div', { class: 'dx-menu dx-vistas' });
    var lista = h('div', { class: 'dx-menu-lista dx-vistas-panel', role: 'menu' });
    var abrir = boton(cont, { texto: 'Vistas ▾', variante: 'secundario', tamano: 'sm' });
    abrir.setAttribute('aria-haspopup', 'menu');
    // composedPath: al repintar el panel, el elemento pulsado ya no está en el documento.
    var fuera = function (ev) { if (ev.composedPath().indexOf(cont) === -1) cerrar(); };
    var cerrar = function () { lista.classList.remove('dx-abierto'); document.removeEventListener('click', fuera); };
    var fallo = function (e) { aviso('No se pudo guardar: ' + e.message, { tipo: 'error' }); };

    function icono(texto, titulo, activa, accion) {
      var b = h('button', { type: 'button', class: 'dx-vistas-icono' + (activa ? ' dx-activa' : ''), title: titulo, 'aria-label': titulo, text: texto });
      b.addEventListener('click', accion);
      return b;
    }

    function fila(v) {
      var aplicar = h('button', { type: 'button', class: 'dx-menu-item', role: 'menuitem', title: v.nombre }, [v.nombre]);
      aplicar.addEventListener('click', function () { cerrar(); aplicarVista(v.id); });
      var hijos = [aplicar];
      if (v.editable) {
        hijos.push(icono(v.predeterminada ? '★' : '☆', v.predeterminada ? 'Quitar como predeterminada' : 'Marcar como predeterminada', v.predeterminada, function () {
          marcarPredeterminada(v.id, !v.predeterminada).then(pintar, fallo);
        }));
        hijos.push(icono('✕', 'Eliminar vista', false, function () {
          cerrar();
          confirmar({ titulo: '¿Eliminar la vista "' + v.nombre + '"?', texto: v.para_todos ? 'Dejará de estar disponible para todos los usuarios del bloque.' : undefined, aceptar: 'Eliminar', peligro: true })
            .then(function (ok) { return ok && eliminarVista(v.id); })
            .catch(fallo);
        }));
      } else if (v.predeterminada) {
        hijos.push(h('span', { class: 'dx-vistas-icono dx-activa', title: 'Predeterminada', text: '★' }));
      }
      return h('div', { class: 'dx-vistas-fila' }, hijos);
    }

    function pintar() {
      lista.innerHTML = '';
      var grupos = [['Mis vistas', false], ['Del bloque', true]];
      var hay = false;
      grupos.forEach(function (g) {
        var de = vistas.filter(function (v) { return !!v.para_todos === g[1]; });
        if (!de.length) return;
        hay = true;
        lista.appendChild(h('div', { class: 'dx-vistas-grupo', text: g[0] }));
        de.forEach(function (v) { lista.appendChild(fila(v)); });
      });
      if (!hay) lista.appendChild(h('div', { class: 'dx-vistas-vacio', text: 'Todavía no hay vistas guardadas.' }));
      lista.appendChild(h('div', { class: 'dx-menu-separador' }));
      [['Guardar vista actual…', modalGuardarVista], ['Restablecer filtros', function () { restablecer().catch(fallo); }]].forEach(function (it) {
        var b = h('button', { type: 'button', class: 'dx-menu-item', role: 'menuitem', text: it[0] });
        b.addEventListener('click', function () { cerrar(); it[1](); });
        lista.appendChild(b);
      });
      avisarAltura();
    }

    abrir.addEventListener('click', function () {
      if (lista.classList.contains('dx-abierto')) return cerrar();
      pintar();
      lista.classList.add('dx-abierto');
      document.addEventListener('click', fuera);
    });
    cont.appendChild(lista);
    root.appendChild(cont);
  }

  // ---------- filtros del manifiesto ----------

  /**
   * Controles de los filtros del manifiesto. Recuerdan los últimos filtros de cada usuario (recordar: false para no
   * hacerlo) y suman el botón Vistas (vistas: false para quitarlo). Llámalo antes de montar los componentes.
   */
  function filtros(el, o) {
    o = o || {};
    var root = $(el);
    root.classList.add('dx-filtros');
    if (o.recordar === false && recordar) {
      recordar = false;
      if (Object.prototype.hasOwnProperty.call(preferencias, CLAVE_FILTROS)) {
        Object.assign(valores, valoresIniciales(false));
        if (montados.length) notificar();
      }
    }
    filtrosDef.forEach(function (f) {
      var caja = h('div', { class: 'dx-filtro' });
      root.appendChild(caja);
      if (f.tipo === 'date') {
        controles[f.id] = fecha(caja, { etiqueta: etiquetaFiltro(f), valor: valores[f.id], alCambiar: function (v) { setFiltro(f.id, v); } });
      } else if (f.tipo === 'select' || f.tipo === 'multiselect') {
        controles[f.id] = select(caja, {
          etiqueta: etiquetaFiltro(f),
          multiple: f.tipo === 'multiselect',
          opciones: f.opciones,
          consulta: f.consulta_opciones,
          valor: valores[f.id],
          alCambiar: function (v) { setFiltro(f.id, v); },
        });
      } else {
        controles[f.id] = input(caja, {
          etiqueta: etiquetaFiltro(f),
          tipo: f.tipo === 'number' ? 'number' : 'search',
          valor: valores[f.id],
          alCambiar: function (v) { setFiltro(f.id, v); },
        });
      }
    });
    if (o.vistas !== false && filtrosDef.length) panelVistas(root);
    return root;
  }

  var CLAVE_RE = /^[a-z0-9_.-]{1,64}$/;

  function validarClave(clave) {
    if (typeof clave !== 'string' || !CLAVE_RE.test(clave)) throw new Error('datx.preferencias: clave no válida (hasta 64 caracteres entre a-z, 0-9, "_", "." y "-")');
    if (clave === CLAVE_FILTROS) throw new Error('datx.preferencias: la clave "filtros" la usa datx.filtros');
  }

  // ---------- altura y tema (portal) ----------

  var ultimaAltura = 0;
  function avisarAltura() {
    requestAnimationFrame(function () {
      var alto = Math.ceil(document.documentElement.scrollHeight);
      if (Math.abs(alto - ultimaAltura) > 4) {
        ultimaAltura = alto;
        window.parent.postMessage({ tipo: 'datx:altura', alto: alto }, '*');
      }
    });
  }
  window.addEventListener('load', avisarAltura);

  function cambiarTema(nuevo) {
    if (nuevo !== 'claro' && nuevo !== 'oscuro') return;
    tema = nuevo;
    window.datx.tema = nuevo;
    document.documentElement.dataset.tema = nuevo;
    // Los gráficos toman los colores del tema al pintarse: se vuelven a pintar con los datos que ya tienen.
    montados.forEach(function (m) { m.repintar(); });
  }

  // El portal renueva el token corto del visor sin recargar el iframe (se conservan los filtros) y avisa del cambio de tema.
  window.addEventListener('message', function (ev) {
    if (ev.source !== window.parent || !ev.data) return;
    if (ev.data.tipo === 'datx:token' && typeof ev.data.token === 'string') boot.token = ev.data.token;
    if (ev.data.tipo === 'datx:tema') cambiarTema(ev.data.tema);
    if (editandoTextos && ev.data.tipo === 'datx:textos') aplicarTextos(ev.data.textos);
    if (editandoTextos && ev.data.tipo === 'datx:texto-resaltar' && typeof ev.data.clave === 'string') resaltarTexto(ev.data.clave);
  });
  if (window.ResizeObserver) new ResizeObserver(avisarAltura).observe(document.documentElement);

  window.datx = {
    version: 'datx/1',
    query: query,
    adjunto: adjunto,
    kpi: kpi,
    grafico: grafico,
    tabla: tabla,
    filtros: filtros,
    personalizado: personalizado,
    alCambiarFiltros: alCambiarFiltros,
    valoresFiltros: function () { return Object.assign({}, valores); },
    exportar: exportar,
    descargar: descargar,
    capturar: capturar,
    lib: lib,
    tablaAvanzada: tablaAvanzada,
    markdown: markdown,
    mapa: mapa,
    ui: {
      fecha: fecha,
      select: select,
      input: input,
      boton: boton,
      badge: badge,
      alerta: alerta,
      aviso: aviso,
      confirmar: confirmar,
    },
    formato: formato,
    texto: texto,
    marca: marca,
    paleta: paleta,
    tema: tema,
    accion: accion,
    correo: correo,
    recargar: recargar,
    puedeEscribir: !!boot.escritura,
    usuario: boot.usuario || null,
    vistas: {
      listar: function () { return vistas.map(function (v) { return Object.assign({}, v); }); },
      aplicar: aplicarVista,
      guardar: guardarVista,
      eliminar: eliminarVista,
      restablecer: restablecer,
    },
    preferencias: {
      /** Valor guardado por el usuario (llega con el bloque: no hace falta esperar), o null. */
      leer: function (clave) {
        validarClave(clave);
        var v = preferencias[clave];
        return v === undefined ? null : JSON.parse(JSON.stringify(v));
      },
      /** Guarda un valor JSON (hasta 16 KB) para este usuario y bloque; null lo borra. */
      guardar: function (clave, valor) {
        try { validarClave(clave); } catch (e) { return Promise.reject(e); }
        return guardarPreferencia(clave, valor).then(function (r) { return !!r.guardado; });
      },
    },
  };
})();
