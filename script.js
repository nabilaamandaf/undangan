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

  // 2. Background Music ("I would never fall in love again" chorus cue)
  const CHORUS_START_SEC = 36.8;
  const audio = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-toggle-btn');
  const musicStatus = document.getElementById('music-status-text');
  const openBtn = document.getElementById('open-invitation-btn');

  let isPlaying = false;
  let hasCuedChorus = false;
  let fadeTimer = null;

  function updateMusicUI(playing) {
    isPlaying = playing;
    if (!musicBtn) return;
    musicBtn.classList.toggle('playing', playing);
    if (musicStatus) {
      musicStatus.textContent = playing ? 'Jeda Musik' : 'Putar Musik';
    }
  }

  function cueToChorus() {
    if (!audio) return;
    try {
      if (audio.currentTime < CHORUS_START_SEC - 0.5 || !hasCuedChorus) {
        audio.currentTime = CHORUS_START_SEC;
        hasCuedChorus = true;
      }
    } catch {
      // Metadata not ready yet; handled on loadedmetadata
    }
  }

  function fadeInVolume() {
    if (!audio) return;
    clearInterval(fadeTimer);
    audio.volume = 0.05;
    fadeTimer = setInterval(() => {
      if (audio.paused) {
        clearInterval(fadeTimer);
        return;
      }
      if (audio.volume < 0.85) {
        audio.volume = Math.min(0.85, audio.volume + 0.08);
      } else {
        clearInterval(fadeTimer);
      }
    }, 45);
  }

  async function startMusicFromChorus(forceSeek = false) {
    if (!audio) return false;
    if (forceSeek || !hasCuedChorus) {
      cueToChorus();
    }
    try {
      await audio.play();
      fadeInVolume();
      updateMusicUI(true);
      return true;
    } catch {
      updateMusicUI(false);
      return false;
    }
  }

  if (audio) {
    audio.addEventListener('loadedmetadata', () => {
      if (!hasCuedChorus && audio.paused) {
        cueToChorus();
      }
    });

    // When song finishes, loop cleanly back to "I would never fall in love again"
    audio.addEventListener('ended', () => {
      hasCuedChorus = false;
      startMusicFromChorus(true);
    });

    audio.addEventListener('pause', () => {
      if (!audio.ended) updateMusicUI(false);
    });

    audio.addEventListener('play', () => {
      updateMusicUI(true);
    });

    // Try autoplay immediately (works if browser allows; otherwise first interaction starts it)
    startMusicFromChorus(true);

    const startOnFirstInteraction = () => {
      if (!isPlaying) {
        startMusicFromChorus(!hasCuedChorus);
      }
      window.removeEventListener('pointerdown', startOnFirstInteraction);
      window.removeEventListener('keydown', startOnFirstInteraction);
    };
    window.addEventListener('pointerdown', startOnFirstInteraction, { passive: true });
    window.addEventListener('keydown', startOnFirstInteraction, { passive: true });
  }

  if (musicBtn && audio) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (audio.paused) {
        startMusicFromChorus(!hasCuedChorus);
      } else {
        clearInterval(fadeTimer);
        audio.pause();
        updateMusicUI(false);
      }
    });
  }

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      startMusicFromChorus(!hasCuedChorus);
    });
  }

  // 3. Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimeout = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // 4. Copy Venue Address
  const copyAddrBtn = document.getElementById('copy-address-btn');
  const venueAddrEl = document.getElementById('venue-address-text');
  if (copyAddrBtn && venueAddrEl) {
    copyAddrBtn.addEventListener('click', async () => {
      const fullVenue = `Gedung Graha Wicaksana Abdi Negara (KORPRI), ${venueAddrEl.textContent.trim()}`;
      try {
        await navigator.clipboard.writeText(fullVenue);
        showToast('Alamat lokasi berhasil disalin!');
      } catch {
        showToast('Alamat: Jl. Dr. Cipto, Kolor, Sumenep');
      }
    });
  }

  // 5. Live Countdown to Sunday, 20 December 2026, 07:00 WIB (UTC+7)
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

  // 6. Save to Calendar (.ics download)
  const saveCalBtn = document.getElementById('save-calendar-btn');
  if (saveCalBtn) {
    saveCalBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Undangan Pernikahan Fifid & Jojo//ID',
        'BEGIN:VEVENT',
        'UID:fifid-jojo-20261220@wedding',
        'DTSTAMP:20261204T000000Z',
        'DTSTART;TZID=Asia/Jakarta:20261220T070000',
        'DTEND;TZID=Asia/Jakarta:20261220T220000',
        'SUMMARY:Pernikahan Fidiyah Nahdliyah (Fifid) & Slamet Raharjo (Jojo)',
        'DESCRIPTION:Akad Nikah: Pukul 07.00 WIB - Selesai\\nResepsi: Pukul 19.00 WIB - Selesai',
        'LOCATION:Gedung Graha Wicaksana Abdi Negara (KORPRI), Jl. Dr. Cipto, Kolor, Kec. Kota Sumenep, Kabupaten Sumenep',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Pernikahan-Fifid-Jojo-20-Des-2026.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('File kalender berhasil diunduh!');
    });
  }

  // 7. Scroll Reveal Animations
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

  // 8. Subtle Ambient Gold Shimmer Particles
  const canvas = document.getElementById('shimmer-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 42;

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
          r: Math.random() * 1.9 + 0.5,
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
