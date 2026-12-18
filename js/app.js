


(function () {
  'use strict';

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const TARGET_EMAIL = 'harshitv067@gmail.com';

  // UPI Payment Configuration
  const UPI_CONFIG = {
    upiId: 'harshitv067@okaxis',
    upiPayeeName: 'Harshit Verma',
    qrImagePath: 'assets/images/upi-qr.jpg',
    whatsappNumber: '919760058365',
  };

  const PLANS_CATALOG = {
    plan50: {
      id: 'plan50',
      title: 'The ₹50 Daily Protein Fix',
      amountInr: 50,
    },
    plan70: {
      id: 'plan70',
      title: 'The ₹70 Full Transformation',
      amountInr: 70,
    },
  };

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
      if (window.HVWallpaper) {
        window.HVWallpaper.setTheme(isDark ? 'night' : 'bright');
      }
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

  // 4. Lightbox & My Creativity Expandable Showcase (Photography, Videos, Graphic Design)
  function initLightbox() {
    const lightbox = document.getElementById('media-lightbox');
    const titleEl = document.getElementById('lightbox-title');
    const subtitleEl = document.getElementById('lightbox-subtitle');
    const openTabEl = document.getElementById('lightbox-open-tab');
    const gridToggleBtn = document.getElementById('lightbox-grid-toggle');
    const imageWrap = document.getElementById('lightbox-image-wrap');
    const imgEl = document.getElementById('lightbox-img');
    const videoEl = document.getElementById('lightbox-video');
    const prevBtn = document.getElementById('lightbox-prev-btn');
    const nextBtn = document.getElementById('lightbox-next-btn');
    const counterEl = document.getElementById('lightbox-counter');
    const allGridEl = document.getElementById('lightbox-all-grid');
    const openAllGalleryBtn = document.getElementById('open-gallery-all-btn');
    const pdfWrap = document.getElementById('lightbox-pdf-wrap');
    const pdfEl = document.getElementById('lightbox-pdf');
    const certWrap = document.getElementById('lightbox-cert-wrap');
    const certNameEl = document.getElementById('lightbox-cert-name');
    const certIdEl = document.getElementById('lightbox-cert-id');
    const certSkillsEl = document.getElementById('lightbox-cert-skills');
    const closeBtn = document.getElementById('close-lightbox');

    const categoryCards = Array.from(document.querySelectorAll('.creativity-category-card'));
    const expandedPanel = document.getElementById('creativity-expanded-panel');
    const expandedGrid = document.getElementById('creativity-expanded-grid');
    const panelKicker = document.getElementById('creativity-panel-kicker');
    const panelTitle = document.getElementById('creativity-panel-title');
    const panelPopupBtn = document.getElementById('creativity-panel-popup-btn');
    const panelCloseBtn = document.getElementById('creativity-panel-close-btn');

    if (!lightbox) return;

    const CREATIVITY_META = {
      photography: { kicker: 'PHOTOGRAPHY', label: 'Photography' },
      videos: { kicker: 'VIDEOS', label: 'Videos' },
      'graphic-design': { kicker: 'GRAPHIC DESIGN', label: 'Graphic Design' },
    };

    const LANDSCAPE_INSTA_SHOTS = new Set([14, 17, 23]);
    const INSTA_PHOTOGRAPHY_ITEMS = Array.from({ length: 27 }, (_, idx) => {
      const num = idx + 1;
      const padded = String(num).padStart(2, '0');
      return {
        group: 'photography',
        category: 'PHOTOGRAPHY · @harshittttt_v',
        title: `Photography Capture #${padded} — @harshittttt_v`,
        shortTitle: `Capture #${padded}`,
        subtitle: 'Captured by Harshit Verma · @harshittttt_v',
        src: `assets/images/photography/insta-${padded}.jpg`,
        aspect: LANDSCAPE_INSTA_SHOTS.has(num) ? 'landscape' : 'portrait',
      };
    });

    const VIDEO_ITEMS = Array.from({ length: 6 }, (_, idx) => {
      const num = idx + 1;
      const padded = String(num).padStart(2, '0');
      return {
        group: 'videos',
        kind: 'video',
        category: 'VIDEOS · REEL',
        title: `Video Edit & Reel #${padded} — @harshitt._v`,
        shortTitle: `Reel #${padded}`,
        subtitle: 'Edited & Shot by Harshit Verma · @harshitt._v',
        src: `assets/videos/reel-${padded}.mp4`,
        poster: 'assets/images/gallery-reels.svg',
        aspect: 'portrait',
      };
    });

    const CREATIVITY_ITEMS = [
      ...INSTA_PHOTOGRAPHY_ITEMS,
      {
        group: 'photography',
        category: 'PHOTOGRAPHY · @harshittttt_v',
        title: 'River View · Sky & Water — Photography',
        shortTitle: 'River View · Sky & Water',
        subtitle: 'आसमान की ख़ामोशी और पानी की लहरों में · @harshittttt_v',
        src: 'assets/images/photo-river-view.jpg',
        aspect: 'landscape',
      },
      ...VIDEO_ITEMS,
      {
        group: 'graphic-design',
        category: 'GRAPHIC DESIGN',
        title: 'The House That Holds The Sky — Graphic Design',
        shortTitle: 'The House That Holds The Sky',
        subtitle: 'Home is where the universe begins',
        src: 'assets/images/graphic-house-sky.jpg',
        aspect: 'portrait',
      },
      {
        group: 'graphic-design',
        category: 'GRAPHIC DESIGN',
        title: 'Marvels of the Mountains — Graphic Design',
        shortTitle: 'Marvels of the Mountains',
        subtitle: 'Where earth touches the sky',
        src: 'assets/images/graphic-mountains.jpg',
        aspect: 'portrait',
      },
      {
        group: 'graphic-design',
        category: 'GRAPHIC DESIGN',
        title: 'Into the Deep Green — Graphic Design',
        shortTitle: 'Into the Deep Green',
        subtitle: "The world's living lungs",
        src: 'assets/images/graphic-deep-green.jpg',
        aspect: 'portrait',
      },
      {
        group: 'graphic-design',
        category: 'GRAPHIC DESIGN',
        title: 'Under the Northern Lights — Graphic Design',
        shortTitle: 'Under the Northern Lights',
        subtitle: "Nature's greatest light show",
        src: 'assets/images/graphic-northern-lights.jpg',
        aspect: 'portrait',
      },
      {
        group: 'graphic-design',
        category: 'GRAPHIC DESIGN',
        title: 'Identity & Visual Systems — Graphic Design (Canva)',
        shortTitle: 'Identity & Visual Systems',
        subtitle: 'Canva Graphic Design Showcase',
        src: 'assets/images/gallery-graphic-design.svg',
        aspect: 'landscape',
      },
    ];

    let activeCategoryKey = null;
    let activeLightboxItems = CREATIVITY_ITEMS;
    let galleryMode = false;
    let galleryGridVisible = false;
    let currentGalleryIndex = 0;

    function getCategoryItems(groupKey) {
      if (!groupKey || groupKey === 'all') return CREATIVITY_ITEMS;
      return CREATIVITY_ITEMS.filter((item) => item.group === groupKey);
    }

    function createPhotoCard(item, idx, itemsList, isCompactModal) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'creativity-item-card group text-left rounded-lg overflow-hidden border border-light-outline-variant/60 dark:border-electric-blue/30 bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-cyan-accent transition-all flex flex-col';

      const mediaBox = document.createElement('div');
      mediaBox.className =
        item.aspect === 'portrait'
          ? 'relative aspect-[3/4] w-full overflow-hidden bg-dark-surface-container-lowest'
          : 'relative aspect-[4/3] w-full overflow-hidden bg-dark-surface-container-lowest';

      if (item.kind === 'video') {
        const video = document.createElement('video');
        video.src = `${item.src}#t=0.5`;
        if (item.poster) video.poster = item.poster;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.className =
          'w-full h-full object-cover group-hover:scale-105 transition-transform duration-300';
        mediaBox.appendChild(video);

        const playOverlay = document.createElement('span');
        playOverlay.className = 'pointer-events-none absolute inset-0 flex items-center justify-center';
        playOverlay.innerHTML =
          '<span class="w-11 h-11 rounded-full bg-dark-surface-container/80 text-white border border-white/25 backdrop-blur-md flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"><span class="material-symbols-outlined text-headline-md" aria-hidden="true">play_arrow</span></span>';
        mediaBox.appendChild(playOverlay);
      } else {
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.title;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.className =
          'w-full h-full object-cover group-hover:scale-105 transition-transform duration-300';
        mediaBox.appendChild(img);
      }

      const metaBox = document.createElement('div');
      metaBox.className = isCompactModal ? 'p-2.5 flex flex-col gap-0.5' : 'p-gutter-sm md:p-gutter-md flex flex-col gap-0.5';

      const catEl = document.createElement('span');
      catEl.className = 'font-mono text-[11px] text-light-secondary dark:text-cyan-accent';
      catEl.textContent = item.category;

      const titleNode = document.createElement('span');
      titleNode.className =
        'font-title text-xs md:text-body-md text-light-on-surface dark:text-dark-on-surface line-clamp-1';
      titleNode.textContent = item.shortTitle || item.title;

      metaBox.appendChild(catEl);
      metaBox.appendChild(titleNode);
      btn.appendChild(mediaBox);
      btn.appendChild(metaBox);

      btn.addEventListener('click', () => openGalleryItem(idx, itemsList));
      return btn;
    }

    function setExpandedCategory(groupKey) {
      if (!expandedPanel || !expandedGrid) return;

      if (!groupKey || activeCategoryKey === groupKey) {
        activeCategoryKey = null;
        expandedPanel.classList.add('hidden');
        expandedPanel.classList.remove('flex', 'is-creativity-open');
        categoryCards.forEach((card) => {
          card.classList.remove('is-creativity-active');
          card.setAttribute('aria-expanded', 'false');
        });
        return;
      }

      const items = getCategoryItems(groupKey);
      const meta = CREATIVITY_META[groupKey] || { kicker: 'SHOWCASE', label: 'My Creativity' };
      activeCategoryKey = groupKey;

      categoryCards.forEach((card) => {
        const isSelected = card.dataset.creativityTrigger === groupKey;
        card.classList.toggle('is-creativity-active', isSelected);
        card.setAttribute('aria-expanded', isSelected ? 'true' : 'false');
      });

      if (panelKicker) {
        panelKicker.textContent = `${meta.kicker} · ${items.length} ${items.length === 1 ? 'ITEM' : 'ITEMS'}`;
      }
      if (panelTitle) {
        panelTitle.textContent = `${meta.label} Showcase`;
      }

      expandedGrid.innerHTML = '';
      items.forEach((item, idx) => {
        expandedGrid.appendChild(createPhotoCard(item, idx, items, false));
      });

      expandedPanel.classList.remove('hidden');
      expandedPanel.classList.remove('is-creativity-open');
      expandedPanel.classList.add('flex');
      void expandedPanel.offsetWidth;
      expandedPanel.classList.add('is-creativity-open');

      expandedPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function setGalleryControlsVisible(show) {
      if (prevBtn) prevBtn.classList.toggle('hidden', !show);
      if (nextBtn) nextBtn.classList.toggle('hidden', !show);
      if (counterEl) counterEl.classList.toggle('hidden', !show);
    }

    function updateGridToggleLabel() {
      if (!gridToggleBtn) return;
      const icon = gridToggleBtn.querySelector('.material-symbols-outlined');
      const label = gridToggleBtn.querySelector('span:last-child');
      if (icon) icon.textContent = galleryGridVisible ? 'photo' : 'grid_view';
      if (label) label.textContent = galleryGridVisible ? 'Swipe View' : 'All Photos';
    }

    function renderAllGrid(itemsList) {
      if (!allGridEl) return;
      const list = itemsList && itemsList.length ? itemsList : CREATIVITY_ITEMS;
      allGridEl.innerHTML = '';
      list.forEach((item, idx) => {
        allGridEl.appendChild(createPhotoCard(item, idx, list, true));
      });
    }

    function stopLightboxVideo() {
      if (!videoEl) return;
      try {
        videoEl.pause();
      } catch (_) {}
      videoEl.removeAttribute('src');
      videoEl.load();
      videoEl.classList.add('hidden');
    }

    function setCounterPosition(isVideo) {
      if (!counterEl) return;
      counterEl.classList.toggle('top-3', Boolean(isVideo));
      counterEl.classList.toggle('bottom-3', !isVideo);
    }

    function close() {
      lightbox.classList.add('hidden');
      galleryMode = false;
      galleryGridVisible = false;
      stopLightboxVideo();
      if (imgEl) {
        imgEl.src = '';
        imgEl.classList.remove('hidden');
      }
      if (pdfEl) pdfEl.src = '';
      if (openTabEl) openTabEl.classList.add('hidden');
      if (gridToggleBtn) gridToggleBtn.classList.add('hidden');
      if (allGridEl) allGridEl.classList.add('hidden');
      setGalleryControlsVisible(false);
    }

    function openGalleryItem(index, customList) {
      if (customList && customList.length) {
        activeLightboxItems = customList;
      }
      if (!activeLightboxItems.length) return;
      galleryMode = true;
      galleryGridVisible = false;
      currentGalleryIndex = (index + activeLightboxItems.length) % activeLightboxItems.length;
      const item = activeLightboxItems[currentGalleryIndex];
      const isVideo = item.kind === 'video';

      if (titleEl) titleEl.textContent = item.title;
      if (subtitleEl) {
        subtitleEl.textContent =
          activeLightboxItems.length > 1
            ? `${item.subtitle} · Swipe or tap to view`
            : item.subtitle;
      }
      if (certWrap) certWrap.classList.add('hidden');
      if (pdfWrap) pdfWrap.classList.add('hidden');
      if (allGridEl) allGridEl.classList.add('hidden');
      if (pdfEl) pdfEl.src = '';
      if (imageWrap) imageWrap.classList.remove('hidden');

      if (isVideo && videoEl) {
        if (imgEl) {
          imgEl.src = '';
          imgEl.classList.add('hidden');
        }
        videoEl.src = item.src;
        videoEl.classList.remove('hidden');
        videoEl.play().catch(() => {});
      } else {
        stopLightboxVideo();
        if (imgEl) {
          imgEl.classList.remove('hidden');
          imgEl.src = item.src;
          imgEl.alt = item.title;
        }
      }

      if (openTabEl) openTabEl.classList.add('hidden');
      if (gridToggleBtn) {
        gridToggleBtn.classList.remove('hidden');
        updateGridToggleLabel();
      }
      setCounterPosition(isVideo);
      setGalleryControlsVisible(activeLightboxItems.length > 1);
      if (counterEl) {
        counterEl.textContent = `${currentGalleryIndex + 1} / ${activeLightboxItems.length}`;
      }
      lightbox.classList.remove('hidden');
    }

    function openAllPhotosGrid(groupKey) {
      const list = getCategoryItems(groupKey);
      if (!list.length) return;
      stopLightboxVideo();
      activeLightboxItems = list;
      galleryMode = true;
      galleryGridVisible = true;
      renderAllGrid(list);

      const meta = groupKey && groupKey !== 'all' ? CREATIVITY_META[groupKey] : null;
      if (titleEl) {
        titleEl.textContent = meta
          ? `${meta.label} — All Items`
          : 'My Creativity — All Showcase Items';
      }
      if (subtitleEl) {
        subtitleEl.textContent = `${list.length} ${list.length === 1 ? 'item' : 'items'} · Tap any item to swipe or view full screen`;
      }
      if (certWrap) certWrap.classList.add('hidden');
      if (pdfWrap) pdfWrap.classList.add('hidden');
      if (imageWrap) imageWrap.classList.add('hidden');
      if (openTabEl) openTabEl.classList.add('hidden');
      if (allGridEl) allGridEl.classList.remove('hidden');
      if (gridToggleBtn) {
        gridToggleBtn.classList.remove('hidden');
        updateGridToggleLabel();
      }
      setGalleryControlsVisible(false);
      lightbox.classList.remove('hidden');
    }

    function stepGallery(delta) {
      if (!galleryMode || galleryGridVisible || activeLightboxItems.length < 2) return;
      openGalleryItem(currentGalleryIndex + delta);
    }

    function openImage(title, subtitle, src, showOpenTab) {
      galleryMode = false;
      galleryGridVisible = false;
      stopLightboxVideo();
      if (titleEl) titleEl.textContent = title || 'Preview';
      if (subtitleEl) subtitleEl.textContent = subtitle || 'My Creativity';
      if (certWrap) certWrap.classList.add('hidden');
      if (pdfWrap) pdfWrap.classList.add('hidden');
      if (allGridEl) allGridEl.classList.add('hidden');
      if (gridToggleBtn) gridToggleBtn.classList.add('hidden');
      setGalleryControlsVisible(false);
      if (pdfEl) pdfEl.src = '';
      if (imageWrap) imageWrap.classList.remove('hidden');
      if (imgEl) {
        imgEl.classList.remove('hidden');
        imgEl.src = src;
        imgEl.alt = title || 'Portfolio preview';
      }
      if (openTabEl) {
        openTabEl.href = src;
        openTabEl.classList.toggle('hidden', !showOpenTab);
      }
      lightbox.classList.remove('hidden');
    }

    function openPdf(title, subtitle, src) {
      galleryMode = false;
      galleryGridVisible = false;
      stopLightboxVideo();
      if (titleEl) titleEl.textContent = title || 'Certificate';
      if (subtitleEl) subtitleEl.textContent = subtitle || '';
      if (certWrap) certWrap.classList.add('hidden');
      if (imageWrap) imageWrap.classList.add('hidden');
      if (allGridEl) allGridEl.classList.add('hidden');
      if (gridToggleBtn) gridToggleBtn.classList.add('hidden');
      setGalleryControlsVisible(false);
      if (imgEl) imgEl.src = '';
      if (pdfWrap) pdfWrap.classList.remove('hidden');
      if (pdfEl) pdfEl.src = `${src}#view=FitH`;
      if (openTabEl) {
        openTabEl.href = src;
        openTabEl.classList.remove('hidden');
      }
      lightbox.classList.remove('hidden');
    }

    function openCredential(title, org, id, skills) {
      galleryMode = false;
      galleryGridVisible = false;
      stopLightboxVideo();
      if (titleEl) titleEl.textContent = title || 'Credential';
      if (subtitleEl) subtitleEl.textContent = org || '';
      if (imageWrap) imageWrap.classList.add('hidden');
      if (pdfWrap) pdfWrap.classList.add('hidden');
      if (allGridEl) allGridEl.classList.add('hidden');
      if (openTabEl) openTabEl.classList.add('hidden');
      if (gridToggleBtn) gridToggleBtn.classList.add('hidden');
      setGalleryControlsVisible(false);
      if (certWrap) certWrap.classList.remove('hidden');
      if (certNameEl) certNameEl.textContent = title || '';
      if (certIdEl) certIdEl.textContent = id || '';
      if (certSkillsEl) certSkillsEl.textContent = skills || '';
      lightbox.classList.remove('hidden');
    }

    document.querySelectorAll('.view-cert-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const file = btn.dataset.certFile;
        const kind = btn.dataset.certKind;
        if (file && kind === 'pdf') {
          openPdf(btn.dataset.certTitle, btn.dataset.certOrg, file);
        } else if (file) {
          openImage(btn.dataset.certTitle, btn.dataset.certOrg, file, true);
        } else {
          openCredential(
            btn.dataset.certTitle,
            btn.dataset.certOrg,
            btn.dataset.certId,
            btn.dataset.certSkills
          );
        }
      });
    });

    categoryCards.forEach((card) => {
      card.addEventListener('click', () => {
        setExpandedCategory(card.dataset.creativityTrigger);
      });
    });

    if (panelCloseBtn) {
      panelCloseBtn.addEventListener('click', () => setExpandedCategory(null));
    }

    if (panelPopupBtn) {
      panelPopupBtn.addEventListener('click', () => {
        openAllPhotosGrid(activeCategoryKey || 'all');
      });
    }

    if (openAllGalleryBtn) {
      openAllGalleryBtn.addEventListener('click', () => openAllPhotosGrid('all'));
    }

    if (gridToggleBtn) {
      gridToggleBtn.addEventListener('click', () => {
        if (!galleryMode) return;
        if (galleryGridVisible) {
          openGalleryItem(currentGalleryIndex);
        } else {
          stopLightboxVideo();
          renderAllGrid(activeLightboxItems);
          galleryGridVisible = true;
          if (imageWrap) imageWrap.classList.add('hidden');
          if (allGridEl) allGridEl.classList.remove('hidden');
          setGalleryControlsVisible(false);
          updateGridToggleLabel();
        }
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => stepGallery(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepGallery(1));

    // Touch swipe & trackpad horizontal swipe inside gallery lightbox
    if (imageWrap) {
      let touchStartX = 0;
      let touchStartY = 0;
      let lastWheelNav = 0;

      imageWrap.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches || !e.touches.length) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );

      imageWrap.addEventListener(
        'touchend',
        (e) => {
          if (!galleryMode || galleryGridVisible || !e.changedTouches || !e.changedTouches.length)
            return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
            stepGallery(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );

      imageWrap.addEventListener(
        'wheel',
        (e) => {
          if (!galleryMode || galleryGridVisible) return;
          if (Math.abs(e.deltaX) >= 35 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            e.preventDefault();
            const now = Date.now();
            if (now - lastWheelNav < 380) return;
            lastWheelNav = now;
            stepGallery(e.deltaX > 0 ? 1 : -1);
          }
        },
        { passive: false }
      );
    }

    window.addEventListener('keydown', (e) => {
      if (!galleryMode || galleryGridVisible || lightbox.classList.contains('hidden')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepGallery(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepGallery(1);
      }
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

  // 6b. My Plans — Diet Selection & Pop-Up UPI Scanner + Tap Flow
  function initPlansCheckout() {
    const selectedDiets = { plan50: null, plan70: null };
    const modal = document.getElementById('upi-scanner-modal');
    const closeBtn = document.getElementById('close-upi-scanner');
    const summaryEl = document.getElementById('upi-scanner-summary');
    const qrImgEl = document.getElementById('upi-qr-img');
    const qrPlaceholderEl = document.getElementById('upi-qr-placeholder');
    const upiIdBadgeEl = document.getElementById('upi-id-badge');
    const statusEl = document.getElementById('upi-scanner-status');
    const tapBtn = document.getElementById('upi-tap-btn');
    const tapLabelEl = document.getElementById('upi-tap-label');
    const whatsappBtn = document.getElementById('upi-whatsapp-btn');

    let activeOrder = null;

    const buildUpiUrl = (order) => {
      if (!UPI_CONFIG.upiId || !order) return '';
      const note = encodeURIComponent(`${order.title} (${order.diet})`);
      return `upi://pay?pa=${encodeURIComponent(UPI_CONFIG.upiId)}&pn=${encodeURIComponent(
        UPI_CONFIG.upiPayeeName
      )}&am=${order.amountInr}&cu=INR&tn=${note}`;
    };

    const setModalOpen = (show) => {
      if (!modal) return;
      if (show) {
        modal.classList.remove('hidden', 'is-pop-open');
        void modal.offsetWidth;
        modal.classList.add('is-pop-open');
      } else {
        modal.classList.add('hidden');
        modal.classList.remove('is-pop-open');
        if (statusEl) {
          statusEl.classList.add('hidden');
          statusEl.innerHTML = '';
        }
      }
    };

    document.querySelectorAll('.diet-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const planId = pill.dataset.plan;
        const diet = pill.dataset.diet;
        if (!planId || !diet) return;

        selectedDiets[planId] = diet;
        document.querySelectorAll(`.diet-pill[data-plan="${planId}"]`).forEach((btn) => {
          btn.classList.toggle('is-selected', btn === pill);
          btn.setAttribute('aria-pressed', btn === pill ? 'true' : 'false');
        });

        const hint = document.getElementById(`${planId}-diet-hint`);
        if (hint) hint.classList.add('hidden');
      });
    });

    document.querySelectorAll('.buy-plan-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const planId = btn.dataset.buyPlan;
        const plan = PLANS_CATALOG[planId];
        if (!plan) return;

        const diet = selectedDiets[planId];
        const hint = document.getElementById(`${planId}-diet-hint`);
        if (!diet) {
          if (hint) hint.classList.remove('hidden');
          return;
        }
        if (hint) hint.classList.add('hidden');

        activeOrder = { ...plan, diet };
        if (summaryEl) {
          summaryEl.textContent = `${plan.title} · Diet: ${diet} · ₹${plan.amountInr}`;
        }
        if (tapLabelEl) {
          tapLabelEl.textContent = `Tap to Pay ₹${plan.amountInr} via UPI App`;
        }

        const upiUrl = buildUpiUrl(activeOrder);
        if (UPI_CONFIG.qrImagePath && qrImgEl && qrPlaceholderEl) {
          qrImgEl.src = UPI_CONFIG.qrImagePath;
          qrImgEl.classList.remove('hidden');
          qrPlaceholderEl.classList.add('hidden');
          if (upiIdBadgeEl && UPI_CONFIG.upiId) {
            upiIdBadgeEl.textContent = `UPI ID: ${UPI_CONFIG.upiId}`;
            upiIdBadgeEl.classList.remove('hidden');
          }
        } else if (upiUrl && qrImgEl && qrPlaceholderEl) {
          qrImgEl.src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=6&data=${encodeURIComponent(
            upiUrl
          )}`;
          qrImgEl.classList.remove('hidden');
          qrPlaceholderEl.classList.add('hidden');
          if (upiIdBadgeEl) {
            upiIdBadgeEl.textContent = `UPI ID: ${UPI_CONFIG.upiId}`;
            upiIdBadgeEl.classList.remove('hidden');
          }
        } else {
          if (qrImgEl) {
            qrImgEl.src = '';
            qrImgEl.classList.add('hidden');
          }
          if (qrPlaceholderEl) qrPlaceholderEl.classList.remove('hidden');
          if (upiIdBadgeEl) upiIdBadgeEl.classList.add('hidden');
        }

        if (whatsappBtn) {
          const waMsg = encodeURIComponent(
            `Hi Harshit! I just paid ₹${plan.amountInr} via UPI for "${plan.title}" (${diet} diet). Sharing my payment screenshot for the PDF!`
          );
          whatsappBtn.href = `https://wa.me/${UPI_CONFIG.whatsappNumber}?text=${waMsg}`;
        }

        setModalOpen(true);
      });
    });

    if (tapBtn) {
      tapBtn.addEventListener('click', () => {
        if (!activeOrder) return;
        const upiUrl = buildUpiUrl(activeOrder);

        if (upiUrl) {
          if (statusEl) {
            statusEl.innerHTML = `Opening UPI app for <strong>₹${activeOrder.amountInr}</strong> (${activeOrder.diet})…`;
            statusEl.classList.remove('hidden');
          }
          window.location.href = upiUrl;
          return;
        }

        if (statusEl) {
          const mailSubject = encodeURIComponent(
            `[UPI Payment Request - ${activeOrder.title}] ${activeOrder.diet} (₹${activeOrder.amountInr})`
          );
          const mailBody = encodeURIComponent(
            `Hi Harshit,\n\nPlease share your UPI QR / ID for ${activeOrder.title} (${activeOrder.diet} · ₹${activeOrder.amountInr}).`
          );
          statusEl.innerHTML = `UPI ID is not set in <code>UPI_CONFIG.upiId</code> yet. <a href="mailto:${TARGET_EMAIL}?subject=${mailSubject}&body=${mailBody}" class="underline text-light-primary dark:text-cyan-accent font-semibold">Request UPI link via Email</a> or message on WhatsApp below.`;
          statusEl.classList.remove('hidden');
        }
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', () => setModalOpen(false));
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) setModalOpen(false);
      });
    }

    return {
      close: () => setModalOpen(false),
      isOpen: () => Boolean(modal && !modal.classList.contains('hidden')),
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

  // 6b. My Plans — Diet Selection & Pop-Up UPI Scanner + Tap Flow
  function initPlansCheckout() {
    const selectedDiets = { plan50: null, plan70: null };
    const modal = document.getElementById('upi-scanner-modal');
    const closeBtn = document.getElementById('close-upi-scanner');
    const summaryEl = document.getElementById('upi-scanner-summary');
    const qrImgEl = document.getElementById('upi-qr-img');
    const qrPlaceholderEl = document.getElementById('upi-qr-placeholder');
    const upiIdBadgeEl = document.getElementById('upi-id-badge');
    const statusEl = document.getElementById('upi-scanner-status');
    const tapBtn = document.getElementById('upi-tap-btn');
    const tapLabelEl = document.getElementById('upi-tap-label');
    const whatsappBtn = document.getElementById('upi-whatsapp-btn');

    let activeOrder = null;

    const buildUpiUrl = (order) => {
      if (!UPI_CONFIG.upiId || !order) return '';
      const note = encodeURIComponent(`${order.title} (${order.diet})`);
      return `upi://pay?pa=${encodeURIComponent(UPI_CONFIG.upiId)}&pn=${encodeURIComponent(
        UPI_CONFIG.upiPayeeName
      )}&am=${order.amountInr}&cu=INR&tn=${note}`;
    };

    const setModalOpen = (show) => {
      if (!modal) return;
      if (show) {
        modal.classList.remove('hidden', 'is-pop-open');
        void modal.offsetWidth;
        modal.classList.add('is-pop-open');
      } else {
        modal.classList.add('hidden');
        modal.classList.remove('is-pop-open');
        if (statusEl) {
          statusEl.classList.add('hidden');
          statusEl.innerHTML = '';
        }
      }
    };

    document.querySelectorAll('.diet-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const planId = pill.dataset.plan;
        const diet = pill.dataset.diet;
        if (!planId || !diet) return;

        selectedDiets[planId] = diet;
        document.querySelectorAll(`.diet-pill[data-plan="${planId}"]`).forEach((btn) => {
          btn.classList.toggle('is-selected', btn === pill);
          btn.setAttribute('aria-pressed', btn === pill ? 'true' : 'false');
        });

        const hint = document.getElementById(`${planId}-diet-hint`);
        if (hint) hint.classList.add('hidden');
      });
    });

    document.querySelectorAll('.buy-plan-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const planId = btn.dataset.buyPlan;
        const plan = PLANS_CATALOG[planId];
        if (!plan) return;

        const diet = selectedDiets[planId];
        const hint = document.getElementById(`${planId}-diet-hint`);
        if (!diet) {
          if (hint) hint.classList.remove('hidden');
          return;
        }
        if (hint) hint.classList.add('hidden');

        activeOrder = { ...plan, diet };
        if (summaryEl) {
          summaryEl.textContent = `${plan.title} · Diet: ${diet} · ₹${plan.amountInr}`;
        }
        if (tapLabelEl) {
          tapLabelEl.textContent = `Tap to Pay ₹${plan.amountInr} via UPI App`;
        }

        const upiUrl = buildUpiUrl(activeOrder);
        if (UPI_CONFIG.qrImagePath && qrImgEl && qrPlaceholderEl) {
          qrImgEl.src = UPI_CONFIG.qrImagePath;
          qrImgEl.classList.remove('hidden');
          qrPlaceholderEl.classList.add('hidden');
          if (upiIdBadgeEl && UPI_CONFIG.upiId) {
            upiIdBadgeEl.textContent = `UPI ID: ${UPI_CONFIG.upiId}`;
            upiIdBadgeEl.classList.remove('hidden');
          }
        } else if (upiUrl && qrImgEl && qrPlaceholderEl) {
          qrImgEl.src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=6&data=${encodeURIComponent(
            upiUrl
          )}`;
          qrImgEl.classList.remove('hidden');
          qrPlaceholderEl.classList.add('hidden');
          if (upiIdBadgeEl) {
            upiIdBadgeEl.textContent = `UPI ID: ${UPI_CONFIG.upiId}`;
            upiIdBadgeEl.classList.remove('hidden');
          }
        } else {
          if (qrImgEl) {
            qrImgEl.src = '';
            qrImgEl.classList.add('hidden');
          }
          if (qrPlaceholderEl) qrPlaceholderEl.classList.remove('hidden');
          if (upiIdBadgeEl) upiIdBadgeEl.classList.add('hidden');
        }

        if (whatsappBtn) {
          const waMsg = encodeURIComponent(
            `Hi Harshit! I just paid ₹${plan.amountInr} via UPI for "${plan.title}" (${diet} diet). Sharing my payment screenshot for the PDF!`
          );
          whatsappBtn.href = `https://wa.me/${UPI_CONFIG.whatsappNumber}?text=${waMsg}`;
        }

        setModalOpen(true);
      });
    });

    if (tapBtn) {
      tapBtn.addEventListener('click', () => {
        if (!activeOrder) return;
        const upiUrl = buildUpiUrl(activeOrder);

        if (upiUrl) {
          if (statusEl) {
            statusEl.innerHTML = `Opening UPI app for <strong>₹${activeOrder.amountInr}</strong> (${activeOrder.diet})…`;
            statusEl.classList.remove('hidden');
          }
          window.location.href = upiUrl;
          return;
        }

        if (statusEl) {
          const mailSubject = encodeURIComponent(
            `[UPI Payment Request - ${activeOrder.title}] ${activeOrder.diet} (₹${activeOrder.amountInr})`
          );
          const mailBody = encodeURIComponent(
            `Hi Harshit,\n\nPlease share your UPI QR / ID for ${activeOrder.title} (${activeOrder.diet} · ₹${activeOrder.amountInr}).`
          );
          statusEl.innerHTML = `UPI ID is not set in <code>UPI_CONFIG.upiId</code> yet. <a href="mailto:${TARGET_EMAIL}?subject=${mailSubject}&body=${mailBody}" class="underline text-light-primary dark:text-cyan-accent font-semibold">Request UPI link via Email</a> or message on WhatsApp below.`;
          statusEl.classList.remove('hidden');
        }
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', () => setModalOpen(false));
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) setModalOpen(false);
      });
    }

    return {
      close: () => setModalOpen(false),
      isOpen: () => Boolean(modal && !modal.classList.contains('hidden')),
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
  function initUniverseStage(lightboxApi, collabApi, resumeModalApi, planModalApi) {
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
    let trackpadLikeCount = 0;
    let lastAbsDy = 0;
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
      lockUntil = now + 620;
      if (transitionCleanupTimer) clearTimeout(transitionCleanupTimer);

      // Prepare incoming section off-screen in the requested 3D direction
      clearStageClasses(nextEl);
      nextEl.scrollTop = 0;
      nextEl.classList.add(`stage-enter-${dir}`);
      // Flush layout before double-rAF so entry transform paints before transitioning
      void nextEl.offsetWidth;

      requestAnimationFrame(() => {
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
          (resumeModalApi && resumeModalApi.isOpen()) ||
          (planModalApi && planModalApi.isOpen())
        )
          return;

        // Ignore line/page scroll units typical of notched mouse wheels
        if (e.deltaMode !== 0) return;

        // Prevent browser back/forward history swipe on horizontal trackpad gestures
        const absDx = Math.abs(e.deltaX);
        const absDy = Math.abs(e.deltaY);
        if (absDx > absDy && absDx > 2) {
          e.preventDefault();
        }

        const now = Date.now();
        const dt = now - lastWheelTime;
        if (dt > 180) {
          isDrainingInertia = false;
          accX = 0;
          accY = 0;
          burstCount = 0;
          trackpadLikeCount = 0;
          lastAbsDy = 0;
        }
        lastWheelTime = now;

        if (isDrainingInertia || isTransitioning || now < lockUntil) {
          return;
        }

        const isTrackpadEvent =
          e.deltaX !== 0 ||
          !Number.isInteger(e.deltaY) ||
          (absDy > 0 && absDy < 85) ||
          (burstCount >= 1 && dt < 45 && absDy !== lastAbsDy);

        if (isTrackpadEvent) {
          trackpadLikeCount += 1;
        }
        lastAbsDy = absDy;

        accX += e.deltaX;
        accY += e.deltaY;
        burstCount += 1;

        const absAccX = Math.abs(accX);
        const absAccY = Math.abs(accY);
        const activeEl = stage.querySelector(currentSectionId);

        let triggeredDir = null;

        // Horizontal trackpad swipe
        if (absAccX >= 55 && absAccX > absAccY * 1.15) {
          triggeredDir = accX < 0 ? 'left' : 'right';
        }
        // Vertical trackpad swipe (reject uniform notched mouse-wheel scrolling)
        else if (
          burstCount >= 2 &&
          trackpadLikeCount > 0 &&
          absAccY >= 80 &&
          absAccY > absAccX * 1.15
        ) {
          const goingUp = accY < 0;
          const atTop = !activeEl || activeEl.scrollTop <= 4;
          const atBottom =
            !activeEl || activeEl.scrollTop + activeEl.clientHeight >= activeEl.scrollHeight - 6;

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
          trackpadLikeCount = 0;
          lastAbsDy = 0;

          const targetId = DIRECTION_TARGETS[triggeredDir];
          if (targetId && targetId !== currentSectionId) {
            navigateTo(targetId, triggeredDir);
          }
        }
      },
      { passive: false }
    );

    // Keyboard Arrow-Key & Home Navigation (Laptop/Desktop Only) & Modal Escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lightboxApi && lightboxApi.isOpen()) lightboxApi.close();
        if (collabApi && collabApi.isOpen()) collabApi.close();
        if (resumeModalApi && resumeModalApi.isOpen()) resumeModalApi.close();
        if (planModalApi && planModalApi.isOpen()) planModalApi.close();
        return;
      }

      if (!stageEnabled) return;
      const tag = (e.target && e.target.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (
        (lightboxApi && lightboxApi.isOpen()) ||
        (collabApi && collabApi.isOpen()) ||
        (resumeModalApi && resumeModalApi.isOpen()) ||
        (planModalApi && planModalApi.isOpen())
      )
        return;

      if (e.key === 'Home') {
        e.preventDefault();
        navigateTo('#hero', 'fade');
        return;
      }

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
    const planModalApi = initPlansCheckout();
    initResumePrint();
    const isStageActiveFn = initUniverseStage(lightboxApi, collabApi, resumeModalApi, planModalApi);
    initScrollSpy(isStageActiveFn);
  });
})();
