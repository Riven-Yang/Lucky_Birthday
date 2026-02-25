/* ===== Lucky Birthday — App Core ===== */
(() => {
  const App = window.App || (window.App = {});

  App.utils = {
    $: (selector, root = document) => root.querySelector(selector),
    $$: (selector, root = document) => Array.from(root.querySelectorAll(selector))
  };

  App.initFloatingIcons = function initFloatingIcons() {
    // Target all major sections except hero and parade
    const sections = document.querySelectorAll('section:not(#hero):not(#handon-parade)');
    if (!sections.length) return;

    // Use a single pool of icons
    const allIconsPool = [
      '仓鼠.png', '向日葵.png', '四叶草.png', '树叶.png', '树樱桃.png',
      '樱桃.png', '水果糖.png', '老鼠.png', '花瓣.png', '蛋糕.png',
      '蜜蜂.png', '蝴蝶.png'
    ];

    sections.forEach(section => {
      // 3-4 icons per section
      let numIcons = 3 + Math.floor(Math.random() * 2);

      // Define 4 distinct zones to prevent icons from overlapping too much
      const allZones = [
        { minLeft: 2, maxLeft: 12, minTop: 20, maxTop: 70 },
        { minLeft: 14, maxLeft: 26, minTop: 90, maxTop: 140 },
        { minLeft: 74, maxLeft: 84, minTop: 20, maxTop: 70 },
        { minLeft: 86, maxLeft: 96, minTop: 90, maxTop: 140 }
      ];

      // Shuffle zones to pick random distinct spots
      allZones.sort(() => Math.random() - 0.5);
      const selectedZones = allZones.slice(0, numIcons);

      // Shuffle the icon pool specifically for this section to guarantee no duplicates within the section
      const sectionIcons = [...allIconsPool].sort(() => Math.random() - 0.5);

      for (let i = 0; i < numIcons; i++) {
        // Pick from the shuffled section pool
        const icon = sectionIcons[i];

        const img = document.createElement('img');
        img.src = `assets/icon/${icon}`;
        img.className = 'floating-icon';
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');

        const zone = selectedZones[i];

        const top = zone.minTop + Math.random() * (zone.maxTop - zone.minTop);
        const left = zone.minLeft + Math.random() * (zone.maxLeft - zone.minLeft);

        const size = 30 + Math.random() * 25; // 30px to 55px
        const rot = -30 + Math.random() * 60; // -30deg to 30deg
        const dur = 4 + Math.random() * 4; // 4s to 8s
        const del = Math.random() * 5; // 0s to 5s

        img.style.setProperty('--top', `${top}px`);
        img.style.setProperty('--left', `${left}%`);
        img.style.setProperty('--size', `${size}px`);
        img.style.setProperty('--rot', `${rot}deg`);
        img.style.setProperty('--dur', `${dur}s`);
        img.style.setProperty('--del', `${del}s`);

        section.appendChild(img);
      }
    });
  };

  App.initScrollHint = function initScrollHint() {
    const hint = document.querySelector('.scroll-hint');
    if (!hint) return;

    window.addEventListener('scroll', () => {
      // Hide hint when scrolled near the bottom of the page
      const isAtBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 50;
      if (isAtBottom) {
        hint.classList.add('hidden');
      } else {
        hint.classList.remove('hidden');
      }
    }, { passive: true });
  };
})();
