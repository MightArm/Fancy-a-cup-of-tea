import type {CreatePaymentInput, CreatePaymentResult, PaymentGateway, VerifyPaymentResult} from './types.js';

/**
 * درگاه نمایشی: هیچ تراکنش بانکی انجام نمی‌شود.
 *
 * تنها کاری که می‌کند این است که کاربر را به یک صفحهٔ کاملاً مشخص‌شدهٔ
 * «حالت نمایشی» در خود سایت می‌فرستد. تکمیل آن صفحه رکورد را با وضعیت
 * `demo` ذخیره می‌کند؛ نه `paid`. بنابراین هیچ‌وقت به‌عنوان حمایت واقعی
 * شمرده نمی‌شود و در بخش پیام‌های مهمان‌ها هم نمایش داده نمی‌شود.
 */
export const demoGateway: PaymentGateway = {
  id: 'demo',
  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    return {
      redirectUrl: `/demo-payment/${encodeURIComponent(input.donationId)}`,
      reference: `demo_${input.donationId}`,
    };
  },
  async verifyPayment(): Promise<VerifyPaymentResult> {
    return {
      verified: false,
      reference: '',
      raw: {reason: 'در حالت نمایشی، تأیید پرداخت واقعی وجود ندارد.'},
    };
  },
};
