import type {ReactNode, SVGProps} from 'react';

export type IconName =
  | 'candy'
  | 'tea'
  | 'cake'
  | 'book'
  | 'telegram'
  | 'instagram'
  | 'mail'
  | 'menu'
  | 'close'
  | 'check'
  | 'arrow-left'
  | 'arrow-right'
  | 'loader'
  | 'lock'
  | 'info'
  | 'external'
  | 'heart'
  | 'refresh'
  | 'cup'
  | 'calendar';

const paths: Record<IconName, ReactNode> = {
  candy: (
    <>
      <path d="M7.5 7.5h9v9h-9z" />
      <path d="m7.5 9.5-4-2.5v10l4-2.5M16.5 9.5l4-2.5v10l-4-2.5" />
      <path d="M10 10.5v3M14 10.5v3" />
    </>
  ),
  tea: (
    <>
      <path d="M5 9.5h11.5V15a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-5-5V9.5Z" />
      <path d="M16.5 11h1.25a2.75 2.75 0 0 1 0 5.5H16.5" />
      <path d="M8.5 3.5c-.7.9-.7 1.8 0 2.7M12 3c-.7.9-.7 1.8 0 2.7" />
    </>
  ),
  cake: (
    <>
      <path d="M4 20h16" />
      <path d="M5.5 20v-6.5c0-1.1.9-2 2-2h9c1.1 0 2 .9 2 2V20" />
      <path d="M5.5 15.5c1.4 1.3 2.8 1.3 4.2 0s2.8-1.3 4.2 0 2.8 1.3 4.2 0" />
      <path d="M12 11.5V8" />
      <path d="M12 6.2c.8-.9.8-1.8 0-2.7-.8.9-.8 1.8 0 2.7Z" />
    </>
  ),
  book: (
    <>
      <path d="M12 7.2C10 5.7 7.6 5 5 5v12.5c2.6 0 5 .7 7 2.2 2-1.5 4.4-2.2 7-2.2V5c-2.6 0-5 .7-7 2.2Z" />
      <path d="M12 7.2v12.5" />
      <path d="M8 9.2c1 .1 1.9.4 2.8.8M8 12c1 .1 1.9.4 2.8.8" />
    </>
  ),
  telegram: (
    <>
      <path d="m21 3.8-7.2 17-3.4-7.1L3.3 10 21 3.8Z" />
      <path d="m10.4 13.7 4.2-4.2" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.2 6.8h.01" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.2 4.2L19 6.8" />,
  'arrow-left': (
    <>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
  'arrow-right': (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  loader: <path d="M21 12a9 9 0 1 1-6.2-8.56" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2.5" />
      <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" />
      <path d="M12 14v2" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.8h.01" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </>
  ),
  heart: (
    <path d="M20.8 5.8a5.1 5.1 0 0 0-7.2 0L12 7.4l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2L12 21l8.8-8a5.1 5.1 0 0 0 0-7.2Z" />
  ),
  refresh: (
    <>
      <path d="M20 7v5h-5" />
      <path d="M19 12a7 7 0 1 0-1.9 4.8" />
    </>
  ),
  cup: (
    <>
      <path d="M5 9.5h11.5V15a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-5-5V9.5Z" />
      <path d="M16.5 11h1.25a2.75 2.75 0 0 1 0 5.5H16.5" />
      <path d="M9 3.5c-.7.9-.7 1.8 0 2.7M13 3c-.7.9-.7 1.8 0 2.7" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M7.5 3.5v3M16.5 3.5v3M3.5 10h17" />
    </>
  ),
};

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
};

export function Icon({name, size = 20, strokeWidth = 1.7, className, ...props}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
