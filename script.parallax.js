/* ===== Lucky Birthday — Parallax ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initParallax = function initParallax() {
    const { $, $$ } = App.utils;

    // 0. Multi-layer parallax background
    const layers = $$('.story-parallax-bg [data-depth]');
    if (layers.length) {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      let reducedMotion = media.matches;
      let ticking = false;

      const updateLayers = () => {
        const y = window.scrollY || window.pageYOffset || 0;
        layers.forEach((el, idx) => {
          if (reducedMotion) {
            el.style.transform = 'translate3d(0, 0, 0)';
            return;
          }
          const depth = parseFloat(el.dataset.depth || '0');
          const drift = parseFloat(el.dataset.drift || '0');
          const moveY = y * depth;
          const moveX = drift ? Math.sin((y * 0.001) + idx * 0.8) * drift : 0;
          el.style.transform = `translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0)`;
        });
      };

      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          updateLayers();
          ticking = false;
        });
      };

      updateLayers();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);

      const onMotionChange = (event) => {
        reducedMotion = event.matches;
        updateLayers();
      };

      if (media.addEventListener) {
        media.addEventListener('change', onMotionChange);
      } else if (media.addListener) {
        media.addListener(onMotionChange);
      }
    }

    // 5. Foreground parallax
    window.addEventListener('scroll', () => {
      const sy = window.scrollY;
      $$('.parallax-bg').forEach((el) => {
        el.style.transform = `translateY(${sy * 0.25}px)`;
      });

      const hero = $('#hero');
      if (hero) hero.style.transform = `translateY(${sy * 0.15}px)`;
    });
  };
})();
