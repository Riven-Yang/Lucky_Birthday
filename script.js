/* ===== Lucky Birthday — Module Bootstrap ===== */
document.addEventListener('DOMContentLoaded', () => {
  const App = window.App || {};

  const initOrder = [
    'initParallax',
    'initBubbles',
    'initMouseTrail',
    'initEnvelope',
    'initSectionReveal',
    'initCardFlip',
    'initFloatingIcons',
    'initCarousel',
    'initBouquet',
    'initCake',
    'initPhotoCube',
    'initGift',
    'initScrollHint'
  ];

  initOrder.forEach((name) => {
    const fn = App[name];
    if (typeof fn !== 'function') return;

    try {
      fn();
    } catch (error) {
      console.error(`[Lucky] module init failed: ${name}`, error);
    }
  });
});
