/* ==========================================================================
   KONTRAPUNKT — interakcje
   1. Nagłówek, pasek postępu, aktywna nawigacja
   2. Reveal przy przewijaniu
   3. Druk
   4. Puls: syntezator Web Audio + wizualizacje
   ========================================================================== */
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const announce = (message) => {
    const live = document.getElementById('pulse-status');
    if (!live) return;
    live.textContent = '';
    window.setTimeout(() => { live.textContent = message; }, 40);
  };

  /* ---------- 1. Nagłówek + postęp ---------- */
  const head = document.getElementById('site-head');
  const progressBar = document.querySelector('.scroll-progress span');
  let scrollTicking = false;

  /* Menu mobilne (telefony ≤ 700 px) */
  const nav = document.getElementById('site-nav');
  const navToggle = document.querySelector('[data-nav-toggle]');
  const navToggleLabel = navToggle ? navToggle.querySelector('.nav-toggle__label') : null;
  const compactNav = window.matchMedia('(max-width: 700px)');
  const inertTargets = Array.from(document.querySelectorAll('#main, .site-footer, .skip-link'));
  let navOpen = false;

  const setScrolledState = () => {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    if (head) head.classList.toggle('is-stuck', y > 44 || navOpen);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };

  const setNavOpen = (open, { returnFocus = false, focusFirst = false } = {}) => {
    if (!nav || !navToggle) return;
    navOpen = Boolean(open) && compactNav.matches;
    nav.classList.toggle('is-open', navOpen);
    navToggle.setAttribute('aria-expanded', String(navOpen));
    if (navToggleLabel) navToggleLabel.textContent = navOpen ? 'Zamknij' : 'Menu';
    document.documentElement.classList.toggle('nav-open', navOpen);
    inertTargets.forEach((el) => {
      if (navOpen) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
    setScrolledState();
    if (returnFocus) navToggle.focus();
    if (navOpen && focusFirst) {
      const firstLink = nav.querySelector('a.is-active[href^="#"]') || nav.querySelector('a[href^="#"]');
      if (firstLink) firstLink.focus({ preventScroll: true });
    }
  };

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => setNavOpen(!navOpen, { focusFirst: !navOpen }));
    nav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => setNavOpen(false));
    });
    document.querySelectorAll('.site-head .brand').forEach((brandLink) => {
      brandLink.addEventListener('click', () => setNavOpen(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navOpen) setNavOpen(false, { returnFocus: true });
    });
    document.addEventListener('click', (event) => {
      if (navOpen && !event.target.closest('.site-head')) setNavOpen(false);
    });
    const onNavBreakpointChange = () => {
      if (!compactNav.matches) setNavOpen(false);
    };
    if (typeof compactNav.addEventListener === 'function') compactNav.addEventListener('change', onNavBreakpointChange);
    else if (typeof compactNav.addListener === 'function') compactNav.addListener(onNavBreakpointChange);
  }

  const updateScrollUI = setScrolledState;

  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollUI();
      scrollTicking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollUI();

  /* Aktywny link w nawigacji */
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const trackedSections = Array.from(
    document.querySelectorAll('#start, #idea, #program, #kontrast, #puls, #manifest')
  );
  const setActiveNav = (hash) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === hash;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window && trackedSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const hash = `#${entry.target.id}`;
        setActiveNav(navLinks.some((link) => link.getAttribute('href') === hash) ? hash : null);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- 2. Reveal ---------- */
  const revealElements = document.querySelectorAll('.reveal, .duet-wrap, .spectrum__row');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible', 'in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible', 'in-view'));
  }

  /* Delikatny połysk na kartach utworów (tylko mysz) */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.piece').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x}%`);
        card.style.setProperty('--my', `${y}%`);
      });
    });
  }

  /* ---------- 3. Druk ---------- */
  document.querySelectorAll('[data-print]').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });

  /* ---------- 4. Puls ---------- */
  const pulseButtons = document.querySelectorAll('[data-pulse]');
  if (!pulseButtons.length) return;

  const AudioCtor = window.AudioContext || window.webkitAudioContext;

  if (!AudioCtor) {
    pulseButtons.forEach((button) => {
      button.disabled = true;
      button.setAttribute('aria-label', 'Dźwięk niedostępny w tej przeglądarce');
      const label = button.querySelector('.pulse-btn__label');
      if (label) label.textContent = 'Brak dźwięku';
    });
    announce('Twoja przeglądarka nie obsługuje dźwięku generowanego w czasie rzeczywistym.');
    return;
  }

  let audioCtx = null;
  let masterGain = null;

  const ensureAudio = () => {
    if (!audioCtx) {
      audioCtx = new AudioCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.52;
      if (typeof audioCtx.createDynamicsCompressor === 'function') {
        const compressor = audioCtx.createDynamicsCompressor();
        masterGain.connect(compressor);
        compressor.connect(audioCtx.destination);
      } else {
        masterGain.connect(audioCtx.destination);
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  };

  /* Pojedynczy, miękki dźwięk szarpniętej struny (synteza addytywna + obwiednia). */
  const pluck = (frequency, when, level, duration, bright) => {
    const oscMain = audioCtx.createOscillator();
    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(frequency, when);

    const oscHarm = audioCtx.createOscillator();
    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(frequency * 2.002, when);

    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.value = bright ? 0.18 : 0.09;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(bright ? 3300 : 1320, when);
    filter.Q.value = 0.6;

    const envelope = audioCtx.createGain();
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), when + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    oscMain.connect(filter);
    oscHarm.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(envelope);
    envelope.connect(masterGain);

    oscMain.start(when);
    oscHarm.start(when);
    oscMain.stop(when + duration + 0.06);
    oscHarm.stop(when + duration + 0.06);
  };

  const chopinFreqs = [220.0, 329.63, 440.0, 329.63, 261.63, 329.63, 440.0, 329.63];

  const CONFIG = {
    handel: {
      name: 'Sarabanda',
      genitive: 'Sarabandy',
      stepDuration: 60 / 64,
      bright: false,
      flash: 430,
      pattern: [
        { f: 146.83, g: 0.13, d: 1.9 },  // D3
        { f: 174.61, g: 0.074, d: 1.6 }, // F3
        { f: 220.0, g: 0.068, d: 1.6 }   // A3
      ]
    },
    chopin: {
      name: 'XVI Etiuda',
      genitive: 'Etiudy',
      stepDuration: 60 / 132 / 4,
      bright: true,
      flash: 96,
      pattern: chopinFreqs.concat(chopinFreqs).map((f, index) => ({
        f,
        g: index % 4 === 0 ? 0.08 : 0.05,
        d: 0.3
      }))
    }
  };

  let activePlayer = null;

  class PulsePlayer {
    constructor(id) {
      this.id = id;
      this.config = CONFIG[id];
      this.card = document.querySelector(`.pulse-card[data-player="${id}"]`);
      this.button = document.querySelector(`[data-pulse="${id}"]`);
      this.label = this.button ? this.button.querySelector('.pulse-btn__label') : null;
      this.nodes = this.card
        ? Array.from(this.card.querySelectorAll(id === 'handel' ? '.pulse-beats span' : '.pulse-step'))
        : [];
      this.playing = false;
      this.timer = null;
      this.nextTime = 0;
      this.step = 0;
      this.runId = 0;

      if (this.button) {
        this.button.addEventListener('click', () => {
          if (this.playing) this.stop();
          else startPlayer(this);
        });
      }
    }

    start() {
      const ctx = ensureAudio();
      this.playing = true;
      this.runId += 1;
      this.step = 0;
      this.nextTime = ctx.currentTime + 0.08;

      this.card.classList.add('is-playing');
      this.button.setAttribute('aria-pressed', 'true');
      this.button.setAttribute('aria-label', `Zatrzymaj puls ${this.config.genitive}`);
      if (this.label) this.label.textContent = 'Zatrzymaj';
      announce(`Odtwarzanie: ${this.config.name}.`);

      this.schedule();
      this.timer = window.setInterval(() => this.schedule(), 25);
    }

    schedule() {
      if (!this.playing || !audioCtx) return;
      const horizon = audioCtx.currentTime + 0.12;
      const run = this.runId;
      let guard = 0;

      while (this.nextTime < horizon && guard < 64) {
        const index = this.step % this.config.pattern.length;
        const note = this.config.pattern[index];
        const when = this.nextTime;
        pluck(note.f, when, note.g, note.d, this.config.bright);

        const node = this.nodes[this.step % this.nodes.length];
        if (node) {
          const delay = Math.max(0, (when - audioCtx.currentTime) * 1000);
          window.setTimeout(() => {
            if (!this.playing || this.runId !== run) return;
            node.classList.add('is-on');
            window.setTimeout(() => {
              if (this.runId !== run) return;
              node.classList.remove('is-on');
            }, this.config.flash);
          }, delay);
        }

        this.step += 1;
        this.nextTime += this.config.stepDuration;
        guard += 1;
      }
    }

    stop(silent = false) {
      if (!this.playing && !this.timer) return;
      this.playing = false;
      this.runId += 1;
      if (this.timer) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
      this.nodes.forEach((node) => node.classList.remove('is-on'));
      if (this.card) this.card.classList.remove('is-playing');
      if (this.button) {
        this.button.setAttribute('aria-pressed', 'false');
        this.button.setAttribute('aria-label', `Włącz puls ${this.config.genitive}`);
      }
      if (this.label) this.label.textContent = 'Włącz puls';
      if (activePlayer === this) activePlayer = null;
      if (!silent) announce(`Zatrzymano: ${this.config.name}.`);
    }
  }

  const players = {
    handel: new PulsePlayer('handel'),
    chopin: new PulsePlayer('chopin')
  };

  function startPlayer(player) {
    if (activePlayer && activePlayer !== player) activePlayer.stop(true);
    try {
      player.start();
      activePlayer = player;
    } catch (error) {
      player.stop(true);
      if (player.label) player.label.textContent = 'Brak dźwięku';
      announce('Nie udało się uruchomić dźwięku w tej przeglądarce.');
    }
  }

  const stopActive = () => {
    if (activePlayer) activePlayer.stop(true);
  };

  window.addEventListener('beforeprint', stopActive);
  window.addEventListener('pagehide', stopActive);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopActive();
  });

  /* Zatrzymanie dźwięku, gdy karta z odtwarzaczem zniknie z widoku. */
  if ('IntersectionObserver' in window) {
    const audioVisibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && activePlayer && activePlayer.card === entry.target) {
          activePlayer.stop(true);
        }
      });
    }, { threshold: 0 });

    Object.values(players).forEach((player) => {
      if (player.card) audioVisibilityObserver.observe(player.card);
    });
  }
})();
