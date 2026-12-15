import {useEffect, useRef} from 'react';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const smoothstep = (start: number, end: number, value: number) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

/**
 * پیشرفت اسکرول هیرو را در چند متغیر CSS می‌ریزد تا حرکت‌ها با
 * requestAnimationFrame و بدون رندر دوبارهٔ React اجرا شوند.
 *
 * On wide screens the whole hero is pinned by CSS. On narrow screens
 * the motion stage (the illustration) is pinned instead, so the page
 * holds still while the cup/kettle sequence plays.
 */
export function useHeroScroll(enabled = true) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const motion = motionRef.current;
    if (!hero || !stage || !motion) return;

    const setDefaults = () => {
      hero.style.setProperty('--hero-scroll', '0');
      hero.style.setProperty('--hero-cue-opacity', '1');
      hero.style.setProperty('--tea-level', '1');
      hero.style.setProperty('--kettle-show', '0');
      hero.style.setProperty('--kettle-tilt', '0');
      hero.style.setProperty('--pour', '0');
    };

    if (!enabled) {
      setDefaults();
      return;
    }

    let frame = 0;
    let lastProgress = -1;

    const update = () => {
      frame = 0;

      const headerHeight =
        document.querySelector<HTMLElement>('header')?.getBoundingClientRect().height ?? 0;
      const desktop = window.matchMedia('(min-width: 1024px)').matches;
      const measure = desktop ? stage : motion;
      const travel = Math.max(
        1,
        Number.parseFloat(getComputedStyle(stage).getPropertyValue('--hero-travel')) || 560,
      );
      const progress = clamp((headerHeight - measure.getBoundingClientRect().top) / travel);

      if (Math.abs(progress - lastProgress) < 0.001) return;
      lastProgress = progress;

      const empty = smoothstep(0.04, 0.32, progress);
      const fill = smoothstep(0.54, 0.84, progress);
      const teaLevel = clamp(1 - empty + fill);
      const kettleShow =
        smoothstep(0.32, 0.44, progress) * (1 - smoothstep(0.84, 0.98, progress));
      const kettleTilt =
        smoothstep(0.44, 0.54, progress) * (1 - smoothstep(0.74, 0.86, progress));
      const pour =
        smoothstep(0.48, 0.54, progress) * (1 - smoothstep(0.78, 0.84, progress));

      hero.style.setProperty('--hero-scroll', progress.toFixed(3));
      hero.style.setProperty(
        '--hero-cue-opacity',
        Math.max(0, 1 - progress * 3).toFixed(3),
      );
      hero.style.setProperty('--tea-level', teaLevel.toFixed(3));
      hero.style.setProperty('--kettle-show', kettleShow.toFixed(3));
      hero.style.setProperty('--kettle-tilt', kettleTilt.toFixed(3));
      hero.style.setProperty('--pour', pour.toFixed(3));
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, {passive: true});
    window.addEventListener('resize', requestUpdate, {passive: true});

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      hero.style.removeProperty('--hero-scroll');
      hero.style.removeProperty('--hero-cue-opacity');
      hero.style.removeProperty('--tea-level');
      hero.style.removeProperty('--kettle-show');
      hero.style.removeProperty('--kettle-tilt');
      hero.style.removeProperty('--pour');
    };
  }, [enabled]);

  return {heroRef, stageRef, motionRef};
}
