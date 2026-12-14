const numberFormatter = new Intl.NumberFormat('fa-IR');
const dateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'Asia/Tehran',
});
const yearFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  timeZone: 'Asia/Tehran',
});

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatToman(value: number): string {
  return `${numberFormatter.format(value)} تومان`;
}

export function formatJalaliDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return dateFormatter.format(date);
}

export function formatJalaliYear(date = new Date()): string {
  return yearFormatter.format(date);
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** فقط برای فیلد مبلغ: رقم‌های فارسی/عربی را به لاتین تبدیل می‌کند. */
export function normalizeAmountInput(value: string): string {
  return value
    .split('')
    .map((char) => {
      const persian = PERSIAN_DIGITS.indexOf(char);
      if (persian !== -1) return String(persian);
      const arabic = ARABIC_DIGITS.indexOf(char);
      if (arabic !== -1) return String(arabic);
      return char;
    })
    .join('')
    .replace(/[^\d]/g, '')
    .slice(0, 12);
}

export function parseAmountInput(value: string): number | null {
  const normalized = normalizeAmountInput(value);
  if (!normalized) return null;
  const amount = Number.parseInt(normalized, 10);
  return Number.isSafeInteger(amount) ? amount : null;
}

export function formatCompactMessage(message: string, max = 90): string {
  const clean = message.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max).trim()}…` : clean;
}
