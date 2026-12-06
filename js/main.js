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

  const scrollProgress = document.getElementById('scrollProgress');
  const updateScrollProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    scrollProgress.style.transform = `scaleX(${progress})`;
  };
  updateScrollProgress();
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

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
