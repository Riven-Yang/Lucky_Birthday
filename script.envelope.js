/* ===== Lucky Birthday — Envelope ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initEnvelope = function initEnvelope() {
    const { $ } = App.utils;

    const overlay = $('#envelope-overlay');
    const openBtn = $('.open-btn');
    if (!overlay || !openBtn) return;

    openBtn.addEventListener('click', () => {
      overlay.classList.add('hidden');
      document.body.style.overflow = '';

      const bgMusic = $('#bg-music');
      if (bgMusic) {
        bgMusic.play().catch(e => console.log('Audio autoplay prevented:', e));
      }

      if (typeof App.launchConfetti === 'function') {
        App.launchConfetti();
      }
    });

    document.body.style.overflow = 'hidden';
  };
})();
