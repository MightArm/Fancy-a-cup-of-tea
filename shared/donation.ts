/**
 * تنظیمات مشترک حمایت مالی.
 *
 * مبلغ‌ها، محدودهٔ مبلغ دلخواه و نام دسته‌ها فقط اینجا تغییر می‌کنند.
 * سرور هم همین فایل را می‌خواند و هیچ مبلغی را از سمت مرورگر قبول نمی‌کند.
 */

export const CURRENCY = 'TOMAN' as const;
export const CURRENCY_LABEL = 'تومان';

export const DONATION_CATEGORIES = [
  {
    id: 'sugar',
    title: 'یه دونه قند',
    subtitle: 'یه دلگرمی کوچیک',
    amountToman: 40_000,
    icon: 'candy',
  },
  {
    id: 'tea',
    title: 'یه لیوان چای',
    subtitle: 'سوخت یه جلسه ترجمه',
    amountToman: 70_000,
    icon: 'tea',
  },
  {
    id: 'cake',
    title: 'یه برش کیک',
    subtitle: 'برای شیرین‌تر شدن شب',
    amountToman: 100_000,
    icon: 'cake',
  },
  {
    id: 'book',
    title: 'یه کتاب دیگه',
    subtitle: 'برای اینکه یه قصهٔ دیگه هم به فارسی برسه',
    amountToman: 250_000,
    icon: 'book',
  },
] as const;

export type DonationCategory = (typeof DONATION_CATEGORIES)[number];
export type DonationCategoryId = DonationCategory['id'];
export type DonationIcon = DonationCategory['icon'];

export const CUSTOM_AMOUNT = {
  min: 10_000,
  max: 5_000_000,
  step: 5_000,
} as const;

export function findCategory(categoryId: string): DonationCategory | undefined {
  return DONATION_CATEGORIES.find((category) => category.id === categoryId);
}

export function isDonationCategoryId(value: string): value is DonationCategoryId {
  return DONATION_CATEGORIES.some((category) => category.id === value);
}

/** پیام خطای فارسی یا null برای مبلغ معتبر. */
export function validateCustomAmount(amount: number): string | null {
  if (!Number.isFinite(amount) || !Number.isInteger(amount)) {
    return 'مبلغ باید یه عدد صحیح باشه.';
  }
  if (amount < CUSTOM_AMOUNT.min) {
    return 'کمترین مبلغ دلخواه ۱۰٬۰۰۰ تومانه.';
  }
  if (amount > CUSTOM_AMOUNT.max) {
    return 'بیشترین مبلغ دلخواه ۵٬۰۰۰٬۰۰۰ تومانه.';
  }
  return null;
}
