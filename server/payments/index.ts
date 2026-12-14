import {env} from '../env.js';
import {demoGateway} from './demo.js';
import type {PaymentGateway} from './types.js';

/**
 * آداپتور فعال را برمی‌گرداند. در حالت live هیچ آداپتور واقعی ثبت نشده است،
 * بنابراین null برمی‌گردد و API با خطای پیکربندی پاسخ می‌دهد؛ این یعنی
 * «fail closed» و هرگز پرداخت واقعی جعلی ساخته نمی‌شود.
 *
 * برای افزودن درگاه واقعی، اینجا آداپتور خودتان را برگردانید.
 */
export function getPaymentGateway(): PaymentGateway | null {
  if (env.paymentMode === 'demo') return demoGateway;
  return null;
}

export function paymentNotConfiguredMessage(): string {
  return 'درگاه پرداخت واقعی هنوز پیکربندی نشده است. برای فعال‌سازی، یک آداپتور در server/payments/ پیاده کنید و PAYMENT_MODE=live بگذارید.';
}
