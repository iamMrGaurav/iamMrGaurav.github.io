// Copy email to clipboard
function copyEmail() {
  const email = 'gauravpaudel2013@gmail.com';
  navigator.clipboard.writeText(email).then(() => {
    const copiedText = document.getElementById('copiedText');
    copiedText.classList.add('show');
    setTimeout(() => {
      copiedText.classList.remove('show');
    }, 2000);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Staggered fade-in animations on scroll
  const fadeElements = document.querySelectorAll('.fade-in');

  // Add staggered delays
  fadeElements.forEach((el, index) => {
    el.style.transitionDelay = `${index * 0.1}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  fadeElements.forEach(el => observer.observe(el));

  document.querySelectorAll('.skill').forEach((skill, index) => {
    skill.style.transitionDelay = `${index * 0.04}s`;
  });

  // 2. Dark/Light mode toggle
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  // Default to dark theme, or use saved preference
  const savedTheme = localStorage.getItem('theme') || 'dark';
  root.setAttribute('data-theme', savedTheme);
  updateToggleIcon(savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateToggleIcon(next);
  });

  function updateToggleIcon(theme) {
    const sunIcon = themeToggle.querySelector('.sun-icon');
    const moonIcon = themeToggle.querySelector('.moon-icon');
    if (theme === 'dark') {
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    } else {
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    }
  }

  // 3. Photo lightbox
  const photos = document.querySelectorAll('.photo');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  photos.forEach(photo => {
    photo.addEventListener('click', () => {
      const bgImage = photo.style.backgroundImage;
      const url = bgImage.slice(5, -2);
      lightboxImg.src = url;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  const stage = document.querySelector('.id-stage');
  const hanger = document.getElementById('idHanger');
  const idGrab = document.getElementById('idGrab');
  const strapIds = ['idStrapLBack', 'idStrapRBack', 'idStrapL', 'idStrapR', 'idStrapLStitch', 'idStrapRStitch', 'idStrapLSheen', 'idStrapRSheen'];
  const straps = Object.fromEntries(strapIds.map((id) => [id, document.getElementById(id)]));
  const clip = stage ? stage.querySelector('.id-clip') : null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (stage && hanger && idGrab && clip && strapIds.every((id) => straps[id])) {
    let angle = 0.12;
    let vel = 0;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let dragging = false;
    let hovering = false;
    let running = false;
    let targetAngle = 0;
    let targetX = 0;
    let targetY = 0;
    let lastPX = 0;
    let lastPY = 0;
    let lastT = performance.now();

    const apply = () => {
      const deg = angle * (180 / Math.PI);
      hanger.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${deg}deg)`;

      const stageBox = stage.getBoundingClientRect();
      const clipBox = clip.getBoundingClientRect();
      const sx = 280 / stageBox.width;
      const sy = 540 / stageBox.height;
      const cx = (clipBox.left + clipBox.width / 2 - stageBox.left) * sx;
      const cy = (clipBox.top + clipBox.height / 2 - stageBox.top) * sy;
      const sag = 22 + Math.max(0, y) * 0.16;
      const swish = angle * 36 + x * 0.12;
      const left = 78;
      const right = 202;
      const dL = `M ${left} 8 Q ${(left + cx) / 2 - 18 + swish} ${(cy / 2) + sag} ${cx} ${cy}`;
      const dR = `M ${right} 8 Q ${(right + cx) / 2 + 18 + swish} ${(cy / 2) + sag} ${cx} ${cy}`;
      ['idStrapLBack', 'idStrapL', 'idStrapLStitch', 'idStrapLSheen'].forEach((id) => straps[id].setAttribute('d', dL));
      ['idStrapRBack', 'idStrapR', 'idStrapRStitch', 'idStrapRSheen'].forEach((id) => straps[id].setAttribute('d', dR));
    };

    apply();

    if (!reduceMotion) {
      const REST_EPS = 0.0015;

      const settle = () => {
        angle = 0;
        vel = 0;
        x = 0;
        y = 0;
        vx = 0;
        vy = 0;
        apply();
      };

      const tick = (now) => {
        const dt = Math.min(32, now - lastT) / 16.67;
        lastT = now;

        if (!dragging) {
          const aAccel = (targetAngle - angle) * 0.09 - vel * 0.16;
          vel += aAccel * dt;
          angle += vel * dt;

          const xAccel = (targetX - x) * 0.07 - vx * 0.18;
          vx += xAccel * dt;
          x += vx * dt;

          const yAccel = (targetY - y) * 0.07 - vy * 0.2;
          vy += yAccel * dt;
          y += vy * dt;
        }

        apply();

        const atRest = !dragging && !hovering
          && Math.abs(angle) < REST_EPS && Math.abs(vel) < REST_EPS
          && Math.abs(x) < 0.05 && Math.abs(vx) < 0.05
          && Math.abs(y) < 0.05 && Math.abs(vy) < 0.05;

        if (atRest) {
          settle();
          running = false;
          return;
        }

        requestAnimationFrame(tick);
      };

      const startLoop = () => {
        if (running) return;
        running = true;
        lastT = performance.now();
        requestAnimationFrame(tick);
      };

      const updateTargetFromPointer = (clientX, clientY) => {
        const box = idGrab.getBoundingClientRect();
        const ox = (clientX - (box.left + box.width / 2)) / (box.width / 2);
        const oy = (clientY - box.top) / box.height;
        targetAngle = Math.max(-0.4, Math.min(0.4, ox * 0.4));
        targetX = Math.max(-40, Math.min(40, ox * 26));
        targetY = Math.max(-10, Math.min(30, oy * 18));
      };

      startLoop();

      idGrab.addEventListener('mouseenter', (event) => {
        if (dragging) return;
        hovering = true;
        updateTargetFromPointer(event.clientX, event.clientY);
        startLoop();
      });

      idGrab.addEventListener('mousemove', (event) => {
        if (dragging) return;
        hovering = true;
        updateTargetFromPointer(event.clientX, event.clientY);
        startLoop();
      });

      idGrab.addEventListener('mouseleave', () => {
        hovering = false;
        targetAngle = 0;
        targetX = 0;
        targetY = 0;
        startLoop();
      });

      idGrab.addEventListener('pointerdown', (event) => {
        dragging = true;
        hovering = false;
        idGrab.classList.add('is-pulling');
        lastPX = event.clientX;
        lastPY = event.clientY;
        idGrab.setPointerCapture(event.pointerId);
        startLoop();
      });

      idGrab.addEventListener('pointermove', (event) => {
        if (!dragging) return;
        const dx = event.clientX - lastPX;
        const dy = event.clientY - lastPY;
        lastPX = event.clientX;
        lastPY = event.clientY;
        x = Math.max(-90, Math.min(90, x + dx));
        y = Math.max(-20, Math.min(110, y + dy));
        vx = dx;
        vy = dy;
        angle = Math.max(-0.55, Math.min(0.55, x * 0.006 + vx * 0.008));
        vel = vx * 0.004;
        apply();
      });

      const release = (event) => {
        if (!dragging) return;
        dragging = false;
        idGrab.classList.remove('is-pulling');
        hovering = true;
        updateTargetFromPointer(event.clientX, event.clientY);
        startLoop();
      };

      idGrab.addEventListener('pointerup', release);
      idGrab.addEventListener('pointercancel', release);
    }
  }

  // Subtle magnetic hover on social icons
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.social-link, .footer-social').forEach((icon) => {
      icon.addEventListener('mousemove', (event) => {
        const box = icon.getBoundingClientRect();
        const x = event.clientX - box.left - box.width / 2;
        const y = event.clientY - box.top - box.height / 2;
        icon.style.transform = `translate(${x * 0.28}px, ${y * 0.28}px)`;
      });
      icon.addEventListener('mouseleave', () => {
        icon.style.transform = '';
      });
    });
  }
});
