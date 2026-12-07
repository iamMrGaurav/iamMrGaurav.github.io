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
  const strapIds = ['idStrapLBack', 'idStrapRBack', 'idStrapL', 'idStrapR', 'idStrapLSheen', 'idStrapRSheen'];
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
      const left = 78;
      const right = 202;
      const dL = `M ${left} 8 Q ${(left + cx) / 2 - 18} ${(cy / 2) + sag} ${cx} ${cy}`;
      const dR = `M ${right} 8 Q ${(right + cx) / 2 + 18} ${(cy / 2) + sag} ${cx} ${cy}`;
      ['idStrapLBack', 'idStrapL', 'idStrapLSheen'].forEach((id) => straps[id].setAttribute('d', dL));
      ['idStrapRBack', 'idStrapR', 'idStrapRSheen'].forEach((id) => straps[id].setAttribute('d', dR));
    };

    apply();

    if (!reduceMotion) {
      const tick = (now) => {
        const dt = Math.min(32, now - lastT) / 16.67;
        lastT = now;
        const t = now / 1000;

        if (!dragging) {
          const idle = Math.sin(t * 0.85) * 0.0024;
          vel += (-0.016 * angle + idle) * dt;
          vel *= Math.pow(0.978, dt);
          angle += vel * dt;
          vx *= Math.pow(0.9, dt);
          vy *= Math.pow(0.9, dt);
          x += vx * dt;
          y += vy * dt;
          x += (0 - x) * 0.06 * dt;
          y += (0 - y) * 0.08 * dt;
        }

        apply();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);

      idGrab.addEventListener('pointerdown', (event) => {
        dragging = true;
        idGrab.classList.add('is-pulling');
        lastPX = event.clientX;
        lastPY = event.clientY;
        idGrab.setPointerCapture(event.pointerId);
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
      });

      const release = () => {
        if (!dragging) return;
        dragging = false;
        idGrab.classList.remove('is-pulling');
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
