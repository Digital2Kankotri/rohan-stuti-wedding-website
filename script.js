(() => {
  const WEDDING_DATE = new Date('2026-11-21T10:00:00+05:30');
  const WISHES_KEY = 'rohan_stuti_wishes_v1';

  const envelopeScreen = document.getElementById('envelope-screen');
  const openEnvelopeBtn = document.getElementById('open-envelope-btn');
  const mainContent = document.getElementById('main-content');
  const musicToggle = document.getElementById('music-toggle');

  /* -----------------------------
     1. Gentle Web Audio Music
  ----------------------------- */
  let audioCtx = null;
  let musicTimer = null;
  let isPlaying = false;

  const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63]; // Cmaj7 arpeggio
  let noteIndex = 0;

  function playSoftNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.65);
  }

  function startMusic() {
    if (isPlaying) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    isPlaying = true;
    musicToggle.classList.add('is-playing');
    playSoftNote(notes[noteIndex % notes.length]);
    noteIndex += 1;
    musicTimer = setInterval(() => {
      playSoftNote(notes[noteIndex % notes.length]);
      noteIndex += 1;
    }, 650);
  }

  function stopMusic() {
    isPlaying = false;
    musicToggle.classList.remove('is-playing');
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  musicToggle.addEventListener('click', () => {
    if (isPlaying) stopMusic();
    else startMusic();
  });

  /* -----------------------------
     2. Envelope Open Transition
  ----------------------------- */
  openEnvelopeBtn.addEventListener('click', () => {
    openEnvelopeBtn.classList.add('is-opening');
    startMusic();

    setTimeout(() => {
      envelopeScreen.classList.add('is-dismissed');
      mainContent.classList.remove('is-hidden');
      initScratchCard();
      observeReveals();
    }, 780);
  });

  /* -----------------------------
     3. Falling Heart Petals
  ----------------------------- */
  const petalsCanvas = document.getElementById('petals-canvas');
  const pCtx = petalsCanvas.getContext('2d');
  const petals = [];

  function resizeCanvases() {
    petalsCanvas.width = window.innerWidth;
    petalsCanvas.height = window.innerHeight;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function drawMiniHeart(ctx, x, y, size, rotation, alpha, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size;
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(s * 0.5, -s * 0.35, s * 1.1, s * 0.25, 0, s);
    ctx.bezierCurveTo(-s * 1.1, s * 0.25, -s * 0.5, -s * 0.35, 0, s * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function initPetals() {
    petals.length = 0;
    const count = Math.min(24, Math.max(14, Math.floor(window.innerWidth / 32)));
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * petalsCanvas.width,
        y: Math.random() * petalsCanvas.height,
        size: 6 + Math.random() * 6,
        speedY: 0.45 + Math.random() * 0.65,
        swayAmp: 0.4 + Math.random() * 0.7,
        swayPhase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.8,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        alpha: 0.14 + Math.random() * 0.22
      });
    }
  }

  function animatePetals() {
    pCtx.clearRect(0, 0, petalsCanvas.width, petalsCanvas.height);
    for (const p of petals) {
      p.y += p.speedY;
      p.swayPhase += 0.02;
      p.x += Math.sin(p.swayPhase) * p.swayAmp;
      p.rot += p.rotSpeed;

      if (p.y > petalsCanvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * petalsCanvas.width;
      }
      drawMiniHeart(pCtx, p.x, p.y, p.size, p.rot, p.alpha, '#d6455d');
    }
    requestAnimationFrame(animatePetals);
  }

  /* -----------------------------
     4. Heart Confetti Burst
  ----------------------------- */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const cCtx = confettiCanvas.getContext('2d');
  const confettiHearts = [];
  let confettiRunning = false;

  function launchHeartBurst() {
    const cx = confettiCanvas.width / 2;
    const cy = confettiCanvas.height * 0.48;
    const colors = ['#e11d48', '#dc2626', '#f43f5e', '#be123c', '#fb7185'];

    for (let i = 0; i < 54; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.5 + Math.random() * 7.5;
      confettiHearts.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        gravity: 0.18,
        size: 9 + Math.random() * 9,
        rot: (Math.random() - 0.5) * 0.9,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        alpha: 1,
        color: colors[i % colors.length]
      });
    }

    if (!confettiRunning) {
      confettiRunning = true;
      animateConfetti();
    }
  }

  function animateConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiHearts.length - 1; i >= 0; i--) {
      const h = confettiHearts[i];
      h.vy += h.gravity;
      h.x += h.vx;
      h.y += h.vy;
      h.rot += h.rotSpeed;
      if (h.y > confettiCanvas.height * 0.78) {
        h.alpha -= 0.025;
      }
      if (h.alpha <= 0 || h.y > confettiCanvas.height + 40) {
        confettiHearts.splice(i, 1);
        continue;
      }
      drawMiniHeart(cCtx, h.x, h.y, h.size, h.rot, h.alpha, h.color);
    }

    if (confettiHearts.length > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiRunning = false;
    }
  }

  /* -----------------------------
     5. Scratch-to-Reveal Card
  ----------------------------- */
  let scratchInitialized = false;
  function initScratchCard() {
    const canvas = document.getElementById('scratch-canvas');
    const wrapper = canvas.parentElement;
    if (!canvas || !wrapper || scratchInitialized) return;

    const rect = wrapper.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    scratchInitialized = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Paint crimson rose cover (clean, no inner border box)
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#e24f67');
    grad.addColorStop(1, '#d3435b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Centered prompt text
    ctx.fillStyle = '#fff5f6';
    ctx.textAlign = 'center';
    ctx.font = '500 15px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('SCRATCH TO REVEAL', rect.width / 2, rect.height / 2 - 4);

    ctx.fillStyle = 'rgba(255, 245, 246, 0.85)';
    ctx.font = '500 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OUR SPECIAL DAY', rect.width / 2, rect.height / 2 + 18);

    let scratching = false;
    let revealed = false;
    let strokeCount = 0;

    function getPos(e) {
      const box = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - box.left, y: clientY - box.top };
    }

    function scratchAt(pos) {
      if (revealed) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 26, 0, Math.PI * 2);
      ctx.fill();
      strokeCount += 1;
      if (strokeCount % 10 === 0) checkProgress();
    }

    function checkProgress() {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      const step = 32; // fast sampling
      let samples = 0;
      for (let i = 3; i < imgData.length; i += 4 * step) {
        samples += 1;
        if (imgData[i] < 128) transparent += 1;
      }
      if (samples > 0 && transparent / samples >= 0.42) {
        revealed = true;
        canvas.classList.add('is-revealed');
        launchHeartBurst();
      }
    }

    canvas.addEventListener('mousedown', (e) => {
      scratching = true;
      scratchAt(getPos(e));
    });
    window.addEventListener('mousemove', (e) => {
      if (!scratching) return;
      scratchAt(getPos(e));
    });
    window.addEventListener('mouseup', () => {
      if (scratching) {
        scratching = false;
        if (!revealed) checkProgress();
      }
    });

    canvas.addEventListener('touchstart', (e) => {
      scratching = true;
      scratchAt(getPos(e));
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      if (!scratching) return;
      scratchAt(getPos(e));
    }, { passive: true });
    canvas.addEventListener('touchend', () => {
      scratching = false;
      if (!revealed) checkProgress();
    });
  }

  /* -----------------------------
     6. Live Countdown Timer
  ----------------------------- */
  function updateCountdown() {
    const now = new Date();
    const diff = Math.max(0, WEDDING_DATE.getTime() - now.getTime());

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');
  }

  /* -----------------------------
     7. Scroll Reveal & Lightbox
  ----------------------------- */
  function observeReveals() {
    const items = document.querySelectorAll('.reveal-on-scroll');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    items.forEach((el) => io.observe(el));
  }

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      lightboxImg.src = item.dataset.src;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* -----------------------------
     8. RSVP Form & Wishes Wall
  ----------------------------- */
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpFeedback = document.getElementById('rsvp-feedback');
  const wishesList = document.getElementById('wishes-list');

  function loadWishes() {
    try {
      return JSON.parse(localStorage.getItem(WISHES_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function renderWishes() {
    const wishes = loadWishes();
    wishesList.innerHTML = '';
    if (wishes.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'wishes-empty';
      empty.textContent = 'Waiting for your first wish...';
      wishesList.appendChild(empty);
      return;
    }

    wishes.forEach((w) => {
      const card = document.createElement('div');
      card.className = 'wish-item';

      const author = document.createElement('p');
      author.className = 'wish-author';
      author.textContent = `${w.name} (${w.guests} ${w.guests === '1' ? 'Guest' : 'Guests'})`;

      const body = document.createElement('p');
      body.className = 'wish-body';
      body.textContent = w.message || 'Sending warm blessings for your big day!';

      card.appendChild(author);
      card.appendChild(body);
      wishesList.appendChild(card);
    });
  }

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value.trim();
    const phone = document.getElementById('guest-phone').value.trim();
    const guests = document.getElementById('guest-count').value;
    const message = document.getElementById('guest-message').value.trim();

    if (!name || !phone) return;

    const wishes = loadWishes();
    wishes.unshift({ name, phone, guests, message, createdAt: Date.now() });
    try {
      localStorage.setItem(WISHES_KEY, JSON.stringify(wishes.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }

    renderWishes();
    rsvpForm.reset();
    rsvpFeedback.textContent = `Thank you, ${name}! Your attendance is confirmed.`;
    launchHeartBurst();
  });

  /* -----------------------------
     Init
  ----------------------------- */
  resizeCanvases();
  initPetals();
  animatePetals();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  renderWishes();

  window.addEventListener('resize', () => {
    resizeCanvases();
    initPetals();
  });
})();
