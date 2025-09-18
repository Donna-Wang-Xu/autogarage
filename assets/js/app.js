(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Smooth scrolling for anchor links
  function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#' || href === '#main') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  // Add scroll animations
  function initScrollAnimations() {
    if (prefersReducedMotion) return;
    
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);

    // Observe cards and sections
    document.querySelectorAll('.card, .banded').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
  }

  function wireHeader(){
    const header = document.querySelector('.site-header');
    const menuBtn = document.querySelector('.menu-toggle');
    const overlay = document.querySelector('.mobile-overlay');
    const closeBtn = overlay?.querySelector('[data-close-overlay]');
    const focusableSelectors = 'a[href], button:not([disabled]), input, [tabindex]';
    let lastFocused = null;

    function openMenu(){
      overlay.hidden = false;
      menuBtn.setAttribute('aria-expanded','true');
      lastFocused = document.activeElement;
      const first = overlay.querySelector(focusableSelectors);
      if(first) first.focus();
      document.addEventListener('keydown', onKeydown);
    }
    function closeMenu(){
      overlay.hidden = true;
      menuBtn.setAttribute('aria-expanded','false');
      document.removeEventListener('keydown', onKeydown);
      if(lastFocused) lastFocused.focus();
    }
    function onKeydown(e){
      if(e.key === 'Escape'){ closeMenu(); }
      if(e.key === 'Tab'){
        const focusables = Array.from(overlay.querySelectorAll(focusableSelectors)).filter(el => el.offsetParent !== null);
        const index = focusables.indexOf(document.activeElement);
        if(e.shiftKey && (index <= 0)) { e.preventDefault(); focusables[focusables.length-1]?.focus(); }
        else if(!e.shiftKey && (index === focusables.length-1)) { e.preventDefault(); focusables[0]?.focus(); }
      }
    }
    if(menuBtn && overlay){
      menuBtn.addEventListener('click', () => openMenu());
      closeBtn?.addEventListener('click', () => closeMenu());
    }

    // Shadow on scroll
    let ticking = false;
    window.addEventListener('scroll', () => {
      if(ticking) return; ticking = true;
      window.requestAnimationFrame(() => {
        if(window.scrollY > 2) header.classList.add('scrolled'); else header.classList.remove('scrolled');
        ticking = false;
      });
    });
  }

  function wireAnalytics(){
    // View events via IntersectionObserver
    const targets = document.querySelectorAll('[data-cta="primary"], details summary');
    const once = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting && entry.intersectionRatio >= 0.5){
          const el = entry.target;
          if(once.has(el)) return;
          once.add(el);
          if(el.matches('[data-cta="primary"]')){
            const plan = el.dataset.plan || getStoredPlan();
            const id = el.id || '';
            const page = document.body.dataset.page || '';
            const name = plan === 'lite' ? 'sample_cta_view' : 'demo_cta_view';
            window.analyticsTrack?.(name, { page, section: id, plan, device: getDevice(), ref: document.referrer || '' });
          }
        }
      });
    }, { threshold: [0, 0.5, 1] });
    targets.forEach(t => observer.observe(t));

    // Click events
    document.addEventListener('click', (e) => {
      const target = e.target.closest('a, button');
      if(!target) return;
      const id = target.id || '';
      const page = document.body.dataset.page || '';
      if(target.matches('[data-cta="primary"]')){
        const plan = target.dataset.plan || getStoredPlan();
        const name = plan === 'lite' ? 'sample_cta_click' : 'demo_cta_click';
        window.analyticsTrack?.(name, { page, section: id, plan, device: getDevice(), ref: document.referrer || '' });
      }
      if(id === 'hero-secondary-cta'){
        const plan = target.dataset.plan || getStoredPlan();
        const name = plan === 'lite' ? 'buy_lite_click' : 'read_security_click';
        window.analyticsTrack?.(name, { page, section: id, plan, device: getDevice(), ref: document.referrer || '' });
      }
      if(target.matches('details summary')){
        window.analyticsTrack?.('faq_open', { page, section: 'faq', plan: getStoredPlan(), device: getDevice(), ref: document.referrer || '' });
      }
    });
  }

  function getDevice(){
    const w = window.innerWidth;
    if(w <= 767) return 'mobile';
    if(w <= 1023) return 'tablet';
    return 'desktop';
  }

  function init(){
    wireHeader();
    initSmoothScrolling();
    initScrollAnimations();
    wireAnalytics();
  }

  document.addEventListener('DOMContentLoaded', init);
})();


