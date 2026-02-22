/* ===== Lucky Birthday — Gift Box ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initGift = function initGift() {
    const { $ } = App.utils;

    const giftImg = $('.gift-img');
    const giftMsg = $('.gift-message');
    if (!giftImg || !giftMsg) return;

    giftImg.addEventListener('click', () => {
      giftImg.classList.add('opened');
      giftImg.style.animation = 'none';
      giftImg.animate([
        { transform: 'scale(1) rotate(0)' },
        { transform: 'scale(1.2) rotate(-5deg)' },
        { transform: 'scale(1.2) rotate(5deg)' },
        { transform: 'scale(0.9) rotate(0)' }
      ], { duration: 600, easing: 'ease-in-out' });

      setTimeout(() => {
        giftMsg.classList.add('show');
        if (typeof App.launchConfetti === 'function') App.launchConfetti();
      }, 700);
    });
  };
})();
