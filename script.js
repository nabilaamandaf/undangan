(() => {
  'use strict';

  const music = document.getElementById('invitation-music');
  const musicControl = document.getElementById('music-control');
  const musicAction = document.getElementById('music-action');
  const openInvitation = document.getElementById('open-invitation-btn');
  let pausedByGuest = false;

  function updateMusicControl() {
    musicAction.textContent = music.paused ? 'Putar musik' : 'Jeda musik';
  }

  function playMusic() {
    music.play().catch(updateMusicControl);
  }

  music.volume = 0.55;
  music.addEventListener('play', updateMusicControl);
  music.addEventListener('pause', updateMusicControl);
  musicControl.hidden = false;
  musicControl.addEventListener('click', () => {
    pausedByGuest = !music.paused;
    if (pausedByGuest) music.pause();
    else playMusic();
  });
  openInvitation.addEventListener('click', () => {
    if (music.paused && !pausedByGuest) playMusic();
  });
  playMusic();

  // 1. Optional ?to= guest personalization
  const params = new URLSearchParams(window.location.search);
  const guest = params.get('to');
  if (guest && guest.trim()) {
    const banner = document.getElementById('guest-banner');
    const nameEl = document.getElementById('guest-name');
    if (banner && nameEl) {
      nameEl.textContent = guest.trim();
      banner.hidden = false;
    }
  }

  // 2. Live Countdown to Sunday, 20 December 2026, 07:00 WIB (UTC+7)
  const targetTime = new Date('2026-12-20T07:00:00+07:00').getTime();
  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMins = document.getElementById('cd-mins');
  const elSecs = document.getElementById('cd-secs');

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      if (elDays) elDays.textContent = '00';
      if (elHours) elHours.textContent = '00';
      if (elMins) elMins.textContent = '00';
      if (elSecs) elSecs.textContent = '00';
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (elDays) elDays.textContent = pad(days);
    if (elHours) elHours.textContent = pad(hours);
    if (elMins) elMins.textContent = pad(mins);
    if (elSecs) elSecs.textContent = pad(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 3. Save to Calendar (.ics download)
  const saveCalBtn = document.getElementById('save-calendar-btn');
  if (saveCalBtn) {
    saveCalBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Undangan Pernikahan Fidiyah & Slamet//ID',
        'BEGIN:VEVENT',
        'UID:fidiyah-slamet-20261220@wedding',
        'DTSTAMP:20261128T000000Z',
        'DTSTART;TZID=Asia/Jakarta:20261220T070000',
        'DTEND;TZID=Asia/Jakarta:20261220T220000',
        'SUMMARY:Pernikahan Fidiyah Nahdliyah & Slamet Raharjo',
        'DESCRIPTION:Akad Nikah: Pukul 07.00 WIB - Selesai\\nResepsi: Pukul 19.00 WIB - Selesai',
        'LOCATION:Gedung Graha Wicaksana Abdi Negara (KORPRI), Jl. Dr. Cipto, Kolor, Kec. Kota Sumenep, Kabupaten Sumenep',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Pernikahan-Fidiyah-Slamet-20-Des-2026.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // 4. Floating Nav visibility
  const floatingNav = document.getElementById('floating-nav');
  const coverSection = document.getElementById('cover');

  function toggleNav() {
    if (!floatingNav || !coverSection) return;
    const threshold = coverSection.offsetHeight * 0.55;
    if (window.scrollY > threshold) {
      floatingNav.classList.add('visible');
    } else {
      floatingNav.classList.remove('visible');
    }
  }
  window.addEventListener('scroll', toggleNav, { passive: true });
  toggleNav();

  // 5. Scroll Reveal Animations
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }

  // 6. Subtle Ambient Gold Shimmer Particles (matching Image 2 glow)
  const canvas = document.getElementById('shimmer-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 38;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.8 + 0.5,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -Math.random() * 0.25 - 0.06,
          alpha: Math.random() * 0.45 + 0.15,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.02;

        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 206, 118, ${twinkle.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    resize();
    initParticles();
    draw();
    window.addEventListener('resize', () => {
      resize();
      initParticles();
    });
  }
})();
