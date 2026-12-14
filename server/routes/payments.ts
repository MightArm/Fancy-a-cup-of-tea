import {Router, type Request, type Response} from 'express';
import {findDonationByPaymentReference, finalizeVerifiedPayment, getDonationRow, transitionDonation} from '../db.js';
import {env} from '../env.js';
import {getPaymentGateway, paymentNotConfiguredMessage} from '../payments/index.js';
import {rateLimit} from '../rateLimit.js';
import {isUuid} from '../validation.js';

export const paymentsRouter = Router();

paymentsRouter.use(rateLimit({scope: 'payments', windowMs: 60_000, max: 60}));

function flattenParams(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(req.query)) {
    if (typeof value === 'string') out[key] = value;
    else if (Array.isArray(value) && typeof value[0] === 'string') out[key] = value[0];
  }
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    for (const [key, value] of Object.entries(req.body as Record<string, unknown>)) {
      if (typeof value === 'string') out[key] = value;
      else if (typeof value === 'number') out[key] = String(value);
    }
  }
  return out;
}

/**
 * بازگشت از درگاه. هرگز صرفِ رسیدن به این آدرس مدرک موفقیت نیست:
 * نتیجه فقط از طریق verifyPayment همان درگاه و با تطبیق مبلغ تأیید می‌شود.
 * تکمیل دوباره هم با transition اتمیک و reference یکتا بی‌اثر است.
 */
async function handleCallback(req: Request, res: Response) {
  if (env.paymentMode !== 'live') {
    return res.status(501).json({
      error: 'درگاه واقعی در حالت نمایشی فعال نیست. این آدرس فقط برای اتصال آیندهٔ درگاه آماده شده است.',
    });
  }

  const gateway = getPaymentGateway();
  if (!gateway) {
    return res.status(503).json({error: paymentNotConfiguredMessage()});
  }
  if (req.params.provider !== gateway.id) {
    return res.status(404).json({error: 'درگاه شناخته نشد.'});
  }

  const params = flattenParams(req);
  const referenceHint =
    params.reference ?? params.authority ?? params.Authority ?? params.id ?? params.token ?? '';
  const donationHint = params.donation ?? params.donationId ?? '';

  const hintRow = isUuid(donationHint) ? getDonationRow(donationHint) : undefined;

  let verification;
  try {
    verification = await gateway.verifyPayment({reference: referenceHint, params});
  } catch (error) {
    console.error('[payments] verification request failed', error);
    return res.status(502).json({
      error: 'تأیید پرداخت با درگاه برقرار نشد. وضعیت حمایت تغییر نکرده است.',
    });
  }

  if (!verification.verified) {
    // فقط شکست قطعی را ثبت می‌کنیم. پارامترهای نامعتبر یا ناقص نباید یک
    // پرداخت در انتظار را با درخواست جعلی failed کنند.
    if (verification.failureConfirmed && hintRow && hintRow.status === 'pending') {
      transitionDonation(hintRow.id, 'pending', 'failed');
    }
    if (hintRow) {
      return res.redirect(303, `${env.publicSiteUrl}/donation/${encodeURIComponent(hintRow.id)}`);
    }
    return res.status(400).json({error: 'پرداخت تأیید نشد.'});
  }

  if (!verification.reference) {
    return res.status(502).json({error: 'درگاه مرجع پرداخت برنگرداند؛ نتیجه تأیید نشد.'});
  }

  const donation = hintRow ?? findDonationByPaymentReference(verification.reference);
  if (!donation) {
    return res.status(404).json({error: 'حمایت مربوط به این پرداخت پیدا نشد.'});
  }
  if (donation.payment_mode !== 'live' || donation.payment_provider !== gateway.id) {
    return res.status(409).json({error: 'این پرداخت با رکورد حمایت هم‌خوانی ندارد.'});
  }
  if (!donation.payment_reference || donation.payment_reference !== verification.reference) {
    return res.status(409).json({error: 'مرجع پرداخت با رکورد حمایت هم‌خوانی ندارد.'});
  }
  if (verification.amountToman === undefined) {
    // بدون مبلغ تأییدشده، هرگز paid علامت نمی‌زنیم.
    return res.status(502).json({
      error: 'درگاه مبلغ تأییدشده را برنگرداند؛ حمایت برای بررسی دستی در انتظار ماند.',
    });
  }

  finalizeVerifiedPayment({
    donationId: donation.id,
    amountToman: verification.amountToman,
    reference: verification.reference,
  });

  return res.redirect(303, `${env.publicSiteUrl}/donation/${encodeURIComponent(donation.id)}`);
}

paymentsRouter.get('/callback/:provider', handleCallback);
paymentsRouter.post('/callback/:provider', handleCallback);
