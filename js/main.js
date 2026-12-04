/* ==========================================================================
   Sahli - Portfolio Interactions & UX Lab Modules
   Null-guarded so both index.html and standalone 01..05 HTML pages run cleanly.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scrollLockCount = 0;
  let lockedScrollY = 0;

  const onLockedWheel = (e) => {
    const scrollArea = e.target && e.target.closest ? e.target.closest('.comp-sheet__list, .comp-sheet__filters') : null;
    if (!scrollArea) {
      e.preventDefault();
      return;
    }
    if (scrollArea.classList.contains('comp-sheet__list')) {
      const atTop = scrollArea.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = scrollArea.scrollTop + scrollArea.clientHeight >= scrollArea.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) e.preventDefault();
    }
  };

  const onLockedTouchMove = (e) => {
    const scrollArea = e.target && e.target.closest ? e.target.closest('.comp-sheet__list, .comp-sheet__filters') : null;
    if (!scrollArea) {
      e.preventDefault();
    }
  };

  const lockPageScroll = () => {
    if (scrollLockCount === 0) {
      lockedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
      document.documentElement.style.setProperty('--scrollbar-comp', `${sbw}px`);
      document.documentElement.style.setProperty('--lock-scroll-y', `${lockedScrollY}px`);
      document.documentElement.classList.add('is-modal-open');
      window.addEventListener('wheel', onLockedWheel, { passive: false });
      window.addEventListener('touchmove', onLockedTouchMove, { passive: false });
    }
    scrollLockCount += 1;
  };

  const unlockPageScroll = () => {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      window.removeEventListener('wheel', onLockedWheel, { passive: false });
      window.removeEventListener('touchmove', onLockedTouchMove, { passive: false });
      const root = document.documentElement;
      root.classList.remove('is-modal-open');
      root.style.removeProperty('--scrollbar-comp');
      root.style.removeProperty('--lock-scroll-y');
      const prevBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, lockedScrollY);
      window.requestAnimationFrame(() => {
        root.style.scrollBehavior = prevBehavior;
      });
    }
  };

  /* ------------------------------------------------------------------------
     1. Scroll Reveal ([data-reveal])
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const revealEls = [...document.querySelectorAll('[data-reveal]')];
    if (!revealEls.length) return;

    revealEls.forEach((el) => {
      const y = parseFloat(el.dataset.y ?? '24');
      const delay = parseFloat(el.dataset.delay ?? '0');
      el.style.transitionDelay = `${delay}s`;
      if (!prefersReducedMotion) {
        el.style.setProperty('--reveal-y', `${y}px`);
      }
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const revealNowIfVisible = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-revealed');
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -4% 0px' }
    );

    revealEls.forEach((el) => {
      if (!revealNowIfVisible(el)) {
        observer.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Header Scroll State & Active Section Sync
     ------------------------------------------------------------------------ */
  function initHeaderAndSectionSync() {
    const header = document.querySelector('.site-header');
    const navLinks = [...document.querySelectorAll('.site-nav__link[data-section]')];
    const sections = [...document.querySelectorAll('main > section[id], footer[id]')];

    if (header) {
      const onScroll = () => {
        if (scrollLockCount > 0) return;
        header.classList.toggle('is-scrolled', window.scrollY > 24);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) {
      return;
    }

    const sectionMap = {
      stack: 'about',
      about: 'about',
      experience: 'experience',
      projects: 'projects',
      components: 'components',
      simulator: 'projects',
      workflow: 'experience',
      skills: 'experience',
      contact: 'contact',
    };

    const setActive = (id) => {
      const targetNav = sectionMap[id] || '';
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', Boolean(targetNav) && link.dataset.section === targetNav);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0.01 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const burger = document.querySelector('[data-burger]');
    const drawer = document.querySelector('[data-mobile-menu]');
    if (!burger || !drawer) return;

    const close = () => {
      burger.classList.remove('is-open');
      drawer.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    };

    burger.addEventListener('click', () => {
      const next = !drawer.classList.contains('is-open');
      burger.classList.toggle('is-open', next);
      drawer.classList.toggle('is-open', next);
      burger.setAttribute('aria-expanded', String(next));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', close);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        close();
        burger.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Tech Stack Marquee (100% CV Stack, Local Brand Logo SVGs)
     ------------------------------------------------------------------------ */
  function initMarquee() {
    const row1El = document.querySelector('[data-row="1"]');
    const row2El = document.querySelector('[data-row="2"]');
    if (!row1El || !row2El) return;

    const row1Items = [
      { name: 'Unreal Engine', logo: './assets/logos/unrealengine.svg' },
      { name: 'Unity', logo: './assets/logos/unity.svg' },
      { name: 'Varjo XR', logo: './assets/logos/varjo.svg' },
      { name: 'VBS4', logo: './assets/logos/vbs4.svg' },
      { name: 'C++', logo: './assets/logos/cplusplus.svg' },
      { name: 'C#', logo: './assets/logos/csharp.svg' },
      { name: 'Python', logo: './assets/logos/python.svg' },
      { name: 'Lua', logo: './assets/logos/lua.svg' },
      { name: 'Java', logo: './assets/logos/java.svg' },
      { name: 'JavaScript', logo: './assets/logos/javascript.svg' },
    ];

    const row2Items = [
      { name: 'Figma', logo: './assets/logos/figma.svg' },
      { name: 'React', logo: './assets/logos/react.svg' },
      { name: 'Electron', logo: './assets/logos/electron.svg' },
      { name: 'Node.js', logo: './assets/logos/nodejs.svg' },
      { name: 'SASS', logo: './assets/logos/sass.svg' },
      { name: 'Bootstrap', logo: './assets/logos/bootstrap.svg' },
      { name: 'Supabase', logo: './assets/logos/supabase.svg' },
      { name: 'Neon PostgreSQL', logo: './assets/logos/postgresql.svg' },
      { name: 'Git', logo: './assets/logos/git.svg' },
      { name: 'Claude AI', logo: './assets/logos/claude.svg' },
    ];

    const renderTile = (item) => `
      <div class="tech-tile">
        <img class="tech-tile__logo" src="${item.logo}" alt="${item.name} logo" width="54" height="54" loading="lazy" decoding="async" />
        <span class="tech-tile__name">${item.name}</span>
      </div>`;

    row1El.innerHTML = [...row1Items, ...row1Items].map(renderTile).join('');
    row2El.innerHTML = [...row2Items, ...row2Items].map(renderTile).join('');

    const section = row1El.closest('.marquee-section');
    if (section && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((e) => e.isIntersecting);
          section.classList.toggle('is-offscreen', !visible);
        },
        { rootMargin: '120px 0px' }
      );
      observer.observe(section);
    }
  }

  /* ------------------------------------------------------------------------
     5. About Character Scroll Reveal ([data-animtext])
     ------------------------------------------------------------------------ */
  function initAboutAnimText() {
    const target = document.querySelector('[data-animtext]');
    if (!target) return;

    const text = target.dataset.animtext || target.textContent.trim();
    if (!text) return;

    target.textContent = '';
    const frag = document.createDocumentFragment();
    const chars = [];

    for (const ch of text) {
      if (ch === ' ') {
        frag.appendChild(document.createTextNode(' '));
        continue;
      }
      const span = document.createElement('span');
      span.textContent = ch;
      span.style.opacity = prefersReducedMotion ? '1' : '0.58';
      frag.appendChild(span);
      chars.push(span);
    }

    target.appendChild(frag);
    if (prefersReducedMotion) return;

    let isVisible = true;
    let lastRevealedCount = -1;
    let ticking = false;

    const update = () => {
      ticking = false;
      if (!isVisible) return;
      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.92;
      const end = vh * 0.45;
      const raw = (start - rect.top) / Math.max(start - end, 1);
      const progress = Math.min(Math.max(raw, 0.2), 1);
      const revealedCount = Math.floor(chars.length * progress);
      if (revealedCount === lastRevealedCount) return;

      if (lastRevealedCount === -1) {
        chars.forEach((c, idx) => {
          c.style.opacity = idx <= revealedCount ? '1' : '0.58';
        });
      } else if (revealedCount > lastRevealedCount) {
        for (let i = Math.max(0, lastRevealedCount + 1); i <= Math.min(revealedCount, chars.length - 1); i++) {
          chars[i].style.opacity = '1';
        }
      } else {
        for (let i = Math.max(0, revealedCount + 1); i <= Math.min(lastRevealedCount, chars.length - 1); i++) {
          chars[i].style.opacity = '0.58';
        }
      }
      lastRevealedCount = revealedCount;
    };

    const onScroll = () => {
      if (scrollLockCount > 0 || !isVisible || ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    if ('IntersectionObserver' in window) {
      isVisible = false;
      const observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((e) => e.isIntersecting);
          if (isVisible) onScroll();
        },
        { rootMargin: '160px 0px' }
      );
      observer.observe(target);
    } else {
      update();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------------
     6. Interactive Demo Sandbox Modal (#demo-modal)
     ------------------------------------------------------------------------ */
  let openDemoModalFn = null;

  function initDemoModal() {
    const modal = document.getElementById('demo-modal');
    if (!modal) return;

    const kickerEl = modal.querySelector('[data-demo-kicker]');
    const titleEl = modal.querySelector('[data-demo-title]');
    const frameWrap = modal.querySelector('[data-demo-wrap]');
    const frameEl = modal.querySelector('[data-demo-frame]');
    const openTabEl = modal.querySelector('[data-demo-tab]');
    const closeBtn = modal.querySelector('[data-demo-close]');
    const viewportBtns = [...modal.querySelectorAll('[data-demo-viewport]')];
    let lastTrigger = null;

    const setViewport = (mode) => {
      viewportBtns.forEach((btn) => {
        const active = btn.dataset.demoViewport === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      frameWrap.classList.remove('is-tablet', 'is-mobile');
      if (mode === 'tablet') frameWrap.classList.add('is-tablet');
      if (mode === 'mobile') frameWrap.classList.add('is-mobile');
    };

    const closeModal = () => {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      unlockPageScroll();
      frameEl.src = 'about:blank';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    openDemoModalFn = ({ src, title, kicker, trigger }) => {
      if (!src) return;
      const wasOpen = modal.classList.contains('is-open');
      lastTrigger = trigger || null;
      kickerEl.textContent = kicker || 'UX Engineering Sandbox';
      titleEl.textContent = title || 'Interactive Preview';
      openTabEl.href = src;
      setViewport('desktop');
      frameEl.src = src;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      if (!wasOpen) lockPageScroll();
      closeBtn.focus();
    };

    viewportBtns.forEach((btn) => {
      btn.addEventListener('click', () => setViewport(btn.dataset.demoViewport));
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. UX Engineering Examples (Sticky Stacking, Scale, Filter & Launch)
     ------------------------------------------------------------------------ */
  function initUxExamples() {
    const deck = document.querySelector('[data-cards]');
    if (!deck) return;

    const slots = [...deck.querySelectorAll('.ux-stack-slot')];
    const filterBtns = [...document.querySelectorAll('[data-ux-filter]')];

    const updateStackScale = () => {
      const visibleSlots = slots.filter((s) => !s.classList.contains('is-hidden'));
      visibleSlots.forEach((slot, idx) => slot.style.setProperty('--card-index', String(idx)));

      if (prefersReducedMotion || visibleSlots.length <= 1) {
        slots.forEach((slot) => {
          const card = slot.querySelector('[data-card]');
          if (card) card.style.transform = '';
        });
        return;
      }

      const rect = deck.getBoundingClientRect();
      const scrollable = Math.max(deck.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      const total = visibleSlots.length;
      const scaleStep = window.innerWidth < 900 ? 0.025 : 0.03;

      visibleSlots.forEach((slot, i) => {
        const card = slot.querySelector('[data-card]');
        if (!card) return;
        const targetScale = 1 - (total - 1 - i) * scaleStep;
        const start = i / total;
        const localP = Math.min(Math.max((progress - start) / Math.max(1 - start, 0.001), 0), 1);
        const scale = 1 - (1 - targetScale) * localP;
        card.style.transform = `scale(${scale.toFixed(4)})`;
      });
    };

    let isDeckVisible = true;
    let ticking = false;
    const onScroll = () => {
      if (scrollLockCount > 0 || !isDeckVisible || ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        updateStackScale();
      });
    };

    if ('IntersectionObserver' in window) {
      isDeckVisible = false;
      const deckObserver = new IntersectionObserver(
        (entries) => {
          isDeckVisible = entries.some((e) => e.isIntersecting);
          if (isDeckVisible) onScroll();
        },
        { rootMargin: '220px 0px' }
      );
      deckObserver.observe(deck);
    } else {
      updateStackScale();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      if (isDeckVisible) onScroll();
    }, { passive: true });

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.uxFilter;
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        slots.forEach((slot) => {
          const match = selected === 'all' || slot.dataset.uxCategory === selected;
          slot.classList.toggle('is-hidden', !match);
        });
        window.requestAnimationFrame(updateStackScale);
      });
    });

    document.querySelectorAll('[data-open-demo]').forEach((trigger) => {
      const launch = () => {
        if (!openDemoModalFn) return;
        openDemoModalFn({
          src: trigger.dataset.openDemo,
          title: trigger.dataset.demoTitle,
          kicker: trigger.dataset.demoKicker,
          trigger,
        });
      };
      trigger.addEventListener('click', launch);
      if (trigger.getAttribute('role') === 'button') {
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            launch();
          }
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. My Components Interactive Workbench (13 UI Components + Mobile Sheet)
     ------------------------------------------------------------------------ */
  function initComponentWorkbench() {
    const listEl = document.querySelector('[data-component-list]');
    const frameEl = document.getElementById('component-stage-frame');
    if (!listEl || !frameEl) return;

    const sectionEl = document.getElementById('components');
    const titleEl = document.querySelector('[data-comp-title]');
    const catEl = document.querySelector('[data-comp-cat]');
    const descEl = document.querySelector('[data-comp-desc]');
    const liveBtn = document.querySelector('[data-comp-live]');
    const loaderEl = document.querySelector('[data-comp-loader]');
    const filterBtns = [...document.querySelectorAll('[data-comp-filter]')];

    const mobilePrevBtn = document.querySelector('[data-comp-prev]');
    const mobileNextBtn = document.querySelector('[data-comp-next]');
    const mobileFilterLabelEl = document.querySelector('[data-comp-mobile-filter-label]');

    const sheetEl = document.getElementById('comp-bottom-sheet');
    const sheetListEl = document.querySelector('[data-component-sheet-list]');
    const sheetTotalEl = document.querySelector('[data-comp-sheet-total]');
    const sheetOpenBtns = [...document.querySelectorAll('[data-comp-sheet-open]')];
    const sheetCloseBtns = [...document.querySelectorAll('[data-comp-sheet-close]')];
    let lastSheetTrigger = null;

    const COMPONENTS = [
      {
        name: 'Apple HIG Time Ruler',
        cat: 'Controls',
        group: 'controls',
        src: './demos/components/apple-hig-time-ruler.html',
        desc: 'Interactive time scrubber and ruler dial with scaled tick marks and smooth pointer dragging.',
      },
      {
        name: 'Peak Chart Card',
        cat: 'Data Viz',
        group: 'data',
        src: './demos/components/peak-chart-card.html',
        desc: 'Analytics card with smooth SVG peak curves, hover inspection markers, and metric totals.',
      },
      {
        name: 'Liquid Glass Navbar',
        cat: 'Navigation',
        group: 'controls',
        src: './demos/components/liquid-glass-navbar.html',
        desc: 'Translucent glass navigation bar with subtle refraction highlights and a sliding active pill.',
      },
      {
        name: 'Mac Style Floating Dock',
        cat: 'Navigation',
        group: 'controls',
        src: './demos/components/mac-floating-dock.html',
        desc: 'Floating desktop dock with proximity icon scaling and spring hover motion.',
      },
      {
        name: 'Dot Matrix Metric Tile',
        cat: 'Data Viz',
        group: 'data',
        src: './demos/components/dot-matrix-metric.html',
        desc: 'LED-style dot-matrix tile that visualizes percentages and active state indicators.',
      },
      {
        name: 'Side Folder Feature Card',
        cat: 'Layout',
        group: 'data',
        src: './demos/components/side-folder-card.html',
        desc: 'Layered folder-tab card layout with custom tab cutouts and hover elevation.',
      },
      {
        name: 'Bjork Weight Wave',
        cat: 'Motion',
        group: 'motion',
        src: './demos/components/bjork-weight-wave.html',
        desc: 'Variable-font type animation that shifts font weight smoothly across each letter.',
      },
      {
        name: 'Halftone Wordmark Footer',
        cat: 'Motion',
        group: 'motion',
        src: './demos/components/halftone-wordmark-footer.html',
        desc: 'Interactive halftone dot wordmark footer that ripples and glows on pointer movement and clicks.',
      },
      {
        name: 'Prompt Canvas Interactive Hero',
        cat: 'Motion',
        group: 'motion',
        src: './demos/components/prompt-bond-hero.html',
        desc: 'Interactive prompt hero combining live text input with responsive background particle motion.',
      },
      {
        name: 'Type Remix Preloader',
        cat: 'Motion',
        group: 'motion',
        src: './demos/components/type-remix-preloader.html',
        desc: 'Typographic preloader sequence that cycles through bold display weights and layouts.',
      },
      {
        name: 'Web Shot Button',
        cat: 'Buttons',
        group: 'buttons',
        src: './demos/components/web-shot-button.html',
        desc: 'Interactive CTA button with click feedback animation and layered border states.',
      },
      {
        name: 'Loading Spinner Collection',
        cat: 'Buttons & Loaders',
        group: 'buttons',
        src: './demos/components/spinner-collection.html',
        desc: 'Set of lightweight CSS and SVG loading spinners built to keep layouts steady.',
      },
      {
        name: 'Spinner Loading Indicator',
        cat: 'Buttons & Loaders',
        group: 'buttons',
        src: './demos/components/spinner-indicator.html',
        desc: 'Compact loading spinner available in small, medium, and large sizes for inline UI states.',
      },
    ];

    const FILTER_LABELS = {
      all: 'All',
      controls: 'Controls',
      data: 'Data',
      motion: 'Motion',
      buttons: 'Buttons',
    };

    const pad = (n) => String(n).padStart(2, '0');
    let activeIdx = 0;
    let activeGroup = 'all';
    let hasActivatedStage = false;
    let loadedSrc = '';
    let loaderFallbackTimer = 0;

    const renderListMarkup = () =>
      COMPONENTS.map(
        (c, i) => `
        <button type="button" class="component-item" data-comp-idx="${i}" data-comp-group="${c.group}" aria-pressed="${i === 0 ? 'true' : 'false'}">
          <span class="component-item__left">
            <span class="component-item__idx">${pad(i + 1)}</span>
            <span class="component-item__name">${c.name}</span>
          </span>
          <span class="component-item__cat">${c.cat}</span>
        </button>`
      ).join('');

    listEl.innerHTML = renderListMarkup();
    if (sheetListEl) {
      sheetListEl.innerHTML = renderListMarkup();
    }

    const desktopBtns = [...listEl.querySelectorAll('.component-item')];
    const sheetBtns = sheetListEl ? [...sheetListEl.querySelectorAll('.component-item')] : [];
    const allItemBtns = [...desktopBtns, ...sheetBtns];

    const getVisibleIndices = () =>
      COMPONENTS.reduce((acc, c, i) => {
        if (activeGroup === 'all' || c.group === activeGroup) acc.push(i);
        return acc;
      }, []);

    const showLoader = () => {
      if (!loaderEl) return;
      window.clearTimeout(loaderFallbackTimer);
      loaderEl.classList.remove('is-hidden');
      loaderFallbackTimer = window.setTimeout(() => {
        loaderEl.classList.add('is-hidden');
      }, 2800);
    };

    const hideLoader = () => {
      if (!loaderEl) return;
      window.clearTimeout(loaderFallbackTimer);
      loaderEl.classList.add('is-hidden');
    };

    frameEl.addEventListener('load', () => {
      const current = frameEl.getAttribute('src') || '';
      if (current && current !== 'about:blank') {
        hideLoader();
      }
    });

    const loadFrameNow = (src, forceReload = false) => {
      if (!src) return;
      hasActivatedStage = true;
      if (!forceReload && loadedSrc === src) return;
      loadedSrc = src;
      showLoader();
      if (forceReload) {
        frameEl.src = 'about:blank';
        window.requestAnimationFrame(() => {
          frameEl.src = src;
        });
      } else {
        frameEl.src = src;
      }
    };

    const updateStageMeta = () => {
      const comp = COMPONENTS[activeIdx];
      if (!comp) return;
      const visible = getVisibleIndices();
      const pos = Math.max(visible.indexOf(activeIdx), 0) + 1;
      if (catEl) catEl.textContent = `${pad(pos)} / ${pad(visible.length)} · ${comp.cat}`;
      if (titleEl) titleEl.textContent = comp.name;
      if (descEl) descEl.textContent = comp.desc;
      const filterName = FILTER_LABELS[activeGroup] || 'All';
      if (mobileFilterLabelEl) mobileFilterLabelEl.textContent = `${filterName} (${visible.length})`;
      if (sheetTotalEl) sheetTotalEl.textContent = `(${visible.length})`;
    };

    const selectComponent = (idx, { loadFrame = true } = {}) => {
      const comp = COMPONENTS[idx];
      if (!comp) return;
      activeIdx = idx;

      allItemBtns.forEach((b) => {
        const on = Number(b.dataset.compIdx) === idx;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });

      updateStageMeta();

      if (loadFrame || hasActivatedStage) {
        loadFrameNow(comp.src);
      }
    };

    const closeSheet = ({ restoreFocus = true } = {}) => {
      if (!sheetEl || !sheetEl.classList.contains('is-open')) return;
      sheetEl.classList.remove('is-open');
      sheetEl.setAttribute('aria-hidden', 'true');
      sheetOpenBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      unlockPageScroll();
      if (restoreFocus && lastSheetTrigger && typeof lastSheetTrigger.focus === 'function') {
        lastSheetTrigger.focus();
      }
    };

    const openSheet = (trigger) => {
      if (!sheetEl || sheetEl.classList.contains('is-open')) return;
      lastSheetTrigger = trigger || sheetOpenBtns[0] || null;
      sheetEl.classList.add('is-open');
      sheetEl.setAttribute('aria-hidden', 'false');
      sheetOpenBtns.forEach((b) => b.setAttribute('aria-expanded', 'true'));
      lockPageScroll();
      const activeSheetBtn = sheetBtns[activeIdx];
      if (activeSheetBtn) {
        window.requestAnimationFrame(() => {
          activeSheetBtn.scrollIntoView({ block: 'nearest' });
        });
      }
    };

    const applyFilter = (group) => {
      activeGroup = group || 'all';
      filterBtns.forEach((b) => {
        const active = b.dataset.compFilter === activeGroup;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      let firstVisible = -1;
      allItemBtns.forEach((item) => {
        const idx = Number(item.dataset.compIdx);
        const match = activeGroup === 'all' || item.dataset.compGroup === activeGroup;
        item.classList.toggle('is-hidden', !match);
        if (match && firstVisible === -1) firstVisible = idx;
      });

      if (desktopBtns[activeIdx]?.classList.contains('is-hidden') && firstVisible !== -1) {
        selectComponent(firstVisible, { loadFrame: hasActivatedStage });
      } else {
        updateStageMeta();
      }
    };

    const stepComponent = (delta) => {
      const visible = getVisibleIndices();
      if (!visible.length) return;
      const curPos = visible.indexOf(activeIdx);
      const nextPos = curPos === -1 ? 0 : (curPos + delta + visible.length) % visible.length;
      selectComponent(visible[nextPos], { loadFrame: true });
    };

    desktopBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectComponent(Number(btn.dataset.compIdx), { loadFrame: true }));
    });

    sheetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectComponent(Number(btn.dataset.compIdx), { loadFrame: true });
        closeSheet({ restoreFocus: true });
      });
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.compFilter));
    });

    if (mobilePrevBtn) {
      mobilePrevBtn.addEventListener('click', () => stepComponent(-1));
    }

    if (mobileNextBtn) {
      mobileNextBtn.addEventListener('click', () => stepComponent(1));
    }

    sheetOpenBtns.forEach((btn) => {
      btn.addEventListener('click', () => openSheet(btn));
    });

    sheetCloseBtns.forEach((btn) => {
      btn.addEventListener('click', () => closeSheet({ restoreFocus: true }));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sheetEl?.classList.contains('is-open')) {
        closeSheet({ restoreFocus: true });
      }
    });

    if (liveBtn) {
      liveBtn.addEventListener('click', () => {
        const comp = COMPONENTS[activeIdx];
        if (!comp || !openDemoModalFn) return;
        openDemoModalFn({
          src: comp.src,
          title: comp.name,
          kicker: `Component ${pad(activeIdx + 1)}, ${comp.cat}`,
          trigger: liveBtn,
        });
      });
    }

    // Populate metadata without eagerly loading iframe on initial page load (protects Mobile LCP/TBT)
    selectComponent(0, { loadFrame: false });

    if (sectionEl && 'IntersectionObserver' in window) {
      const stageObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            stageObserver.disconnect();
            loadFrameNow(COMPONENTS[activeIdx]?.src);
          }
        },
        { rootMargin: '320px 0px' }
      );
      stageObserver.observe(sectionEl);
    } else {
      loadFrameNow(COMPONENTS[0].src);
    }
  }

  /* ------------------------------------------------------------------------
     9. Kinetic Editorial Wordmark ([data-wordmark])
     ------------------------------------------------------------------------ */
  function initWordmark() {
    const banner = document.querySelector('[data-wordmark]');
    if (!banner) return;

    const raw = banner.dataset.wordmark || banner.textContent.trim();
    const parts = raw.split('|');
    const html = parts
      .map((part, pIdx) => {
        const accentClass = pIdx === 1 ? ' wordmark-letter--accent' : '';
        return [...part]
          .map((ch) => {
            if (ch === ' ') return '<span aria-hidden="true">&nbsp;</span>';
            return `<span class="wordmark-letter-box"><span data-letter class="${accentClass}">${ch}</span></span>`;
          })
          .join('');
      })
      .join('');

    banner.innerHTML = html;
    const letters = [...banner.querySelectorAll('[data-letter]')];

    const showLetters = () => {
      letters.forEach((letter, idx) => {
        if (prefersReducedMotion) {
          letter.style.opacity = '1';
          letter.style.transform = 'none';
          return;
        }
        letter.style.transition = `opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 45}ms, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 45}ms`;
        letter.style.opacity = '1';
        letter.style.transform = 'translate3d(0, 0, 0)';
      });
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      showLetters();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          showLetters();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(banner);
  }

  /* ------------------------------------------------------------------------
     10. Interactive Technical Skills Filter
     ------------------------------------------------------------------------ */
  function initSkillFilter() {
    const filterButtons = [...document.querySelectorAll('[data-skill-filter]')];
    const cards = [...document.querySelectorAll('[data-skill-card]')];
    if (!filterButtons.length || !cards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.skillFilter;
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        cards.forEach((card) => {
          const match = selected === 'all' || card.dataset.skillCard === selected;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Copy Email Utility
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    const buttons = [...document.querySelectorAll('[data-copy-email]')];
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      const textTarget = btn.querySelector('[data-copy-label]') || btn;
      const original = textTarget.textContent;

      btn.addEventListener('click', async () => {
        const value = btn.dataset.copyEmail || 'm.maulidiysahli@gmail.com';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
          } else {
            const temp = document.createElement('textarea');
            temp.value = value;
            temp.setAttribute('readonly', '');
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
          }
          btn.classList.add('is-copied');
          textTarget.textContent = 'Copied';
          window.setTimeout(() => {
            btn.classList.remove('is-copied');
            textTarget.textContent = original;
          }, 2000);
        } catch {
          window.location.href = `mailto:${value}`;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveals();
    initHeaderAndSectionSync();
    initMobileMenu();
    initMarquee();
    initAboutAnimText();
    initDemoModal();
    initUxExamples();
    initComponentWorkbench();
    initWordmark();
    initSkillFilter();
    initCopyEmail();
  });
})();
