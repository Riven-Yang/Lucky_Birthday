/* ===== Lucky Birthday — Bouquet Blessings ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initBouquet = function initBouquet() {
    const { $$ } = App.utils;

    const flowerUnits = $$('.flower-unit');
    const blessingTags = $$('.blessing-tag');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const flowerSparkleColors = {
      'type-rose': ['#FF6B81', '#E84762', '#FFB6C1', '#FF8FA3', '#FFDCE5'],
      'type-tulip': ['#FFB347', '#FB8500', '#FFCC5C', '#FFE0A0', '#FFD700'],
      'type-lily': ['#FFFFFF', '#FFE0E8', '#FFB6C1', '#FFF5F7', '#C4E17F'],
      'type-eustoma': ['#D4C1EE', '#E0D0F5', '#C0A8E0', '#EBE0FA', '#B196D6'],
      'type-sunflower': ['#FFD700', '#FFE066', '#E8B800', '#FFF0A0', '#8B6914']
    };

    function spawnSparkles(target) {
      if (prefersReducedMotion.matches) return;

      const rect = target.getBoundingClientRect();
      const headEl = target.querySelector('.flower-head');
      const headRect = headEl ? headEl.getBoundingClientRect() : rect;
      const cx = headRect.left + headRect.width / 2;
      const cy = headRect.top + headRect.height / 2;

      const flowerClass = Array.from(target.classList).find((className) => className.startsWith('type-'));
      const colors = flowerSparkleColors[flowerClass] || ['#FFFFFF', '#FFD700', '#FFB6C1'];
      const sparkleCount = window.innerWidth <= 768 ? 10 : 12;

      for (let i = 0; i < sparkleCount; i++) {
        const spark = document.createElement('div');
        spark.className = 'bloom-sparkle';

        const size = 2.5 + Math.random() * 4;
        const color = colors[Math.floor(Math.random() * colors.length)];

        spark.style.width = `${size}px`;
        spark.style.height = `${size}px`;
        spark.style.background = color;
        spark.style.boxShadow = `0 0 ${size * 1.7}px ${color}, 0 0 ${size * 3}px ${color}55`;
        spark.style.left = `${cx}px`;
        spark.style.top = `${cy}px`;

        document.body.appendChild(spark);

        const angle = (Math.PI * 2 / sparkleCount) * i + (Math.random() - 0.5) * 0.5;
        const dist = 32 + Math.random() * 62;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 16;
        const duration = 720 + Math.random() * 500;

        spark.animate([
          { transform: 'translate(-50%, -50%) scale(0)', opacity: 0 },
          { transform: 'translate(-50%, -50%) scale(1.5)', opacity: 1, offset: 0.15 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.3)`, opacity: 0 }
        ], {
          duration,
          easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        }).onfinish = () => spark.remove();
      }

      const petalEmojis = ['✨', '🌸', '💫'];
      const petalCount = window.innerWidth <= 768 ? 2 : 3;
      for (let i = 0; i < petalCount; i++) {
        const petal = document.createElement('span');
        petal.style.position = 'fixed';
        petal.style.left = `${cx + (Math.random() - 0.5) * 20}px`;
        petal.style.top = `${cy + (Math.random() - 0.5) * 20}px`;
        petal.style.fontSize = `${13 + Math.random() * 7}px`;
        petal.style.pointerEvents = 'none';
        petal.style.zIndex = '100';
        petal.textContent = petalEmojis[Math.floor(Math.random() * petalEmojis.length)];
        document.body.appendChild(petal);

        const dx = (Math.random() - 0.5) * 100;
        const dy = -(30 + Math.random() * 80);

        petal.animate([
          { transform: 'translate(0, 0) scale(0.3) rotate(0deg)', opacity: 0 },
          { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0.15 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.5) rotate(${180 + Math.random() * 180}deg)`, opacity: 0 }
        ], {
          duration: 980 + Math.random() * 520,
          easing: 'ease-out'
        }).onfinish = () => petal.remove();
      }
    }

    if (!flowerUnits.length) return;

    flowerUnits.forEach((flower) => {
      flower.addEventListener('click', () => {
        if (flower.classList.contains('bloom') || flower.classList.contains('blooming')) return;

        const index = parseInt(flower.getAttribute('data-index'), 10);
        flower.classList.add('blooming');

        setTimeout(() => {
          flower.classList.remove('blooming');
          flower.classList.add('bloom');

          spawnSparkles(flower);

          setTimeout(() => {
            if (blessingTags[index]) {
              blessingTags[index].classList.add('show');
            }
          }, 300);
        }, 350);
      });
    });
  };
})();
