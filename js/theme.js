/* Tema claro, escuro ou do sistema (padrão), para páginas de produto.
   Mesma chave (mann-theme) e mesma lógica da home (main.js). */
(function () {
  var root = document.documentElement;
  var KEY = 'mann-theme';
  var mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function getMode() { try { var v = localStorage.getItem(KEY); return (v === 'light' || v === 'dark') ? v : 'system'; } catch (e) { return 'system'; } }
  function setMode(v) { try { if (v === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) {} }
  function applyTheme(mode) {
    if (mode === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', mode);
    var dark = mode === 'dark' || (mode === 'system' && !!(mql && mql.matches));
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#050506' : '#F4F3EF');
    var fav = document.querySelector('link[rel="icon"][sizes="any"]'); if (fav) fav.href = (dark ? 'images/Logo-Dark.ico' : 'images/Logo.ico');
    document.querySelectorAll('[data-theme-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-mode') === mode)); });
  }
  applyTheme(getMode());
  document.querySelectorAll('[data-theme-mode]').forEach(function (b) {
    b.addEventListener('click', function () { var m = b.getAttribute('data-theme-mode'); setMode(m); applyTheme(m); });
  });
  if (mql) {
    var onSys = function () { if (getMode() === 'system') applyTheme('system'); };
    if (mql.addEventListener) mql.addEventListener('change', onSys); else if (mql.addListener) mql.addListener(onSys);
  }
})();
