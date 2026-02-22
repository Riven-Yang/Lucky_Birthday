/* ===== Lucky Birthday — Character Carousel ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initCarousel = function initCarousel() {
    const { $, $$ } = App.utils;

    const track = $('#carouselTrack');
    const section = $('#carousel');
    const origItems = $$('#carouselTrack > .carousel-item');
    const dotsContainer = $('#carouselDots');
    const prevBtn = $('.carousel-prev');
    const nextBtn = $('.carousel-next');
    if (!track || !section || !dotsContainer || !prevBtn || !nextBtn || !origItems.length) return;

    const totalItems = origItems.length;
    const visibleCount = 5;
    const ITEM_W = 180;
    const INTERVAL = 5000;
    const BUBBLE_DURATION = 4000;
    let position = 0;
    let autoTimer = null;
    let bubbleTimer = null;
    let isTransitioning = false;

    for (let i = 0; i < visibleCount; i++) {
      const clone = origItems[i].cloneNode(true);
      clone.setAttribute('data-clone', 'true');
      track.appendChild(clone);
    }

    const allItems = $$('#carouselTrack > .carousel-item');

    for (let i = 0; i < totalItems; i++) {
      const dot = document.createElement('div');
      dot.className = `carousel-dot${i === 0 ? ' active' : ''}`;
      dot.innerHTML = '<svg viewBox="0 0 28 28"><circle r="12" cx="14" cy="14"/></svg><div class="dot-inner"></div>';
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }

    const dots = $$('.carousel-dot');

    function slideTo(pos, animate = true) {
      if (!animate) {
        track.style.transition = 'none';
      } else {
        track.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      }
      track.style.transform = `translateX(-${pos * ITEM_W}px)`;
      if (!animate) void track.offsetWidth;
    }

    function updateDots() {
      const dotIdx = position % totalItems;
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === dotIdx);
        const circle = dot.querySelector('circle');
        if (i === dotIdx && circle) {
          circle.style.animation = 'none';
          void circle.offsetWidth;
          circle.style.animation = '';
        }
      });
    }

    function goTo(index) {
      if (isTransitioning) return;
      position = ((index % totalItems) + totalItems) % totalItems;
      slideTo(position, true);
      updateDots();
      closeBubble();
      resetAutoPlay();
    }

    function next() {
      if (isTransitioning) return;
      position++;
      slideTo(position, true);
      updateDots();
      closeBubble();

      if (position >= totalItems) {
        isTransitioning = true;
        setTimeout(() => {
          position = 0;
          slideTo(0, false);
          isTransitioning = false;
        }, 620);
      }

      resetAutoPlay();
    }

    function prev() {
      if (isTransitioning) return;

      if (position <= 0) {
        isTransitioning = true;
        position = totalItems;
        slideTo(totalItems, false);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            position = totalItems - 1;
            slideTo(position, true);
            updateDots();
            closeBubble();
            setTimeout(() => {
              isTransitioning = false;
            }, 620);
          });
        });
      } else {
        position--;
        slideTo(position, true);
        updateDots();
        closeBubble();
      }

      resetAutoPlay();
    }

    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);

    function startAutoPlay() {
      stopAutoPlay();
      autoTimer = setInterval(next, INTERVAL);
    }

    function stopAutoPlay() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function resetAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    const wrapper = $('.carousel-wrapper');
    if (wrapper) {
      wrapper.addEventListener('mouseenter', stopAutoPlay);
      wrapper.addEventListener('mouseleave', startAutoPlay);
    }

    function closeBubble() {
      $$('.char-bubble').forEach((bubble) => bubble.remove());
      if (bubbleTimer) {
        clearTimeout(bubbleTimer);
        bubbleTimer = null;
      }
    }

    allItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        closeBubble();

        const name = item.dataset.name;
        const msg = item.dataset.msg;

        const itemRect = item.getBoundingClientRect();
        const sectionRect = section.getBoundingClientRect();

        const bubble = document.createElement('div');
        bubble.className = 'char-bubble';
        bubble.innerHTML = `<div class="char-bubble-name">${name} 说：</div><div class="char-bubble-text">${msg}</div>`;
        section.appendChild(bubble);

        const bubbleWidth = 220;
        const bubbleHeight = bubble.offsetHeight || 120;
        let leftPos = (itemRect.left + itemRect.width / 2) - sectionRect.left - bubbleWidth / 2;
        const maxLeft = sectionRect.width - bubbleWidth - 16;
        leftPos = Math.max(16, Math.min(leftPos, maxLeft));

        const topPos = (itemRect.top - sectionRect.top) - bubbleHeight - 12;
        bubble.style.left = `${leftPos}px`;
        bubble.style.top = `${topPos}px`;

        requestAnimationFrame(() => bubble.classList.add('show'));

        bubbleTimer = setTimeout(() => {
          bubble.classList.remove('show');
          setTimeout(() => bubble.remove(), 400);
        }, BUBBLE_DURATION);
      });
    });

    startAutoPlay();
  };
})();
