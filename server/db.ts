import fs from 'node:fs';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {findCategory, type DonationCategoryId} from '../shared/donation.js';
import type {DonationStatus, DonationView, PaymentMode, PublicSupporterMessage} from '../shared/types.js';
import {env} from './env.js';

type DonationRow = {
  id: string;
  amount_toman: number;
  currency: 'TOMAN';
  category_id: string | null;
  status: DonationStatus;
  payment_mode: PaymentMode;
  payment_provider: string | null;
  payment_reference: string | null;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
};

type SupporterRow = {
  donation_id: string;
  name: string | null;
  message: string | null;
  is_anonymous: number;
  publish_consent: number;
  created_at: string;
};

type MessageRow = {
  id: number;
  donation_id: string;
  display_name: string | null;
  message: string;
  moderation_status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  moderated_at: string | null;
};

type PublicMessageRow = {
  id: number;
  display_name: string | null;
  message: string;
  category_id: string | null;
  created_at: string;
};

type ModerationStatus = MessageRow['moderation_status'];

fs.mkdirSync(path.dirname(env.databasePath), {recursive: true});

const db = new DatabaseSync(env.databasePath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS donations (
    id TEXT PRIMARY KEY,
    amount_toman INTEGER NOT NULL CHECK (amount_toman > 0),
    currency TEXT NOT NULL DEFAULT 'TOMAN' CHECK (currency = 'TOMAN'),
    category_id TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'paid', 'failed', 'canceled', 'demo')),
    payment_mode TEXT NOT NULL CHECK (payment_mode IN ('demo', 'live')),
    payment_provider TEXT,
    payment_reference TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    paid_at TEXT
  );

  CREATE TABLE IF NOT EXISTS donation_supporters (
    donation_id TEXT PRIMARY KEY REFERENCES donations(id) ON DELETE CASCADE,
    name TEXT,
    message TEXT,
    is_anonymous INTEGER NOT NULL DEFAULT 0 CHECK (is_anonymous IN (0, 1)),
    publish_consent INTEGER NOT NULL DEFAULT 0 CHECK (publish_consent IN (0, 1)),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS supporter_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    donation_id TEXT NOT NULL UNIQUE REFERENCES donations(id) ON DELETE CASCADE,
    display_name TEXT,
    message TEXT NOT NULL,
    moderation_status TEXT NOT NULL DEFAULT 'pending'
      CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_at TEXT NOT NULL,
    moderated_at TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_donations_payment_reference
    ON donations(payment_reference);
  CREATE INDEX IF NOT EXISTS idx_donations_status
    ON donations(status, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_supporter_messages_status
    ON supporter_messages(moderation_status, created_at DESC);
`);

const now = () => new Date().toISOString();

function transaction<T>(work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export type NewDonation = {
  amountToman: number;
  categoryId: DonationCategoryId | null;
  paymentMode: PaymentMode;
  paymentProvider: string;
  supporter: {
    name: string;
    message: string;
    isAnonymous: boolean;
    publishConsent: boolean;
  };
};

export function createDonation(input: NewDonation): string {
  const id = randomUUID();
  const createdAt = now();

  transaction(() => {
    db.prepare(
      `INSERT INTO donations
        (id, amount_toman, currency, category_id, status, payment_mode, payment_provider, created_at, updated_at)
       VALUES (?, ?, 'TOMAN', ?, 'pending', ?, ?, ?, ?)`,
    ).run(
      id,
      input.amountToman,
      input.categoryId,
      input.paymentMode,
      input.paymentProvider,
      createdAt,
      createdAt,
    );

    db.prepare(
      `INSERT INTO donation_supporters
        (donation_id, name, message, is_anonymous, publish_consent, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      input.supporter.isAnonymous ? null : input.supporter.name || null,
      input.supporter.message || null,
      input.supporter.isAnonymous ? 1 : 0,
      input.supporter.publishConsent ? 1 : 0,
      createdAt,
    );
  });

  return id;
}

export function getDonationRow(id: string): DonationRow | undefined {
  return db.prepare('SELECT * FROM donations WHERE id = ?').get(id) as DonationRow | undefined;
}

export function findDonationByPaymentReference(reference: string): DonationRow | undefined {
  return db
    .prepare('SELECT * FROM donations WHERE payment_reference = ?')
    .get(reference) as DonationRow | undefined;
}

export function toDonationView(row: DonationRow): DonationView {
  const category = row.category_id ? findCategory(row.category_id) : undefined;
  return {
    id: row.id,
    amountToman: row.amount_toman,
    currency: row.currency,
    category: {
      id: row.category_id,
      title: category?.title ?? 'مبلغ دلخواه',
    },
    status: row.status,
    paymentMode: row.payment_mode,
    createdAt: row.created_at,
  };
}

export function updatePaymentReference(id: string, reference: string) {
  db.prepare('UPDATE donations SET payment_reference = ?, updated_at = ? WHERE id = ?').run(
    reference,
    now(),
    id,
  );
}

/** تغییر وضعیت فقط اگر رکورد هنوز در وضعیت مورد انتظار باشد. */
export function transitionDonation(
  id: string,
  from: DonationStatus,
  to: DonationStatus,
): boolean {
  const timestamp = now();
  const result = db
    .prepare(
      `UPDATE donations
       SET status = ?, updated_at = ?, paid_at = CASE WHEN ? = 'paid' THEN ? ELSE paid_at END
       WHERE id = ? AND status = ?`,
    )
    .run(to, timestamp, to, timestamp, id, from);
  return Number(result.changes) === 1;
}

/**
 * فقط پرداخت واقعی و تأییدشده پیام عمومی می‌سازد. وضعیت اولیهٔ پیام «در انتظار
 * بازبینی» است تا هیچ محتوایی بدون تأیید مدیر منتشر نشود.
 */
export function createSupporterMessageIfEligible(donationId: string): boolean {
  const supporter = db
    .prepare('SELECT * FROM donation_supporters WHERE donation_id = ?')
    .get(donationId) as SupporterRow | undefined;
  const donation = getDonationRow(donationId);

  if (!supporter || !donation) return false;
  if (donation.status !== 'paid') return false;
  if (!supporter.publish_consent || !supporter.message) return false;

  const result = db
    .prepare(
      `INSERT OR IGNORE INTO supporter_messages
        (donation_id, display_name, message, moderation_status, created_at)
       VALUES (?, ?, ?, 'pending', ?)`,
    )
    .run(
      donationId,
      supporter.is_anonymous ? null : (supporter.name || ''),
      supporter.message,
      now(),
    );

  return Number(result.changes) === 1;
}

export function finalizeVerifiedPayment(params: {
  donationId: string;
  amountToman: number;
  reference: string;
}): 'paid' | 'already_paid' | 'amount_mismatch' | 'not_pending' | 'reference_mismatch' {
  const row = getDonationRow(params.donationId);
  if (!row) return 'not_pending';
  if (row.status === 'paid') return 'already_paid';
  if (row.status !== 'pending') return 'not_pending';
  if (row.payment_reference !== params.reference) return 'reference_mismatch';

  if (row.amount_toman !== params.amountToman) {
    transitionDonation(params.donationId, 'pending', 'failed');
    return 'amount_mismatch';
  }

  const changed = transaction(() => {
    const paid = transitionDonation(params.donationId, 'pending', 'paid');
    if (!paid) return false;
    updatePaymentReference(params.donationId, params.reference);
    return true;
  });

  if (!changed) return 'not_pending';
  try {
    createSupporterMessageIfEligible(params.donationId);
  } catch (error) {
    // پرداخت تأییدشده نباید به‌خاطر خطای ساخت پیام از بین برود.
    console.error('[db] could not create supporter message after verified payment', error);
  }
  return 'paid';
}

export function getPublicMessages(limit: number): PublicSupporterMessage[] {
  const rows = db
    .prepare(
      `SELECT sm.id, sm.display_name, sm.message, sm.created_at, d.category_id
       FROM supporter_messages sm
       JOIN donations d ON d.id = sm.donation_id
       WHERE sm.moderation_status = 'approved'
         AND d.status = 'paid'
       ORDER BY sm.created_at DESC
       LIMIT ?`,
    )
    .all(limit) as PublicMessageRow[];

  return rows.map((row) => ({
    id: row.id,
    displayName:
      row.display_name === null ? 'مهمون ناشناس' : row.display_name || 'مهمون',
    message: row.message,
    categoryTitle: row.category_id
      ? (findCategory(row.category_id)?.title ?? 'مبلغ دلخواه')
      : 'مبلغ دلخواه',
    createdAt: row.created_at,
  }));
}

export function listSupporterMessages(status?: ModerationStatus) {
  const sql = `SELECT sm.*, d.status AS donation_status, d.amount_toman, d.category_id
    FROM supporter_messages sm
    JOIN donations d ON d.id = sm.donation_id
    ${status ? 'WHERE sm.moderation_status = ?' : ''}
    ORDER BY sm.created_at DESC`;
  return (status ? db.prepare(sql).all(status) : db.prepare(sql).all()) as Array<
    MessageRow & {donation_status: DonationStatus; amount_toman: number; category_id: string | null}
  >;
}

export function moderateSupporterMessage(id: number, status: ModerationStatus): boolean {
  const result = db
    .prepare(
      `UPDATE supporter_messages
       SET moderation_status = ?, moderated_at = ?
       WHERE id = ?
         AND EXISTS (
           SELECT 1 FROM donations d
           WHERE d.id = supporter_messages.donation_id AND d.status = 'paid'
         )`,
    )
    .run(status, now(), id);
  return Number(result.changes) === 1;
}

export function deleteSupporterMessage(id: number): boolean {
  const result = db.prepare('DELETE FROM supporter_messages WHERE id = ?').run(id);
  return Number(result.changes) === 1;
}

export function listDonations(status?: DonationStatus) {
  return (status
    ? db.prepare('SELECT * FROM donations WHERE status = ? ORDER BY created_at DESC').all(status)
    : db.prepare('SELECT * FROM donations ORDER BY created_at DESC').all()) as DonationRow[];
}

export function closeDatabase() {
  db.close();
}
