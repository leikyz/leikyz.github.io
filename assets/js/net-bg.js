// Animated network background: drifting nodes, links, and lime "packets" travelling between them.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = document.createElement('canvas');
  c.id = 'net-bg';
  c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  var x = c.getContext('2d'), W, H, N = [], P = [];
  function resize() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    N = Array.from({ length: Math.round(W * H / 28000) }, function () {
      return { x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .15, vy: (Math.random() - .5) * .15 };
    });
  }
  resize();
  addEventListener('resize', resize);
  function step() {
    x.clearRect(0, 0, W, H);
    N.forEach(function (n) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });
    for (var i = 0; i < N.length; i++) for (var j = i + 1; j < N.length; j++) {
      var a = N[i], b = N[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 150) {
        x.strokeStyle = 'rgba(124,131,143,' + (1 - d / 150) * .25 + ')';
        x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
        if (Math.random() < .0006) P.push({ a: a, b: b, t: 0 });
      }
    }
    x.fillStyle = '#2a2e35';
    N.forEach(function (n) { x.fillRect(n.x - 1.5, n.y - 1.5, 3, 3); });
    P = P.filter(function (p) { return (p.t += .02) < 1; });
    x.fillStyle = '#c4f442'; x.shadowColor = '#c4f442'; x.shadowBlur = 8;
    P.forEach(function (p) { x.fillRect(p.a.x + (p.b.x - p.a.x) * p.t - 2, p.a.y + (p.b.y - p.a.y) * p.t - 2, 4, 4); });
    x.shadowBlur = 0;
    requestAnimationFrame(step);
  }
  step();
})();
