/* Pilha diagonal de cards: troca automática a cada 5 s, setas, botão pausar,
   pausa no hover/foco e traz para a frente o card clicado. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INTERVAL = 5000;

  document.querySelectorAll('[data-stack]').forEach(function (stack) {
    var sel = stack.getAttribute('data-stack-items') || '.pa-slide';
    var slides = Array.prototype.slice.call(stack.querySelectorAll(sel));
    var n = slides.length;
    if (n < 2) return;

    var navSel = stack.getAttribute('data-stack-nav');
    var ctrl = (navSel && document.querySelector(navSel)) || stack;
    var dotsWrap = null;
    var prev = ctrl.querySelector('.pa-prev');
    var next = ctrl.querySelector('.pa-next');
    var toggle = ctrl.querySelector('.pa-toggle');
    var dots = [];
    var active = 0;
    var timer = null;
    var manualPause = reduce;
    var hovering = false;
    var focusing = false;

    slides.forEach(function () {
      if (dotsWrap) { var d = document.createElement('i'); dotsWrap.appendChild(d); dots.push(d); }
    });

    function render() {
      slides.forEach(function (s, i) {
        var rel = (i - active + n) % n;
        s.setAttribute('data-pos', rel <= 2 ? String(rel) : (rel === n - 1 ? 'hidden' : '3'));
      });
      dots.forEach(function (d, i) { d.className = i === active ? 'on' : ''; });
    }

    function goTo(i) { active = (i + n) % n; render(); }
    function step(d) { goTo(active + d); }

    function shouldRun() { return !reduce && !manualPause && !hovering && !focusing; }
    function sync() {
      clearInterval(timer);
      timer = null;
      if (shouldRun()) timer = setInterval(function () { step(1); }, INTERVAL);
    }

    slides.forEach(function (s, i) {
      s.addEventListener('click', function (e) {
        if (i !== active) { e.preventDefault(); goTo(i); sync(); }
      });
    });

    if (prev) prev.addEventListener('click', function () { step(-1); sync(); });
    if (next) next.addEventListener('click', function () { step(1); sync(); });

    if (toggle) {
      var label = function () {
        toggle.setAttribute('aria-pressed', String(manualPause));
        toggle.classList.toggle('is-paused', manualPause);
        toggle.setAttribute('aria-label', manualPause ? 'Retomar troca automática' : 'Pausar troca automática');
        toggle.setAttribute('title', manualPause ? 'Retomar troca automática' : 'Pausar troca automática');
      };
      toggle.addEventListener('click', function () { manualPause = !manualPause; label(); sync(); });
      label();
    }

    stack.addEventListener('mouseenter', function () { hovering = true; sync(); });
    stack.addEventListener('mouseleave', function () { hovering = false; sync(); });
    stack.addEventListener('focusin', function () { focusing = true; sync(); });
    stack.addEventListener('focusout', function () { focusing = false; sync(); });

    render();
    sync();
  });
})();
