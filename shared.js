/* ═══════════════════════════════════════════════
   UNIVERSAL CHAT CORE — SHARED JS
   By Coggins
═══════════════════════════════════════════════ */

// ── STARFIELD CANVAS ──
function initStarfield() {
  const sf = document.getElementById('starfield');
  if (!sf) return;

  // Add canvas for dense dynamic stars
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  sf.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let stars = [];
  let W, H;
  let intensity = parseFloat(localStorage.getItem('ucc_starIntensity') || '1');

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildStars();
  }

  function buildStars() {
    stars = [];
    const count = Math.floor(280 * intensity);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.5 + 0.3,
        alpha: Math.random() * 0.9 + 0.1,
        speed: Math.random() * 0.015 + 0.003,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2,
        drift: (Math.random() - 0.5) * 0.08,
        color: Math.random() < 0.15 ? '#00d4ff' : Math.random() < 0.1 ? '#7289da' : '#ffffff',
      });
    }
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.016;
    stars.forEach(s => {
      s.twinklePhase += s.twinkleSpeed;
      const twinkle = (Math.sin(s.twinklePhase) + 1) * 0.5;
      const alpha = s.alpha * (0.4 + 0.6 * twinkle) * intensity;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color === '#ffffff'
        ? `rgba(255,255,255,${alpha})`
        : s.color === '#00d4ff'
          ? `rgba(0,212,255,${alpha * 0.7})`
          : `rgba(114,137,218,${alpha * 0.6})`;
      ctx.fill();

      // Drift
      s.x += s.drift;
      if (s.x < 0) s.x = W;
      if (s.x > W) s.x = 0;

      // Glow for larger stars
      if (s.r > 1.2) {
        ctx.beginPath();
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5);
        grad.addColorStop(0, s.color === '#ffffff' ? `rgba(255,255,255,${alpha * 0.3})` : `rgba(0,212,255,${alpha * 0.2})`);
        grad.addColorStop(1, 'transparent');
        ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    });

    // Milky Way band
    const bandGrad = ctx.createLinearGradient(0, H * 0.2, W * 0.8, H * 0.8);
    bandGrad.addColorStop(0, 'transparent');
    bandGrad.addColorStop(0.3, `rgba(88,101,242,${0.03 * intensity})`);
    bandGrad.addColorStop(0.5, `rgba(0,212,255,${0.04 * intensity})`);
    bandGrad.addColorStop(0.7, `rgba(88,101,242,${0.03 * intensity})`);
    bandGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, 0, W, H);

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();

  // Expose intensity setter
  window.setStarIntensity = val => {
    intensity = val;
    localStorage.setItem('ucc_starIntensity', val);
    buildStars();
  };
}

// ── TOAST ──
function toast(msg, type = '') {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className = '';
  if (type) el.classList.add(type);
  el.classList.add('on');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('on', 'suc', 'err'), 2800);
}
window.toast = toast;

// ── CURRENT USER (mock state) ──
window.UCC = {
  user: JSON.parse(localStorage.getItem('ucc_user') || 'null'),
  setUser(u) { this.user = u; localStorage.setItem('ucc_user', JSON.stringify(u)); },
  clearUser() { this.user = null; localStorage.removeItem('ucc_user'); },
  get displayName() { return this.user?.name || 'Guest'; },
  get initial() { return (this.user?.name || 'G')[0].toUpperCase(); },
};

// ── NAV HIGHLIGHT ──
function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-item[href]').forEach(el => {
    const href = el.getAttribute('href');
    el.classList.toggle('active', href === page || (page === '' && href === 'index.html'));
  });
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  setActiveNav();

  // Update nav avatar
  const av = document.querySelector('.nav-avatar');
  if (av && UCC.user) {
    av.textContent = UCC.initial;
  }
});

// ── UTILS ──
function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}
window.esc = esc;

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s/60) + 'm ago';
  if (s < 86400) return Math.floor(s/3600) + 'h ago';
  return Math.floor(s/86400) + 'd ago';
}
window.timeAgo = timeAgo;

// ── MODAL ──
function openModal(html) {
  let overlay = document.getElementById('modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'modal-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:8000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.7);backdrop-filter:blur(8px);animation:fadeIn 0.2s ease;padding:20px';
    overlay.onclick = e => { if (e.target === overlay) closeModal(); };
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = `<div class="glass-strong" style="padding:28px 30px;width:100%;max-width:460px;max-height:90vh;overflow-y:auto;animation:popIn 0.3s var(--ease-back)">${html}</div>`;
  overlay.style.display = 'flex';
}
function closeModal() {
  const o = document.getElementById('modal-overlay');
  if (o) o.style.display = 'none';
}
window.openModal = openModal;
window.closeModal = closeModal;
