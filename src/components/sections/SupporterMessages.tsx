import {useEffect, useState} from 'react';
import type {PublicSupporterMessage} from '@shared/types';
import {messagesSection} from '@/content/site';
import {useReducedMotion} from '@/hooks/useReducedMotion';
import {useReveals} from '@/hooks/useReveals';
import {donationsApi} from '@/lib/api';
import {formatJalaliDate} from '@/lib/format';
import {buttonClass} from '@/components/ui/Button';
import {Icon} from '@/components/ui/Icon';
import {SectionHeading} from '@/components/ui/SectionHeading';

export function SupporterMessages() {
  const reduced = useReducedMotion();
  const ref = useReveals<HTMLElement>(!reduced);
  const [messages, setMessages] = useState<PublicSupporterMessage[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(false);
    setMessages(null);

    donationsApi
      .messages()
      .then((response) => {
        if (!cancelled) setMessages(response.messages);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <section
      ref={ref}
      id="messages"
      aria-labelledby="messages-title"
      className="section-pad border-b border-line/60"
    >
      <div className="wrap">
        <SectionHeading
          id="messages-title"
          eyebrow={messagesSection.eyebrow}
          title={messagesSection.heading}
          intro={messagesSection.intro}
          aside={
            <p className="flex items-start gap-2 border-s-2 border-sage/40 ps-3 text-xs leading-6 text-ink-soft">
              <Icon name="check" size={14} className="mt-1 shrink-0 text-sage-strong" />
              {messagesSection.moderationNote}
            </p>
          }
        />

        <div className="mt-10" data-reveal>
          {error ? (
            <div className="rounded-card border border-error/25 bg-error/5 p-6 text-center">
              <p className="text-sm text-error">{messagesSection.error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((value) => value + 1)}
                className={buttonClass({
                  variant: 'secondary',
                  size: 'sm',
                  className: 'mt-4',
                })}
              >
                <Icon name="refresh" size={15} />
                دوباره امتحان کن
              </button>
            </div>
          ) : messages === null ? (
            <div className="space-y-2 text-center" role="status" aria-live="polite">
              <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-36 animate-pulse rounded-card border border-line bg-paper-2/60"
                  />
                ))}
              </div>
              <p className="pt-2 text-sm text-ink-soft">{messagesSection.loading}</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="demo-stripes rounded-card border border-dashed border-line bg-paper-2/35 px-6 py-10 text-center sm:py-12">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-line bg-paper text-tea-strong">
                <Icon name="cup" size={23} />
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-ink">
                {messagesSection.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-muted">
                {messagesSection.emptyBody}
              </p>
              <a
                href="#support"
                className={buttonClass({variant: 'primary', size: 'md', className: 'mt-5'})}
              >
                <Icon name="cup" size={16} />
                {messagesSection.emptyCta}
              </a>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {messages.map((message) => (
                <li key={message.id}>
                  <article className="flex h-full flex-col rounded-card border border-line bg-paper p-5 transition-colors hover:border-tea/35">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-ink">{message.displayName}</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-[0.68rem] text-ink-soft">
                          <Icon name="calendar" size={12} />
                          {formatJalaliDate(message.createdAt)}
                        </p>
                      </div>
                      <span className="status-chip shrink-0">{message.categoryTitle}</span>
                    </div>
                    <p className="mt-4 whitespace-pre-line break-words text-sm leading-7 text-ink-muted">
                      {message.message}
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
