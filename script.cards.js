/* ===== Lucky Birthday — Section Reveal & Character Cards ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initSectionReveal = function initSectionReveal() {
    const { $$ } = App.utils;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.15 });

    $$('section').forEach((el) => io.observe(el));
  };

  App.initCardFlip = function initCardFlip() {
    const { $$ } = App.utils;
    $$('.char-card').forEach((card) => {
      card.addEventListener('click', () => {
        card.classList.toggle('flipped');
      });
    });
  };
})();
