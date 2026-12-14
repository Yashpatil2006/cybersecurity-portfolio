const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

function closeMenu() {
  if (!menuToggle || !navLinks) return;
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
}

const typingText = document.getElementById("typing-text");
if (typingText) {
  const roles = [
    "Aspiring Penetration Tester",
    "Cybersecurity Enthusiast",
    "IT Engineering Student",
    "Network Security Learner"
  ];
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let typingTimer;

  function typeEffect() {
    if (reducedMotion.matches) {
      typingText.textContent = roles[0];
      return;
    }
    const currentRole = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    typingText.textContent = currentRole.substring(0, charIndex);
    let delay = deleting ? 40 : 85;
    if (!deleting && charIndex === currentRole.length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 400;
    }
    typingTimer = window.setTimeout(typeEffect, delay);
  }

  function startTyping() {
    window.clearTimeout(typingTimer);
    roleIndex = 0;
    charIndex = 0;
    deleting = false;
    typingText.textContent = reducedMotion.matches ? roles[0] : "";
    if (!reducedMotion.matches) typeEffect();
  }

  startTyping();
  reducedMotion.addEventListener("change", startTyping);
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealElements.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  revealElements.forEach(element => observer.observe(element));
  document.documentElement.classList.add("js-enabled");
}

const canvas = document.getElementById("network-canvas");
const ctx = canvas?.getContext("2d");
if (ctx) {
  let width = 0;
  let height = 0;
  let particles = [];
  let animationId = null;

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 1.8 + 0.7;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > width) {
        this.speedX *= -1;
        this.x = Math.max(0, Math.min(width, this.x));
      }
      if (this.y < 0 || this.y > height) {
        this.speedY *= -1;
        this.y = Math.max(0, Math.min(height, this.y));
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = "#a78bfa";
      ctx.fill();
    }
  }

  function initializeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const particleCount = Math.min(90, Math.max(20, Math.floor(width * height / 18000)));
    particles = Array.from({ length: particleCount }, () => new Particle());
  }

  function drawNetwork(move = true) {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(particle => {
      if (move) particle.update();
      particle.draw();
    });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 130) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(139,92,246,${1 - distance / 130})`;
          ctx.lineWidth = 0.7;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animateNetwork() {
    drawNetwork();
    animationId = window.requestAnimationFrame(animateNetwork);
  }

  function startNetwork() {
    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }
    if (reducedMotion.matches || document.hidden) {
      drawNetwork(false);
    } else {
      animateNetwork();
    }
  }

  initializeCanvas();
  startNetwork();
  window.addEventListener("resize", () => {
    initializeCanvas();
    startNetwork();
  });
  document.addEventListener("visibilitychange", startNetwork);
  reducedMotion.addEventListener("change", startNetwork);
}

const backToTop = document.getElementById("back-to-top");
if (backToTop) {
  function updateBackToTop() {
    backToTop.classList.toggle("visible", window.scrollY > 400);
  }
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();
  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion.matches ? "auto" : "smooth"
    });
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
