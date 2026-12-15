import {hero} from '@/content/site';
import {TeaIllustration} from '@/components/hero/TeaIllustration';
import {buttonClass} from '@/components/ui/Button';
import {Icon} from '@/components/ui/Icon';
import {useHeroScroll} from '@/hooks/useHeroScroll';
import {useReducedMotion} from '@/hooks/useReducedMotion';

export function Hero() {
  const reduced = useReducedMotion();
  const {heroRef, stageRef, motionRef} = useHeroScroll(!reduced);

  return (
    <div ref={stageRef} className="hero-stage">
      <section
        ref={heroRef}
        id="top"
        aria-labelledby="hero-title"
        className="hero relative border-b border-line/60"
      >
        <div className="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-[0.8rem] font-bold text-tea-strong">
              <span aria-hidden="true" className="h-px w-8 bg-tea/60" />
              {hero.eyebrow}
            </p>

            <h1
              id="hero-title"
              className="mt-5 text-hero leading-[1.1] font-extrabold text-ink"
            >
              <span className="block">{hero.titleLead}</span>
              <span className="block text-tea-strong">{hero.titleAccent}</span>
            </h1>

            <p className="mt-6 max-w-xl text-lead text-ink-muted">{hero.body}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#support"
                className={buttonClass({variant: 'primary', size: 'lg', className: 'sm:min-w-[11rem]'})}
              >
                <Icon name="cup" size={18} />
                {hero.primaryCta}
              </a>
              <a
                href="#books"
                className={buttonClass({variant: 'secondary', size: 'lg', className: 'sm:min-w-[11rem]'})}
              >
                {hero.secondaryCta}
                <Icon name="arrow-left" size={17} className="text-tea" />
              </a>
            </div>

            <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft">
              <Icon name="heart" size={15} className="shrink-0 text-tea" />
              {hero.note}
            </p>

            <div
              aria-hidden="true"
              className="hero-scroll-cue mt-9 flex items-center gap-2.5 text-[0.68rem] font-semibold text-ink-soft"
            >
              <span className="hero-scroll-track">
                <span className="hero-scroll-dot" />
              </span>
              <span>{hero.scrollCue}</span>
            </div>
          </div>

          <div ref={motionRef} className="hero-motion-stage">
            <div className="hero-motion-pin">
              <figure className="hero-art-wrap mx-auto w-full max-w-[19rem] sm:max-w-[27rem] lg:max-w-[32rem]">
                <div className="hero-art relative">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-8 bottom-6 -z-10 h-24 rounded-full bg-tea/5 blur-2xl"
                  />
                  <TeaIllustration />
                </div>
                <figcaption className="mt-3 flex items-end justify-between gap-4 border-t border-dashed border-line pt-4">
                  <span className="text-sm font-bold text-tea-strong">{hero.visualCaption}</span>
                  <span className="max-w-[15rem] text-end text-[0.7rem] leading-5 text-ink-soft">
                    {hero.visualSub}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
        <span aria-hidden="true" className="hero-progress" />
      </section>
    </div>
  );
}
