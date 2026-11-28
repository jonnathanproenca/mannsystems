/* Pilha diagonal de cards: troca automática, pausa no hover/foco e
   traz para a frente o card clicado. O card da frente segue o link normalmente. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stacks = document.querySelectorAll('[data-stack]');

  stacks.forEach(function (stack) {
    var sel = stack.getAttribute('data-stack-items') || '.pa-slide';
    var slides = Array.prototype.slice.call(stack.querySelectorAll(sel));
    var dotsWrap = stack.querySelector('.pa-dots');
    var dots = [];
    var active = 0;
    var timer = null;
    var n = slides.length;
    if (n < 2) return;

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

    function goTo(i) { active = i; render(); }
    function next() { goTo((active + 1) % n); }

    function start() { if (!reduce && !timer) timer = setInterval(next, 4200); }
    function stop() { clearInterval(timer); timer = null; }

    slides.forEach(function (s, i) {
      s.addEventListener('click', function (e) {
        if (i !== active) { e.preventDefault(); goTo(i); }
      });
    });
    stack.addEventListener('mouseenter', stop);
    stack.addEventListener('mouseleave', start);
    stack.addEventListener('focusin', stop);
    stack.addEventListener('focusout', start);

    render();
    start();
  });
})();
