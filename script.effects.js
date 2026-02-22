/* ===== Lucky Birthday — Shared Effects ===== */
(() => {
  const App = window.App || (window.App = {});

  App.launchConfetti = function launchConfetti() {
    if (typeof confetti !== 'function') return;
    const colors = ['#8BD0DD', '#71C6D6', '#E383A8', '#F0C1D3', '#B5E5EF', '#FFFBE0'];
    confetti({ particleCount: 80, spread: 90, origin: { y: 0.6 }, colors });
    setTimeout(() => confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 }, colors }), 200);
    setTimeout(() => confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 }, colors }), 400);
  };

  App.launchFireworks = function launchFireworks() {
    if (typeof confetti !== 'function') return;
    const colors = ['#8BD0DD', '#71C6D6', '#E383A8'];
    const end = Date.now() + 2000;
    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60 + Math.random() * 60,
        spread: 55,
        startVelocity: 50,
        origin: { x: Math.random(), y: Math.random() * 0.4 },
        colors,
        gravity: 0.8
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  };
})();
