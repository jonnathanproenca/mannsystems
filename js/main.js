(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-color-scheme: no-preference)') && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- carregando: some quando a página termina de carregar ---------- */
  var loader = d.getElementById('loader'), started = false;
  function start() {
    if (started) return; started = true;
    if (loader) { loader.classList.add('done'); setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 700); }
    d.body.classList.remove('is-loading');
    var ps = d.querySelectorAll('.piece');
    for (var i = 0; i < ps.length; i++) ps[i].classList.add('in');
  }
  if (d.readyState === 'complete') setTimeout(start, 250); else window.addEventListener('load', function () { setTimeout(start, 250); });
  setTimeout(start, 3500);

  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- tema: claro, escuro ou do sistema (padrão) ---------- */
  var KEY = 'mann-theme';
  var mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function getMode() { try { var v = localStorage.getItem(KEY); return (v === 'light' || v === 'dark') ? v : 'system'; } catch (e) { return 'system'; } }
  function setMode(v) { try { if (v === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) {} }
  function applyTheme(mode) {
    if (mode === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', mode);
    var dark = mode === 'dark' || (mode === 'system' && !!(mql && mql.matches));
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#050506' : '#F4F3EF');
    var fav = $('link[rel="icon"]'); if (fav) fav.href = (dark ? 'images/Logo-Dark.ico' : 'images/Logo.ico');
    $$('[data-theme-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-mode') === mode)); });
  }
  applyTheme(getMode());
  $$('[data-theme-mode]').forEach(function (b) {
    b.addEventListener('click', function () { var m = b.getAttribute('data-theme-mode'); setMode(m); applyTheme(m); });
  });
  if (mql) {
    var onSys = function () { if (getMode() === 'system') applyTheme('system'); };
    if (mql.addEventListener) mql.addEventListener('change', onSys); else if (mql.addListener) mql.addListener(onSys);
  }

  /* ---------- menu mobile ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- scroll: progresso, nav, voltar ao topo, método ---------- */
  var bar = $('.progress span'), nav = $('#nav'), toTop = $('#totop');
  var steps = $('#steps'), stepsLine = steps && $('.steps-line', steps);
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || root.scrollTop;
    var h = root.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    nav.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 700);
    if (steps) {
      var r = steps.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / (r.height + 120)));
      steps.style.setProperty('--p', p.toFixed(3));
      if (stepsLine) stepsLine.style.setProperty('--p', p.toFixed(3));
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------- link ativo no menu ---------- */
  var links = $$('.menu a'), map = {};
  links.forEach(function (a) { map[a.getAttribute('href')] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('on'); });
          var a = map['#' + e.target.id]; if (a) a.classList.add('on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });

    /* ---------- revelar ao rolar ---------- */
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e, i) {
        if (e.isIntersecting) {
          var t = e.target, sibs = t.parentElement ? $$('.reveal', t.parentElement) : [];
          var delay = (t.tagName === 'LI') ? sibs.indexOf(t) * 110 : 0;
          setTimeout(function () { t.classList.add('vis'); }, delay);
          io.unobserve(t);
        }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('vis'); });
  }

  /* ---------- hero: montagem da logo + paralaxe ---------- */
  var pieces = $$('.piece');
  var stage = $('#stage');
  if (stage && !reduce && window.matchMedia('(pointer:fine)').matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    var loop = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      pieces.forEach(function (p) {
        var k = parseFloat(p.getAttribute('data-depth')) / 14;
        p.style.setProperty('--px', (cx * k).toFixed(2) + 'px');
        p.style.setProperty('--py', (cy * k).toFixed(2) + 'px');
      });
      raf = (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) ? requestAnimationFrame(loop) : null;
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(loop); };
    d.querySelector('.hero').addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect();
      tx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 16;
      ty = ((e.clientY - (r.top + r.height / 2)) / r.height) * 16;
      kick();
    });
    d.querySelector('.hero').addEventListener('mouseleave', function () { tx = 0; ty = 0; kick(); });
  }

  /* ---------- botão magnético ---------- */
  if (!reduce && window.matchMedia('(pointer:fine)').matches) {
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25 - 2) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- serviços: destaque automático, hover e foco ---------- */
  (function () {
    var row = $('.svc-row'), panels = $('.svc-panels'), grid = $('.svc-grid');
    if (!row || !panels || !grid) return;
    var cells = $$('.svc-cell'), infos = $$('.svc-info'), btns = $$('.svc-open');
    var idx = 0, paused = false, timer = null;
    function place() {
      var b = btns[idx].getBoundingClientRect(), p = panels.getBoundingClientRect();
      var x = Math.min(Math.max(b.left + b.width / 2 - p.left, 32), p.width - 32);
      panels.style.setProperty('--tx', x + 'px');
    }
    function show(i) {
      idx = i;
      cells.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
      infos.forEach(function (n, k) { n.classList.toggle('is-on', k === i); n.setAttribute('aria-hidden', String(k !== i)); });
      var c = cells[i];
      grid.scrollTo({ left: c.offsetLeft - (grid.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
      place();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('mouseenter', function () { show(i); });
      b.addEventListener('focus', function () { show(i); });
    });
    row.addEventListener('mouseenter', function () { paused = true; });
    row.addEventListener('mouseleave', function () { paused = false; });
    row.addEventListener('focusin', function () { paused = true; });
    row.addEventListener('focusout', function (e) { if (!row.contains(e.relatedTarget)) paused = false; });
    window.addEventListener('resize', place);
    var settleTimer = null;
    function settle() {
      var mid = grid.scrollLeft + grid.clientWidth / 2, best = idx, dist = Infinity;
      cells.forEach(function (c, k) {
        var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < dist) { dist = d; best = k; }
      });
      if (best !== idx) show(best);
    }
    grid.addEventListener('scroll', function () {
      place();
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 140);
    }, { passive: true });
    grid.addEventListener('touchstart', function () { paused = true; }, { passive: true });
    grid.addEventListener('touchend', function () { paused = false; }, { passive: true });
    btns.forEach(function (b, i) {
      b.addEventListener('pointerdown', function () { b.dataset.wasActive = String(idx === i); });
    });
    show(0);
    timer = setInterval(function () { if (!paused) show((idx + 1) % btns.length); }, 5000);
  })();

  /* ---------- serviços: detalhes em diálogo ---------- */
  $$('.svc-open').forEach(function (b) {
    b.addEventListener('click', function () {
      var grid = $('.svc-grid');
      /* no celular (linha rolável), o primeiro toque só destaca o serviço */
      if (grid && grid.scrollWidth > grid.clientWidth + 2 && b.dataset.wasActive === 'false') return;
      var d = document.getElementById(b.getAttribute('aria-controls'));
      if (d && d.showModal) d.showModal();
    });
  });
  $$('.svc-dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-close]')) d.close();
    });
  });

  /* ---------- abas missão / visão / valores ---------- */
  var tabs = $$('[role="tab"]'), panels = $$('[role="tabpanel"]');
  function selectTab(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    panels.forEach(function (p) { var on = p.id === t.getAttribute('aria-controls'); p.hidden = !on; p.classList.toggle('is-on', on); });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- inclinação 3D das fotos ---------- */
  var media = $('#tilt');
  if (media && !reduce && window.matchMedia('(pointer:fine)').matches) {
    var phs = $$('.ph', media);
    media.addEventListener('mousemove', function (e) {
      var r = media.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      phs.forEach(function (p, i) {
        var k = (i + 1) * 4;
        p.style.transform = 'rotateY(' + (x * k) + 'deg) rotateX(' + (-y * k) + 'deg) translate(' + (x * k * 2) + 'px,' + (y * k * 2) + 'px)';
      });
    });
    media.addEventListener('mouseleave', function () { phs.forEach(function (p) { p.style.transform = ''; }); });
  }

  /* ---------- formulário ---------- */
  var cfg = window.MANN || {};
  var WA = cfg.WHATSAPP || '5511960817141';
  var form = $('#form'), note = $('#form-note'), tel = $('#f-tel');
  var NOTE_DEFAULT = note.textContent;
  tel.addEventListener('input', function () {
    var v = tel.value.replace(/\D/g, '').slice(0, 11), o = v;
    if (v.length > 6) o = '(' + v.slice(0, 2) + ') ' + v.slice(2, v.length - 4) + '-' + v.slice(-4);
    else if (v.length > 2) o = '(' + v.slice(0, 2) + ') ' + v.slice(2);
    tel.value = o;
  });
  var rules = {
    'f-name': function (v) { return v.trim().length < 2 ? 'Digite o seu nome.' : ''; },
    'f-email': function (v) {
      if (!v.trim()) return 'Digite o seu e-mail.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Esse e-mail parece incompleto. Exemplo: nome@empresa.com.br';
    },
    'f-tel': function (v) {
      var n = v.replace(/\D/g, '');
      if (!n) return 'Digite o seu telefone com DDD.';
      return n.length < 10 ? 'Faltam números. Use DDD e telefone, como (11) 96081-7141.' : '';
    },
    'f-assunto': function (v) { return v ? '' : 'Escolha o que você procura.'; },
    'f-msg': function (v) { return v.trim().length < 10 ? 'Conte um pouco mais sobre o que você precisa (mínimo de 10 caracteres).' : ''; }
  };
  var ids = Object.keys(rules);
  function check(id) {
    var el = $('#' + id), msg = rules[id](el.value), err = $('#' + el.getAttribute('aria-describedby'));
    el.parentElement.classList.toggle('bad', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.textContent = msg; err.hidden = !msg;
    return !msg;
  }
  ids.forEach(function (id) {
    var el = $('#' + id);
    el.addEventListener('blur', function () { if (el.value || el.parentElement.classList.contains('bad')) check(id); });
    el.addEventListener('input', function () { if (el.parentElement.classList.contains('bad')) check(id); });
  });

  var via = 'wa', busy = false;
  $$('button[type="submit"]', form).forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
  function setBusy(on, btn) {
    busy = on; form.setAttribute('aria-busy', String(on));
    $$('button[type="submit"]', form).forEach(function (b) { b.disabled = on; b.classList.toggle('loading', on && b === btn); });
    if (on) { note.className = 'form-note'; note.textContent = 'Preparando a sua mensagem…'; }
  }
  function thanks() { window.location.href = 'obrigado.html'; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var first = null;
    ids.forEach(function (id) { if (!check(id) && !first) first = id; });
    if (first) {
      note.className = 'form-note err'; note.textContent = 'Corrija os campos destacados para enviar.';
      $('#' + first).focus(); return;
    }
    var n = $('#f-name').value.trim(), m = $('#f-email').value.trim(), t = tel.value.trim(), msg = $('#f-msg').value.trim();
    var assunto = $('#f-assunto').value, interesse = $('#f-interesse').value;
    var text = 'Olá, sou ' + n + '.\n\nAssunto: ' + assunto + (interesse ? '\nInteresse: ' + interesse : '') + '\n\n' + msg + '\n\nE-mail: ' + m + '\nTelefone: ' + t;
    var btn = d.activeElement && d.activeElement.type === 'submit' ? d.activeElement : $('button[data-via="' + via + '"]', form);
    setBusy(true, btn);

    if (cfg.FORM_ENDPOINT) {
      fetch(cfg.FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ name: n, email: m, telefone: t, assunto: assunto, interesse: interesse, message: msg }) })
        .then(function (r) { if (!r.ok) throw new Error('http'); thanks(); })
        .catch(function () {
          setBusy(false);
          note.className = 'form-note err';
          note.textContent = 'Não foi possível enviar agora. Tente de novo ou fale com a gente pelo WhatsApp.';
        });
      return;
    }
    if (via === 'wa') {
      var url = 'https://api.whatsapp.com/send/?phone=' + WA + '&text=' + encodeURIComponent(text);
      var w = window.open(url, '_blank');
      if (w) { try { w.opener = null; } catch (x) {} setTimeout(thanks, 900); }
      else { window.location.href = url; }
    }
  });

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
