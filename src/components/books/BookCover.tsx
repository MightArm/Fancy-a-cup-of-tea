import type {Book, CoverVariant} from '@/content/books';
import {cn} from '@/lib/cn';

type Palette = {
  bg: string;
  panel: string;
  ink: string;
  accent: string;
  isDark?: boolean;
};

const palettes: Record<CoverVariant, Palette> = {
  window: {bg: '#E7D9C5', panel: '#F4EBDD', ink: '#6E4327', accent: '#A66D43'},
  arch: {bg: '#DCE2D3', panel: '#EFF2E8', ink: '#4F5A47', accent: '#87917A'},
  moon: {bg: '#35312B', panel: '#4A443B', ink: '#F7F2E9', accent: '#D3B082', isDark: true},
  leaves: {bg: '#EBD9C3', panel: '#F6ECDD', ink: '#6D4B34', accent: '#87917A'},
};

function CoverArt({variant, palette}: {variant: CoverVariant; palette: Palette}) {
  if (variant === 'window') {
    return (
      <g>
        <path d="M78 318V168c0-48 30-80 72-96 42 16 72 48 72 96v150Z" fill={palette.panel} />
        <path
          d="M78 318V168c0-48 30-80 72-96 42 16 72 48 72 96v150"
          fill="none"
          stroke={palette.ink}
          strokeWidth="1.6"
          strokeOpacity="0.65"
        />
        <path d="M150 74v244M80 218h140" stroke={palette.ink} strokeWidth="1.1" strokeOpacity="0.3" />
        <g stroke={palette.accent} strokeWidth="1.1" strokeOpacity="0.45" strokeLinecap="round">
          <path d="m96 132-10 12M116 118l-12 14M198 146l-11 13M184 116l-9 11M132 100l-8 10M174 100l-10 12" />
        </g>
        <circle cx="222" cy="104" r="20" fill={palette.accent} opacity="0.35" />
        <path d="M60 318h180v18H60Z" fill={palette.ink} opacity="0.14" />
        <path d="M42 360h216" stroke={palette.ink} strokeWidth="1.2" strokeOpacity="0.3" />
      </g>
    );
  }

  if (variant === 'arch') {
    return (
      <g>
        <path d="M58 330V190c0-56 38-96 92-118 54 22 92 62 92 118v140Z" fill={palette.panel} />
        <path
          d="M58 330V190c0-56 38-96 92-118 54 22 92 62 92 118v140Z"
          fill="none"
          stroke={palette.ink}
          strokeWidth="1.5"
          strokeOpacity="0.55"
        />
        <circle cx="150" cy="166" r="38" fill={palette.accent} opacity="0.55" />
        <g fill="none" stroke={palette.ink} strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round">
          <path d="M78 254c18-14 36-14 54 0s36 14 54 0 36-14 54 0" />
          <path d="M78 278c18-14 36-14 54 0s36 14 54 0 36-14 54 0" />
          <path d="M78 302c18-14 36-14 54 0s36 14 54 0 36-14 54 0" />
        </g>
        <path d="M50 348h200M70 370h160" stroke={palette.ink} strokeWidth="1.2" strokeOpacity="0.3" />
      </g>
    );
  }

  if (variant === 'moon') {
    return (
      <g>
        <circle cx="164" cy="150" r="66" fill={palette.panel} />
        <path
          d="M190 102a56 56 0 1 0 9 73 44 44 0 0 1-9-73Z"
          fill="#F3E7D3"
          opacity="0.95"
        />
        <g fill="#F3E7D3">
          <circle cx="72" cy="112" r="1.6" opacity="0.8" />
          <circle cx="228" cy="78" r="1.3" opacity="0.65" />
          <circle cx="240" cy="196" r="1.7" opacity="0.75" />
          <circle cx="96" cy="232" r="1.2" opacity="0.6" />
          <circle cx="206" cy="250" r="1.1" opacity="0.5" />
          <circle cx="134" cy="66" r="1" opacity="0.55" />
        </g>
        <path d="M48 322h204" stroke={palette.accent} strokeWidth="1.2" strokeOpacity="0.55" />
        <path d="M72 342h156" stroke={palette.accent} strokeWidth="1" strokeOpacity="0.3" />
        <path
          d="M58 300c20-16 40-16 60 0s40 16 60 0 40-16 60 0"
          fill="none"
          stroke={palette.accent}
          strokeWidth="1.3"
          strokeOpacity="0.35"
        />
      </g>
    );
  }

  return (
    <g>
      <path
        d="M120 334c-18-62-6-136 48-206M196 330c20-70 56-116 96-146"
        fill="none"
        stroke={palette.ink}
        strokeWidth="1.6"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <g fill={palette.accent} opacity="0.65">
        <path d="M136 198c-30-8-46-30-48-56 28 4 48 24 48 56Z" />
        <path d="M158 242c30-8 48-30 50-58-30 4-50 26-50 58Z" />
        <path d="M190 188c-26-12-38-34-34-58 24 10 38 34 34 58Z" />
        <path d="M214 148c26-14 56-10 76 8-20 18-52 20-76-8Z" />
        <path d="M118 292c-24-8-36-26-36-48 24 6 38 24 36 48Z" />
        <path d="M248 254c28-8 48-2 62 16-22 14-48 10-62-16Z" />
      </g>
      <path
        d="M112 352h176M136 376h128"
        stroke={palette.ink}
        strokeWidth="1.2"
        strokeOpacity="0.3"
      />
      <circle cx="204" cy="108" r="34" fill={palette.panel} opacity="0.9" />
    </g>
  );
}

export function BookCover({book, className}: {book: Book; className?: string}) {
  const palette = palettes[book.cover.variant];
  const label = book.cover.alt ?? `جلد کتاب ${book.persianTitle}`;

  if (book.cover.image) {
    return (
      <div className={cn('cover-frame aspect-[2/3]', className)}>
        <img
          src={book.cover.image}
          alt={label}
          width={600}
          height={900}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'cover-frame aspect-[2/3] transition-[transform,box-shadow] duration-500 group-hover:-translate-y-1.5 group-hover:shadow-lift',
        className,
      )}
      style={{backgroundColor: palette.bg}}
    >
      <svg
        viewBox="0 0 300 450"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <rect width="300" height="450" fill={palette.bg} />
        <rect
          x="10"
          y="10"
          width="280"
          height="430"
          fill="none"
          stroke={palette.ink}
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <CoverArt variant={book.cover.variant} palette={palette} />
      </svg>

      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[46%]"
        style={{
          background: `linear-gradient(to top, ${palette.isDark ? '#35312B' : '#F7F2E9'} 0%, ${palette.isDark ? '#35312B' : '#F7F2E9'} 55%, transparent 100%)`,
        }}
      />
      <span
        aria-hidden="true"
        className="absolute top-3 start-3 rounded-full border px-2 py-0.5 text-[0.58rem] font-bold"
        style={{
          borderColor: palette.isDark ? 'rgba(247,242,233,.24)' : 'rgba(48,37,31,.18)',
          color: palette.isDark ? '#F7F2E9' : palette.ink,
          background: palette.isDark ? 'rgba(53,49,43,.55)' : 'rgba(247,242,233,.72)',
        }}
      >
        نمونه
      </span>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 p-4 text-start"
        style={{color: palette.ink}}
      >
        <p className="text-[1.08rem] leading-6 font-extrabold">{book.persianTitle}</p>
        <p className="mt-1 text-[0.66rem] opacity-75">{book.author}</p>
        {/* <p className="mt-3 text-[0.54rem] opacity-45">یه چای مهمونمون کن</p> */}
      </div>
    </div>
  );
}
