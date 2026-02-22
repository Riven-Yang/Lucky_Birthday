/* ===== Lucky Birthday — Interactive Cake ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initCake = function initCake() {
    const { $, $$ } = App.utils;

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

    if (!btnBuild || !hint || !celebration) return;

    const startCreamMorph = (id) => {
      const anim = document.getElementById(id);
      if (!anim || typeof anim.beginElement !== 'function') return;
      anim.beginElement();
    };

    let candlesBlown = 0;

    btnBuild.addEventListener('click', () => {
      btnBuild.classList.add('hidden');
      hint.textContent = '蛋糕正在准备中…… ✨';

      layers.forEach((layer) => {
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
          setTimeout(() => {
            topLayerLanded = true;
            maybeStartTopMorph();
          }, 450);
        }, { once: true });
      }

      setTimeout(() => {
        hint.textContent = '✨ 闭上眼睛许个愿望吧……';

        setTimeout(() => {
          hint.textContent = '现在点击蜡烛吹灭它们 🌬️';
          candleUnits.forEach((unit, i) => {
            unit.classList.add('clickable');

            unit.addEventListener('click', () => {
              const flame = flames[i];
              if (!flame || flame.classList.contains('blown')) return;

              flame.classList.add('blown');
              unit.classList.remove('clickable');

              const smoke = unit.querySelector('.smoke');
              if (smoke) smoke.classList.add('puff');

              candlesBlown++;

              if (candlesBlown >= flames.length) {
                setTimeout(() => {
                  hint.textContent = '🎉 愿望一定会实现的！';
                  if (typeof App.launchConfetti === 'function') App.launchConfetti();
                  if (typeof App.launchFireworks === 'function') App.launchFireworks();

                  celebration.classList.remove('hidden');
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
  };
})();
