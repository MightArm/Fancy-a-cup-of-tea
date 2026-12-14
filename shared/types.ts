export type PaymentMode = 'demo' | 'live';

/**
 * pending  → منتظر پرداخت
 * paid     → پرداخت واقعی و تأییدشده در سمت سرور
 * failed   → پرداخت ناموفق یا مبلغ تأییدشده متفاوت با مبلغ رکورد
 * canceled → کاربر منصرف شده
 * demo     → نتیجهٔ شبیه‌سازی‌شده در حالت نمایشی؛ هرگز حمایت واقعی نیست
 */
export type DonationStatus = 'pending' | 'paid' | 'failed' | 'canceled' | 'demo';

export type DonationCategoryView = {
  id: string | null;
  title: string;
};

/** فقط داده‌ای که نمایش عمومی آن امن است. */
export type DonationView = {
  id: string;
  amountToman: number;
  currency: 'TOMAN';
  category: DonationCategoryView;
  status: DonationStatus;
  paymentMode: PaymentMode;
  createdAt: string;
};

export type SupporterInput = {
  name?: string;
  message?: string;
  isAnonymous?: boolean;
  publishConsent?: boolean;
};

export type CreateDonationRequest = {
  categoryId?: string;
  customAmount?: number;
  supporter?: SupporterInput;
};

export type CreateDonationResponse = {
  donation: DonationView;
  redirectUrl: string;
};

export type PublicSupporterMessage = {
  id: number;
  displayName: string;
  message: string;
  categoryTitle: string;
  createdAt: string;
};

export type MessagesResponse = {
  messages: PublicSupporterMessage[];
};

export type HealthResponse = {
  ok: true;
  paymentMode: PaymentMode;
};

export type ApiErrorBody = {
  error: string;
  fieldErrors?: Record<string, string>;
};
