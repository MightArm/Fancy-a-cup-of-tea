/**
 * قرارداد مستقل از درگاه.
 *
 * برای فعال‌کردن پرداخت واقعی:
 *  1. یک آداپتور جدید در همین پوشه بسازید که این interface را پیاده کند.
 *  2. کلیدها را فقط از process.env بخوانید (هرگز با پیشوند VITE_).
 *  3. createPayment باید کاربر را به صفحهٔ درگاه هدایت کند و یک reference
 *     قابل جست‌وجو برگرداند.
 *  4. verifyPayment باید نتیجه را مستقیماً از API درگاه تأیید کند و مبلغ
 *     تأییدشده را برگرداند. پارامترهای URL به‌تنهایی مدرک پرداخت نیستند.
 *  5. آداپتور را در payments/index.ts ثبت کنید و PAYMENT_MODE=live بگذارید.
 */
export type CreatePaymentInput = {
  donationId: string;
  amountToman: number;
  callbackUrl: string;
  description: string;
};

export type CreatePaymentResult = {
  redirectUrl: string;
  reference: string;
};

export type VerifyPaymentInput = {
  reference: string;
  /** پارامترهای برگشتی از درگاه؛ هرگز به‌تنهایی قابل اعتماد نیستند. */
  params: Record<string, string>;
};

export type VerifyPaymentResult = {
  verified: boolean;
  reference: string;
  amountToman?: number;
  /**
   * فقط وقتی true است که درگاه قطعاً پرداخت را ناموفق/لغوشده اعلام کرده باشد.
   * برای پاسخ نامعتبر یا مبهم، false بگذارید تا رکورد در pending بماند.
   */
  failureConfirmed?: boolean;
  raw?: unknown;
};

export interface PaymentGateway {
  id: string;
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult>;
}
