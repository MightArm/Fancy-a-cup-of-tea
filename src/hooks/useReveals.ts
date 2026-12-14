import {useEffect, useRef} from 'react';

/**
 * هر بخش observer خودش را دارد تا عناصری که بعداً mount می‌شوند
 * (مثلاً پیام‌های مهمان‌ها یا حالت خطا) در حالت مخفی گیر نکنند.
 */
export function useReveals<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    if (!enabled) {
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      },
      {rootMargin: '0px 0px -8% 0px', threshold: 0.05},
    );

    const watch = () =>
      root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));

    watch();

    const mo = new MutationObserver(watch);
    mo.observe(root, {childList: true, subtree: true});

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [enabled]);

  return ref;
}
