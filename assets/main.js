// YOI portfolio interactions, reveal motion, stats count-up and Instagram fallback.
(() => {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  const links = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const setOpen = (open) => {
    if (!toggle || !nav || !header) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    header.classList.toggle('is-open', open);
  };
  toggle?.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  links.forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
  });
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  if (!('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('js');
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = el.dataset.final; });
    return;
  }
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    links.forEach(a => {
      if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
  }), { rootMargin:'-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveal.unobserve(entry.target); }
  }), { rootMargin:'0px 0px -8% 0px', threshold:.05 });
  document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

  const counters = document.querySelectorAll('[data-count]');
  const setFinal = el => { el.textContent = el.dataset.final; };
  if (reduceMotion) counters.forEach(setFinal);
  else {
    const countObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target, target = Number(el.dataset.count), suffix = el.dataset.suffix || '';
      const duration = 1300, start = performance.now();
      const tick = now => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    }), { threshold:.45 });
    counters.forEach(el => countObserver.observe(el));
  }

  const igFrames = document.querySelectorAll('.tile__frame--ig');
  igFrames.forEach(frame => frame.querySelector('iframe')?.addEventListener('load', () => {
    frame.dataset.loaded = 'true'; frame.classList.remove('is-blocked');
  }, { once:true }));
  if (igFrames.length) {
    const igWatch = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      igWatch.unobserve(entry.target);
      const frame = entry.target;
      setTimeout(() => { if (frame.dataset.loaded !== 'true') frame.classList.add('is-blocked'); }, 15000);
    }), { rootMargin:'200px 0px' });
    igFrames.forEach(f => igWatch.observe(f));
  }
})();