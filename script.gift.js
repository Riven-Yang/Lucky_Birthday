/* ===== Lucky Birthday — Gift Box ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initGift = function initGift() {
    const { $ } = App.utils;

    const giftImg = $('.gift-img');
    const giftMsg = $('.gift-message');
    const giftVideo = $('.gift-video');
    if (!giftImg || !giftMsg) return;

    giftImg.addEventListener('click', () => {
      giftImg.classList.add('opened');
      giftImg.style.animation = 'none';
      const anim = giftImg.animate([
        { transform: 'scale(1) rotate(0)', opacity: 1 },
        { transform: 'scale(1.2) rotate(-5deg)', opacity: 1 },
        { transform: 'scale(1.2) rotate(5deg)', opacity: 1 },
        { transform: 'scale(0) rotate(0)', opacity: 0 }
      ], { duration: 600, easing: 'ease-in-out' });

      anim.onfinish = () => {
        giftImg.style.display = 'none';

        if (giftVideo) {
          giftVideo.classList.add('show');
          giftVideo.play().catch(e => console.log('Video autoplay prevented:', e));
        }

        giftMsg.classList.add('show');
        if (typeof App.launchConfetti === 'function') App.launchConfetti();
      };
    });
  };
})();
