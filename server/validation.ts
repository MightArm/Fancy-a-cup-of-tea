import {
  findCategory,
  isDonationCategoryId,
  validateCustomAmount,
  type DonationCategoryId,
} from '../shared/donation.js';
import type {SupporterInput} from '../shared/types.js';

export type ParsedDonation = {
  categoryId: DonationCategoryId | null;
  amountToman: number;
  supporter: {
    name: string;
    message: string;
    isAnonymous: boolean;
    publishConsent: boolean;
  };
};

export type ValidationFailure = {
  ok: false;
  error: string;
  fieldErrors: Record<string, string>;
};

export type ValidationSuccess = {ok: true; value: ParsedDonation};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}

/**
 * متن‌های کاربر را تمیز می‌کند: نویسه‌های کنترلی و جهت‌دهی نامرئی را حذف
 * می‌کند، اما نیم‌فاصله (U+200C) را نگه می‌دارد. خروجی همیشه متن ساده است؛
 * نمایش آن در React به‌صورت خودکار escape می‌شود.
 */
export function sanitizeText(raw: unknown, maxLength: number, multiline = false): string {
  if (typeof raw !== 'string') return '';
  let value = raw
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
    .replace(/[\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[ \t]+/g, ' ');

  if (!multiline) {
    value = value.replace(/\n+/g, ' ');
  } else {
    value = value.replace(/\n{3,}/g, '\n\n');
  }

  const chars = Array.from(value.trim());
  return (chars.length > maxLength ? chars.slice(0, maxLength).join('') : chars.join('')).trim();
}

export function validateDonationBody(body: unknown): ValidationSuccess | ValidationFailure {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return {ok: false, error: 'درخواست معتبر نیست.', fieldErrors: {}};
  }

  const input = body as Record<string, unknown>;
  const rawCategory = input.categoryId;
  const rawCustom = input.customAmount;
  const hasCategory = typeof rawCategory === 'string' && rawCategory.length > 0;
  const hasCustom = rawCustom !== undefined && rawCustom !== null && rawCustom !== '';

  if (hasCategory && hasCustom) {
    return {
      ok: false,
      error: 'فقط یکی از گزینه‌های حمایت یا مبلغ دلخواه را انتخاب کن.',
      fieldErrors: {customAmount: 'یا یه گزینه انتخاب کن یا مبلغ دلخواه بنویس.'},
    };
  }

  let categoryId: DonationCategoryId | null = null;
  let amountToman = 0;

  if (hasCategory) {
    if (typeof rawCategory !== 'string' || !isDonationCategoryId(rawCategory)) {
      return {
        ok: false,
        error: 'گزینهٔ حمایت شناخته نشد.',
        fieldErrors: {category: 'یه گزینهٔ معتبر انتخاب کن.'},
      };
    }
    categoryId = rawCategory;
    amountToman = findCategory(rawCategory)!.amountToman;
  } else if (hasCustom) {
    if (typeof rawCustom !== 'number' || !Number.isInteger(rawCustom)) {
      return {
        ok: false,
        error: 'مبلغ دلخواه باید یه عدد صحیح باشه.',
        fieldErrors: {customAmount: 'مبلغ رو به تومان و بدون اعشار وارد کن.'},
      };
    }
    const amountError = validateCustomAmount(rawCustom);
    if (amountError) {
      return {ok: false, error: amountError, fieldErrors: {customAmount: amountError}};
    }
    amountToman = rawCustom;
  } else {
    return {
      ok: false,
      error: 'اول یه گزینه یا مبلغ دلخواه انتخاب کن.',
      fieldErrors: {category: 'اول مبلغ حمایتت رو انتخاب کن.'},
    };
  }

  const supporterRaw =
    typeof input.supporter === 'object' && input.supporter !== null && !Array.isArray(input.supporter)
      ? (input.supporter as SupporterInput)
      : {};

  const isAnonymous = supporterRaw.isAnonymous === true;
  const publishConsent = supporterRaw.publishConsent === true;
  const name = isAnonymous ? '' : sanitizeText(supporterRaw.name, 60);
  const message = sanitizeText(supporterRaw.message, 400, true);

  if (supporterRaw.name !== undefined && typeof supporterRaw.name !== 'string') {
    return {
      ok: false,
      error: 'نام باید متن باشد.',
      fieldErrors: {name: 'نام رو به‌صورت متن بنویس.'},
    };
  }
  if (supporterRaw.message !== undefined && typeof supporterRaw.message !== 'string') {
    return {
      ok: false,
      error: 'پیام باید متن باشد.',
      fieldErrors: {message: 'پیام رو به‌صورت متن بنویس.'},
    };
  }
  if (!isAnonymous && typeof supporterRaw.name === 'string' && Array.from(supporterRaw.name.trim()).length > 60) {
    return {
      ok: false,
      error: 'نام خیلی بلنده.',
      fieldErrors: {name: 'نام حداکثر ۶۰ نویسه باشه.'},
    };
  }
  if (typeof supporterRaw.message === 'string' && Array.from(supporterRaw.message.trim()).length > 400) {
    return {
      ok: false,
      error: 'پیام خیلی بلنده.',
      fieldErrors: {message: 'پیام حداکثر ۴۰۰ نویسه باشه.'},
    };
  }
  if (publishConsent && !message) {
    return {
      ok: false,
      error: 'برای انتشار، یه پیام کوتاه هم بنویس.',
      fieldErrors: {consent: 'برای نمایش عمومی، یه پیام کوتاه بنویس.'},
    };
  }

  return {
    ok: true,
    value: {
      categoryId,
      amountToman,
      supporter: {name, message, isAnonymous, publishConsent},
    },
  };
}
