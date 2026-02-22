/* ===== Lucky Birthday — Bubbles & Mouse Trail ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initBubbles = function initBubbles() {
    const { $ } = App.utils;

    const bubCanvas = $('#bubbles-canvas');
    if (!bubCanvas) return;

    const ctx = bubCanvas.getContext('2d');
    let W;
    let H;
    const resize = () => {
      W = bubCanvas.width = window.innerWidth;
      H = bubCanvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    class Bubble {
      constructor() {
        this.reset(true);
      }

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

        const g = ctx.createRadialGradient(
          this.x - this.r * 0.3,
          this.y - this.r * 0.3,
          this.r * 0.1,
          this.x,
          this.y,
          this.r
        );
        g.addColorStop(0, `hsla(${this.hue},80%,85%,${this.alpha + 0.15})`);
        g.addColorStop(0.6, `hsla(${this.hue},70%,75%,${this.alpha})`);
        g.addColorStop(1, `hsla(${this.hue},60%,70%,0)`);

        ctx.fillStyle = g;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x - this.r * 0.25, this.y - this.r * 0.25, this.r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${this.alpha + 0.2})`;
        ctx.fill();
      }
    }

    const bubbles = Array.from({ length: 40 }, () => new Bubble());

    (function animBubbles() {
      ctx.clearRect(0, 0, W, H);
      bubbles.forEach((b) => {
        b.update();
        b.draw();
      });
      requestAnimationFrame(animBubbles);
    })();
  };

  App.initMouseTrail = function initMouseTrail() {
    const trailEmojis = ['⭐', '✨', '💛', '🌻', '🫧', '🐟', '💫'];
    let lastTrail = 0;

    document.addEventListener('mousemove', (e) => {
      const now = Date.now();
      if (now - lastTrail < 80) return;

      lastTrail = now;
      const star = document.createElement('span');
      star.className = 'trail-star';
      star.textContent = trailEmojis[Math.floor(Math.random() * trailEmojis.length)];
      star.style.left = `${e.clientX}px`;
      star.style.top = `${e.clientY}px`;
      star.style.fontSize = `${12 + Math.random() * 12}px`;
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
  };
})();
