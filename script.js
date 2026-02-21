/* ===== Lucky Birthday — Interactions ===== */
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- helpers ---------- */
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  /* ========== 1. FLOATING BUBBLES (canvas) ========== */
  const bubCanvas = $('#bubbles-canvas');
  const ctx = bubCanvas.getContext('2d');
  let W, H;
  const resize = () => { W = bubCanvas.width = innerWidth; H = bubCanvas.height = innerHeight; };
  resize(); window.addEventListener('resize', resize);

  class Bubble {
    constructor() { this.reset(true); }
    reset(init) {
      this.r = 4 + Math.random() * 18;
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + this.r * 2;
      this.vy = -(0.3 + Math.random() * 0.8);
      this.vx = (Math.random() - 0.5) * 0.4;
      this.hue = Math.random() * 360;
      this.alpha = 0.15 + Math.random() * 0.25;
      this.wobble = Math.random() * Math.PI * 2;
      this.wobbleSpeed = 0.01 + Math.random() * 0.02;
    }
    update() {
      this.y += this.vy;
      this.wobble += this.wobbleSpeed;
      this.x += this.vx + Math.sin(this.wobble) * 0.3;
      if (this.y < -this.r * 2) this.reset(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(this.x - this.r * 0.3, this.y - this.r * 0.3, this.r * 0.1, this.x, this.y, this.r);
      g.addColorStop(0, `hsla(${this.hue},80%,85%,${this.alpha + 0.15})`);
      g.addColorStop(0.6, `hsla(${this.hue},70%,75%,${this.alpha})`);
      g.addColorStop(1, `hsla(${this.hue},60%,70%,0)`);
      ctx.fillStyle = g; ctx.fill();
      // highlight
      ctx.beginPath();
      ctx.arc(this.x - this.r * 0.25, this.y - this.r * 0.25, this.r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${this.alpha + 0.2})`;
      ctx.fill();
    }
  }
  const bubbles = Array.from({ length: 40 }, () => new Bubble());
  (function animBubbles() {
    ctx.clearRect(0, 0, W, H);
    bubbles.forEach(b => { b.update(); b.draw(); });
    requestAnimationFrame(animBubbles);
  })();

  /* ========== 2. MOUSE TRAIL ========== */
  const trailEmojis = ['⭐', '✨', '💖', '🌸', '🫧', '🐟', '💫'];
  let lastTrail = 0;
  document.addEventListener('mousemove', e => {
    const now = Date.now();
    if (now - lastTrail < 80) return;
    lastTrail = now;
    const star = document.createElement('span');
    star.className = 'trail-star';
    star.textContent = trailEmojis[Math.floor(Math.random() * trailEmojis.length)];
    star.style.left = e.clientX + 'px';
    star.style.top = e.clientY + 'px';
    star.style.fontSize = (12 + Math.random() * 12) + 'px';
    document.body.appendChild(star);
    requestAnimationFrame(() => {
      star.style.transition = 'all 0.8s ease-out';
      star.style.opacity = '1';
      star.style.transform = `translate(${(Math.random() - 0.5) * 60}px, ${-40 - Math.random() * 40}px) rotate(${Math.random() * 360}deg)`;
      setTimeout(() => {
        star.style.opacity = '0';
        setTimeout(() => star.remove(), 400);
      }, 400);
    });
  });

  /* ========== 3. ENVELOPE ========== */
  const overlay = $('#envelope-overlay');
  const openBtn = $('.open-btn');
  if (openBtn) {
    openBtn.addEventListener('click', () => {
      overlay.classList.add('hidden');
      document.body.style.overflow = '';
      launchConfetti();
    });
    document.body.style.overflow = 'hidden';
  }

  /* ========== 4. SCROLL REVEAL ========== */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.15 });
  $$('section, .tl-item').forEach(el => io.observe(el));

  /* ========== 4b. CHARACTER CARD CLICK-FLIP ========== */
  $$('.char-card').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
    });
  });

  /* ========== 4c. CHARACTER CAROUSEL ========== */
  (() => {
    const track = $('#carouselTrack');
    const section = $('#carousel');
    const origItems = [...$$('#carouselTrack > .carousel-item')];
    const dotsContainer = $('#carouselDots');
    const prevBtn = $('.carousel-prev');
    const nextBtn = $('.carousel-next');
    if (!track || !origItems.length) return;

    const totalItems = origItems.length; // 10
    const visibleCount = 5;
    const ITEM_W = 180; // px, must match CSS
    const INTERVAL = 5000;
    const BUBBLE_DURATION = 4000;
    let position = 0; // 0 .. totalItems-1, wraps
    let autoTimer = null;
    let bubbleTimer = null;
    let isTransitioning = false;

    // --- Clone first N items for infinite loop ---
    for (let i = 0; i < visibleCount; i++) {
      const clone = origItems[i].cloneNode(true);
      clone.setAttribute('data-clone', 'true');
      track.appendChild(clone);
    }
    // Bind click on ALL items (originals + clones)
    const allItems = [...$$('#carouselTrack > .carousel-item')];

    // --- Build 10 dots ---
    for (let i = 0; i < totalItems; i++) {
      const dot = document.createElement('div');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.innerHTML = `<svg viewBox="0 0 28 28"><circle r="12" cx="14" cy="14"/></svg><div class="dot-inner"></div>`;
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
    const dots = $$('.carousel-dot');

    // --- Slide helpers ---
    function slideTo(pos, animate = true) {
      if (!animate) {
        track.style.transition = 'none';
      } else {
        track.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      }
      track.style.transform = `translateX(-${pos * ITEM_W}px)`;
      if (!animate) {
        void track.offsetWidth; // force reflow
      }
    }

    function updateDots() {
      const dotIdx = position % totalItems;
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === dotIdx);
        const circle = d.querySelector('circle');
        if (i === dotIdx) {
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

      // If we stepped into clone territory
      if (position >= totalItems) {
        isTransitioning = true;
        setTimeout(() => {
          position = 0;
          slideTo(0, false);
          isTransitioning = false;
        }, 620); // after transition
      }
      resetAutoPlay();
    }

    function prev() {
      if (isTransitioning) return;
      if (position <= 0) {
        // Jump to clone end instantly, then animate back
        isTransitioning = true;
        position = totalItems;
        slideTo(totalItems, false);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            position = totalItems - 1;
            slideTo(position, true);
            updateDots();
            closeBubble();
            setTimeout(() => { isTransitioning = false; }, 620);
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

    // --- Auto-play ---
    function startAutoPlay() {
      stopAutoPlay();
      autoTimer = setInterval(next, INTERVAL);
    }
    function stopAutoPlay() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }
    function resetAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    // Pause on hover
    const wrapper = $('.carousel-wrapper');
    wrapper.addEventListener('mouseenter', stopAutoPlay);
    wrapper.addEventListener('mouseleave', startAutoPlay);

    // --- Speech bubble (outside viewport, in #carousel) ---
    function closeBubble() {
      $$('.char-bubble').forEach(b => b.remove());
      if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = null; }
    }

    allItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        closeBubble();

        const name = item.dataset.name;
        const msg = item.dataset.msg;

        // Position bubble relative to #carousel section
        const itemRect = item.getBoundingClientRect();
        const sectionRect = section.getBoundingClientRect();

        const bub = document.createElement('div');
        bub.className = 'char-bubble';
        bub.innerHTML = `<div class="char-bubble-name">${name} 说：</div><div class="char-bubble-text">${msg}</div>`;
        section.appendChild(bub);

        // Calculate position: centered above the character
        const bubW = 220;
        const bubH = bub.offsetHeight || 120; // measure actual height
        let leftPos = (itemRect.left + itemRect.width / 2) - sectionRect.left - bubW / 2;
        // Clamp so bubble doesn't go off-screen
        const maxLeft = sectionRect.width - bubW - 16;
        leftPos = Math.max(16, Math.min(leftPos, maxLeft));

        const topPos = (itemRect.top - sectionRect.top) - bubH - 12;
        bub.style.left = leftPos + 'px';
        bub.style.top = topPos + 'px';

        requestAnimationFrame(() => bub.classList.add('show'));

        // Auto-dismiss after 4s (timer does NOT stop)
        bubbleTimer = setTimeout(() => {
          bub.classList.remove('show');
          setTimeout(() => bub.remove(), 400);
        }, BUBBLE_DURATION);
      });
    });

    // Start
    startAutoPlay();
  })();

  /* ========== 5. PARALLAX ========== */
  window.addEventListener('scroll', () => {
    const sy = scrollY;
    $$('.parallax-bg').forEach(el => {
      el.style.transform = `translateY(${sy * 0.25}px)`;
    });
    // hero gentle parallax
    const hero = $('#hero');
    if (hero) hero.style.transform = `translateY(${sy * 0.15}px)`;
  });

  /* ========== 6. BOUQUET BLESSINGS ========== */
  const flowerUnits = $$('.flower-unit');
  const bTags = $$('.blessing-tag');

  if (flowerUnits.length > 0) {
    flowerUnits.forEach(flower => {
      flower.addEventListener('click', () => {
        // Only bloom once
        if (flower.classList.contains('bloom')) return;

        // Trigger bloom animation
        flower.classList.add('bloom');

        // Show corresponding blessing
        const index = parseInt(flower.getAttribute('data-index'));
        if (bTags[index]) {
          bTags[index].classList.add('show');
        }

        // Spawn petals from this specific flower
        spawnPetals(flower);
      });
    });
  }

  function spawnPetals(target) {
    const rect = target.getBoundingClientRect();
    const petals = ['🌸', '🌺', '🌷', '🌹', '💐', '🏵️'];
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.textContent = petals[Math.floor(Math.random() * petals.length)];
      p.style.position = 'fixed';
      p.style.left = (rect.left + Math.random() * rect.width) + 'px';
      p.style.top = (rect.top + Math.random() * rect.height * 0.5) + 'px';
      p.style.fontSize = (16 + Math.random() * 16) + 'px';
      p.style.opacity = '1';
      p.style.pointerEvents = 'none';
      p.style.zIndex = '100';
      document.body.appendChild(p);
      const dx = (Math.random() - 0.5) * 120;
      const dy = 100 + Math.random() * 150;
      p.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${360 + Math.random() * 360}deg)`, opacity: 0 }
      ], { duration: 1200 + Math.random() * 800, easing: 'ease-out' }).onfinish = () => p.remove();
    }
  }

  /* ========== 7. INTERACTIVE CAKE ========== */
  (() => {
    const btnBuild = $('#btnBuildCake');
    const hint = $('#cakeHint');
    const celebration = $('#cakeCelebration');
    const layers = $$('.cake-hidden');
    const candleUnits = $$('.candle-unit');
    const flames = $$('.candle-flame-new');
    const fruitLayer = $('.layer-fruits');
    const bottomCreamLayer = $('.layer-bottom-cream');
    const topCreamLayer = $('.layer-top-cream');
    const creamMorphDurationMs = 1600;
    const startCreamMorph = (id) => {
      const anim = document.getElementById(id);
      if (!anim || typeof anim.beginElement !== 'function') return;
      anim.beginElement();
    };

    if (!btnBuild) return;

    let candlesBlown = 0;

    // Stage 1: Build cake — drop layers one by one
    btnBuild.addEventListener('click', () => {
      btnBuild.classList.add('hidden');
      hint.textContent = '蛋糕正在准备中…… ✨';

      // Add drop-in to all layers at once (CSS animation-delay handles stagger)
      layers.forEach(layer => {
        if (layer === fruitLayer) return;
        layer.classList.add('drop-in');
      });
      let bottomMorphDone = false;
      let topLayerLanded = false;
      let topMorphStarted = false;
      const maybeStartTopMorph = () => {
        if (topMorphStarted || !bottomMorphDone || !topLayerLanded) return;
        topMorphStarted = true;
        setTimeout(() => startCreamMorph('topCreamMorph'), 30);
      };
      if (bottomCreamLayer) {
        bottomCreamLayer.addEventListener('animationstart', (e) => {
          if (e.animationName !== 'creamDrop') return;

          // Trigger morph slightly BEFORE drop finishes (450ms into 600ms drop)
          // This creates a seamless "splat" overlap
          setTimeout(() => {
            startCreamMorph('bottomCreamMorph');
            setTimeout(() => {
              bottomMorphDone = true;
              if (fruitLayer) fruitLayer.classList.add('drop-in');
              maybeStartTopMorph();
            }, creamMorphDurationMs);
          }, 450);
        }, { once: true });
      }

      if (topCreamLayer) {
        topCreamLayer.addEventListener('animationstart', (e) => {
          if (e.animationName !== 'creamDrop') return;

          // Same overlap technique for top cream
          setTimeout(() => {
            topLayerLanded = true;
            maybeStartTopMorph();
          }, 450);
        }, { once: true });
      }

      // After all 6 layers have landed (last layer delay 3.4s + animation 0.8s)
      setTimeout(() => {
        // Stage 2: Prompt to make a wish
        hint.textContent = '✨ 闭上眼睛许个愿望吧……';

        setTimeout(() => {
          hint.textContent = '现在点击蜡烛吹灭它们 🌬️';
          // Make entire candle units clickable (bigger area)
          candleUnits.forEach((unit, i) => {
            unit.classList.add('clickable');

            unit.addEventListener('click', () => {
              const flame = flames[i];
              if (!flame || flame.classList.contains('blown')) return;

              // Blow out this candle
              flame.classList.add('blown');
              unit.classList.remove('clickable');

              // Trigger smoke puff
              const smoke = unit.querySelector('.smoke');
              if (smoke) smoke.classList.add('puff');

              candlesBlown++;

              // Stage 4: All candles blown
              if (candlesBlown >= flames.length) {
                setTimeout(() => {
                  hint.textContent = '🎉 愿望一定会实现的！';
                  launchConfetti();
                  launchFireworks();

                  // Show celebration text
                  celebration.classList.remove('hidden');

                  // Hide celebration after 5s
                  setTimeout(() => {
                    celebration.classList.add('hidden');
                  }, 5000);
                }, 400);
              }
            });
          });
        }, 2000);
      }, 4200);
    });
  })();

  /* ========== 8. 3D PHOTO CUBE ========== */
  (() => {
    const cube = $('#photoCube');
    if (!cube) return;

    // All photos in order
    const photos = [
      'IMG_0497.jpg', 'IMG_0501.jpg', 'IMG_0502.jpg', 'IMG_0503.jpg',
      'IMG_0505.jpg', 'IMG_0507.jpg', 'IMG_0508.jpg', 'IMG_0509.jpg',
      'IMG_0510.jpg', 'IMG_0513.jpg', 'IMG_0514.jpg', 'IMG_0516.jpg',
      'IMG_0518.jpg', 'IMG_0519.jpg', 'IMG_0522.jpg', 'IMG_0525.jpg',
      'IMG_0527.jpg', 'IMG_0528.jpg', 'IMG_0529.jpg', 'IMG_0530.jpg',
      'IMG_0535.jpg', 'IMG_0536.jpg', 'IMG_0538.jpg', 'IMG_0540.jpg',
      'IMG_0541.jpg', 'IMG_0543.jpg', 'IMG_0545.jpg', 'IMG_0547.jpg'
    ];
    const basePath = 'assets/Lucky_photos/';
    const faces = [...$$('#photoCube .cube-face')];

    // Normal vectors for each face (Front, Back, Right, Left, Top, Bottom)
    const normals = [
      { x: 0, y: 0, z: 1 },
      { x: 0, y: 0, z: -1 },
      { x: 1, y: 0, z: 0 },
      { x: -1, y: 0, z: 0 },
      { x: 0, y: -1, z: 0 },
      { x: 0, y: 1, z: 0 }
    ];

    let idx = 0;
    const isHidden = [false, false, false, false, false, false];

    // Assign initial photos
    faces.forEach((face) => {
      const img = face.querySelector('img');
      img.src = basePath + photos[idx % photos.length];
      idx++;
    });

    // --- JS-driven rotation with alternating diagonal axes ---
    const diagonals = [
      [1, 1, 1],    // diagonal A: upper-right
      [-1, 1, -1],  // diagonal B: reverse crossing direction
    ];
    let diagIndex = 0;
    let progress = 0;              // 0..1, progress through current 2-loop phase
    const phaseDuration = 14000;   // 14s per phase (2 full rotations)
    let lastTime = null;
    let isPaused = false;
    let speedMultiplier = 1;

    // Smooth ease-in-out so it decelerates at axis switch points
    function easeInOut(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function tick(timestamp) {
      if (!lastTime) lastTime = timestamp;
      const dt = timestamp - lastTime;
      lastTime = timestamp;

      if (!isPaused) {
        progress += (dt / phaseDuration) * speedMultiplier;
        if (progress >= 1) {
          progress -= 1;
          diagIndex = (diagIndex + 1) % diagonals.length;
        }

        const eased = easeInOut(progress);
        const angle = eased * 720;
        const d = diagonals[diagIndex];
        cube.style.transform = 'rotate3d(' + d[0] + ',' + d[1] + ',' + d[2] + ',' + angle + 'deg)';
      }

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // --- Face visibility detection (reads the live transform matrix) ---
    function getMatrix(el) {
      const transform = window.getComputedStyle(el).transform;
      if (!transform || transform === 'none') return null;
      if (transform.startsWith('matrix3d')) {
        return transform.match(/matrix3d\((.+)\)/)[1].split(', ').map(parseFloat);
      } else if (transform.startsWith('matrix')) {
        const m = transform.match(/matrix\((.+)\)/)[1].split(', ').map(parseFloat);
        return [m[0], m[1], 0, 0, m[2], m[3], 0, 0, 0, 0, 1, 0, m[4], m[5], 0, 1];
      }
      return null;
    }

    setInterval(() => {
      const matrix = getMatrix(cube);
      if (!matrix) return;

      faces.forEach((face, i) => {
        const n = normals[i];
        const transformedZ = matrix[2] * n.x + matrix[6] * n.y + matrix[10] * n.z;

        if (transformedZ < -0.1 && !isHidden[i]) {
          isHidden[i] = true;
          const img = face.querySelector('img');
          img.src = basePath + photos[idx % photos.length];
          idx++;
        } else if (transformedZ > 0 && isHidden[i]) {
          isHidden[i] = false;
        }
      });
    }, 250);

    // --- Controls ---
    const btnPause = $('#btn-pause');
    const btnSpeed = $('#btn-speed');

    if (btnPause) {
      btnPause.addEventListener('click', () => {
        isPaused = !isPaused;
        if (!isPaused) lastTime = null; // reset dt to avoid jump after pause
        btnPause.innerHTML = isPaused ? '继续旋转' : '暂停旋转';
      });
    }

    if (btnSpeed) {
      btnSpeed.addEventListener('click', () => {
        speedMultiplier = speedMultiplier === 1 ? 2 : 1;
        btnSpeed.innerHTML = speedMultiplier > 1 ? '恢复正常' : '加速旋转';
      });
    }
  })();

  /* ========== 9. GIFT BOX ========== */
  const giftImg = $('.gift-img');
  const giftMsg = $('.gift-message');
  if (giftImg && giftMsg) {
    giftImg.addEventListener('click', () => {
      giftImg.classList.add('opened');
      giftImg.style.animation = 'none';
      giftImg.animate([
        { transform: 'scale(1) rotate(0)' },
        { transform: 'scale(1.2) rotate(-5deg)' },
        { transform: 'scale(1.2) rotate(5deg)' },
        { transform: 'scale(0.9) rotate(0)' },
      ], { duration: 600, easing: 'ease-in-out' });
      setTimeout(() => {
        giftMsg.classList.add('show');
        launchConfetti();
      }, 700);
    });
  }

  /* ========== CONFETTI HELPER ========== */
  function launchConfetti() {
    if (typeof confetti !== 'function') return;
    const colors = ['#FFB5C5', '#B8A9E8', '#7EC8E3', '#A8E6CF', '#FFD700', '#FF9A9E'];
    confetti({ particleCount: 80, spread: 90, origin: { y: 0.6 }, colors });
    setTimeout(() => confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 }, colors }), 200);
    setTimeout(() => confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 }, colors }), 400);
  }

  function launchFireworks() {
    if (typeof confetti !== 'function') return;
    const colors = ['#FFB5C5', '#B8A9E8', '#FFD700'];
    const end = Date.now() + 2000;
    (function frame() {
      confetti({
        particleCount: 3, angle: 60 + Math.random() * 60, spread: 55, startVelocity: 50,
        origin: { x: Math.random(), y: Math.random() * 0.4 }, colors, gravity: 0.8
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  /* ========== 10. TIMELINE SCROLL ========== */
  const tlIO = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.2, rootMargin: '0px 0px -50px 0px' });
  $$('.tl-item').forEach(el => tlIO.observe(el));
});
