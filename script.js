const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const nav = document.querySelector(".nav");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light");
    localStorage.setItem("phil-theme", document.body.classList.contains("light") ? "light" : "dark");
  });

  if (localStorage.getItem("phil-theme") === "light") {
    document.body.classList.add("light");
  }
}

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", () => { if (nav) nav.classList.remove("open"); });
});

document.getElementById("year").textContent = new Date().getFullYear();


// =========================
// Scroll reveal + interactions
// =========================

const revealItems = document.querySelectorAll(".section, .project-card");

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
    } else {
      entry.target.classList.remove("is-visible");
    }
  });
}, { threshold: 0.18 });

revealItems.forEach(item => revealObserver.observe(item));

// Cursor ambient light.
const cursorGlow = document.createElement("div");
cursorGlow.className = "cursor-glow";
document.body.appendChild(cursorGlow);

let mouseX = 0;
let mouseY = 0;
let glowX = 0;
let glowY = 0;

window.addEventListener("pointermove", (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
});

function animateCursor() {
  glowX += (mouseX - glowX) * 0.12;
  glowY += (mouseY - glowY) * 0.12;
  cursorGlow.style.left = `${glowX}px`;
  cursorGlow.style.top = `${glowY}px`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Give the hero portrait a little depth without moving the layout itself.
const heroPhoto = document.querySelector('.hero-photo-wrap');
if (heroPhoto && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let photoFrame;

  heroPhoto.addEventListener('pointermove', event => {
    const rect = heroPhoto.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    cancelAnimationFrame(photoFrame);
    photoFrame = requestAnimationFrame(() => {
      heroPhoto.style.setProperty('--photo-x', `${(x * 7).toFixed(2)}px`);
      heroPhoto.style.setProperty('--photo-y', `${(y * 7).toFixed(2)}px`);
    });
  });

  heroPhoto.addEventListener('pointerleave', () => {
    heroPhoto.style.setProperty('--photo-x', '0px');
    heroPhoto.style.setProperty('--photo-y', '0px');
  });
}

// Project cards react to the mouse position.
document.querySelectorAll(".project-card").forEach(card => {
  card.addEventListener("pointermove", event => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty("--mx", `${x}%`);
    card.style.setProperty("--my", `${y}%`);
  });
});

const hobbySlider = document.querySelector('.hobbies-slider');
if (hobbySlider) {
  const hobbyCards = Array.from(hobbySlider.querySelectorAll('.hobby-card'));
  const hobbyDots = document.querySelector('.hobby-dots');
  let hobbyAutoSlide;
  let hobbyScrollFrame;
  let isHobbyGliding = false;
  let currentHobbyIndex = 0;

  hobbyCards.forEach((card, index) => {
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'slide');
    card.setAttribute('aria-label', `${index + 1} of ${hobbyCards.length}`);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'hobby-dot';
    dot.setAttribute('aria-label', `Show ${card.querySelector('h3').textContent} slide`);
    dot.addEventListener('click', () => {
      stopHobbyAutoSlide();
      scrollToHobby(index);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startHobbyAutoSlide();
    });
    hobbyDots.appendChild(dot);
  });

  const dotButtons = Array.from(hobbyDots.children);

  const setActiveCard = index => {
    currentHobbyIndex = index;
    hobbyCards.forEach((card, i) => {
      card.classList.toggle('active', i === index);
      card.classList.toggle('is-before', i === (index - 1 + hobbyCards.length) % hobbyCards.length);
      card.classList.toggle('is-after', i === (index + 1) % hobbyCards.length);
      card.setAttribute('aria-hidden', i === index ? 'false' : 'true');
    });
    dotButtons.forEach((dot, i) => dot.classList.toggle('active', i === index));
  };

  const scrollToHobby = index => {
    const card = hobbyCards[index];
    if (!card) return;
    const targetOffset = card.offsetLeft - (hobbySlider.clientWidth - card.clientWidth) / 2;
    const startOffset = hobbySlider.scrollLeft;
    const distance = targetOffset - startOffset;
    const duration = 1050;
    const startTime = performance.now();

    cancelAnimationFrame(hobbyScrollFrame);
    const glideToCard = now => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Smooth acceleration and an unhurried settle at the center.
      const easedProgress = 1 - Math.pow(1 - progress, 4);
      hobbySlider.scrollLeft = startOffset + distance * easedProgress;
      if (progress < 1) {
        hobbyScrollFrame = requestAnimationFrame(glideToCard);
      } else {
        isHobbyGliding = false;
      }
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hobbySlider.scrollLeft = targetOffset;
    } else {
      isHobbyGliding = true;
      hobbyScrollFrame = requestAnimationFrame(glideToCard);
    }
    setActiveCard(index);
  };

  const updateActiveFromScroll = () => {
    const center = hobbySlider.scrollLeft + hobbySlider.clientWidth / 2;
    const closestIndex = hobbyCards.reduce((closest, card, index) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const distance = Math.abs(center - cardCenter);
      return distance < closest.distance ? { index, distance } : closest;
    }, { index: 0, distance: Infinity }).index;
    if (closestIndex !== currentHobbyIndex) {
      setActiveCard(closestIndex);
    }
  };

  let scrollFrame;
  hobbySlider.addEventListener('scroll', () => {
    if (isHobbyGliding) return;
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(updateActiveFromScroll);
  });

  const startHobbyAutoSlide = () => {
    stopHobbyAutoSlide();
    hobbyAutoSlide = setInterval(() => {
      const nextIndex = (currentHobbyIndex + 1) % hobbyCards.length;
      scrollToHobby(nextIndex);
    }, 4600);
  };

  const stopHobbyAutoSlide = () => {
    clearInterval(hobbyAutoSlide);
  };

  hobbySlider.addEventListener('mouseenter', stopHobbyAutoSlide);
  hobbySlider.addEventListener('pointerdown', () => {
    stopHobbyAutoSlide();
    cancelAnimationFrame(hobbyScrollFrame);
    isHobbyGliding = false;
  });
  hobbySlider.addEventListener('mouseleave', () => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startHobbyAutoSlide();
  });
  hobbySlider.addEventListener('focusin', stopHobbyAutoSlide);
  hobbySlider.addEventListener('focusout', () => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startHobbyAutoSlide();
  });

  scrollToHobby(0);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startHobbyAutoSlide();
}

// Parallax disabled: hero photo remains fixed.

// Lightbox functionality for project images
const lightbox = document.getElementById('imageLightbox');
const lightboxImage = document.querySelector('.lightbox-image');
const projectImages = document.querySelectorAll('.project-image');
const closeBtn = document.querySelector('.lightbox-close');
const zoomInBtn = document.querySelector('.lightbox-btn.zoom-in');
const zoomOutBtn = document.querySelector('.lightbox-btn.zoom-out');
const zoomResetBtn = document.querySelector('.lightbox-btn.zoom-reset');

let currentZoom = 1;
const minZoom = 1;
const maxZoom = 4;
const zoomStep = 0.5;

// Open lightbox when clicking on project images
projectImages.forEach(img => {
  img.addEventListener('click', () => {
    lightboxImage.src = img.src;
    lightbox.classList.add('active');
    currentZoom = 1;
    updateZoom();
    document.body.style.overflow = 'hidden';
  });
});

// Close lightbox
closeBtn.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = 'auto';
}

// Zoom controls
zoomInBtn.addEventListener('click', () => {
  if (currentZoom < maxZoom) {
    currentZoom += zoomStep;
    updateZoom();
  }
});

zoomOutBtn.addEventListener('click', () => {
  if (currentZoom > minZoom) {
    currentZoom -= zoomStep;
    updateZoom();
  }
});

zoomResetBtn.addEventListener('click', () => {
  currentZoom = 1;
  updateZoom();
});

function updateZoom() {
  lightboxImage.style.setProperty('--zoom-level', currentZoom);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('active')) return;
  
  if (e.key === 'Escape') closeLightbox();
  if (e.key === '+' || e.key === '=') {
    e.preventDefault();
    zoomInBtn.click();
  }
  if (e.key === '-') {
    e.preventDefault();
    zoomOutBtn.click();
  }
  if (e.key === '0') {
    e.preventDefault();
    zoomResetBtn.click();
  }
});
