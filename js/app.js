


(function () {
  'use strict';

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const TARGET_EMAIL = 'harshitv067@gmail.com';

  // 1. 3-Phase Cinematic Intro (Preloader -> Logo Roll & Reveal -> Staggered Hero)
  function initLoader() {
    const html = document.documentElement;
    const loader = document.getElementById('universe-loader');
    const rollingLogo = document.getElementById('intro-rolling-logo');
    const navBadge = document.getElementById('nav-logo-badge');
    const hero = document.getElementById('hero');

    const revealHeroImmediately = () => {
      if (loader) loader.classList.add('hidden');
      if (rollingLogo) rollingLogo.classList.add('hidden');
      if (hero) hero.classList.add('is-hero-revealed');
      html.classList.remove('hero-intro-pending');
    };

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!loader || reducedMotion) {
      revealHeroImmediately();
      return;
    }

    // Phase 1: Fill cyan progress bar while grid, particles, orbital ring & HV logo pulse
    requestAnimationFrame(() => {
      loader.classList.add('is-filling');
    });

    // Phase 2: Clear loading screen (exposing top navbar) & roll HV shield across frame
    setTimeout(() => {
      loader.classList.add('opacity-0', 'pointer-events-none');

      if (rollingLogo && typeof rollingLogo.animate === 'function') {
        const half = 36;
        const startX = window.innerWidth / 2 - half;
        const startY = window.innerHeight / 2 - half;
        const midX = window.innerWidth * 0.22 - half;
        const midY = window.innerHeight * 0.28 - half;
        const rect = navBadge
          ? navBadge.getBoundingClientRect()
          : { left: 32, top: 24, width: 36, height: 36 };
        const endX = rect.left + rect.width / 2 - half;
        const endY = rect.top + rect.height / 2 - half;

        rollingLogo.classList.remove('hidden');
        const rollAnim = rollingLogo.animate(
          [
            {
              offset: 0,
              transform: `translate3d(${startX}px, ${startY}px, 0) rotate(0deg) scale(1.22)`,
              opacity: 1,
            },
            {
              offset: 0.48,
              transform: `translate3d(${midX}px, ${midY}px, 0) rotate(-200deg) scale(0.92)`,
              opacity: 1,
            },
            {
              offset: 0.88,
              transform: `translate3d(${endX}px, ${endY}px, 0) rotate(-360deg) scale(0.45)`,
              opacity: 0.95,
            },
            {
              offset: 1,
              transform: `translate3d(${endX}px, ${endY}px, 0) rotate(-360deg) scale(0.42)`,
              opacity: 0,
            },
          ],
          {
            duration: 740,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          }
        );

        rollAnim.onfinish = () => {
          rollingLogo.classList.add('hidden');
          if (navBadge) {
            navBadge.classList.add('is-docked');
            setTimeout(() => navBadge.classList.remove('is-docked'), 950);
          }
        };
      }

      // Phase 3: Staggered Hero Section reveal (headline -> subtitle -> CTAs -> glowing accent)
      setTimeout(() => {
        if (hero) hero.classList.add('is-hero-revealed');
      }, 280);

      // Hide cleared preloader overlay and clean up pending class after stagger
      setTimeout(() => {
        loader.classList.add('hidden');
      }, 550);

      setTimeout(() => {
        html.classList.remove('hero-intro-pending');
      }, 1250);
    }, 1550);
  }

  // 2. Cinematic Night <-> Bright Theme Toggle with Persistence
  function initThemeToggle() {
    const html = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = document.getElementById('theme-toggle-icon');
    const themeText = document.getElementById('theme-toggle-text');

    function applyTheme(isDark) {
      html.classList.toggle('dark', isDark);
      if (themeIcon) themeIcon.textContent = isDark ? 'light_mode' : 'dark_mode';
      if (themeText) themeText.textContent = isDark ? 'Bright Mode' : 'Night Mode';
      try {
        localStorage.setItem('hv_theme', isDark ? 'dark' : 'light');
      } catch (_) {}
    }

    try {
      const saved = localStorage.getItem('hv_theme');
      if (saved === 'light') {
        applyTheme(false);
      } else if (saved === 'dark') {
        applyTheme(true);
      }
    } catch (_) {}

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        applyTheme(!html.classList.contains('dark'));
      });
    }
  }

  // 3. Mobile Navigation Drawer
  function initMobileDrawer() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const menuIcon = document.getElementById('mobile-menu-icon');
    const drawer = document.getElementById('mobile-drawer');
    if (!menuBtn || !drawer) return;

    function setDrawerOpen(open) {
      drawer.classList.toggle('hidden', !open);
      drawer.classList.toggle('flex', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (menuIcon) menuIcon.textContent = open ? 'close' : 'menu';
    }

    menuBtn.addEventListener('click', () => {
      setDrawerOpen(drawer.classList.contains('hidden'));
    });

    drawer.querySelectorAll('.mobile-drawer-link').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  // 4. Lightbox for Gallery & Verified Credentials
  function initLightbox() {
    const lightbox = document.getElementById('media-lightbox');
    const titleEl = document.getElementById('lightbox-title');
    const subtitleEl = document.getElementById('lightbox-subtitle');
    const imageWrap = document.getElementById('lightbox-image-wrap');
    const imgEl = document.getElementById('lightbox-img');
    const certWrap = document.getElementById('lightbox-cert-wrap');
    const certNameEl = document.getElementById('lightbox-cert-name');
    const certIdEl = document.getElementById('lightbox-cert-id');
    const certSkillsEl = document.getElementById('lightbox-cert-skills');
    const closeBtn = document.getElementById('close-lightbox');

    if (!lightbox) return;

    function close() {
      lightbox.classList.add('hidden');
      if (imgEl) imgEl.src = '';
    }

    function openImage(title, subtitle, src) {
      if (titleEl) titleEl.textContent = title || 'Gallery Preview';
      if (subtitleEl) subtitleEl.textContent = subtitle || 'Creative Portfolio';
      if (certWrap) certWrap.classList.add('hidden');
      if (imageWrap) imageWrap.classList.remove('hidden');
      if (imgEl) {
        imgEl.src = src;
        imgEl.alt = title || 'Portfolio preview';
      }
      lightbox.classList.remove('hidden');
    }

    function openCredential(title, org, id, skills) {
      if (titleEl) titleEl.textContent = title || 'Credential';
      if (subtitleEl) subtitleEl.textContent = org || '';
      if (imageWrap) imageWrap.classList.add('hidden');
      if (certWrap) certWrap.classList.remove('hidden');
      if (certNameEl) certNameEl.textContent = title || '';
      if (certIdEl) certIdEl.textContent = id || '';
      if (certSkillsEl) certSkillsEl.textContent = skills || '';
      lightbox.classList.remove('hidden');
    }

    document.querySelectorAll('.view-cert-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        openCredential(
          btn.dataset.certTitle,
          btn.dataset.certOrg,
          btn.dataset.certId,
          btn.dataset.certSkills
        );
      });
    });

    document.querySelectorAll('.gallery-item').forEach((card) => {
      const trigger = () =>
        openImage(
          card.dataset.galleryTitle,
          card.dataset.gallerySubtitle,
          card.dataset.galleryImg
        );

      card.addEventListener('click', trigger);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });

    return { close, isOpen: () => !lightbox.classList.contains('hidden') };
  }

  // 5. Shared Collaboration Form Handler (Inline & Modal)
  function bindCollabForm(formId, fieldIds, errorId, successId) {
    const form = document.getElementById(formId);
    const errorEl = document.getElementById(errorId);
    const successEl = document.getElementById(successId);
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById(fieldIds.name)?.value.trim() || '';
      const email = document.getElementById(fieldIds.email)?.value.trim() || '';
      const phone = document.getElementById(fieldIds.phone)?.value.trim() || '';
      const org = fieldIds.org ? document.getElementById(fieldIds.org)?.value.trim() || '' : '';
      const type = document.getElementById(fieldIds.type)?.value.trim() || 'Collaboration';
      const msg = document.getElementById(fieldIds.msg)?.value.trim() || '';

      if (!name || !EMAIL_RE.test(email) || !msg) {
        if (errorEl) errorEl.classList.remove('hidden');
        if (successEl) successEl.classList.add('hidden');
        return;
      }

      if (errorEl) errorEl.classList.add('hidden');
      if (successEl) successEl.classList.remove('hidden');

      const subject = encodeURIComponent(`[Portfolio Inquiry - ${type}] from ${name}`);
      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : null,
        org ? `Organization: ${org}` : null,
        `Project Type: ${type}`,
        '',
        'Message:',
        msg,
      ].filter(Boolean);

      const mailtoUrl = `mailto:${TARGET_EMAIL}?subject=${subject}&body=${encodeURIComponent(
        bodyLines.join('\n')
      )}`;
      window.location.href = mailtoUrl;
    });
  }

  function initCollabModal() {
    const modal = document.getElementById('collab-modal');
    const openBtn = document.getElementById('open-collab-modal');
    const closeBtn = document.getElementById('close-collab-modal');
    const cancelBtn = document.getElementById('cancel-collab-btn');
    if (!modal) return { close: () => {}, isOpen: () => false };

    const setOpen = (show) => modal.classList.toggle('hidden', !show);

    if (openBtn) openBtn.addEventListener('click', () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    if (cancelBtn) cancelBtn.addEventListener('click', () => setOpen(false));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) setOpen(false);
    });

    bindCollabForm(
      'collab-form',
      {
        name: 'hv-name',
        email: 'hv-email',
        phone: 'hv-phone',
        org: 'hv-org',
        type: 'hv-type',
        msg: 'hv-msg',
      },
      'collab-error',
      'collab-success'
    );

    bindCollabForm(
      'inline-collab-form',
      {
        name: 'inline-name',
        email: 'inline-email',
        phone: 'inline-phone',
        type: 'inline-type',
        msg: 'inline-msg',
      },
      'inline-collab-error',
      'inline-collab-success'
    );

    return {
      close: () => setOpen(false),
      isOpen: () => !modal.classList.contains('hidden'),
    };
  }

  // 6. Resume Print-to-PDF & Embedded PDF Viewer Modal
  function initResumePrint() {
    const printBtn = document.getElementById('print-resume-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  function initResumePdfModal() {
    const modal = document.getElementById('resume-pdf-modal');
    const openBtn = document.getElementById('view-resume-pdf-btn');
    const closeBtn = document.getElementById('close-resume-pdf-modal');
    if (!modal) return { close: () => {}, isOpen: () => false };

    const setOpen = (show) => modal.classList.toggle('hidden', !show);

    if (openBtn) openBtn.addEventListener('click', () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) setOpen(false);
    });

    return {
      close: () => setOpen(false),
      isOpen: () => !modal.classList.contains('hidden'),
    };
  }

  // 7. Laptop/Desktop Capability Detection (Input + Viewport, Never Mobile/Tablet)
  function isLaptopOrDesktop() {
    const hasFineHover =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const wideEnough = window.innerWidth >= 1024;
    const ua = navigator.userAgent || '';
    const isMobileOrTabletUA =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return hasFineHover && wideEnough && !isMobileOrTabletUA && !isIPadOS;
  }

  // 8. Scroll-Spy (Used on Mobile/Tablet Normal Scroll Mode)
  function initScrollSpy(isStageActiveFn) {
    const links = Array.from(document.querySelectorAll('.nav-link'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    const sectionIds = links
      .map((a) => a.getAttribute('href'))
      .filter((href) => href && href.startsWith('#'));

    const observer = new IntersectionObserver(
      (entries) => {
        if (isStageActiveFn()) return;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          links.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sectionIds.forEach((id) => {
      const el = document.querySelector(id);
      if (el) observer.observe(el);
    });
  }

  // 9. Laptop-Only Directional Universe Stage & Trackpad Swipe Controller
  function initUniverseStage(lightboxApi, collabApi, resumeModalApi) {
    const html = document.documentElement;
    const stage = document.getElementById('universe-stage');
    if (!stage) return () => false;

    const sections = Array.from(stage.querySelectorAll(':scope > section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));

    const DIRECTION_TARGETS = {
      left: '#resume',
      right: '#certifications',
      up: '#about',
      down: '#gallery',
    };

    const TARGET_TO_DIRECTION = {
      '#resume': 'left',
      '#certifications': 'right',
      '#about': 'up',
      '#gallery': 'down',
    };

    const STAGE_CLASSES = [
      'is-stage-active',
      'stage-enter-left',
      'stage-enter-right',
      'stage-enter-up',
      'stage-enter-down',
      'stage-enter-fade',
      'stage-exit-left',
      'stage-exit-right',
      'stage-exit-up',
      'stage-exit-down',
      'stage-exit-fade',
    ];

    let stageEnabled = false;
    let currentSectionId = '#hero';
    let isTransitioning = false;
    let lockUntil = 0;
    let transitionCleanupTimer = null;

    // Trackpad gesture accumulator state
    let accX = 0;
    let accY = 0;
    let burstCount = 0;
    let mouseLikeCount = 0;
    let lastWheelTime = 0;
    let isDrainingInertia = false;

    function updateIndicators(activeId) {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === activeId);
      });
    }

    function clearStageClasses(el) {
      el.classList.remove(...STAGE_CLASSES);
    }

    function activateImmediately(targetId) {
      const valid = sections.some((s) => `#${s.id}` === targetId);
      const id = valid ? targetId : '#hero';
      currentSectionId = id;
      sections.forEach((sec) => {
        clearStageClasses(sec);
        if (`#${sec.id}` === id) {
          sec.classList.add('is-stage-active');
          sec.scrollTop = 0;
        }
      });
      updateIndicators(id);
    }

    function navigateTo(targetId, direction) {
      if (!stageEnabled) return;
      const nextEl = stage.querySelector(targetId);
      if (!nextEl || targetId === currentSectionId) return;

      const now = Date.now();
      if (isTransitioning || now < lockUntil) return;

      const prevEl = stage.querySelector(currentSectionId);
      const dir = direction || TARGET_TO_DIRECTION[targetId] || 'fade';

      isTransitioning = true;
      lockUntil = now + 650;
      if (transitionCleanupTimer) clearTimeout(transitionCleanupTimer);

      // Prepare incoming section off-screen in the requested 3D direction
      clearStageClasses(nextEl);
      nextEl.scrollTop = 0;
      nextEl.classList.add(`stage-enter-${dir}`);
      // Force layout flush so the pre-entry transform commits before transitioning
      void nextEl.offsetWidth;

      requestAnimationFrame(() => {
        if (prevEl && prevEl !== nextEl) {
          clearStageClasses(prevEl);
          prevEl.classList.add(`stage-exit-${dir}`);
        }

        nextEl.classList.remove(`stage-enter-${dir}`);
        nextEl.classList.add('is-stage-active');
        currentSectionId = targetId;
        updateIndicators(targetId);

        if (window.location.hash !== targetId && history.replaceState) {
          history.replaceState(null, '', targetId);
        }
      });

      transitionCleanupTimer = setTimeout(() => {
        sections.forEach((sec) => {
          if (`#${sec.id}` !== currentSectionId) {
            clearStageClasses(sec);
          }
        });
        isTransitioning = false;
      }, 600);
    }

    function syncStageMode() {
      const shouldEnable = isLaptopOrDesktop();
      if (shouldEnable === stageEnabled) return;

      stageEnabled = shouldEnable;
      html.classList.toggle('universe-stage-active', stageEnabled);

      if (stageEnabled) {
        const hashTarget =
          window.location.hash && stage.querySelector(window.location.hash)
            ? window.location.hash
            : '#hero';
        activateImmediately(hashTarget);
      } else {
        if (transitionCleanupTimer) clearTimeout(transitionCleanupTimer);
        isTransitioning = false;
        sections.forEach(clearStageClasses);
      }
    }

    // Intercept in-page section links (Navbar, Hero CTAs, Logo) in Stage Mode
    document.addEventListener('click', (e) => {
      if (!stageEnabled) return;
      const anchor = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      if (!stage.querySelector(href)) return;

      e.preventDefault();
      navigateTo(href, TARGET_TO_DIRECTION[href] || 'fade');
    });

    // Trackpad-only directional gesture listener (blocks normal mouse-wheel scrolling)
    window.addEventListener(
      'wheel',
      (e) => {
        if (!stageEnabled) return;
        if (e.ctrlKey) return;
        if (
          (lightboxApi && lightboxApi.isOpen()) ||
          (collabApi && collabApi.isOpen()) ||
          (resumeModalApi && resumeModalApi.isOpen())
        )
          return;

        // Ignore line/page scroll units typical of notched mouse wheels
        if (e.deltaMode !== 0) return;

        const now = Date.now();
        if (now - lastWheelTime > 180) {
          isDrainingInertia = false;
          accX = 0;
          accY = 0;
          burstCount = 0;
          mouseLikeCount = 0;
        }
        lastWheelTime = now;

        if (isDrainingInertia || isTransitioning || now < lockUntil) {
          return;
        }

        const absDx = Math.abs(e.deltaX);
        const absDy = Math.abs(e.deltaY);
        const isExact100Step = e.deltaX === 0 && e.deltaY !== 0 && absDy % 100 === 0;
        const isExact120WheelDelta =
          e.deltaX === 0 &&
          typeof e.wheelDeltaY === 'number' &&
          e.wheelDeltaY !== 0 &&
          Math.abs(e.wheelDeltaY) % 120 === 0 &&
          absDy >= 50;

        if (isExact100Step || isExact120WheelDelta) {
          mouseLikeCount += 1;
        }

        accX += e.deltaX;
        accY += e.deltaY;
        burstCount += 1;

        const absAccX = Math.abs(accX);
        const absAccY = Math.abs(accY);
        const activeEl = stage.querySelector(currentSectionId);

        let triggeredDir = null;

        // Horizontal trackpad swipe
        if (absAccX >= 70 && absAccX > absAccY * 1.25) {
          triggeredDir = accX < 0 ? 'left' : 'right';
        }
        // Vertical trackpad swipe (reject pure notched mouse-wheel bursts)
        else if (
          burstCount >= 2 &&
          mouseLikeCount < burstCount &&
          absAccY >= 90 &&
          absAccY > absAccX * 1.25
        ) {
          const goingUp = accY < 0;
          const atTop = !activeEl || activeEl.scrollTop <= 2;
          const atBottom =
            !activeEl || activeEl.scrollTop + activeEl.clientHeight >= activeEl.scrollHeight - 2;

          if (goingUp && atTop) {
            triggeredDir = 'up';
          } else if (!goingUp && atBottom) {
            triggeredDir = 'down';
          }
        }

        if (triggeredDir) {
          e.preventDefault();
          isDrainingInertia = true;
          accX = 0;
          accY = 0;
          burstCount = 0;
          mouseLikeCount = 0;

          const targetId = DIRECTION_TARGETS[triggeredDir];
          if (targetId && targetId !== currentSectionId) {
            navigateTo(targetId, triggeredDir);
          }
        }
      },
      { passive: false }
    );

    // Keyboard Arrow-Key Navigation (Laptop/Desktop Only) & Modal Escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lightboxApi && lightboxApi.isOpen()) lightboxApi.close();
        if (collabApi && collabApi.isOpen()) collabApi.close();
        if (resumeModalApi && resumeModalApi.isOpen()) resumeModalApi.close();
        return;
      }

      if (!stageEnabled) return;
      const tag = (e.target && e.target.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (
        (lightboxApi && lightboxApi.isOpen()) ||
        (collabApi && collabApi.isOpen()) ||
        (resumeModalApi && resumeModalApi.isOpen())
      )
        return;

      const keyToDir = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
      };

      const dir = keyToDir[e.key];
      if (!dir) return;

      e.preventDefault();
      navigateTo(DIRECTION_TARGETS[dir], dir);
    });

    window.addEventListener('resize', syncStageMode);
    if (typeof window.matchMedia === 'function') {
      const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
      if (typeof pointerMq.addEventListener === 'function') {
        pointerMq.addEventListener('change', syncStageMode);
      }
    }

    syncStageMode();
    return () => stageEnabled;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initThemeToggle();
    initMobileDrawer();
    const lightboxApi = initLightbox();
    const collabApi = initCollabModal();
    const resumeModalApi = initResumePdfModal();
    initResumePrint();
    const isStageActiveFn = initUniverseStage(lightboxApi, collabApi, resumeModalApi);
    initScrollSpy(isStageActiveFn);
  });
})();
