import { useEffect, useRef } from 'react';

export function useScrollReveal() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = root.querySelectorAll<HTMLElement>(
      '.section-heading, .section-content > *, .contribution-card, .method-step, .video-card'
    );
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -36px 0px' });

    targets.forEach(target => {
      // Reveal grouped items independently, without hiding their entire container.
      if (target.querySelector('.contribution-card, .method-step, .video-card')) return;
      target.classList.add('scroll-reveal');
      if (motion.matches) target.classList.add('is-visible');
      else observer.observe(target);
    });
    const showAll = () => {
      if (motion.matches) {
        observer.disconnect();
        targets.forEach(target => target.classList.add('is-visible'));
      }
    };
    motion.addEventListener('change', showAll);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', showAll);
      targets.forEach(target => target.classList.remove('scroll-reveal', 'is-visible'));
    };
  }, []);
  return ref;
}
