gsap.registerPlugin(ScrollTrigger);

document.querySelectorAll('.flashlight-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
    card.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
  });
});

gsap.from('[data-anim]', {
  y: 20, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.2
});

const frame = document.getElementById('video-bg-frame');
const video = document.getElementById('hero-video');
const fadeEls = ['.hero-eyebrow', '.hero-title', '.hero-desc', '.hero-actions', '.hero-stats', '.video-badge'];

let targetTime = 0;
let seeking = false;
video.addEventListener('seeked', () => { seeking = false; });

// decoupled from scroll events: only issues a new seek once the previous one finished decoding
(function tick() {
  if (!seeking && video.duration && Math.abs(video.currentTime - targetTime) > 0.01) {
    seeking = true;
    video.currentTime = targetTime;
  }
  requestAnimationFrame(tick);
})();

ScrollTrigger.create({
  trigger: '.hero-scrub-wrap',
  start: 'top top',
  end: 'bottom bottom',
  scrub: true,
  onUpdate(self) {
    const p = self.progress;
    const pad = 10 - 10 * p; // 10% -> 0%: panel grows from 80% to full-bleed
    frame.style.inset = pad + '%';
    frame.style.borderRadius = (24 - 24 * p) + 'px';

    const fadeP = Math.min(p / 0.2, 1); // content fully gone by the first 20% of the scroll
    gsap.set(fadeEls, { opacity: 1 - fadeP, y: -20 * fadeP });

    if (video.duration) targetTime = p * video.duration;
  }
});

// ---------- architecture fold: enter/exit reveal ----------
gsap.set('[data-arch]', { y: 34, opacity: 0 });
gsap.set('.arch-panel [data-line]', { opacity: 0 });

gsap.timeline({
  scrollTrigger: {
    trigger: '#architecture',
    start: 'top 78%',
    end: 'top 20%',
    toggleActions: 'play none none reverse',
  }
})
  .to('[data-arch]', { y: 0, opacity: 1, duration: .9, ease: 'power3.out', stagger: .08 })
  .to('.arch-panel [data-line]', { opacity: 1, strokeDashoffset: 0, duration: .8, ease: 'power2.out', stagger: .12 }, '-=.5');

gsap.to('[data-timeline-fill]', {
  height: '100%',
  ease: 'none',
  scrollTrigger: {
    trigger: '.arch-features',
    start: 'top 65%',
    end: 'bottom 75%',
    scrub: true,
  }
});

// ---------- specs fold: enter reveal + count-up ----------
gsap.set('[data-specs]', { y: 28, opacity: 0 });
gsap.timeline({
  scrollTrigger: {
    trigger: '#specs',
    start: 'top 78%',
    end: 'top 20%',
    toggleActions: 'play none none reverse',
  }
}).to('[data-specs]', { y: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .06 });

// ---------- showcase fold: enter reveal ----------
gsap.set('[data-glow]', { y: 28, opacity: 0 });
gsap.timeline({
  scrollTrigger: {
    trigger: '#showcase',
    start: 'top 80%',
    end: 'top 30%',
    toggleActions: 'play none none reverse',
  }
}).to('[data-glow]', { y: 0, opacity: 1, duration: .9, ease: 'power3.out' });

// ---------- final polish: progress bar, header state, section dots, back-to-top ----------
const progressBar = document.getElementById('progress-bar');
const siteHeader = document.getElementById('site-header');
const backToTop = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
  const doc = document.documentElement;
  const pct = (doc.scrollTop / (doc.scrollHeight - doc.clientHeight)) * 100;
  progressBar.style.width = pct + '%';
  siteHeader.classList.toggle('scrolled', doc.scrollTop > 40);
  backToTop.classList.toggle('visible', doc.scrollTop > window.innerHeight * 0.6);
}, { passive: true });

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

const dots = document.querySelectorAll('[data-dot]');
const navLinks = document.querySelectorAll('[data-nav]');
const foldObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    dots.forEach(d => d.classList.toggle('active', d.getAttribute('href') === '#' + id));
    navLinks.forEach(n => n.classList.toggle('active', n.getAttribute('href') === '#' + id));
  });
}, { threshold: 0.5 });
['hero', 'architecture', 'specs', 'showcase'].forEach(id => {
  const el = document.getElementById(id);
  if (el) foldObserver.observe(el);
});

document.querySelectorAll('.specs-value[data-count]').forEach(el => {
  const target = parseFloat(el.dataset.count);
  const decimals = el.dataset.count.includes('.') ? 1 : 0;
  const suffix = el.dataset.suffix || '';
  const counter = { val: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 88%',
    once: true,
    onEnter: () => gsap.to(counter, {
      val: target, duration: 1.4, ease: 'power2.out',
      onUpdate: () => { el.textContent = counter.val.toFixed(decimals) + suffix; }
    })
  });
});
