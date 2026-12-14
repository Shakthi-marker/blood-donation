// ===========================
//  BLOOD DONATION SYSTEM — main.js
//  Shared Utilities & Navigation
// ===========================

// ─── Config — n8n Webhook URLs ───
const N8N_BASE = 'http://localhost:5678';
const API = {
  register: `${N8N_BASE}/webhook/register-donor`,
  search:   `${N8N_BASE}/webhook/search-donor`,
};

// ─── Toast Notifications ───
function toast(message, type = 'info', duration = 4000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `
    <span>${getToastIcon(type)}</span>
    <span>${message}</span>
  `;
  container.appendChild(el);

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    el.style.transition = '0.3s ease';
    setTimeout(() => el.remove(), 300);
  }, duration);
}

function getToastIcon(type) {
  const icons = {
    success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️'
  };
  return icons[type] || 'ℹ️';
}

// ─── Navigation ───
function initNav() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('open');
      }
    });
  }

  // Active link highlighting
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ─── Animated Counter ───
function animateCounter(el, target, duration = 1800) {
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString();
    if (el.dataset.suffix) el.textContent += el.dataset.suffix;
  }, 16);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        animateCounter(el, parseInt(el.dataset.counter));
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

// ─── Accordion ───
function initAccordions() {
  document.querySelectorAll('.accordion-header').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
      // Toggle current
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ─── Scroll Reveal ───
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

// ─── Blood Drop Particle Canvas ───
function initBloodCanvas() {
  const canvas = document.getElementById('bloodCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Particles
  const particles = Array.from({ length: 60 }, () => createParticle(canvas));

  function createParticle(canvas) {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 2 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.3 - Math.random() * 0.6,
      alpha: 0.1 + Math.random() * 0.5,
    };
  }

  // Human silhouette paths (simplified)
  function drawSilhouette(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;

    // Body
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 55, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(0, -72, 20, 0, Math.PI * 2);
    ctx.fill();
    // Arms
    ctx.beginPath();
    ctx.ellipse(-44, -10, 14, 36, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(44, -10, 14, 36, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Legs
    ctx.beginPath();
    ctx.ellipse(-16, 68, 14, 40, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(16, 68, 14, 40, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  let offset = 0;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    offset += 0.01;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Silhouettes
    const glowAlpha = 0.12 + 0.04 * Math.sin(offset * 2);
    drawSilhouette(ctx, cx - 130, cy + 20, 0.75, `rgba(229,62,62,${glowAlpha})`);
    drawSilhouette(ctx, cx + 130, cy + 20, 0.75, `rgba(229,62,62,${glowAlpha})`);

    // Animated blood flow curve between figures
    const cp1x = cx - 60;
    const cp2x = cx + 60;
    const lineY = cy - 10;
    const flowProgress = (Math.sin(offset * 2) + 1) / 2;

    // Glow pipe
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 100, lineY);
    ctx.bezierCurveTo(cp1x, lineY - 25, cp2x, lineY - 25, cx + 100, lineY);
    ctx.strokeStyle = `rgba(229,62,62,0.12)`;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.filter = 'blur(6px)';
    ctx.stroke();
    ctx.filter = 'none';

    // Main flow line
    ctx.beginPath();
    ctx.moveTo(cx - 100, lineY);
    ctx.bezierCurveTo(cp1x, lineY - 25, cp2x, lineY - 25, cx + 100, lineY);
    ctx.strokeStyle = `rgba(229,62,62,0.35)`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Animated blood drop on curve
    const t = flowProgress;
    const bx = cubicBezierX(t, cx - 100, cp1x, cp2x, cx + 100);
    const by = cubicBezierY(t, lineY, lineY - 25, lineY - 25, lineY);

    ctx.save();
    ctx.shadowColor = 'rgba(229,62,62,0.8)';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#E53E3E';
    ctx.fill();
    ctx.restore();

    // Particles
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.003;

      if (p.y < -10 || p.alpha <= 0) {
        Object.assign(p, createParticle(canvas));
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.beginPath();
      // Drop shape
      ctx.arc(p.x, p.y + p.r, p.r, 0, Math.PI * 2);
      ctx.fillStyle = '#E53E3E';
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }

  draw();
}

// Cubic bezier helpers
function cubicBezierX(t, p0x, p1x, p2x, p3x) {
  return Math.pow(1-t,3)*p0x + 3*Math.pow(1-t,2)*t*p1x + 3*(1-t)*Math.pow(t,2)*p2x + Math.pow(t,3)*p3x;
}
function cubicBezierY(t, p0y, p1y, p2y, p3y) {
  return Math.pow(1-t,3)*p0y + 3*Math.pow(1-t,2)*t*p1y + 3*(1-t)*Math.pow(t,2)*p2y + Math.pow(t,3)*p3y;
}

// ─── Init Everything ───
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initCounters();
  initAccordions();
  initScrollReveal();
  initBloodCanvas();
});
