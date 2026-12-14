import {Router} from 'express';
import type {CreateDonationResponse, DonationView} from '../../shared/types.js';
import {
  createDonation,
  getDonationRow,
  toDonationView,
  transitionDonation,
  updatePaymentReference,
} from '../db.js';
import {env} from '../env.js';
import {getPaymentGateway, paymentNotConfiguredMessage} from '../payments/index.js';
import {rateLimit} from '../rateLimit.js';
import {isUuid, validateDonationBody} from '../validation.js';

export const donationsRouter = Router();

const createLimiter = rateLimit({scope: 'donation-create', windowMs: 15 * 60_000, max: 10});
const readLimiter = rateLimit({scope: 'donation-read', windowMs: 60_000, max: 120});
const actionLimiter = rateLimit({scope: 'donation-action', windowMs: 15 * 60_000, max: 30});

donationsRouter.post('/', createLimiter, async (req, res) => {
  const parsed = validateDonationBody(req.body);
  if (!parsed.ok) {
    return res.status(400).json({error: parsed.error, fieldErrors: parsed.fieldErrors});
  }

  const gateway = getPaymentGateway();
  if (!gateway) {
    return res.status(503).json({error: paymentNotConfiguredMessage()});
  }

  const donationId = createDonation({
    amountToman: parsed.value.amountToman,
    categoryId: parsed.value.categoryId,
    paymentMode: env.paymentMode,
    paymentProvider: gateway.id,
    supporter: parsed.value.supporter,
  });

  try {
    const payment = await gateway.createPayment({
      donationId,
      amountToman: parsed.value.amountToman,
      callbackUrl: `${env.publicSiteUrl}/api/payments/callback/${encodeURIComponent(gateway.id)}?donation=${encodeURIComponent(donationId)}`,
      description: 'حمایت از ترجمه — یه چای مهمونمون کن',
    });

    updatePaymentReference(donationId, payment.reference);
    const row = getDonationRow(donationId);
    if (!row) throw new Error('Donation disappeared after creation.');

    const body: CreateDonationResponse = {
      donation: toDonationView(row),
      redirectUrl: payment.redirectUrl,
    };
    res.setHeader('Cache-Control', 'no-store');
    return res.status(201).json(body);
  } catch (error) {
    transitionDonation(donationId, 'pending', 'failed');
    console.error('[payments] createPayment failed', error);
    return res.status(502).json({
      error: 'ارتباط با درگاه پرداخت برقرار نشد. چند لحظهٔ دیگه دوباره امتحان کن.',
    });
  }
});

donationsRouter.get('/:id', readLimiter, (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({error: 'شناسهٔ حمایت معتبر نیست.'});
  }
  const row = getDonationRow(req.params.id);
  if (!row) {
    return res.status(404).json({error: 'این حمایت پیدا نشد.'});
  }
  res.setHeader('Cache-Control', 'no-store');
  const donation: DonationView = toDonationView(row);
  return res.json({donation});
});

/**
 * فقط در حالت نمایشی. نتیجه با وضعیت `demo` ذخیره می‌شود و هیچ‌وقت
 * به‌عنوان پرداخت واقعی یا پیام عمومی در نظر گرفته نمی‌شود.
 */
donationsRouter.post('/:id/demo-complete', actionLimiter, (req, res) => {
  if (env.paymentMode !== 'demo') {
    return res.status(404).json({error: 'حالت نمایشی فعال نیست.'});
  }
  if (!isUuid(req.params.id)) {
    return res.status(400).json({error: 'شناسهٔ حمایت معتبر نیست.'});
  }

  const row = getDonationRow(req.params.id);
  if (!row) return res.status(404).json({error: 'این حمایت پیدا نشد.'});
  if (row.payment_mode !== 'demo') {
    return res.status(409).json({error: 'این حمایت مربوط به پرداخت واقعی است.'});
  }
  if (row.status === 'demo') {
    res.setHeader('Cache-Control', 'no-store');
    return res.json({donation: toDonationView(row)});
  }
  if (row.status !== 'pending') {
    return res.status(409).json({error: 'این حمایت دیگر قابل تکمیل نیست.'});
  }

  const changed = transitionDonation(row.id, 'pending', 'demo');
  const updated = getDonationRow(row.id);
  if (!changed || !updated) {
    return res.status(409).json({error: 'وضعیت این حمایت تغییر کرده است. صفحه را تازه کن.'});
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.json({donation: toDonationView(updated)});
});

donationsRouter.post('/:id/cancel', actionLimiter, (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({error: 'شناسهٔ حمایت معتبر نیست.'});
  }
  const row = getDonationRow(req.params.id);
  if (!row) return res.status(404).json({error: 'این حمایت پیدا نشد.'});
  if (row.status === 'canceled') {
    res.setHeader('Cache-Control', 'no-store');
    return res.json({donation: toDonationView(row)});
  }
  if (row.status !== 'pending') {
    return res.status(409).json({error: 'این حمایت دیگر قابل لغو نیست.'});
  }
  transitionDonation(row.id, 'pending', 'canceled');
  const updated = getDonationRow(row.id)!;
  res.setHeader('Cache-Control', 'no-store');
  return res.json({donation: toDonationView(updated)});
});
