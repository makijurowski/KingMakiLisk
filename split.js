// Snow falls off the frozen half of Kairo's site, embers climb off the burning half, and smoke rolls along the crack between them.
// It runs only while the picture is on the screen, and not at all for a reader who asked for less motion.
(function () {
  var box = document.querySelector(".split");
  if (!box || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var c = document.createElement("canvas"), x = c.getContext("2d"), on = false, W, H, bits = [], last = 0;
  c.setAttribute("aria-hidden", "true"); box.appendChild(c);
  function crack(u) { return 0.56 - 0.172 * u; }
  function born(b) {
    b.u = Math.random(); b.kind = b.kind || (Math.random() < 0.45 ? "ember" : Math.random() < 0.6 ? "snow" : "smoke");
    b.v = b.kind === "snow" ? Math.random() * 0.1 : crack(b.u) + (b.kind === "ember" ? 0.04 + Math.random() * 0.06 : 0.01);
    b.r = b.kind === "smoke" ? 14 + Math.random() * 22 : 0.8 + Math.random() * 1.5; b.t = 0; b.life = b.kind === "snow" ? 9 : 2.2 + Math.random() * 2.4; b.s = Math.random() * 6.3; return b;
  }
  function size() { W = box.clientWidth; H = box.clientHeight; var d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
  function draw(now) {
    if (!on) return;
    var dt = Math.min(0.05, (now - last) / 1000); last = now; x.clearRect(0, 0, W, H);
    bits.forEach(function (b) {
      b.t += dt; var k = b.t / b.life, fade = Math.sin(Math.PI * Math.min(1, k));
      b.v += dt * (b.kind === "snow" ? 0.055 : b.kind === "ember" ? -0.05 : -0.03); b.u += Math.sin(b.t * 1.7 + b.s) * dt * 0.03;
      if (k >= 1 || (b.kind === "snow" && b.v > crack(b.u))) return born(b);
      var X = b.u * W, Y = b.v * H, r = b.kind === "smoke" ? b.r * (1 + k * 1.4) : b.r;
      if (b.kind === "smoke") { var g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, "rgba(205,215,235," + 0.16 * fade + ")"); g.addColorStop(1, "rgba(205,215,235,0)"); x.fillStyle = g; }
      else x.fillStyle = b.kind === "snow" ? "rgba(225,245,255," + 0.85 * fade + ")" : "rgba(255," + Math.round(210 - 120 * k) + ",70," + fade + ")";
      x.beginPath(); x.arc(X, Y, r, 0, 6.3); x.fill();
    });
    requestAnimationFrame(draw);
  }
  for (var i = 0; i < 64; i++) { var b = born({}); b.t = Math.random() * b.life; bits.push(b); }
  new IntersectionObserver(function (e) { var was = on; on = e[0].isIntersecting; if (on && !was) { size(); last = performance.now(); requestAnimationFrame(draw); } }).observe(box);
  addEventListener("resize", size);
})();
