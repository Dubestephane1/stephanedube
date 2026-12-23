// Portfolio interactions — Editorial Precision theme, Odin Workbench,
// Certificate Filter & Lightbox, Nav, Copy Email, and Scroll Reveal.
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Auto-update footer year ---
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --- Theme toggle (Light / Executive Dark) ---
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    if (themeToggle) {
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      themeToggle.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  const savedTheme = (() => {
    try { return localStorage.getItem('sd-theme'); } catch { return null; }
  })();
  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  } else {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('sd-theme', next); } catch { /* ignore storage errors */ }
    });
  }

  // --- Fade-in sections on scroll ---
  const fadeInSections = document.querySelectorAll('.fade-in-section');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    fadeInSections.forEach((section) => observer.observe(section));
  } else {
    fadeInSections.forEach((section) => section.classList.add('is-visible'));
  }

  // --- Navbar shadow + active link tracking ---
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  let scrollTicking = false;

  function updateNavbar() {
    scrollTicking = false;
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 12);

    const scrollPos = window.scrollY + 140;
    let currentId = null;
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) currentId = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateNavbar);
    }
  }, { passive: true });
  updateNavbar();

  // --- Mobile menu toggle ---
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navList = document.getElementById('navLinks');

  function closeMobileMenu() {
    if (!mobileBtn || !navList) return;
    navList.classList.remove('mobile-active');
    mobileBtn.setAttribute('aria-expanded', 'false');
  }

  if (mobileBtn && navList) {
    mobileBtn.addEventListener('click', () => {
      const expanded = mobileBtn.getAttribute('aria-expanded') === 'true';
      mobileBtn.setAttribute('aria-expanded', String(!expanded));
      navList.classList.toggle('mobile-active', !expanded);
    });

    navList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });
  }

  // --- Interactive Odin Agent Workbench ---
  const wbStage = document.getElementById('wbStage');
  const wbTabs = document.querySelectorAll('.wb-tab');
  const wbReplay = document.getElementById('wbReplay');
  const wbMode = document.getElementById('wbMode');
  const wbLatency = document.getElementById('wbLatency');

  const SCENARIOS = {
    sft: {
      cmd: 'odin eval --pipeline sft-rlhf --rubric reasoning_v4.yaml',
      mode: 'SFT / RLHF QA',
      latency: '142 ms',
      steps: [
        { tag: 'LOAD', cls: 'tag-step', html: 'Loaded prompt batch <code>#2048-A</code> (constraint &amp; code verification)' },
        { tag: 'SPEC', cls: 'tag-eval', html: 'Checking instruction adherence, edge-case logic, and refusal boundaries' },
        { tag: 'RANK', cls: 'tag-eval', html: 'Preference pair scored: <strong>Candidate B (+0.94)</strong> over A (+0.61)' },
        { tag: 'PASS', cls: 'tag-ok', html: 'Zero hallucinated APIs · deterministic rationale logged to dataset' }
      ],
      summaryLeft: 'VERDICT: APPROVED FOR FINE-TUNING',
      summaryRight: '100% SPEC MATCH'
    },
    rag: {
      cmd: 'maplemind query "early termination notice" --corpus ./contracts',
      mode: 'Local RAG · On-Prem',
      latency: '88 ms',
      steps: [
        { tag: 'INDEX', cls: 'tag-step', html: 'Scanning <strong>412 local PDFs</strong> via Ollama embeddings (zero cloud egress)' },
        { tag: 'MATCH', cls: 'tag-eval', html: 'Top semantic hit: <code>commercial_lease_2026.pdf</code> (cosine 0.91)' },
        { tag: 'CITE', cls: 'tag-ok', html: 'Clause 4.2 (L118): <strong>60-day written notice</strong> required prior to renewal' },
        { tag: 'GUARD', cls: 'tag-ok', html: 'Answer grounded strictly in retrieved spans · source verified' }
      ],
      summaryLeft: 'GROUNDED CITATION RETURNED',
      summaryRight: '0 BYTES EXTERNAL'
    },
    audit: {
      cmd: 'agent-evidence audit ./agent_repo --strict',
      mode: 'Governance Audit',
      latency: '215 ms',
      steps: [
        { tag: 'SCAN', cls: 'tag-step', html: 'Mapped <strong>6 tool definitions</strong>, memory store, and shell execution hooks' },
        { tag: 'WARN', cls: 'tag-warn', html: 'Unbounded shell arg at <code>agent/tools.py:142</code> — missing allowlist' },
        { tag: 'CHECK', cls: 'tag-eval', html: 'Prompt-injection harness tested against 18 adversarial payloads' },
        { tag: 'REPORT', cls: 'tag-ok', html: 'Structured risk dossier generated with <strong>file:line evidence</strong>' }
      ],
      summaryLeft: 'AUDIT COMPLETE · 1 HIGH FINDING',
      summaryRight: 'EVIDENCE PACKED'
    }
  };

  let activeScenario = 'sft';
  let wbTimers = [];

  function clearWbTimers() {
    wbTimers.forEach((id) => clearTimeout(id));
    wbTimers = [];
  }

  function renderScenario(key) {
    if (!wbStage || !SCENARIOS[key]) return;
    clearWbTimers();
    activeScenario = key;
    const data = SCENARIOS[key];

    wbTabs.forEach((tab) => {
      const isSelected = tab.dataset.scenario === key;
      tab.classList.toggle('active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    if (wbMode) wbMode.textContent = data.mode;
    if (wbLatency) wbLatency.textContent = data.latency;

    wbStage.innerHTML = '';

    const cmdEl = document.createElement('div');
    cmdEl.className = 'wb-cmd';
    cmdEl.innerHTML = `<span class="wb-prompt">$</span><span>${data.cmd}</span>`;
    wbStage.appendChild(cmdEl);

    const stepDelay = prefersReducedMotion ? 0 : 210;

    data.steps.forEach((step, idx) => {
      const addLine = () => {
        const line = document.createElement('div');
        line.className = 'wb-log';
        line.innerHTML = `<span class="wb-tag ${step.cls}">${step.tag}</span><span class="wb-msg">${step.html}</span>`;
        wbStage.appendChild(line);
      };
      if (stepDelay === 0) {
        addLine();
      } else {
        wbTimers.push(setTimeout(addLine, 140 + idx * stepDelay));
      }
    });

    const addSummary = () => {
      const summary = document.createElement('div');
      summary.className = 'wb-summary';
      summary.innerHTML = `<span>✓ ${data.summaryLeft}</span><strong>${data.summaryRight}</strong>`;
      wbStage.appendChild(summary);
    };

    if (stepDelay === 0) {
      addSummary();
    } else {
      wbTimers.push(setTimeout(addSummary, 140 + data.steps.length * stepDelay + 120));
    }
  }

  if (wbStage) {
    wbTabs.forEach((tab) => {
      tab.addEventListener('click', () => renderScenario(tab.dataset.scenario));
    });
    if (wbReplay) {
      wbReplay.addEventListener('click', () => renderScenario(activeScenario));
    }
    renderScenario('sft');
  }

  // --- Certificate Filter & Lightbox ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const certCards = Array.from(document.querySelectorAll('.cert-card[data-issuer]'));
  const lightbox = document.getElementById('certLightbox');
  const lbImg = document.getElementById('lbImg');
  const lbOrg = document.getElementById('lbOrg');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbLink = document.getElementById('lbLink');
  const lbCounter = document.getElementById('lbCounter');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbClose = document.getElementById('lbClose');

  let visibleCerts = certCards.slice();
  let currentCertIndex = 0;
  let lastFocusedEl = null;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const issuer = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      certCards.forEach((card) => {
        const match = issuer === 'all' || card.dataset.issuer === issuer;
        card.classList.toggle('is-hidden', !match);
      });
      visibleCerts = certCards.filter((card) => !card.classList.contains('is-hidden'));
    });
  });

  function populateLightbox(index) {
    if (!visibleCerts.length) return;
    currentCertIndex = (index + visibleCerts.length) % visibleCerts.length;
    const card = visibleCerts[currentCertIndex];
    const img = card.querySelector('.cert-media-btn img');
    const org = card.querySelector('.cert-org');
    const title = card.querySelector('h3');
    const desc = card.querySelector('p');
    const link = card.querySelector('.cert-meta a');
    const year = card.querySelector('.cert-meta span');

    if (lbImg && img) {
      lbImg.src = img.getAttribute('src');
      lbImg.alt = img.getAttribute('alt') || '';
    }
    if (lbOrg) {
      lbOrg.textContent = `${org ? org.textContent : ''} · ${year ? year.textContent : ''}`;
    }
    if (lbTitle && title) lbTitle.textContent = title.textContent;
    if (lbDesc && desc) lbDesc.textContent = desc.textContent;
    if (lbLink && link) {
      lbLink.href = link.getAttribute('href');
    }
    if (lbCounter) {
      lbCounter.textContent = `${String(currentCertIndex + 1).padStart(2, '0')} / ${String(visibleCerts.length).padStart(2, '0')}`;
    }
  }

  function openLightbox(card) {
    if (!lightbox) return;
    visibleCerts = certCards.filter((c) => !c.classList.contains('is-hidden'));
    const idx = visibleCerts.indexOf(card);
    if (idx === -1) return;
    lastFocusedEl = document.activeElement;
    populateLightbox(idx);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  certCards.forEach((card) => {
    const trigger = card.querySelector('.cert-media-btn');
    if (trigger) {
      trigger.addEventListener('click', () => openLightbox(card));
    }
  });

  if (lbPrev) lbPrev.addEventListener('click', () => populateLightbox(currentCertIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => populateLightbox(currentCertIndex + 1));
  if (lbClose) lbClose.addEventListener('click', closeLightbox);

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') populateLightbox(currentCertIndex - 1);
      if (e.key === 'ArrowRight') populateLightbox(currentCertIndex + 1);
    });
  }

  // --- Copy Email to Clipboard ---
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  copyButtons.forEach((btn) => {
    const labelEl = btn.querySelector('.copy-label');
    const defaultText = labelEl ? labelEl.textContent : btn.textContent;
    let resetTimer = null;

    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement('textarea');
          temp.value = email;
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        btn.classList.add('copied');
        if (labelEl) labelEl.textContent = 'Copied!';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.classList.remove('copied');
          if (labelEl) labelEl.textContent = defaultText;
        }, 2200);
      } catch (err) {
        console.error('Clipboard copy failed:', err);
      }
    });
  });
});