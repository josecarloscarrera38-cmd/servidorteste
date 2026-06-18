/* ===================================================
   NewCore Roleplay — Main JavaScript
   GSAP Animations + Three.js + Interactive Features
   =================================================== */

'use strict';

// =====================================================
// THREE.JS — Particle Network Background
// =====================================================
(function initThreeJS() {
  const canvas = document.getElementById('three-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  // --- Particle System ---
  const PARTICLE_COUNT = 300;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);

  const palette = [
    new THREE.Color(0x7c3aed),  // purple
    new THREE.Color(0xa855f7),  // purple bright
    new THREE.Color(0x3b82f6),  // blue
    new THREE.Color(0x06b6d4),  // cyan
    new THREE.Color(0xc084fc),  // purple glow
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 120;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;

    const col = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    sizes[i] = Math.random() * 2 + 0.5;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    size: 0.4,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // --- Grid Lines ---
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x7c3aed,
    transparent: true,
    opacity: 0.05,
    blending: THREE.AdditiveBlending,
  });

  const gridSize = 80;
  const gridDivs = 10;
  const step = gridSize / gridDivs;

  for (let i = 0; i <= gridDivs; i++) {
    const x = -gridSize / 2 + i * step;
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, -gridSize / 2, -20),
      new THREE.Vector3(x, gridSize / 2, -20),
    ]);
    scene.add(new THREE.Line(lineGeo, lineMaterial));

    const lineGeo2 = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-gridSize / 2, x, -20),
      new THREE.Vector3(gridSize / 2, x, -20),
    ]);
    scene.add(new THREE.Line(lineGeo2, lineMaterial));
  }

  // --- Mouse parallax ---
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // --- Animation Loop ---
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    targetX += (mouseX - targetX) * 0.02;
    targetY += (mouseY - targetY) * 0.02;

    particles.rotation.y = t * 0.02 + targetX * 0.1;
    particles.rotation.x = t * 0.01 + targetY * 0.05;

    camera.position.x += (targetX * 2 - camera.position.x) * 0.05;
    camera.position.y += (-targetY * 1.5 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();

  // --- Resize ---
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();


// =====================================================
// GSAP — Scroll Animations
// =====================================================
(function initGSAP() {
  if (typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // --- Hero Entrance ---
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  heroTl
    .to('#hero-badge', { opacity: 1, y: 0, duration: 0.8, delay: 0.3 })
    .to('#hero-title', { opacity: 1, y: 0, duration: 1, ease: 'power4.out' }, '-=0.4')
    .to('#hero-tagline', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
    .to('#hero-sub', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
    .to('#hero-btns', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
    .to('#scroll-indicator', { opacity: 1, y: 0, duration: 0.6 }, '-=0.2');

  // --- Hero title line 1 glitch effect ---
  gsap.set('.hero-title-line-1', { opacity: 0, x: -40 });
  gsap.to('.hero-title-line-1', {
    opacity: 1,
    x: 0,
    duration: 0.9,
    delay: 0.5,
    ease: 'expo.out'
  });

  // --- Section headers ---
  gsap.utils.toArray('.section-header').forEach(el => {
    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out'
    });
  });

  // --- Stats counter animation ---
  gsap.utils.toArray('.stat-card').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        once: true,
      },
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay: i * 0.1,
      ease: 'back.out(1.4)',
      onComplete: () => animateCounter(card),
    });
  });

  // --- Feature cards ---
  gsap.utils.toArray('.feature-card').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay: i * 0.08,
      ease: 'power2.out',
    });
  });

  // --- Team cards ---
  gsap.utils.toArray('.team-card').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        toggleActions: 'play none none reverse',
      },
      opacity: 1,
      y: 0,
      duration: 0.6,
      delay: i * 0.06,
      ease: 'back.out(1.2)',
    });
  });

  // --- Rule cards ---
  gsap.utils.toArray('.rule-card, .protected-content h3, .protected-content h4, .protected-content h5').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 92%',
        toggleActions: 'play none none reverse',
      },
      opacity: 1,
      y: 0,
      duration: 0.6,
      delay: i * 0.07,
      ease: 'power2.out',
    });
  });

  // --- Shop cards ---
  gsap.utils.toArray('.shop-card').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay: i * 0.12,
      ease: 'back.out(1.4)',
    });
  });

  // --- Gallery items (premium staggered entrance) ---
  const galleryItems = gsap.utils.toArray('.gallery-item');
  if (galleryItems.length) {
    gsap.set(galleryItems, { opacity: 0, y: 80, scale: 0.95 });

    const glTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#galeria',
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
    });

    glTl.to(galleryItems, {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power3.out',
    });

    glTl.from('.gallery-tag', {
      scale: 0,
      opacity: 0,
      duration: 0.4,
      stagger: 0.1,
      ease: 'back.out(2)',
    }, '-=0.4');
  }

  // --- Step cards (Como Entrar) ---
  const stepCards = gsap.utils.toArray('.step-card');
  if (stepCards.length) {
    gsap.set(stepCards, { opacity: 0, y: 40 });

    const stepTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#como-entrar',
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
    });

    stepTl.to(stepCards, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
    });
  }

  // --- Discord CTA ---
  gsap.to('.discord-cta', {
    scrollTrigger: {
      trigger: '.discord-cta',
      start: 'top 85%',
      toggleActions: 'play none none reverse',
    },
    opacity: 1,
    y: 0,
    duration: 0.9,
    ease: 'back.out(1.2)',
  });

  // --- Parallax on orbs ---
  gsap.to('.orb-1', {
    scrollTrigger: {
      trigger: '#inicio',
      start: 'top top',
      end: 'bottom top',
      scrub: 2,
    },
    y: 150,
    x: 100,
  });

  gsap.to('.orb-2', {
    scrollTrigger: {
      trigger: '#inicio',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.5,
    },
    y: -100,
    x: -80,
  });

  // --- Horizontal neon line pulse ---
  gsap.to('.feature-line', {
    scrollTrigger: {
      trigger: '#sobre',
      start: 'top 60%',
    },
    scaleX: 1,
    duration: 1.5,
    ease: 'expo.out',
    stagger: 0.1,
  });
})();


// =====================================================
// Counter Animation
// =====================================================
function animateCounter(card) {
  const el = card.querySelector('.stat-number');
  if (!el) return;

  const target = parseInt(el.dataset.target, 10);
  let current = 0;
  const duration = 2000;
  const startTime = performance.now();

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutQuart(progress);

    current = Math.floor(eased * target);
    el.textContent = current.toLocaleString('pt-PT');

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target.toLocaleString('pt-PT');
    }
  }

  requestAnimationFrame(update);
}


// =====================================================
// Navbar Scroll Effect
// =====================================================
(function initNavbar() {
  const navbar = document.getElementById('navbar');

  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');

      if (isOpen) {
        mobileMenu.classList.remove('open');
        mobileMenu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      } else {
        mobileMenu.classList.remove('hidden');
        mobileMenu.classList.add('open');
        menuBtn.setAttribute('aria-expanded', 'true');
      }
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileMenu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
})();


// =====================================================
// Active Nav Link on Scroll
// =====================================================
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          if (href === `#${id}`) {
            link.classList.add('text-white');
            link.classList.remove('text-nc-gray');
          } else {
            link.classList.remove('text-white');
            link.classList.add('text-nc-gray');
          }
        });
      }
    });
  }, { threshold: 0.5 });

  sections.forEach(section => observer.observe(section));
})();


// =====================================================
// Gallery Lightbox — Premium
// =====================================================
(function initLightbox() {
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (!galleryItems.length) return;

  const galleryData = [
    { src: 'assets/images/galeria1.png', title: 'Vista Panorâmica', desc: 'NewCore ao anoitecer' },
    { src: 'assets/images/galeria2.png', title: 'Patrulha Tática', desc: 'Operação especial da polícia' },
    { src: 'assets/images/galeria3.png', title: 'Intervenção Tática', desc: 'Força de elite em ação' },
    { src: 'assets/images/galeria4.png', title: 'Penthouse Luxo', desc: 'Vida alta na cidade' },
    { src: 'assets/images/galeria5.png', title: 'Vista de Pássaro', desc: 'Cidade infinita' },
    { src: 'assets/images/galeria6.png', title: 'Horizonte Neon', desc: 'Onde tudo acontece' },
    { src: 'assets/images/galeria7.png', title: 'Vila Nova', desc: 'Suburbano relaxado' },
    { src: 'assets/images/galeria8.png', title: 'Autoestrada', desc: 'Rumo ao horizonte' },
    { src: 'assets/images/galeria9.png', title: 'Mais um Dia', desc: 'Velório' },
    { src: 'assets/images/galeria10.png', title: 'Resgate Aéreo', desc: 'Operação especial' },
    { src: 'assets/images/galeria11.png', title: 'Dia a Dia', desc: 'Rotina na cidade' },
    { src: 'assets/images/galeria12.png', title: 'Ponto de Encontro', desc: 'Onde tudo começa' },
    { src: 'assets/images/galeria13.png', title: 'Operação Noturna', desc: 'Segurança após o anoitecer' },
    { src: 'assets/images/galeria14.png', title: 'Vida de Luxo', desc: 'O melhor da cidade' },
    { src: 'assets/images/galeria15.png', title: 'Operação Encoberta', desc: 'Missão secreta na cidade' },
    { src: 'assets/images/galeria16.png', title: 'Momentos triste', desc: 'Velório' },
    { src: 'assets/images/galeria17.png', title: 'Marina Bay', desc: 'À beira-mar' },
    { src: 'assets/images/galeria18.png', title: 'Centro Urbano', desc: 'O coração da cidade' },
    { src: 'assets/images/galeria19.png', title: 'Pôr do Sol', desc: 'Fim de tarde perfeito' },
    { src: 'assets/images/galeria20.png', title: 'Comunidade', desc: 'Juntos somos mais fortes' },
    { src: 'assets/images/galeria21.png', title: 'Treino Tático', desc: 'Preparação da equipa' },
    { src: 'assets/images/galeria22.png', title: 'Patrulha Urbana', desc: 'Segurança em movimento' },
    { src: 'assets/images/galeria23.png', title: 'Base Operacional', desc: 'K9' },
  ];

  let currentIndex = 0;
  let overlay = null;
  let isOpen = false;
  let container = null;
  let imgEl = null;
  let captionEl = null;
  let counterEl = null;

  function openLightbox(index) {
    if (isOpen) return;
    currentIndex = index;
    isOpen = true;

    overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';

    container = document.createElement('div');
    container.className = 'lightbox-container';

    imgEl = document.createElement('img');
    imgEl.className = 'lightbox-img';
    imgEl.alt = galleryData[currentIndex].title;
    imgEl.src = galleryData[currentIndex].src;

    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.className = 'lightbox-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.setAttribute('aria-label', 'Fechar');

    // Nav buttons
    const prevBtn = document.createElement('button');
    prevBtn.className = 'lightbox-nav prev';
    prevBtn.innerHTML = '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>';
    prevBtn.setAttribute('aria-label', 'Anterior');

    const nextBtn = document.createElement('button');
    nextBtn.className = 'lightbox-nav next';
    nextBtn.innerHTML = '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><polyline points="9 6 15 12 9 18"/></svg>';
    nextBtn.setAttribute('aria-label', 'Seguinte');

    // Caption
    captionEl = document.createElement('div');
    captionEl.className = 'lightbox-caption';
    captionEl.innerHTML = `<h4>${galleryData[currentIndex].title}</h4><p>${galleryData[currentIndex].desc}</p>`;

    // Counter
    counterEl = document.createElement('div');
    counterEl.className = 'lightbox-counter';
    counterEl.textContent = `${currentIndex + 1} / ${galleryData.length}`;

    container.appendChild(imgEl);
    overlay.appendChild(container);
    overlay.appendChild(closeBtn);
    overlay.appendChild(prevBtn);
    overlay.appendChild(nextBtn);
    overlay.appendChild(captionEl);
    overlay.appendChild(counterEl);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Trigger entrance
    requestAnimationFrame(() => {
      overlay.classList.add('active');
    });

    // Events
    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', () => navigate(-1));
    nextBtn.addEventListener('click', () => navigate(1));

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeLightbox();
    });

    document.addEventListener('keydown', onKeyDown);
  }

  function navigate(dir) {
    currentIndex = (currentIndex + dir + galleryData.length) % galleryData.length;
    playPop();
    updateImage();
  }

  function updateImage() {
    if (!imgEl || !captionEl || !counterEl) return;

    // Micro exit animation
    gsap.to(imgEl, {
      scale: 0.9,
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        imgEl.src = galleryData[currentIndex].src;
        imgEl.alt = galleryData[currentIndex].title;
        captionEl.innerHTML = `<h4>${galleryData[currentIndex].title}</h4><p>${galleryData[currentIndex].desc}</p>`;
        counterEl.textContent = `${currentIndex + 1} / ${galleryData.length}`;

        gsap.to(imgEl, {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          ease: 'back.out(1.7)',
        });
      },
    });
  }

  function closeLightbox() {
    if (!isOpen || !overlay) return;
    isOpen = false;

    document.removeEventListener('keydown', onKeyDown);
    overlay.classList.remove('active');

    // Scale down image
    if (container) {
      gsap.to(container, {
        scale: 0.85,
        duration: 0.3,
        ease: 'power2.in',
      });
    }

    setTimeout(() => {
      if (overlay && overlay.parentNode) {
        document.body.removeChild(overlay);
      }
      document.body.style.overflow = '';
      overlay = null;
      container = null;
      imgEl = null;
      captionEl = null;
      counterEl = null;
    }, 400);
  }

  function onKeyDown(e) {
    if (!isOpen) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  }

  // Attach click to each gallery item
  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const idx = parseInt(item.dataset.index, 10);
      if (!isNaN(idx)) { playPop(); openLightbox(idx); }
    });
  });
})();


// =====================================================
// Cursor Trail Effect
// =====================================================
(function initCursorTrail() {
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip on mobile

  let lastTime = 0;
  const TRAIL_INTERVAL = 40; // ms between particles

  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastTime < TRAIL_INTERVAL) return;
    lastTime = now;

    const trail = document.createElement('div');
    trail.className = 'cursor-trail';
    trail.style.left = `${e.clientX - 3}px`;
    trail.style.top = `${e.clientY - 3}px`;

    const hue = Math.floor(Math.random() * 60) + 250; // purple-blue range
    trail.style.background = `hsl(${hue}, 80%, 70%)`;
    trail.style.boxShadow = `0 0 6px hsl(${hue}, 80%, 70%)`;

    document.body.appendChild(trail);
    setTimeout(() => trail.remove(), 600);
  });
})();


// =====================================================
// Smooth Section Scroll
// =====================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


// =====================================================
// Glitch Effect on Logo Hover
// =====================================================
(function initGlitch() {
  const logo = document.getElementById('nav-logo');
  if (!logo) return;

  logo.addEventListener('mouseenter', () => {
    if (typeof gsap !== 'undefined') {
      gsap.to(logo, {
        keyframes: [
          { x: -2, duration: 0.05 },
          { x: 2, duration: 0.05 },
          { x: -1, duration: 0.05 },
          { x: 0, duration: 0.05 },
        ],
        ease: 'none',
      });
    }
  });
})();


// =====================================================
// Magnetic Button Effect
// =====================================================
(function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const magneticBtns = document.querySelectorAll('.btn-primary, .btn-discord');

  magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      if (typeof gsap !== 'undefined') {
        gsap.to(btn, {
          x: x * 0.2,
          y: y * 0.2,
          duration: 0.3,
          ease: 'power2.out',
        });
      }
    });

    btn.addEventListener('mouseleave', () => {
      if (typeof gsap !== 'undefined') {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.4,
          ease: 'elastic.out(1, 0.5)',
        });
      }
    });
  });
})();


// =====================================================
// Neon Text Glow on Hero Title Hover
// =====================================================
(function initNeonGlow() {
  const titleGrad = document.querySelector('.hero-title-grad');
  if (!titleGrad) return;

  titleGrad.addEventListener('mouseenter', () => {
    titleGrad.style.filter = 'drop-shadow(0 0 40px rgba(168, 85, 247, 0.9)) drop-shadow(0 0 80px rgba(124, 58, 237, 0.5))';
    titleGrad.style.transition = 'filter 0.3s ease';
  });

  titleGrad.addEventListener('mouseleave', () => {
    titleGrad.style.filter = 'drop-shadow(0 0 30px rgba(168, 85, 247, 0.5))';
  });
})();


// =====================================================
// Page Load Progress Bar
// =====================================================
(function initProgressBar() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    background: linear-gradient(90deg, #7c3aed, #a855f7, #3b82f6, #06b6d4);
    z-index: 9999;
    transition: width 0.4s ease;
    box-shadow: 0 0 8px rgba(124, 58, 237, 0.8);
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 20;
    if (progress >= 90) {
      clearInterval(interval);
      progress = 90;
    }
    bar.style.width = `${progress}%`;
  }, 150);

  window.addEventListener('load', () => {
    clearInterval(interval);
    bar.style.width = '100%';
    setTimeout(() => {
      bar.style.opacity = '0';
      bar.style.transition += ', opacity 0.5s ease';
      setTimeout(() => bar.remove(), 500);
    }, 300);
  });
})();

// =====================================================
// WELCOME SOUND — Autoplay with first-click fallback
// =====================================================
(function initWelcomeSound() {
  const audio = document.getElementById('welcome-sound');
  if (!audio) return;

  audio.volume = 0.5;
  let played = false;

  function playWelcome() {
    if (played) return;
    played = true;
    audio.currentTime = 0;
    audio.play().catch(function () {});
  }

  function tryAutoplay() {
    audio.play().then(function () {
      played = true;
    }).catch(function () {
      // Autoplay blocked — play on first user click anywhere
      document.addEventListener('click', playWelcome, { once: true });
    });
  }

  if (document.readyState === 'complete') {
    tryAutoplay();
  } else {
    window.addEventListener('load', tryAutoplay);
  }
})();

// =====================================================
// PROTECTED CONTENT — Regras Section Defense
// =====================================================
(function initContentProtection() {
  const el = document.querySelector('.protected-content');
  if (!el) return;

  function prevent(e) {
    e.preventDefault();
    return false;
  }

  el.addEventListener('selectstart', prevent);
  el.addEventListener('copy', prevent);
  el.addEventListener('cut', prevent);
  el.addEventListener('contextmenu', prevent);
  el.addEventListener('dragstart', prevent);

  document.addEventListener('keydown', (e) => {
    const isCtrl = e.ctrlKey || e.metaKey;
    if (isCtrl && ['c', 'u', 's', 'p', 'a'].includes(e.key.toLowerCase())) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        e.preventDefault();
        return false;
      }
    }
    if (e.key === 'F12' || (isCtrl && e.shiftKey && ['i', 'j'].includes(e.key.toLowerCase()))) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        e.preventDefault();
        return false;
      }
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === 'PrintScreen') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        e.preventDefault();
        return false;
      }
    }
  });
})();

// =====================================================
// NAV CLICK SOUND — Swoosh sintético via Web Audio API
// =====================================================
(function initNavSounds() {
  let ctx = null;

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playSwoosh() {
    try {
      const ac = getCtx();
      const now = ac.currentTime;

      // Noise buffer
      const sr = ac.sampleRate;
      const len = sr * 0.15;
      const buf = ac.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);

      const noise = ac.createBufferSource();
      noise.buffer = buf;

      // Bandpass filter that sweeps up
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 2;
      filter.frequency.setValueAtTime(200, now);
      filter.frequency.exponentialRampToValueAtTime(2500, now + 0.12);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      noise.start(now);
      noise.stop(now + 0.15);
    } catch (_) { /* ignora silenciosamente */ }
  }

  // Attach sound to all nav/cta/btn links on the page
  const seen = new Set();
  document.querySelectorAll('a[href^="#"], a.step-btn, a[href*="discord"], .btn-primary, .btn-discord, .social-link').forEach(function (el) {
    if (seen.has(el)) return;
    if (el.closest('.gallery-item')) return; // skip gallery thumbnails (have own pop sound)
    seen.add(el);
    el.addEventListener('click', function () { playSwoosh(); });
  });
})();

// =====================================================
// GALLERY POP SOUND — Som de "pop" para troca de imagem
// =====================================================
function playPop() {
  try {
    var ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    var now = ac.currentTime;

    // Short sine pop with quick pitch drop
    var osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.06);

    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  } catch (_) {}
}

// =====================================================
// ANTI-COPY — Stealth body-level protection
// =====================================================
(function initAntiCopy() {
  var body = document.body;

  body.addEventListener('selectstart', function (e) { e.preventDefault(); return false; });
  body.addEventListener('contextmenu', function (e) { e.preventDefault(); return false; });
  body.addEventListener('copy', function (e) { e.preventDefault(); return false; });
  body.addEventListener('cut', function (e) { e.preventDefault(); return false; });
  body.addEventListener('dragstart', function (e) { e.preventDefault(); return false; });

  document.addEventListener('keydown', function (e) {
    var ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && ['c', 'x', 'u', 's', 'a'].indexOf(e.key.toLowerCase()) !== -1) {
      e.preventDefault();
      return false;
    }
    if (e.key === 'F12' || (ctrl && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j'))) {
      e.preventDefault();
      return false;
    }
  });

  document.addEventListener('keyup', function (e) {
    if (e.key === 'PrintScreen') {
      e.preventDefault();
      return false;
    }
  });
})();

// =====================================================
// LOGO PROTECTION — Prevent copy/download of logo
// =====================================================
(function initLogoProtection() {
  document.querySelectorAll('.logo-protect').forEach(function (wrapper) {
    wrapper.addEventListener('contextmenu', function (e) { e.preventDefault(); return false; });
    wrapper.addEventListener('dragstart', function (e) { e.preventDefault(); return false; });
    wrapper.addEventListener('mousedown', function (e) {
      if (e.button === 0) {
        var sel = window.getSelection();
        if (sel) sel.removeAllRanges();
      }
    });
  });

  document.addEventListener('keydown', function (e) {
    var isCtrl = e.ctrlKey || e.metaKey;
    if (isCtrl && e.key.toLowerCase() === 's') {
      var active = document.activeElement;
      if (active && active.closest && active.closest('.logo-protect')) {
        e.preventDefault();
        return false;
      }
    }
  });
})();

