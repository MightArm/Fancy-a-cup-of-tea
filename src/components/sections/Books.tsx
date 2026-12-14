import {books, statusLabels, type BookStatus} from '@/content/books';
import {booksSection} from '@/content/site';
import {useReducedMotion} from '@/hooks/useReducedMotion';
import {useReveals} from '@/hooks/useReveals';
import {cn} from '@/lib/cn';
import {BookCover} from '@/components/books/BookCover';
import {SectionHeading} from '@/components/ui/SectionHeading';

const statusTone: Record<BookStatus, string> = {
  published: 'border-success/30 bg-success/5 text-success',
  translating: 'border-tea/30 bg-tea-soft/45 text-tea-strong',
  editing: 'border-sage/40 bg-sage/10 text-sage-strong',
  soon: 'border-line bg-paper-2 text-ink-muted',
};

export function Books() {
  const reduced = useReducedMotion();
  const ref = useReveals<HTMLElement>(!reduced);

  return (
    <section
      ref={ref}
      id="books"
      aria-labelledby="books-title"
      className="section-pad border-b border-line/60"
    >
      <div className="wrap">
        <SectionHeading
          id="books-title"
          eyebrow={booksSection.eyebrow}
          title={booksSection.heading}
          intro={booksSection.intro}
          aside={
            <div className="border-s-2 border-tea/35 ps-4">
              <p>{booksSection.sampleNote}</p>
              <p className="mt-2 text-xs text-ink-soft">{booksSection.viewNote}</p>
            </div>
          }
        />

        <div className="mt-12 grid gap-7 sm:mt-16 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-5">
          {books.map((book, index) => (
            <article
              key={book.id}
              data-reveal
              style={{transitionDelay: `${index * 80}ms`}}
              className="group grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-4 sm:block"
            >
              <BookCover book={book} />

              <div className="min-w-0 sm:mt-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  <span
                    className={cn(
                      'status-chip border',
                      statusTone[book.status],
                    )}
                  >
                    {statusLabels[book.status]}
                  </span>
                  <span className="text-[0.68rem] text-ink-soft">کتاب نمونه</span>
                </div>

                <h3 className="mt-2 text-[1.05rem] leading-7 font-extrabold text-ink">
                  {book.persianTitle}
                </h3>
                <p className="mt-0.5 text-sm text-ink-muted">{book.author}</p>

                {book.originalTitle && (
                  <p className="mt-1 text-[0.72rem] leading-5 text-ink-soft">
                    عنوان اصلی:{' '}
                    <bdi dir="ltr" className="inline-block max-w-full break-words">
                      {book.originalTitle}
                    </bdi>
                  </p>
                )}

                <p className="mt-2 text-[0.82rem] leading-6 text-ink-muted">
                  {book.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
