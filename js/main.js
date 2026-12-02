/* ==========================================================================
   Sahli - Portfolio Interactions & UX Lab Modules
   Null-guarded so both index.html and standalone 01..05 HTML pages run cleanly.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        <img class="tech-tile__logo" src="${item.logo}" alt="${item.name} logo" loading="lazy" />
        <span class="tech-tile__name">${item.name}</span>
      </div>`;

    row1El.innerHTML = [...row1Items, ...row1Items, ...row1Items].map(renderTile).join('');
    row2El.innerHTML = [...row2Items, ...row2Items, ...row2Items].map(renderTile).join('');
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

    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.92;
      const end = vh * 0.45;
      const raw = (start - rect.top) / Math.max(start - end, 1);
      const progress = Math.min(Math.max(raw, 0.2), 1);
      const revealedCount = Math.floor(chars.length * progress);

      chars.forEach((c, idx) => {
        c.style.opacity = idx <= revealedCount ? '1' : '0.58';
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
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
    const reloadBtn = modal.querySelector('[data-demo-reload]');
    const closeBtn = modal.querySelector('[data-demo-close]');
    const viewportBtns = [...modal.querySelectorAll('[data-demo-viewport]')];
    let currentSrc = '';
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
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      frameEl.src = 'about:blank';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    openDemoModalFn = ({ src, title, kicker, trigger }) => {
      if (!src) return;
      lastTrigger = trigger || null;
      currentSrc = src;
      kickerEl.textContent = kicker || 'UX Engineering Sandbox';
      titleEl.textContent = title || 'Interactive Preview';
      openTabEl.href = src;
      setViewport('desktop');
      frameEl.src = src;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    };

    viewportBtns.forEach((btn) => {
      btn.addEventListener('click', () => setViewport(btn.dataset.demoViewport));
    });

    if (reloadBtn) {
      reloadBtn.addEventListener('click', () => {
        if (!currentSrc) return;
        frameEl.src = 'about:blank';
        window.requestAnimationFrame(() => {
          frameEl.src = currentSrc;
        });
      });
    }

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

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          ticking = false;
          updateStackScale();
        });
      }
    };

    updateStackScale();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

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
     8. My Components Interactive Workbench (13 UI Components)
     ------------------------------------------------------------------------ */
  function initComponentWorkbench() {
    const listEl = document.querySelector('[data-component-list]');
    const frameEl = document.getElementById('component-stage-frame');
    if (!listEl || !frameEl) return;

    const titleEl = document.querySelector('[data-comp-title]');
    const catEl = document.querySelector('[data-comp-cat]');
    const descEl = document.querySelector('[data-comp-desc]');
    const openTabEl = document.querySelector('[data-comp-tab]');
    const reloadBtn = document.querySelector('[data-comp-reload]');
    const expandBtn = document.querySelector('[data-comp-expand]');
    const filterBtns = [...document.querySelectorAll('[data-comp-filter]')];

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

    const pad = (n) => String(n).padStart(2, '0');
    let activeIdx = 0;

    listEl.innerHTML = COMPONENTS.map(
      (c, i) => `
      <button type="button" class="component-item" data-comp-idx="${i}" data-comp-group="${c.group}" aria-pressed="${i === 0 ? 'true' : 'false'}">
        <span class="component-item__left">
          <span class="component-item__idx">${pad(i + 1)}</span>
          <span class="component-item__name">${c.name}</span>
        </span>
        <span class="component-item__cat">${c.cat}</span>
      </button>`
    ).join('');

    const itemBtns = [...listEl.querySelectorAll('.component-item')];

    const selectComponent = (idx) => {
      const comp = COMPONENTS[idx];
      if (!comp) return;
      activeIdx = idx;

      itemBtns.forEach((b, bi) => {
        const on = bi === idx;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });

      if (titleEl) titleEl.textContent = comp.name;
      if (catEl) catEl.textContent = `${pad(idx + 1)} ${comp.cat}`;
      if (descEl) descEl.textContent = comp.desc;
      if (openTabEl) openTabEl.href = comp.src;
      frameEl.src = comp.src;
    };

    itemBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectComponent(Number(btn.dataset.compIdx)));
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.compFilter;
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        let firstVisible = -1;
        itemBtns.forEach((item, idx) => {
          const match = group === 'all' || item.dataset.compGroup === group;
          item.classList.toggle('is-hidden', !match);
          if (match && firstVisible === -1) firstVisible = idx;
        });

        if (itemBtns[activeIdx]?.classList.contains('is-hidden') && firstVisible !== -1) {
          selectComponent(firstVisible);
        }
      });
    });

    if (reloadBtn) {
      reloadBtn.addEventListener('click', () => {
        const src = COMPONENTS[activeIdx]?.src;
        if (!src) return;
        frameEl.src = 'about:blank';
        window.requestAnimationFrame(() => {
          frameEl.src = src;
        });
      });
    }

    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        const comp = COMPONENTS[activeIdx];
        if (!comp || !openDemoModalFn) return;
        openDemoModalFn({
          src: comp.src,
          title: comp.name,
          kicker: `Component ${pad(activeIdx + 1)}, ${comp.cat}`,
          trigger: expandBtn,
        });
      });
    }

    selectComponent(0);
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
