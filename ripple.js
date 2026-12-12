/* =========================================
   WITTYWALK - INTERACTIVE RIPPLE ENGINE
========================================= */

(() => {
  const canvas = document.getElementById("rippleCanvas");

  if (!canvas) return;

  const hero = canvas.closest(".ripple-hero");
  const ctx = canvas.getContext("2d");

  if (!hero || !ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* CUSTOMIZATION SETTINGS */

  const settings = {
    spacing: 12,
    dotSize: 1,
    rippleSpeed: 120,
    rippleRadius: 340,
    rippleWidth: 18,
    rippleStrength: 2.5,
    backgroundOpacity: 0.13,
    color: "213, 244, 119",
    maxRipples: 12,
    cursorDelay: 100,
    autoRippleInterval: 2500,
  };

  let width = 0;
  let height = 0;
  let particles = [];
  let ripples = [];

  let lastCursorTime = 0;
  let lastAutoRipple = 0;
  let previousTime = 0;

  let animationId = null;
  let isVisible = true;

  /* RESIZE CANVAS */

  function resizeCanvas() {
    width = hero.clientWidth;
    height = hero.clientHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createParticles();
  }

  /* CREATE PARTICLE GRID */

  function createParticles() {
    particles = [];

    const spacing = width < 768 ? settings.spacing + 4 : settings.spacing;

    for (let y = spacing / 2; y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        particles.push({ x, y });
      }
    }
  }

  /* CREATE RIPPLE */

  function createRipple(x, y) {
    if (reducedMotion.matches) return;

    ripples.push({
      x: x,
      y: y,
      radius: 0,
    });

    if (ripples.length > settings.maxRipples) {
      ripples.shift();
    }
  }

  /* CURSOR INTERACTION */

  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;

    const now = performance.now();

    if (now - lastCursorTime < settings.cursorDelay) {
      return;
    }

    const rect = hero.getBoundingClientRect();

    createRipple(event.clientX - rect.left, event.clientY - rect.top);

    lastCursorTime = now;
  });

  /* CLICK AND MOBILE TOUCH INTERACTION */

  hero.addEventListener("pointerdown", (event) => {
    const rect = hero.getBoundingClientRect();

    createRipple(event.clientX - rect.left, event.clientY - rect.top);
  });

  /* DRAW PARTICLES */

  function drawParticles() {
    ctx.clearRect(0, 0, width, height);

    for (const particle of particles) {
      let intensity = 0;

      for (const ripple of ripples) {
        const dx = particle.x - ripple.x;
        const dy = particle.y - ripple.y;

        const distance = Math.hypot(dx, dy);

        const waveDistance = (distance - ripple.radius) / settings.rippleWidth;

        const fade = Math.max(0, 1 - ripple.radius / settings.rippleRadius);

        intensity += Math.exp(-waveDistance * waveDistance) * fade;
      }

      const opacity = Math.min(
        0.95,
        settings.backgroundOpacity + intensity * 0.8,
      );

      const size =
        settings.dotSize + Math.min(3, intensity * settings.rippleStrength);

      ctx.beginPath();

      ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);

      ctx.fillStyle = `rgba(${settings.color}, ${opacity})`;

      ctx.fill();
    }
  }

  /* ANIMATION LOOP */

  function animate(time) {
    animationId = null;

    if (!isVisible || document.hidden || reducedMotion.matches) return;

    const delta = previousTime
      ? Math.min((time - previousTime) / 1000, 0.05)
      : 0;

    previousTime = time;

    /* Automatic ambient ripple */

    if (time - lastAutoRipple > settings.autoRippleInterval) {
      createRipple(
        width * (0.2 + Math.random() * 0.6),
        height * (0.2 + Math.random() * 0.6),
      );

      lastAutoRipple = time;
    }

    /* Expand existing ripples */

    for (const ripple of ripples) {
      ripple.radius += settings.rippleSpeed * delta;
    }

    ripples = ripples.filter((ripple) => ripple.radius < settings.rippleRadius);

    drawParticles();

    animationId = requestAnimationFrame(animate);
  }

  /* START AND STOP ANIMATION */

  function updateAnimation() {
    if (isVisible && !document.hidden && !reducedMotion.matches) {
      if (animationId === null) {
        previousTime = 0;

        animationId = requestAnimationFrame(animate);
      }
    } else {
      if (animationId !== null) {
        cancelAnimationFrame(animationId);

        animationId = null;
      }
    }
  }

  /* PAUSE WHEN HERO IS OUTSIDE VIEWPORT */

  const observer = new IntersectionObserver((entries) => {
    isVisible = entries[0].isIntersecting;

    updateAnimation();
  });

  observer.observe(hero);

  /* HANDLE SCREEN SIZE CHANGES */

  const resizeObserver = new ResizeObserver(resizeCanvas);

  resizeObserver.observe(hero);

  document.addEventListener("visibilitychange", updateAnimation);

  reducedMotion.addEventListener("change", updateAnimation);

  /* INITIALIZE */

  resizeCanvas();

  createRipple(width / 2, height / 2);

  updateAnimation();
})();
