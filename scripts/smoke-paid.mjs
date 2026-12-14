import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = path.resolve('data', 'smoke-paid.db');
for (const file of [dbPath, `${dbPath}-wal`, `${dbPath}-shm`]) {
  fs.rmSync(file, {force: true});
}

process.env.DATABASE_PATH = dbPath;
process.env.PAYMENT_MODE = 'demo';

const db = await import(new URL('../server-dist/server/db.js', import.meta.url));

function createPaidDonation({
  amountToman,
  reference,
  name,
  message,
  isAnonymous = false,
  publishConsent = true,
  paymentMode = 'live',
}) {
  const id = db.createDonation({
    amountToman,
    categoryId: 'tea',
    paymentMode,
    paymentProvider: 'smoke-test',
    supporter: {name, message, isAnonymous, publishConsent},
  });
  db.updatePaymentReference(id, reference);
  return id;
}

try {
  // 1) پرداخت تأییدشده + اجازهٔ انتشار: پیام فقط بعد از تأیید مدیر عمومی می‌شود.
  const paidId = createPaidDonation({
    amountToman: 50_000,
    reference: 'smoke-ref-1',
    name: 'سارا',
    message: 'برای چای‌های سردشده‌ای که به سلام نمی‌رسن.',
  });
  assert.equal(
    db.finalizeVerifiedPayment({
      donationId: paidId,
      amountToman: 50_000,
      reference: 'smoke-ref-1',
    }),
    'paid',
  );
  assert.equal(db.getPublicMessages(10).some((item) => item.message.includes('چای‌های سردشده')), false);

  const pending = db.listSupporterMessages('pending');
  const paidMessage = pending.find((item) => item.donation_id === paidId);
  assert.ok(paidMessage, 'approved candidate message should exist');
  assert.equal(db.moderateSupporterMessage(paidMessage.id, 'approved'), true);
  const publicAfterApproval = db.getPublicMessages(10);
  const publicPaid = publicAfterApproval.find((item) => item.id === paidMessage.id);
  assert.ok(publicPaid, 'approved paid message should be public');
  assert.equal(publicPaid.displayName, 'سارا');

  // 2) ناشناس: نام نباید در پیام عمومی دیده شود.
  const anonymousId = createPaidDonation({
    amountToman: 20_000,
    reference: 'smoke-ref-2',
    name: 'سارا',
    message: 'یه چای ناشناس برای شب‌های طولانی.',
    isAnonymous: true,
  });
  assert.equal(
    db.finalizeVerifiedPayment({
      donationId: anonymousId,
      amountToman: 20_000,
      reference: 'smoke-ref-2',
    }),
    'paid',
  );
  const anonymousPending = db
    .listSupporterMessages('pending')
    .find((item) => item.donation_id === anonymousId);
  assert.ok(anonymousPending, 'anonymous message should exist');
  assert.equal(anonymousPending.display_name, null);
  assert.equal(db.moderateSupporterMessage(anonymousPending.id, 'approved'), true);
  const publicAnonymous = db
    .getPublicMessages(10)
    .find((item) => item.id === anonymousPending.id);
  assert.ok(publicAnonymous, 'approved anonymous message should be public');
  assert.equal(publicAnonymous.displayName, 'مهمون ناشناس');

  // 3) بدون اجازهٔ انتشار: هرگز پیام ساخته نمی‌شود.
  const noConsentId = createPaidDonation({
    amountToman: 20_000,
    reference: 'smoke-ref-3',
    name: 'سارا',
    message: 'این پیام نباید عمومی شود.',
    publishConsent: false,
  });
  assert.equal(
    db.finalizeVerifiedPayment({
      donationId: noConsentId,
      amountToman: 20_000,
      reference: 'smoke-ref-3',
    }),
    'paid',
  );
  assert.equal(
    db.listSupporterMessages().some((item) => item.donation_id === noConsentId),
    false,
  );

  // 4) وضعیت demo هرگز پیام عمومی نمی‌سازد.
  const demoId = db.createDonation({
    amountToman: 20_000,
    categoryId: 'sugar',
    paymentMode: 'demo',
    paymentProvider: 'demo',
    supporter: {
      name: 'سارا',
      message: 'این هم آزمایشی است.',
      isAnonymous: false,
      publishConsent: true,
    },
  });
  assert.equal(db.transitionDonation(demoId, 'pending', 'demo'), true);
  assert.equal(db.createSupporterMessageIfEligible(demoId), false);
  assert.equal(
    db.listSupporterMessages().some((item) => item.donation_id === demoId),
    false,
  );

  // 5) مبلغ ناهمخوان: failed، نه paid.
  const mismatchId = createPaidDonation({
    amountToman: 20_000,
    reference: 'smoke-ref-5',
    name: '',
    message: '',
    publishConsent: false,
  });
  assert.equal(
    db.finalizeVerifiedPayment({
      donationId: mismatchId,
      amountToman: 25_000,
      reference: 'smoke-ref-5',
    }),
    'amount_mismatch',
  );
  assert.equal(db.getDonationRow(mismatchId).status, 'failed');

  // 6) مرجع ناهمخوان: هیچ تغییری در وضعیت نمی‌دهد.
  const refMismatchId = createPaidDonation({
    amountToman: 20_000,
    reference: 'smoke-ref-6a',
    name: '',
    message: '',
    publishConsent: false,
  });
  assert.equal(
    db.finalizeVerifiedPayment({
      donationId: refMismatchId,
      amountToman: 20_000,
      reference: 'smoke-ref-6b',
    }),
    'reference_mismatch',
  );
  assert.equal(db.getDonationRow(refMismatchId).status, 'pending');

  // 7) حذف پیام عمومی.
  assert.equal(db.deleteSupporterMessage(publicPaid.id), true);
  assert.equal(db.getPublicMessages(10).some((item) => item.id === publicPaid.id), false);

  console.log('smoke-paid: all assertions passed');
} finally {
  db.closeDatabase();
  for (const file of [dbPath, `${dbPath}-wal`, `${dbPath}-shm`]) {
    fs.rmSync(file, {force: true});
  }
}
