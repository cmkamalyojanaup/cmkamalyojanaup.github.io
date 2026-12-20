/* =========================================================
   CM Kamal Yojana UP 2026 — Interactive Script
   Sliding Hero Carousel, Mobile Drawer, Eligibility Checker,
   Document Tracker, FAQ Search/Filter, Scrollspy & Toasts
   ========================================================= */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* ---------- Toast Notification ---------- */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2400);
  }

  /* ---------- Mobile Slide-Out Drawer ---------- */
  const menuToggle = document.querySelector('[data-menu-open]');
  const drawer = document.querySelector('[data-drawer]');
  const backdrop = document.querySelector('[data-drawer-backdrop]');
  const drawerClose = document.querySelector('[data-menu-close]');

  function openDrawer() {
    if (!drawer || !backdrop) return;
    drawer.classList.add('open');
    backdrop.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (menuToggle) menuToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });

  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ---------- Sliding Hero Carousel ---------- */
  document.querySelectorAll('[data-hero-slider]').forEach(function (slider) {
    const track = slider.querySelector('.slides-track');
    const slides = slider.querySelectorAll('.slide');
    const prevBtn = slider.querySelector('[data-slide-prev]');
    const nextBtn = slider.querySelector('[data-slide-next]');
    const dotsWrap = slider.querySelector('.slider-dots');
    const progress = slider.querySelector('.slider-progress');

    if (!track || slides.length === 0) return;

    let current = 0;
    const total = slides.length;
    const delay = 5500;
    let timer = null;
    let progressRaf = null;
    let startTime = 0;

    // Build dots
    const dots = [];
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Slide ' + (i + 1));
        dot.addEventListener('click', function () {
          goTo(i);
          restart();
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    }

    function goTo(index) {
      current = (index + total) % total;
      track.style.transform = 'translateX(-' + current * 100 + '%)';
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === current);
      });
    }

    function tickProgress(now) {
      if (!progress) return;
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / delay) * 100);
      progress.style.width = pct + '%';
      if (elapsed < delay) {
        progressRaf = requestAnimationFrame(tickProgress);
      }
    }

    function startAuto() {
      stopAuto();
      startTime = performance.now();
      if (progress) {
        progress.style.width = '0%';
        progressRaf = requestAnimationFrame(tickProgress);
      }
      timer = setTimeout(function () {
        goTo(current + 1);
        startAuto();
      }, delay);
    }

    function stopAuto() {
      clearTimeout(timer);
      cancelAnimationFrame(progressRaf);
    }

    function restart() {
      startAuto();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(current - 1);
        restart();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(current + 1);
        restart();
      });
    }

    slider.addEventListener('mouseenter', stopAuto);
    slider.addEventListener('mouseleave', startAuto);

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    slider.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
      stopAuto();
    }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) goTo(current + 1);
        else goTo(current - 1);
      }
      startAuto();
    }, { passive: true });

    startAuto();
  });

  /* ---------- FAQ Accordion ---------- */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const list = item.closest('.faq-list');
      const isOpen = item.classList.contains('open');

      if (list) {
        list.querySelectorAll('.faq-item.open').forEach(function (openItem) {
          if (openItem !== item) {
            openItem.classList.remove('open');
            const q = openItem.querySelector('.faq-question');
            if (q) q.setAttribute('aria-expanded', 'false');
          }
        });
      }

      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* ---------- FAQ Live Search & Category Filter ---------- */
  const faqSearch = document.querySelector('[data-faq-search]');
  const faqFilterBtns = document.querySelectorAll('[data-faq-filter]');
  const faqItems = document.querySelectorAll('[data-faq-item]');
  const faqEmpty = document.querySelector('[data-faq-empty]');

  let activeCat = 'all';

  function applyFaqFilter() {
    if (!faqItems.length) return;
    const query = faqSearch ? faqSearch.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    faqItems.forEach(function (item) {
      const cat = item.getAttribute('data-category') || 'all';
      const text = item.textContent.toLowerCase();
      const matchCat = activeCat === 'all' || cat === activeCat;
      const matchQuery = !query || text.indexOf(query) !== -1;
      const show = matchCat && matchQuery;
      item.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    if (faqEmpty) {
      faqEmpty.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  if (faqSearch) faqSearch.addEventListener('input', applyFaqFilter);
  faqFilterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeCat = btn.getAttribute('data-faq-filter') || 'all';
      faqFilterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      applyFaqFilter();
    });
  });

  /* ---------- Interactive Eligibility Checker ---------- */
  document.querySelectorAll('[data-eligibility-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const resultBox = form.querySelector('.checker-result') || document.querySelector('[data-eligibility-result]');
      if (!resultBox) return;

      const resident = form.querySelector('[name="resident"]').value;
      const gender = form.querySelector('[name="gender"]').value;
      const age = parseInt(form.querySelector('[name="age"]').value, 10);
      const voter = form.querySelector('[name="voter"]').value;
      const govEmp = form.querySelector('[name="gov_emp"]').value;
      const taxPayer = form.querySelector('[name="taxpayer"]').value;
      const familyApplied = form.querySelector('[name="family_applied"]').value;
      const aadhaarBank = form.querySelector('[name="aadhaar_bank"]').value;

      const issues = [];
      const warnings = [];

      if (resident !== 'yes') issues.push('आवेदक का उत्तर प्रदेश का स्थायी निवासी होना अनिवार्य है।');
      if (gender !== 'female') issues.push('यह योजना केवल महिलाओं के लिए है।');
      if (isNaN(age) || age < 18 || age > 60) issues.push('आयु सीमा 18 से 60 वर्ष के बीच होनी चाहिए।');
      if (govEmp === 'yes') issues.push('नियमित सरकारी कर्मचारी इस योजना के लिए पात्र नहीं हैं।');
      if (taxPayer === 'yes') issues.push('आयकरदाता (या जिनके पति आयकरदाता हों) योजना से बाहर हैं।');
      if (familyApplied === 'yes') issues.push('प्रति परिवार केवल एक महिला ही आवेदन कर सकती है।');

      if (voter !== 'yes') warnings.push('UP Voter ID आवश्यक है — आवेदन से पहले Form-6 के माध्यम से नाम जुड़वा लें।');
      if (aadhaarBank !== 'yes') warnings.push('₹20,000 DBT के लिए Aadhaar से लिंक व NPCI सक्रिय बैंक खाता तैयार रखें।');

      resultBox.classList.remove('is-eligible', 'is-warning', 'is-ineligible');
      resultBox.classList.add('show');

      if (issues.length > 0) {
        resultBox.classList.add('is-ineligible');
        resultBox.innerHTML =
          '<h4>❌ संभवतः आप पात्र नहीं हैं (Not Eligible)</h4>' +
          '<p>निम्नलिखित शर्तें पूरी न होने के कारण आवेदन अस्वीकृत हो सकता है:</p>' +
          '<ul>' + issues.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>' +
          '<small>सटीक और अंतिम सत्यापन के लिए कृपया आधिकारिक पोर्टल <strong>cmkamal.up.gov.in</strong> के दिशानिर्देश देखें।</small>';
      } else if (warnings.length > 0) {
        resultBox.classList.add('is-warning');
        resultBox.innerHTML =
          '<h4>⚠️ आप प्राथमिक रूप से पात्र हैं, लेकिन ये कार्य पूरे करें</h4>' +
          '<ul>' + warnings.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>' +
          '<a class="btn btn-primary btn-sm" href="documents.html">दस्तावेज़ सूची देखें →</a>';
      } else {
        resultBox.classList.add('is-eligible');
        resultBox.innerHTML =
          '<h4>✅ बधाई हो! आप प्राथमिक रूप से पात्र (Eligible) हैं</h4>' +
          '<p>दी गई जानकारी के अनुसार आप CM Kamal Yojana UP 2026 की मुख्य पात्रता शर्तें पूरी करती हैं।</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">' +
          '<a class="btn btn-primary btn-sm" href="https://cmkamal.up.gov.in" target="_blank" rel="noopener noreferrer">Official Portal पर Apply करें →</a>' +
          '<a class="btn btn-outline btn-sm" href="registration.html">आवेदन प्रक्रिया पढ़ें</a>' +
          '</div>';
      }
    });
  });

  /* ---------- Interactive Document Checklist (localStorage) ---------- */
  const docChecklist = document.querySelector('[data-doc-checklist]');
  if (docChecklist) {
    const STORAGE_KEY = 'cm_kamal_docs_ready_v1';
    const boxes = docChecklist.querySelectorAll('input[type="checkbox"][data-doc-id]');
    const countEl = document.querySelector('[data-doc-count]');
    const barEl = document.querySelector('[data-doc-bar]');
    const resetBtn = document.querySelector('[data-doc-reset]');

    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (e) {
      saved = {};
    }

    function updateProgress() {
      let checked = 0;
      boxes.forEach(function (box) {
        const card = box.closest('.doc-item');
        if (box.checked) {
          checked++;
          if (card) card.classList.add('checked');
        } else {
          if (card) card.classList.remove('checked');
        }
      });
      const pct = boxes.length ? Math.round((checked / boxes.length) * 100) : 0;
      if (countEl) countEl.textContent = checked + ' / ' + boxes.length + ' तैयार (' + pct + '%)';
      if (barEl) barEl.style.width = pct + '%';
    }

    boxes.forEach(function (box) {
      const id = box.getAttribute('data-doc-id');
      if (saved[id]) box.checked = true;
      box.addEventListener('change', function () {
        saved[id] = box.checked;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        } catch (e) {}
        updateProgress();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        saved = {};
        boxes.forEach(function (b) { b.checked = false; });
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        updateProgress();
        showToast('चेकलिस्ट रीसेट कर दी गई है');
      });
    }

    updateProgress();
  }

  /* ---------- Copy-to-Clipboard Helper ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const val = btn.getAttribute('data-copy');
      if (!val) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          showToast('कॉपी किया गया: ' + val);
        }).catch(function () {
          showToast('नंबर: ' + val);
        });
      } else {
        showToast('नंबर: ' + val);
      }
    });
  });

  /* ---------- Scroll Reveal Animation ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { revObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Scrollspy for Homepage Sidebar ---------- */
  const spyLinks = document.querySelectorAll('.sidebar-nav a[href^="#"]');
  if (spyLinks.length && 'IntersectionObserver' in window) {
    const sections = [];
    spyLinks.forEach(function (a) {
      const id = a.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      if (sec) sections.push({ id: id, el: sec, link: a });
    });

    const spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          spyLinks.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

    sections.forEach(function (s) { spyObs.observe(s.el); });
  }

  /* ---------- Scroll-to-Top Button ---------- */
  const scrollBtn = document.querySelector('[data-scroll-top]');
  if (scrollBtn) {
    window.addEventListener('scroll', function () {
      scrollBtn.classList.toggle('show', window.scrollY > 420);
    }, { passive: true });
    scrollBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
