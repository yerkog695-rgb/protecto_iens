/**
 * IENS — Gestor de Cookies
 * Uso: incluir cookies.css y cookies.js en todas las páginas
 * El consentimiento se guarda en localStorage bajo la clave "iens_cookies"
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'iens_cookies';

  /* ── Definición de categorías y cookies ──────────────────── */
  const GRUPOS = [
    {
      id: 'necesarias',
      nombre: 'Necesarias',
      descripcion: 'Imprescindibles para el funcionamiento del sitio. No se pueden desactivar.',
      obligatoria: true,
      cookies: [
        { nombre: 'iens_cookies',  proveedor: 'IENS',         finalidad: 'Guarda las preferencias de cookies del usuario',       duracion: '1 año',    tipo: 'Primera parte' },
        { nombre: 'PHPSESSID',     proveedor: 'IENS',         finalidad: 'Mantiene la sesión del usuario activa',                duracion: 'Sesión',   tipo: 'Primera parte' },
        { nombre: 'csrf_token',    proveedor: 'IENS',         finalidad: 'Protección contra ataques CSRF en formularios',        duracion: 'Sesión',   tipo: 'Primera parte' },
      ]
    },
    {
      id: 'analiticas',
      nombre: 'Analíticas',
      descripcion: 'Nos permiten medir el tráfico y entender cómo interactúan los usuarios con el sitio.',
      obligatoria: false,
      cookies: [
        { nombre: '_ga',           proveedor: 'Google Analytics', finalidad: 'Distingue usuarios únicos',                       duracion: '2 años',   tipo: 'Terceros' },
        { nombre: '_ga_XXXXXXXX',  proveedor: 'Google Analytics', finalidad: 'Mantiene el estado de sesión de Analytics',       duracion: '2 años',   tipo: 'Terceros' },
        { nombre: '_gid',          proveedor: 'Google Analytics', finalidad: 'Distingue usuarios (duración corta)',              duracion: '24 horas', tipo: 'Terceros' },
        { nombre: '_gat',          proveedor: 'Google Analytics', finalidad: 'Limita la tasa de solicitudes a Analytics',       duracion: '1 minuto', tipo: 'Terceros' },
      ]
    },
    {
      id: 'marketing',
      nombre: 'Marketing',
      descripcion: 'Utilizadas para mostrarte publicidad relevante en función de tus intereses.',
      obligatoria: false,
      cookies: [
        { nombre: '_fbp',          proveedor: 'Meta (Facebook)', finalidad: 'Seguimiento de conversiones y audiencias en Meta', duracion: '3 meses',  tipo: 'Terceros' },
        { nombre: 'IDE',           proveedor: 'Google Ads',      finalidad: 'Mide la efectividad de anuncios de Google',       duracion: '1 año',    tipo: 'Terceros' },
        { nombre: 'NID',           proveedor: 'Google',          finalidad: 'Personalización de resultados y anuncios',        duracion: '6 meses',  tipo: 'Terceros' },
      ]
    },
    {
      id: 'preferencias',
      nombre: 'Preferencias',
      descripcion: 'Recuerdan tus ajustes de navegación para ofrecerte una experiencia personalizada.',
      obligatoria: false,
      cookies: [
        { nombre: 'lang',          proveedor: 'IENS',         finalidad: 'Guarda el idioma preferido del usuario',              duracion: '1 año',    tipo: 'Primera parte' },
        { nombre: 'theme',         proveedor: 'IENS',         finalidad: 'Guarda preferencias visuales del sitio',              duracion: '1 año',    tipo: 'Primera parte' },
      ]
    },
  ];

  /* ── Utilidades ──────────────────────────────────────────── */
  function cargarPreferencias() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
    catch (e) { return null; }
  }

  function guardarPreferencias(prefs) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prefs, fecha: new Date().toISOString() }));
  }

  function animarSalida(el, cb) {
    el.classList.add('iens-hide');
    el.addEventListener('animationend', cb, { once: true });
  }

  /* ── Construir tabla de cookies ──────────────────────────── */
  function buildTabla(cookies) {
    const cols = ['Nombre', 'Proveedor', 'Finalidad', 'Duración', 'Tipo'];
    const keys = ['nombre', 'proveedor', 'finalidad', 'duracion', 'tipo'];
    return `
      <table class="iens-cookie-table">
        <thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>
          ${cookies.map(c => `<tr>${keys.map(k => `<td>${c[k]}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>`;
  }

  /* ── Construir panel de configuración ───────────────────── */
  function buildPanel(prefs) {
    const grupos = GRUPOS.map(g => {
      const activo = g.obligatoria || (prefs && prefs[g.id] === true);
      return `
        <div class="iens-group" data-id="${g.id}">
          <div class="iens-group-header">
            <div class="iens-group-info">
              <h4>${g.nombre}</h4>
              <p>${g.descripcion}</p>
            </div>
            <div class="iens-group-right">
              <label class="iens-toggle" onclick="event.stopPropagation()">
                <input type="checkbox" data-grupo="${g.id}"
                  ${activo ? 'checked' : ''}
                  ${g.obligatoria ? 'disabled' : ''}>
                <span class="iens-toggle-track"></span>
              </label>
              <span class="iens-chevron">▾</span>
            </div>
          </div>
          <div class="iens-group-table-wrap">
            ${buildTabla(g.cookies)}
          </div>
        </div>`;
    }).join('');

    return `
      <div id="iens-cookie-panel">
        <div class="iens-panel-box">
          <div class="iens-panel-head">
            <h2>Configuración de cookies</h2>
            <button class="iens-panel-close" id="iensPanelClose" aria-label="Cerrar">✕</button>
          </div>
          <div class="iens-panel-body">
            <p style="font-size:13px;color:#666;margin:0 0 20px;line-height:1.6;">
              Utilizamos cookies propias y de terceros. Puedes aceptar todas, rechazar las no esenciales
              o personalizar tu elección. Para más información consulta nuestra
              <a href="index-politica.html">Política de privacidad</a>.
            </p>
            ${grupos}
            <div class="iens-browser-section">
              <h4> Gestionar cookies desde tu navegador</h4>
              <p>También puedes eliminar o bloquear cookies directamente desde la configuración de tu navegador:</p>
              <div class="iens-browser-links">
                <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener">Chrome</a>
                <a href="https://support.mozilla.org/es/kb/cookies-informacion-que-los-sitios-web-guardan-en-" target="_blank" rel="noopener">Firefox</a>
                <a href="https://support.apple.com/es-es/guide/safari/sfri11471/mac" target="_blank" rel="noopener">Safari</a>
                <a href="https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener">Edge</a>
                <a href="https://help.opera.com/en/latest/web-preferences/#cookies" target="_blank" rel="noopener">Opera</a>
              </div>
            </div>
          </div>
          <div class="iens-panel-footer">
            <button class="iens-btn iens-btn-reject" id="iensPanelRechazar">Rechazar todas</button>
            <button class="iens-btn iens-btn-save"   id="iensPanelGuardar">Guardar selección</button>
            <button class="iens-btn iens-btn-accept-all" id="iensPanelAceptarTodo">Aceptar todas</button>
          </div>
        </div>
      </div>`;
  }

  /*Primera vez*/
  function buildBanner() {
    return `
      <div id="iens-cookie-banner">
        <div class="iens-banner-header">
          <span class="iens-banner-icon"></span>
          <h3>Usamos cookies</h3>
        </div>
        <div class="iens-banner-body">
          <p>
            Utilizamos cookies propias y de terceros para mejorar tu experiencia, analizar el tráfico
            y mostrarte contenido relevante. Puedes aceptar todas, rechazar las no esenciales o
            personalizar tu elección. Más información en nuestra
            <a href="index-politica.html">Política de privacidad</a>.
          </p>
          <div class="iens-banner-actions">
            <button class="iens-btn iens-btn-accept"  id="iensBannerAceptar">Aceptar todas</button>
            <button class="iens-btn iens-btn-reject"  id="iensBannerRechazar">Rechazar</button>
            <button class="iens-btn iens-btn-config"  id="iensBannerConfig">Configurar</button>
          </div>
        </div>
      </div>`;
  }

  /*Reopen button*/
  function buildReopenBtn() {
    return `<button id="iens-cookie-reopen" aria-label="Gestionar cookies"> Cookies</button>`;
  }

  /* ── Acciones ────────────────────────────────────────────── */
  function cerrarBanner() {
    const banner = document.getElementById('iens-cookie-banner');
    if (!banner) return;
    animarSalida(banner, () => banner.remove());
    mostrarReopenBtn();
  }

  function cerrarPanel() {
    const panel = document.getElementById('iens-cookie-panel');
    if (!panel) return;
    animarSalida(panel, () => panel.remove());
  }

  function mostrarReopenBtn() {
    const btn = document.getElementById('iens-cookie-reopen');
    if (btn) btn.classList.add('visible');
  }

  function aceptarTodas() {
    const prefs = { necesarias: true };
    GRUPOS.forEach(g => { prefs[g.id] = true; });
    guardarPreferencias(prefs);
    cerrarBanner();
    cerrarPanel();
  }

  function rechazarTodas() {
    const prefs = { necesarias: true };
    GRUPOS.forEach(g => { prefs[g.id] = g.obligatoria; });
    guardarPreferencias(prefs);
    cerrarBanner();
    cerrarPanel();
  }

  function guardarSeleccion() {
    const prefs = { necesarias: true };
    document.querySelectorAll('[data-grupo]').forEach(chk => {
      prefs[chk.dataset.grupo] = chk.checked;
    });
    prefs.necesarias = true; // siempre
    guardarPreferencias(prefs);
    cerrarBanner();
    cerrarPanel();
  }

  function abrirPanel() {
    if (document.getElementById('iens-cookie-panel')) return;
    const prefs = cargarPreferencias();
    document.body.insertAdjacentHTML('beforeend', buildPanel(prefs));
    bindPanelEvents();
  }

  /* ── Eventos del panel ───────────────────────────────────── */
  function bindPanelEvents() {
    // Cerrar
    document.getElementById('iensPanelClose')
      .addEventListener('click', cerrarPanel);

    // Click fuera del box
    document.getElementById('iens-cookie-panel')
      .addEventListener('click', function (e) {
        if (e.target === this) cerrarPanel();
      });

    // Botones footer
    document.getElementById('iensPanelRechazar')
      .addEventListener('click', rechazarTodas);
    document.getElementById('iensPanelGuardar')
      .addEventListener('click', guardarSeleccion);
    document.getElementById('iensPanelAceptarTodo')
      .addEventListener('click', aceptarTodas);

    // Acordeón grupos
    document.querySelectorAll('.iens-group-header').forEach(header => {
      header.addEventListener('click', function () {
        const grupo = this.closest('.iens-group');
        grupo.classList.toggle('open');
      });
    });

    // Escape key
    document.addEventListener('keydown', function escKey(e) {
      if (e.key === 'Escape') {
        cerrarPanel();
        document.removeEventListener('keydown', escKey);
      }
    });
  }

  /* ── Init ────────────────────────────────────────────────── */
  function init() {
    // Inyectar botón reopen siempre
    document.body.insertAdjacentHTML('beforeend', buildReopenBtn());
    document.getElementById('iens-cookie-reopen')
      .addEventListener('click', abrirPanel);

    const prefs = cargarPreferencias();

    if (!prefs) {
      // Primera visita: mostrar banner
      document.body.insertAdjacentHTML('beforeend', buildBanner());

      document.getElementById('iensBannerAceptar')
        .addEventListener('click', aceptarTodas);
      document.getElementById('iensBannerRechazar')
        .addEventListener('click', rechazarTodas);
      document.getElementById('iensBannerConfig')
        .addEventListener('click', function () {
          cerrarBanner();
          abrirPanel();
        });
    } else {
      // Ya tiene preferencias: mostrar solo botón reopen
      mostrarReopenBtn();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
