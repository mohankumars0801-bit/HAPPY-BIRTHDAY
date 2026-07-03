(function initVisitorCounter() {
  const VISIT_KEY = 'dhakshita_bday_visits_v2';
  const UNIQUE_KEY = 'dhakshita_bday_visited_v2';
  let count = parseInt(localStorage.getItem(VISIT_KEY) || '0', 10);
  if (!sessionStorage.getItem(UNIQUE_KEY)) {
    count += 1;
    localStorage.setItem(VISIT_KEY, count);
    sessionStorage.setItem(UNIQUE_KEY, '1');
  }
  function animateCount(el, target) {
    let current = 0;
    const step = Math.max(1, Math.floor(target / 60));
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString();
      if (current >= target) clearInterval(timer);
    }, 30);
  }
  const badgeEl = document.getElementById('visitorCount');
  const footerEl = document.getElementById('footerVisitorCount');
  setTimeout(() => {
    if (badgeEl) animateCount(badgeEl, count);
    if (footerEl) animateCount(footerEl, count);
  }, 800);
})();
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
  toggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
})();
(function initCountdown() {
  const TARGET_UTC = new Date('2026-07-03T18:30:00Z').getTime(); 
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  function pad(n) { return String(n).padStart(2, '0'); }
  function flipElement(el, newValue) {
    const oldVal = el.textContent;
    if (oldVal === newValue) return;
    el.classList.add('cd-flip');
    el.textContent = newValue;
    el.addEventListener('animationend', () => el.classList.remove('cd-flip'), { once: true });
  }
  function tick() {
    const diff = TARGET_UTC - Date.now();
    if (diff <= 0) {
      daysEl.textContent = hoursEl.textContent = minutesEl.textContent = secondsEl.textContent = '00';
      document.querySelector('.countdown-tagline').textContent = '🎉 Happy Birthday Dhakshita! 🎉';
      triggerConfetti(300);
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    flipElement(daysEl, pad(d));
    flipElement(hoursEl, pad(h));
    flipElement(minutesEl, pad(m));
    flipElement(secondsEl, pad(s));
  }
  tick();
  setInterval(tick, 1000);
})();
(function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const colors = ['#f7b8d4', '#fde8f1', '#f0d060', '#c8145a', '#e84393', '#fffbf5'];
  const count = 30;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 14 + 4;
    const left = Math.random() * 100;
    const delay = Math.random() * 15;
    const dur = Math.random() * 20 + 10;
    const color = colors[Math.floor(Math.random() * colors.length)];
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${left}%;
      background:${color};
      animation-duration:${dur}s;
      animation-delay:${delay}s;
    `;
    container.appendChild(p);
  }
})();
(function initScrollReveal() {
  const targets = [
    '.countdown-card', '.invitation-card', '.gallery-item',
    '.ms-card', '.wish-card', '.det-card', '.rsvp-box',
    '.inv-side-img', '.section-header'
  ];
  const allEls = document.querySelectorAll(targets.join(', '));
  allEls.forEach(el => el.classList.add('animate-on-scroll'));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), idx * 60);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  allEls.forEach(el => obs.observe(el));
})();
(function initEmojiPicker() {
  const picker = document.getElementById('emojiPicker');
  if (!picker) return;
  picker.addEventListener('click', (e) => {
    const opt = e.target.closest('.ep-opt');
    if (!opt) return;
    picker.querySelectorAll('.ep-opt').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
  });
})();
(function initWishForm() {
  const form = document.getElementById('wishForm');
  const list = document.getElementById('wishesList');
  const STORE = 'dhakshita_wishes';
  function loadWishes() {
    const stored = JSON.parse(localStorage.getItem(STORE) || '[]');
    stored.forEach(w => appendWish(w, false));
  }
  function appendWish(data, save = true) {
    const card = document.createElement('div');
    card.className = 'wish-card';
    card.innerHTML = `
      <div class="wc-emoji">${data.emoji}</div>
      <div class="wc-body">
        <div class="wc-name">${escHtml(data.name)} ${data.relation ? `<span class="wc-rel">${escHtml(data.relation)}</span>` : ''}</div>
        <div class="wc-msg">${escHtml(data.message)}</div>
      </div>
    `;
    list.prepend(card);
    if (save) {
      const stored = JSON.parse(localStorage.getItem(STORE) || '[]');
      stored.unshift(data);
      if (stored.length > 50) stored.pop();
      localStorage.setItem(STORE, JSON.stringify(stored));
    }
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('wishName').value.trim();
    const relation = document.getElementById('wishRelation').value;
    const message = document.getElementById('wishMessage').value.trim();
    const emoji = (document.querySelector('.ep-opt.selected') || {}).dataset?.emoji || '🎀';
    if (!name || !message) return;
    appendWish({ name, relation, message, emoji, date: new Date().toLocaleDateString('en-IN') });
    form.reset();
    document.querySelectorAll('.ep-opt').forEach(o => o.classList.remove('selected'));
    document.querySelector('.ep-opt[data-emoji="🎀"]').classList.add('selected');
    triggerConfetti(60);
  });
  loadWishes();
})();
(function initRsvp() {
  const form = document.getElementById('rsvpForm');
  const success = document.getElementById('rsvpSuccess');
  const summary = document.getElementById('rsvpSummary');
  const yesBtn = document.getElementById('rsvp-yes-btn');
  const noBtn = document.getElementById('rsvp-no-btn');
  const STORE = 'dhakshita_rsvps';
  let attending = 'yes';
  yesBtn.addEventListener('click', () => {
    attending = 'yes';
    yesBtn.classList.add('active');
    noBtn.classList.remove('active');
  });
  noBtn.addEventListener('click', () => {
    attending = 'no';
    noBtn.classList.add('active');
    yesBtn.classList.remove('active');
  });
  function renderSummary() {
    const rsvps = JSON.parse(localStorage.getItem(STORE) || '[]');
    if (rsvps.length === 0) return;
    const attending = rsvps.filter(r => r.attending === 'yes');
    const totalGuests = attending.reduce((s, r) => s + r.guests, 0);
    summary.innerHTML = `
      <div class="rsvp-summary-item">
        ✅ <strong>${attending.length}</strong> parties confirmed · 
        👥 <strong>${totalGuests}</strong> guests attending
      </div>
    `;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('rsvpName').value.trim();
    const guests = parseInt(document.getElementById('rsvpGuests').value) || 1;
    if (!name) return;
    const data = { name, guests, attending, date: new Date().toLocaleDateString('en-IN') };
    const stored = JSON.parse(localStorage.getItem(STORE) || '[]');
    stored.push(data);
    localStorage.setItem(STORE, JSON.stringify(stored));
    form.classList.add('hidden');
    form.style.display = 'none';
    success.classList.remove('hidden');
    if (attending === 'yes') triggerConfetti(150);
    renderSummary();
  });
  renderSummary();
})();
function triggerConfetti(count = 100) {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = [];
  const COLORS = [
    '#f7b8d4', '#fde8f1', '#f0d060', '#c8145a', '#e84393',
    '#ffffff', '#ffaacc', '#ffd700', '#ff69b4', '#dda0dd'
  ];
  const SHAPES = ['circle', 'rect', 'triangle'];
  for (let i = 0; i < count; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -Math.random() * canvas.height * 0.5,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 4 + 2,
      rot: Math.random() * 360,
      spin: (Math.random() - 0.5) * 8,
      life: 1,
      decay: Math.random() * 0.008 + 0.004
    });
  }
  let raf;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.spin;
      p.vy += 0.08; 
      p.life -= p.decay;
      if (p.life <= 0) return;
      alive = true;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -p.w / 2);
        ctx.lineTo(p.w / 2, p.w / 2);
        ctx.lineTo(-p.w / 2, p.w / 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });
    if (alive) {
      raf = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  if (raf) cancelAnimationFrame(raf);
  draw();
  setTimeout(() => {
    if (raf) cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 5000);
}
(function initMusic() {
  const btn = document.getElementById('musicBtn');
  if (!btn) return;
  let audioCtx = null;
  let playing = false;
  let nodes = [];
  const NOTES = [
    [261.63, 0.3], 
    [261.63, 0.1],
    [293.66, 0.4], 
    [261.63, 0.4], 
    [349.23, 0.4], 
    [329.63, 0.8], 
    [261.63, 0.3], 
    [261.63, 0.1],
    [293.66, 0.4],
    [261.63, 0.4],
    [392.00, 0.4], 
    [349.23, 0.8], 
  ];
  function playJingle() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let time = audioCtx.currentTime + 0.1;
    NOTES.forEach(([freq, dur]) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.18, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.start(time);
      osc.stop(time + dur);
      nodes.push(osc);
      time += dur;
    });
  }
  function stopJingle() {
    nodes.forEach(n => { try { n.stop(); } catch (e) { } });
    nodes = [];
    if (audioCtx) { audioCtx.close(); audioCtx = null; }
  }
  btn.addEventListener('click', () => {
    if (playing) {
      stopJingle();
      btn.textContent = '🎵';
      btn.classList.remove('playing');
    } else {
      playJingle();
      btn.textContent = '🔇';
      btn.classList.add('playing');
    }
    playing = !playing;
  });
})();
window.addEventListener('load', () => {
  setTimeout(() => triggerConfetti(80), 600);
});
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
window.addEventListener('resize', () => {
  const canvas = document.getElementById('confettiCanvas');
  if (canvas) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
}, { passive: true });
(function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (!lightbox) return;
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('.gi-image');
      if (img) {
        lightboxImg.src = img.src;
        lightbox.classList.add('active');
      }
    });
  });
  closeBtn.addEventListener('click', () => {
    lightbox.classList.remove('active');
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove('active');
    }
  });
})();
