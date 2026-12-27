/*
 * InsightFlux Analytics - Colourful Christmas & New Year 2027 Movie Experience
 * GSAP + ScrollTrigger + Lenis + Canvas Snowfall & Fireworks + SVG Character Storytelling
 * No emojis. No Christmas lights. Preserves all business content & navigation.
 */

(function () {
  const path = (window.location.pathname || '').toLowerCase();
  if (
    path.endsWith('/manage.html') ||
    path.endsWith('/admin.html') ||
    path.endsWith('/admin_legacy.html') ||
    path.endsWith('/workspace.html') ||
    path.endsWith('/workspace_legacy.html') ||
    path.endsWith('/client.html') ||
    path.endsWith('/student.html') ||
    path.endsWith('/trainer.html')
  ) {
    return;
  }

  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  /* Fix Navbar Same-Page Hash Navigation & Mobile Drawer */
  function fixNavbarNavigation(lenis) {
    const currentFile = window.location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.nav-link, .dropdown-menu a, .footer-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href) return;

        // Handle same-page hash links like "#services" or "index.html#services"
        const hashIdx = href.indexOf('#');
        if (hashIdx !== -1) {
          const targetPage = href.slice(0, hashIdx) || currentFile;
          const targetHash = href.slice(hashIdx);
          const isSamePage =
            targetPage === currentFile ||
            (currentFile === '' && targetPage === 'index.html') ||
            (currentFile === 'index.html' && targetPage === '');

          if (isSamePage && targetHash.length > 1) {
            const targetEl = document.querySelector(targetHash);
            if (targetEl) {
              e.preventDefault();
              // Close mobile menu if open
              const hamburger = document.querySelector('.hamburger');
              const navMenu = document.querySelector('.nav-menu');
              const navOverlay = document.querySelector('.nav-overlay');
              if (hamburger) hamburger.classList.remove('active');
              if (navMenu) navMenu.classList.remove('active');
              if (navOverlay) navOverlay.classList.remove('active');
              document.body.style.overflow = 'auto';

              if (lenis) {
                lenis.scrollTo(targetEl, { offset: -75 });
              } else {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }
          }
        }
      });
    });
  }

  function splitTextIntoWords(el) {
    if (!el || el.dataset.splitDone === 'true') return [];
    el.dataset.splitDone = 'true';
    const wordInners = [];

    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (!text || !text.trim()) return;
        const frag = document.createDocumentFragment();
        const tokens = text.split(/(\s+)/);
        tokens.forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(token));
          } else {
            const mask = document.createElement('span');
            mask.className = 'split-word-mask';
            const inner = document.createElement('span');
            inner.className = 'split-word-inner';
            inner.textContent = token;
            mask.appendChild(inner);
            frag.appendChild(mask);
            wordInners.push(inner);
          }
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
        const cs = window.getComputedStyle(node);
        const inlineStyle = (node.getAttribute('style') || '').toLowerCase();
        const isGradientClip =
          inlineStyle.includes('text-fill-color') ||
          inlineStyle.includes('background-clip') ||
          cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)' ||
          cs.webkitTextFillColor === 'transparent' ||
          node.classList.contains('hero-title-gradient') ||
          node.classList.contains('gradient-text') ||
          node.classList.contains('cursive-accent');

        if (isGradientClip) {
          const mask = document.createElement('span');
          mask.className = 'split-word-mask';
          const inner = document.createElement('span');
          inner.className = 'split-word-inner';
          node.parentNode.replaceChild(mask, node);
          inner.appendChild(node);
          mask.appendChild(inner);
          wordInners.push(inner);
        } else {
          Array.from(node.childNodes).forEach(processNode);
        }
      }
    }

    Array.from(el.childNodes).forEach(processNode);
    return wordInners;
  }

  function animateStatCounters(gsap) {
    document.querySelectorAll('.hero-stats-strip .stat-number').forEach((el) => {
      const raw = (el.textContent || '').trim();
      const match = raw.match(/^(\d+)(\+|%)?$/);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2] || '';
      const counter = { val: 0 };

      gsap.to(counter, {
        val: target,
        duration: 1.3,
        delay: 0.35,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = Math.round(counter.val) + suffix;
        }
      });
    });
  }

  /* Continuous Multi-Layer Snowfall */
  function startSnowfall() {
    if (reducedMotion || document.getElementById('festive-snow-canvas')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'festive-snow-canvas';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const getCount = (width) => (width >= 1024 ? 75 : width >= 768 ? 40 : 22);
    let flakes = [];

    function initFlakes() {
      flakes = Array.from({ length: getCount(w) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 3.2,
        vy: 0.6 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.4,
        sway: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.5,
        icy: Math.random() > 0.55
      }));
    }
    initFlakes();

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      initFlakes();
    });

    let t = 0;
    function loop() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        t += 0.015;
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.vy;
          f.x += f.vx + Math.sin(t + f.phase) * f.sway;
          if (f.y > h + 10) {
            f.y = -10;
            f.x = Math.random() * w;
          }
          if (f.x > w + 10) f.x = -10;
          if (f.x < -10) f.x = w + 10;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = f.icy
            ? `rgba(56, 189, 248, ${f.alpha * 0.55})`
            : `rgba(255, 255, 255, ${f.alpha})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* SVG Builders (Zero Emojis, Colourful Vector Art) */
  function buildCloudSvg(width, color) {
    return `<svg width="${width}" viewBox="0 0 180 70" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M36 58H146C160 58 170 48 170 36C170 25 161 16 149 16C145 7 135 2 124 2C111 2 100 10 96 21C91 17 84 15 76 15C60 15 47 26 45 41C31 42 20 50 20 58H36Z" fill="${color}"/>
    </svg>`;
  }

  function buildSnowTreeSvg(h, shade) {
    return `<svg height="${h}" viewBox="0 0 110 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="47" y="114" width="16" height="22" rx="3" fill="#92400E"/>
      <polygon points="55,14 24,58 86,58" fill="${shade}"/>
      <polygon points="55,40 16,90 94,90" fill="#059669"/>
      <polygon points="55,66 8,118 102,118" fill="#10B981"/>
      <path d="M55 14 L38 38 C46 42, 64 42, 72 38 Z" fill="#FFFFFF"/>
      <path d="M55 40 L31 68 C43 72, 67 72, 79 68 Z" fill="#FFFFFF" fill-opacity="0.92"/>
      <path d="M55 66 L24 96 C40 102, 70 102, 86 96 Z" fill="#FFFFFF" fill-opacity="0.88"/>
      <polygon points="55,4 58,12 67,12 60,17 62,25 55,20 48,25 50,17 43,12 52,12" fill="#F59E0B"/>
    </svg>`;
  }

  function buildSantaSvg() {
    return `<svg viewBox="0 0 120 130" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Colourful Gift Bag -->
      <ellipse cx="26" cy="78" rx="18" ry="22" fill="#6C38FF"/>
      <path d="M18 60 L34 60 L30 52 L22 52 Z" fill="#F59E0B"/>
      <rect x="16" y="70" width="8" height="8" rx="2" fill="#FBBF24"/>
      <rect x="28" y="76" width="8" height="8" rx="2" fill="#10B981"/>
      <!-- Boots -->
      <rect x="46" y="108" width="12" height="14" rx="4" fill="#1E293B"/>
      <rect x="66" y="108" width="12" height="14" rx="4" fill="#1E293B"/>
      <!-- Red Coat -->
      <path d="M40 62 C40 50, 84 50, 84 62 L88 106 L36 106 Z" fill="#DC2626"/>
      <rect x="36" y="100" width="52" height="8" rx="4" fill="#FFFFFF"/>
      <!-- Belt -->
      <rect x="38" y="80" width="48" height="7" fill="#1E293B"/>
      <rect x="56" y="78" width="12" height="11" rx="2" stroke="#FBBF24" stroke-width="2.5" fill="#F59E0B"/>
      <!-- Waving Arm -->
      <g class="santa-wave-arm" style="transform-origin: 82px 62px;">
        <path d="M80 60 L102 42" stroke="#DC2626" stroke-width="11" stroke-linecap="round"/>
        <circle cx="104" cy="40" r="6" fill="#FFFFFF"/>
      </g>
      <!-- Head & Beard -->
      <circle cx="62" cy="40" r="14" fill="#FDBA74"/>
      <path d="M46 42 C46 64, 78 64, 78 42 C72 48, 52 48, 46 42 Z" fill="#FFFFFF"/>
      <circle cx="57" cy="36" r="2" fill="#0F172A"/>
      <circle cx="67" cy="36" r="2" fill="#0F172A"/>
      <circle cx="62" cy="40" r="3" fill="#EF4444"/>
      <!-- Santa Hat -->
      <path d="M46 31 C50 14, 74 12, 82 28 Z" fill="#DC2626"/>
      <rect x="44" y="27" width="36" height="7" rx="3.5" fill="#FFFFFF"/>
      <circle cx="84" cy="27" r="5" fill="#FFFFFF"/>
    </svg>`;
  }

  function buildPresentsSvg() {
    return `<svg viewBox="0 0 160 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="34" width="38" height="36" rx="5" fill="#DC2626"/>
      <rect x="26" y="34" width="6" height="36" fill="#FBBF24"/>
      <rect x="10" y="48" width="38" height="6" fill="#FBBF24"/>
      <rect x="56" y="22" width="44" height="48" rx="6" fill="#059669"/>
      <rect x="74" y="22" width="8" height="48" fill="#FFFFFF"/>
      <rect x="56" y="40" width="44" height="7" fill="#FFFFFF"/>
      <rect x="108" y="38" width="34" height="32" rx="5" fill="#6C38FF"/>
      <rect x="122" y="38" width="6" height="32" fill="#F97316"/>
      <rect x="108" y="50" width="34" height="6" fill="#F97316"/>
    </svg>`;
  }

  function buildPenguinsSvg() {
    return `<svg viewBox="0 0 120 82" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Penguin 1 -->
      <g class="penguin-bob">
        <ellipse cx="32" cy="50" rx="18" ry="24" fill="#1E293B"/>
        <ellipse cx="32" cy="54" rx="12" ry="17" fill="#FFFFFF"/>
        <circle cx="27" cy="36" r="2.2" fill="#FFFFFF"/>
        <circle cx="37" cy="36" r="2.2" fill="#FFFFFF"/>
        <polygon points="32,39 28,44 36,44" fill="#F97316"/>
        <rect x="18" y="46" width="28" height="6" rx="3" fill="#DC2626"/>
      </g>
      <!-- Penguin 2 -->
      <g class="penguin-bob" style="animation-delay:0.5s">
        <ellipse cx="82" cy="54" rx="15" ry="20" fill="#1E293B"/>
        <ellipse cx="82" cy="57" rx="10" ry="14" fill="#FFFFFF"/>
        <circle cx="78" cy="42" r="2" fill="#FFFFFF"/>
        <circle cx="86" cy="42" r="2" fill="#FFFFFF"/>
        <polygon points="82,45 78,49 86,49" fill="#F59E0B"/>
        <rect x="70" y="50" width="24" height="5" rx="2.5" fill="#38BDF8"/>
      </g>
    </svg>`;
  }

  function buildSleighAndReindeerSvg() {
    return `<svg viewBox="0 0 400 130" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Reins -->
      <path d="M130 72 Q190 60 250 72" stroke="#FBBF24" stroke-width="2" stroke-dasharray="4 4"/>
      <!-- Sleigh -->
      <path d="M35 88 L135 88 C148 88 156 76 150 64 L132 64 L126 78 L58 78 L46 56 L28 56 Z" fill="#DC2626"/>
      <path d="M22 102 C50 108 126 108 156 96" stroke="#FBBF24" stroke-width="4" stroke-linecap="round"/>
      <!-- Santa in Sleigh -->
      <circle cx="72" cy="46" r="10" fill="#FDBA74"/>
      <path d="M60 40 C64 26 82 26 84 40 Z" fill="#DC2626"/>
      <rect x="58" y="38" width="28" height="5" rx="2.5" fill="#FFFFFF"/>
      <rect x="88" y="52" width="22" height="22" rx="4" fill="#6C38FF"/>
      <rect x="104" y="48" width="18" height="24" rx="4" fill="#059669"/>
      <!-- Reindeer 1 -->
      <g class="reindeer-leap">
        <ellipse cx="255" cy="70" rx="22" ry="12" fill="#B45309"/>
        <circle cx="278" cy="54" r="9" fill="#B45309"/>
        <circle cx="286" cy="54" r="3.5" fill="#EF4444"/>
        <path d="M276 45 L270 30 M276 38 L282 32 M280 45 L286 30" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M240 78 L228 96 M268 78 L282 94" stroke="#92400E" stroke-width="4" stroke-linecap="round"/>
      </g>
      <!-- Reindeer 2 -->
      <g class="reindeer-leap">
        <ellipse cx="340" cy="64" rx="22" ry="12" fill="#D97706"/>
        <circle cx="363" cy="48" r="9" fill="#D97706"/>
        <circle cx="371" cy="48" r="3.5" fill="#EF4444"/>
        <path d="M361 39 L355 24 M361 32 L367 26 M365 39 L371 24" stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M325 72 L314 90 M353 72 L366 88" stroke="#B45309" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  function buildGiftSvg(color, ribbon) {
    return `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="14" width="36" height="28" rx="5" fill="${color}"/>
      <rect x="21" y="14" width="6" height="28" fill="${ribbon}"/>
      <rect x="6" y="25" width="36" height="6" fill="${ribbon}"/>
      <circle cx="19" cy="11" r="4" stroke="${ribbon}" stroke-width="2.5"/>
      <circle cx="29" cy="11" r="4" stroke="${ribbon}" stroke-width="2.5"/>
    </svg>`;
  }

  function buildChristmasVillageSvg() {
    return `<svg viewBox="0 0 1200 180" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 150 Q300 120 600 148 T1200 142 L1200 180 L0 180 Z" fill="#FFFFFF"/>
      <!-- Cottage 1 -->
      <rect x="110" y="96" width="84" height="58" rx="4" fill="#DC2626"/>
      <polygon points="100,98 152,58 204,98" fill="#FFFFFF"/>
      <rect x="142" y="122" width="18" height="32" rx="3" fill="#F59E0B"/>
      <rect x="120" y="110" width="14" height="14" rx="2" fill="#FEF08A"/>
      <rect x="170" y="110" width="14" height="14" rx="2" fill="#FEF08A"/>
      <!-- Cottage 2 -->
      <rect x="340" y="88" width="96" height="66" rx="4" fill="#6C38FF"/>
      <polygon points="330,90 388,46 446,90" fill="#FFFFFF"/>
      <rect x="378" y="120" width="20" height="34" rx="3" fill="#FBBF24"/>
      <rect x="352" y="106" width="16" height="16" rx="2" fill="#BAE6FD"/>
      <rect x="408" y="106" width="16" height="16" rx="2" fill="#BAE6FD"/>
      <!-- Cottage 3 -->
      <rect x="660" y="94" width="90" height="60" rx="4" fill="#059669"/>
      <polygon points="650,96 705,54 760,96" fill="#FFFFFF"/>
      <rect x="696" y="122" width="18" height="32" rx="3" fill="#F97316"/>
      <rect x="672" y="108" width="15" height="15" rx="2" fill="#FEF08A"/>
      <rect x="724" y="108" width="15" height="15" rx="2" fill="#FEF08A"/>
      <!-- Cottage 4 -->
      <rect x="930" y="92" width="88" height="62" rx="4" fill="#F97316"/>
      <polygon points="920,94 974,52 1028,94" fill="#FFFFFF"/>
      <rect x="965" y="122" width="18" height="32" rx="3" fill="#6C38FF"/>
      <rect x="942" y="108" width="14" height="14" rx="2" fill="#FFFFFF"/>
      <rect x="992" y="108" width="14" height="14" rx="2" fill="#FFFFFF"/>
      <!-- Village Pines -->
      <polygon points="260,64 234,148 286,148" fill="#059669"/>
      <polygon points="540,56 510,148 570,148" fill="#10B981"/>
      <polygon points="840,62 814,148 866,148" fill="#059669"/>
      <polygon points="1090,66 1066,148 1114,148" fill="#10B981"/>
    </svg>`;
  }

  /* Chapter 1 & 2: Hero Clouds + Interactive Christmas Stage */
  function buildHeroChristmasScene(gsap) {
    const hero = document.querySelector('.hero-welcome-section');
    const heroContainer = document.querySelector('.hero-welcome-container');
    if (!hero || !heroContainer) return;

    // Animated Winter Clouds
    const cloudsLayer = document.createElement('div');
    cloudsLayer.className = 'festive-clouds-layer';
    cloudsLayer.setAttribute('aria-hidden', 'true');
    cloudsLayer.innerHTML = `
      <div class="festive-cloud" style="top: 16px; left: 6%;">${buildCloudSvg(130, '#E0F2FE')}</div>
      <div class="festive-cloud" style="top: 42px; left: 48%;">${buildCloudSvg(160, '#F3E8FF')}</div>
      <div class="festive-cloud" style="top: 20px; right: 8%;">${buildCloudSvg(140, '#E0F2FE')}</div>
    `;
    hero.insertBefore(cloudsLayer, hero.firstChild);

    if (gsap && !reducedMotion) {
      gsap.to(cloudsLayer.querySelectorAll('.festive-cloud'), {
        x: 35,
        duration: 6,
        stagger: 1.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    // Illustrated Christmas Stage (Santa Walking, Waving, Presents, Trees, Penguins)
    const stage = document.createElement('div');
    stage.className = 'festive-hero-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = `
      <svg class="festive-snow-hill" viewBox="0 0 1280 50" preserveAspectRatio="none">
        <path d="M0 24 Q320 0 640 24 T1280 18 L1280 50 L0 50 Z" fill="#FFFFFF"/>
      </svg>
      <div class="festive-santa-actor">${buildSantaSvg()}</div>
      <div class="festive-presents-cluster">${buildPresentsSvg()}</div>
      <div class="festive-penguins-pair">${buildPenguinsSvg()}</div>
      <div class="festive-hero-trees">
        ${buildSnowTreeSvg(96, '#047857')}
        ${buildSnowTreeSvg(124, '#059669')}
      </div>
    `;

    heroContainer.appendChild(stage);

    if (gsap && !reducedMotion) {
      const santa = stage.querySelector('.festive-santa-actor');
      const waveArm = stage.querySelector('.santa-wave-arm');
      const presents = stage.querySelector('.festive-presents-cluster');
      const penguins = stage.querySelectorAll('.penguin-bob');

      // Chapter 1: Santa walks into the scene
      gsap.to(santa, {
        x: window.innerWidth < 768 ? 145 : 260,
        duration: 2.2,
        ease: 'power2.out'
      });

      // Santa waves at visitors
      gsap.to(waveArm, {
        rotation: 22,
        duration: 0.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      // Chapter 2: Presents bounce when discovered
      gsap.from(presents, {
        scale: 0.85,
        y: 12,
        duration: 1.0,
        delay: 1.2,
        ease: 'back.out(1.7)'
      });

      // Penguins bob
      gsap.to(penguins, {
        y: -5,
        duration: 0.9,
        stagger: 0.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }
  }

  /* Chapters 3-5: Scroll-Driven Sleigh Flight & Falling Presents */
  function buildScrollStorySky(gsap) {
    if (reducedMotion) return;
    if (!document.querySelector('#services') || !document.querySelector('#tech-stack')) return;

    const sky = document.createElement('div');
    sky.className = 'festive-sky-stage';
    sky.setAttribute('aria-hidden', 'true');

    const sleigh = document.createElement('div');
    sleigh.className = 'festive-sleigh-group';
    sleigh.innerHTML = buildSleighAndReindeerSvg();
    sky.appendChild(sleigh);

    const giftConfigs = [
      { left: '14%', color: '#DC2626', ribbon: '#FBBF24' },
      { left: '34%', color: '#059669', ribbon: '#FFFFFF' },
      { left: '58%', color: '#6C38FF', ribbon: '#F97316' },
      { left: '78%', color: '#F59E0B', ribbon: '#DC2626' },
      { left: '90%', color: '#38BDF8', ribbon: '#FFFFFF' }
    ];

    const gifts = giftConfigs.map((g) => {
      const el = document.createElement('div');
      el.className = 'festive-falling-gift';
      el.style.left = g.left;
      el.innerHTML = buildGiftSvg(g.color, g.ribbon);
      sky.appendChild(el);
      return el;
    });

    document.body.appendChild(sky);

    // Chapter 4: Sleigh flies across the screen on scroll
    gsap.fromTo(
      sleigh,
      { x: 0, y: 20, opacity: 0 },
      {
        x: window.innerWidth + 520,
        y: -50,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#services',
          endTrigger: '#tech-stack',
          start: 'top 80%',
          end: 'bottom 20%',
          scrub: 1
        }
      }
    );

    // Chapter 5: Gifts fall from sky during Portfolio & Clients scroll
    gifts.forEach((gift, idx) => {
      gsap.fromTo(
        gift,
        { y: 0, rotation: -15, opacity: 0 },
        {
          y: window.innerHeight + 120,
          rotation: idx % 2 === 0 ? 25 : -25,
          opacity: 0.95,
          ease: 'none',
          scrollTrigger: {
            trigger: '#portfolio',
            endTrigger: '#clients',
            start: `top ${90 - idx * 6}%`,
            end: 'bottom 10%',
            scrub: 1.2
          }
        }
      );
    });
  }

  /* Chapters 6 & 7: Christmas Village + New Year 2027 Grand Finale (Fireworks, Confetti, Balloons, Calendar) */
  function buildVillageAndNewYearFinale(gsap) {
    const footer = document.querySelector('footer.footer');
    if (!footer) return;

    // Chapter 6: Christmas Village Band
    const village = document.createElement('section');
    village.className = 'festive-village-band';
    village.innerHTML = `
      <div class="festive-village-caption">
        <span class="festive-village-eyebrow">Season of Innovation</span>
        <h3 class="festive-village-title">From Holiday Cheer to Limitless Digital Scale</h3>
      </div>
      <div class="festive-village-svg-wrap" aria-hidden="true">${buildChristmasVillageSvg()}</div>
    `;
    footer.parentNode.insertBefore(village, footer);

    // Chapter 7: Realistic Real-World New Year 2027 Finale
    const finale = document.createElement('section');
    finale.className = 'new-year-finale';
    finale.id = 'new-year-2027-finale';
    finale.innerHTML = `
      <div class="ny-spotlight-beam" style="left: 14%; transform: rotate(-18deg);"></div>
      <div class="ny-spotlight-beam" style="right: 14%; transform: rotate(18deg);"></div>
      <canvas id="festive-fireworks-canvas"></canvas>
      <canvas id="festive-confetti-canvas"></canvas>
      <div class="festive-balloons-layer" aria-hidden="true"></div>
      <div class="new-year-content">
        <div class="ny-calendar-card" id="ny-calendar-card">
          <div class="ny-calendar-header" id="ny-cal-month">DEC</div>
          <div class="ny-calendar-body">
            <div class="ny-calendar-day" id="ny-cal-day">31</div>
            <div class="ny-calendar-year" id="ny-cal-year">2026</div>
          </div>
        </div>
        <h2 class="ny-3d-heading">WELCOME 2027</h2>
        <p class="ny-sub-lines">
          A NEW YEAR.<br>
          A NEW VISION.<br>
          A NEW ERA OF INNOVATION.
        </p>
        <div class="ny-finale-actions">
          <a href="contact.html" class="ny-btn-primary">Launch Your 2027 Project &rarr;</a>
          <button type="button" class="ny-btn-secondary" id="ny-replay-fireworks">Launch Fireworks Show</button>
        </div>
      </div>
    `;
    footer.parentNode.insertBefore(finale, footer);

    // Sweeping Spotlights
    if (gsap && !reducedMotion) {
      const beams = finale.querySelectorAll('.ny-spotlight-beam');
      if (beams[0]) {
        gsap.to(beams[0], { rotation: 20, duration: 4.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }
      if (beams[1]) {
        gsap.to(beams[1], { rotation: -20, duration: 5.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }
    }

    // Animated Celebration Balloons
    const balloonsLayer = finale.querySelector('.festive-balloons-layer');
    const balloonColors = ['#DC2626', '#059669', '#F59E0B', '#38BDF8', '#6C38FF', '#F97316'];
    balloonColors.forEach((col, i) => {
      const b = document.createElement('div');
      b.className = 'festive-balloon';
      b.style.left = `${8 + i * 16}%`;
      b.innerHTML = `<svg viewBox="0 0 60 90" fill="none"><ellipse cx="30" cy="30" rx="22" ry="28" fill="${col}" fill-opacity="0.88"/><path d="M30 58 Q34 72 28 88" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="1.5"/></svg>`;
      balloonsLayer.appendChild(b);

      if (gsap && !reducedMotion) {
        gsap.to(b, {
          y: -520,
          x: i % 2 === 0 ? 18 : -18,
          duration: 6 + i * 0.7,
          repeat: -1,
          delay: i * 0.6,
          ease: 'sine.inOut'
        });
      }
    });

    // Realistic Physics Fireworks & 3D Metallic Confetti Engine
    const fwCanvas = finale.querySelector('#festive-fireworks-canvas');
    const fwCtx = fwCanvas.getContext('2d');
    const cfCanvas = finale.querySelector('#festive-confetti-canvas');
    const cfCtx = cfCanvas.getContext('2d');

    let fwW = (fwCanvas.width = cfCanvas.width = finale.offsetWidth);
    let fwH = (fwCanvas.height = cfCanvas.height = finale.offsetHeight);
    window.addEventListener('resize', () => {
      fwW = fwCanvas.width = cfCanvas.width = finale.offsetWidth;
      fwH = fwCanvas.height = cfCanvas.height = finale.offsetHeight;
    });

    const rockets = [];
    const sparks = [];
    const confetti = [];
    const palette = ['#DC2626', '#059669', '#F59E0B', '#FBBF24', '#FFFFFF', '#38BDF8', '#6C38FF', '#F97316'];

    function launchRocket(startX, targetY) {
      rockets.push({
        x: startX,
        y: fwH,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(8.5 + Math.random() * 3.5),
        targetY,
        color: palette[Math.floor(Math.random() * palette.length)],
        type: ['chrysanthemum', 'willow', 'ring'][Math.floor(Math.random() * 3)]
      });
    }

    function detonateShell(rx, ry, baseColor, type) {
      const count = type === 'willow' ? 68 : 54;
      const altColor = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (type === 'ring' ? 0 : (Math.random() - 0.5) * 0.14);
        const speed = type === 'ring' ? 4.6 : 1.4 + Math.random() * 5.2;
        sparks.push({
          x: rx,
          y: ry,
          px: rx,
          py: ry,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: type === 'willow' ? 0.965 : 0.955,
          gravity: type === 'willow' ? 0.1 : 0.065,
          alpha: 1,
          decay: type === 'willow' ? 0.008 + Math.random() * 0.006 : 0.013 + Math.random() * 0.01,
          color: type === 'willow' ? '#FBBF24' : i % 3 === 0 ? altColor : baseColor,
          strobe: Math.random() > 0.72,
          lineWidth: type === 'willow' ? 2.2 : 1.8
        });
      }
    }

    function spawnConfettiBurst(count = 75) {
      for (let i = 0; i < count; i++) {
        confetti.push({
          x: fwW * (0.15 + Math.random() * 0.7),
          y: fwH * (0.1 + Math.random() * 0.35),
          vx: (Math.random() - 0.5) * 7,
          vy: -3 - Math.random() * 5,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 4,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.08 + Math.random() * 0.12,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1
        });
      }
    }

    function triggerCelebrationShow() {
      if (reducedMotion) return;
      launchRocket(fwW * 0.22, fwH * 0.25);
      setTimeout(() => launchRocket(fwW * 0.78, fwH * 0.22), 260);
      setTimeout(() => launchRocket(fwW * 0.5, fwH * 0.18), 520);
      setTimeout(() => launchRocket(fwW * 0.36, fwH * 0.32), 850);
      setTimeout(() => launchRocket(fwW * 0.64, fwH * 0.28), 1150);
      spawnConfettiBurst(85);
    }

    let fwLoopRunning = false;
    function runFireworksLoop() {
      if (fwLoopRunning) return;
      fwLoopRunning = true;
      function frame() {
        // Motion trail fade for realistic pyrotechnic streaks
        fwCtx.globalCompositeOperation = 'destination-out';
        fwCtx.fillStyle = 'rgba(0, 0, 0, 0.18)';
        fwCtx.fillRect(0, 0, fwW, fwH);
        fwCtx.globalCompositeOperation = 'lighter';

        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.14;
          fwCtx.fillStyle = '#FDE68A';
          fwCtx.beginPath();
          fwCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
          fwCtx.fill();

          if (r.vy >= -1.2 || r.y <= r.targetY) {
            detonateShell(r.x, r.y, r.color, r.type);
            rockets.splice(i, 1);
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.px = s.x;
          s.py = s.y;
          s.vx *= s.drag;
          s.vy *= s.drag;
          s.vy += s.gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay;

          if (s.alpha <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          if (s.strobe && Math.random() > 0.6) continue;

          fwCtx.globalAlpha = s.alpha;
          fwCtx.strokeStyle = s.color;
          fwCtx.lineWidth = s.lineWidth;
          fwCtx.beginPath();
          fwCtx.moveTo(s.px, s.py);
          fwCtx.lineTo(s.x, s.y);
          fwCtx.stroke();
        }
        fwCtx.globalAlpha = 1;

        // Render 3D Tumbling Confetti
        cfCtx.clearRect(0, 0, fwW, fwH);
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          c.x += c.vx + Math.sin(c.tilt) * 0.6;
          c.y += c.vy;
          c.vy += 0.12;
          c.vx *= 0.99;
          c.tilt += c.tiltSpeed;
          c.alpha -= 0.0045;

          if (c.alpha <= 0 || c.y > fwH + 20) {
            confetti.splice(i, 1);
            continue;
          }

          cfCtx.save();
          cfCtx.globalAlpha = c.alpha;
          cfCtx.translate(c.x, c.y);
          cfCtx.rotate(c.tilt * 0.5);
          cfCtx.scale(1, Math.cos(c.tilt));
          cfCtx.fillStyle = c.color;
          cfCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          cfCtx.restore();
        }

        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    finale.querySelector('#ny-replay-fireworks').addEventListener('click', () => {
      runFireworksLoop();
      triggerCelebrationShow();
    });

    // Calendar Flip + Fireworks Trigger on Scroll
    const calMonth = finale.querySelector('#ny-cal-month');
    const calDay = finale.querySelector('#ny-cal-day');
    const calYear = finale.querySelector('#ny-cal-year');
    const calCard = finale.querySelector('#ny-calendar-card');

    if (gsap && !reducedMotion) {
      gsap.from(village.querySelector('.festive-village-svg-wrap'), {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: { trigger: village, start: 'top 85%', once: true }
      });

      window.ScrollTrigger.create({
        trigger: finale,
        start: 'top 75%',
        once: true,
        onEnter: () => {
          runFireworksLoop();
          triggerCelebrationShow();
          setInterval(() => {
            if (!document.hidden && finale.getBoundingClientRect().top < window.innerHeight) {
              launchRocket(fwW * (0.2 + Math.random() * 0.6), fwH * (0.18 + Math.random() * 0.22));
            }
          }, 2200);

          gsap.to(calCard, {
            rotationX: 90,
            duration: 0.35,
            ease: 'power2.in',
            onComplete: () => {
              calMonth.textContent = 'JAN';
              calMonth.classList.add('is-jan');
              calDay.textContent = '01';
              calYear.textContent = '2027';
              gsap.to(calCard, { rotationX: 0, duration: 0.45, ease: 'back.out(1.7)' });
            }
          });
        }
      });
    }
  }

  /* Cinematic Fireworks Boom Opening Splash */
  function playLogoBoomIntro(gsap) {
    if (reducedMotion || sessionStorage.getItem('insightflux_boom_played') === 'true') {
      window.__INSIGHTFLUX_INTRO_DONE = true;
      window.dispatchEvent(new CustomEvent('festiveIntroComplete'));
      return;
    }
    sessionStorage.setItem('insightflux_boom_played', 'true');
    window.__INSIGHTFLUX_INTRO_ACTIVE = true;

    const splash = document.createElement('div');
    splash.id = 'festive-intro-splash';
    splash.innerHTML = `
      <canvas id="festive-intro-canvas"></canvas>
      <div class="festive-intro-logo-card">
        <img src="assets/insightflux-christmas-header.png" alt="InsightFlux Analytics Christmas Logo">
      </div>
      <div class="festive-intro-tagline">Season’s Greetings &bull; Welcome 2027</div>
      <button type="button" class="festive-intro-skip">Enter Website &rarr;</button>
    `;
    document.body.appendChild(splash);

    const canvas = splash.querySelector('#festive-intro-canvas');
    const ctx = canvas.getContext('2d');
    const cw = (canvas.width = window.innerWidth);
    const ch = (canvas.height = window.innerHeight);

    const colors = ['#FBBF24', '#DC2626', '#059669', '#38BDF8', '#6C38FF', '#F97316', '#FFFFFF'];
    const rockets = [];
    const sparks = [];

    function launchIntroRocket(sx, ty, delayMs) {
      setTimeout(() => {
        if (!active) return;
        rockets.push({
          x: sx,
          y: ch,
          vx: (cw / 2 - sx) * 0.008,
          vy: -(9.5 + Math.random() * 2.5),
          targetY: ty,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }, delayMs);
    }

    function boomAt(bx, by, count = 64) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const spd = 2.2 + Math.random() * 7.2;
        sparks.push({
          x: bx,
          y: by,
          px: bx,
          py: by,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          drag: 0.955,
          gravity: 0.075,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.008,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    let active = true;
    function drawFireworks() {
      if (!active) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14;
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy >= -1 || r.y <= r.targetY) {
          boomAt(r.x, r.y, 70);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(drawFireworks);
    }
    requestAnimationFrame(drawFireworks);

    // Launch real firework booms: left, right, and center boom behind the logo
    launchIntroRocket(cw * 0.24, ch * 0.34, 40);
    launchIntroRocket(cw * 0.76, ch * 0.32, 180);
    setTimeout(() => {
      if (active) boomAt(cw / 2, ch * 0.46, 95);
    }, 360);

    const logoCard = splash.querySelector('.festive-intro-logo-card');
    const tagline = splash.querySelector('.festive-intro-tagline');

    let closed = false;
    const closeSplash = () => {
      if (closed) return;
      closed = true;
      active = false;
      gsap.to(splash, {
        opacity: 0,
        scale: 1.04,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => {
          splash.remove();
          window.__INSIGHTFLUX_INTRO_ACTIVE = false;
          window.__INSIGHTFLUX_INTRO_DONE = true;
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
          window.dispatchEvent(new CustomEvent('festiveIntroComplete'));
        }
      });
    };

    splash.querySelector('.festive-intro-skip').addEventListener('click', closeSplash);

    const tl = gsap.timeline();
    tl.fromTo(logoCard, { scale: 0.2, opacity: 0 }, { scale: 1.08, opacity: 1, duration: 0.65, delay: 0.3, ease: 'back.out(1.8)' })
      .to(logoCard, { scale: 1, duration: 0.25, ease: 'power2.out' })
      .fromTo(tagline, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, '-=0.15')
      .to({}, { duration: 1.15 })
      .add(closeSplash);
  }

  function initLenis(gsap, ScrollTrigger) {
    if (typeof window.Lenis === 'undefined') return null;

    document.querySelectorAll('.modal-overlay, .consulting-entry-overlay, .nav-menu, #insight-ai-panel').forEach((el) => {
      el.setAttribute('data-lenis-prevent', '');
    });

    const lenis = new window.Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.4
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
  }

  function initAll() {
    if (reducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom').forEach((el) => {
        el.classList.add('active');
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      fixNavbarNavigation(null);
      return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('gsap-ready');

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom').forEach((el) => {
      el.classList.add('active');
    });

    const lenis = initLenis(gsap, ScrollTrigger);
    fixNavbarNavigation(lenis);

    // Scroll Progress Bar
    const progressBar = document.createElement('div');
    progressBar.className = 'festive-scroll-progress';
    document.body.appendChild(progressBar);
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.15 }
    });

    // Build Christmas & New Year 2027 Movie
    playLogoBoomIntro(gsap);
    startSnowfall();
    buildHeroChristmasScene(gsap);
    buildScrollStorySky(gsap);
    buildVillageAndNewYearFinale(gsap);

    // Mobile Header Flying Santa Vehicle with Gifts
    (function mountMobileHeaderSanta() {
      const headerContainer = document.querySelector('#site-header .header-container');
      if (!headerContainer || headerContainer.querySelector('.mobile-header-santa-track')) return;

      const track = document.createElement('div');
      track.className = 'mobile-header-santa-track';
      track.setAttribute('aria-hidden', 'true');
      track.innerHTML = `<div class="mobile-header-santa-sleigh">${buildSleighAndReindeerSvg()}</div>`;
      headerContainer.style.position = 'relative';
      headerContainer.appendChild(track);

      const sleighEl = track.querySelector('.mobile-header-santa-sleigh');
      gsap.fromTo(
        sleighEl,
        { x: 0, y: 2 },
        {
          x: 420,
          y: -3,
          duration: 5.5,
          repeat: -1,
          ease: 'none'
        }
      );
      gsap.to(sleighEl, {
        rotation: 2.5,
        duration: 0.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    })();

    // Hero Split-Text & Stats
    const mainHeading = document.getElementById('main-heading') || document.querySelector('.page-hero-title');
    if (mainHeading) {
      const words = splitTextIntoWords(mainHeading);
      if (words.length) {
        gsap.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.036, ease: 'power4.out' }
        );
      }
    }
    animateStatCounters(gsap);

    // Staggered Grids (Services, Projects, Tech Stack, etc.)
    [
      '.hero-features-grid .hero-feature-card',
      '.why-grid .why-card',
      '#services .service-card',
      '.pricing-grid .pricing-card',
      '.portfolio-grid .portfolio-card',
      '.industries-grid .industry-card',
      '.tech-stack-grid .tech-card',
      '.workflow-steps .workflow-step',
      '.faq-list .faq-item',
      '.benefit-card'
    ].forEach((selector) => {
      const items = gsap.utils.toArray(selector);
      if (!items.length) return;
      const belowFold = items.filter((el) => el.getBoundingClientRect().top >= window.innerHeight * 0.95);
      if (!belowFold.length) return;

      gsap.set(belowFold, { y: 20, opacity: 0 });
      ScrollTrigger.batch(belowFold, {
        start: 'top 94%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          });
        },
        onEnterBack: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.4,
            clearProps: 'transform,opacity'
          });
        }
      });
    });

    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    });
  }

  async function boot() {
    if (reducedMotion) {
      initAll();
      return;
    }
    try {
      await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js');
      await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js');
      await loadScript('https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js').catch(() => {});
      initAll();
    } catch (err) {
      console.warn('GSAP load error:', err);
      initAll();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
