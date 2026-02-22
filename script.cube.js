/* ===== Lucky Birthday — 3D Photo Cube ===== */
(() => {
  const App = window.App || (window.App = {});

  App.initPhotoCube = function initPhotoCube() {
    const { $, $$ } = App.utils;

    const cube = $('#photoCube');
    if (!cube) return;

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
    const faces = $$('#photoCube .cube-face');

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

    faces.forEach((face) => {
      const img = face.querySelector('img');
      if (!img) return;
      img.src = basePath + photos[idx % photos.length];
      idx++;
    });

    const diagonals = [
      [1, 1, 1],
      [-1, 1, -1]
    ];

    let diagIndex = 0;
    let progress = 0;
    const phaseDuration = 14000;
    let lastTime = null;
    let isPaused = false;
    let speedMultiplier = 1;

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
        cube.style.transform = `rotate3d(${d[0]},${d[1]},${d[2]},${angle}deg)`;
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);

    function getMatrix(el) {
      const transform = window.getComputedStyle(el).transform;
      if (!transform || transform === 'none') return null;

      if (transform.startsWith('matrix3d')) {
        return transform.match(/matrix3d\((.+)\)/)[1].split(', ').map(parseFloat);
      }

      if (transform.startsWith('matrix')) {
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
          if (!img) return;
          img.src = basePath + photos[idx % photos.length];
          idx++;
        } else if (transformedZ > 0 && isHidden[i]) {
          isHidden[i] = false;
        }
      });
    }, 250);

    const btnPause = $('#btn-pause');
    const btnSpeed = $('#btn-speed');

    if (btnPause) {
      btnPause.addEventListener('click', () => {
        isPaused = !isPaused;
        if (!isPaused) lastTime = null;
        btnPause.innerHTML = isPaused ? '继续旋转' : '暂停旋转';
      });
    }

    if (btnSpeed) {
      btnSpeed.addEventListener('click', () => {
        speedMultiplier = speedMultiplier === 1 ? 2 : 1;
        btnSpeed.innerHTML = speedMultiplier > 1 ? '恢复正常' : '加速旋转';
      });
    }
  };
})();
