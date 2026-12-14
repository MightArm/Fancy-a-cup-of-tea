import fs from 'node:fs';
import path from 'node:path';

/**
 * خواندن .env بدون وابستگی اضافه. متغیرهایی که از قبل در محیط تنظیم شده‌اند
 * اولویت دارند (process.loadEnvFile مقادیر موجود را بازنویسی نمی‌کند).
 */
export function loadEnvFiles(cwd = process.cwd()) {
  for (const name of ['.env', '.env.local']) {
    const file = path.resolve(cwd, name);
    if (fs.existsSync(file)) {
      process.loadEnvFile(file);
    }
  }
}

loadEnvFiles();

function int(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const port = int(process.env.PORT, 3006);
const paymentModeRaw = (process.env.PAYMENT_MODE ?? 'demo').trim().toLowerCase();

if (paymentModeRaw !== 'demo' && paymentModeRaw !== 'live') {
  throw new Error('PAYMENT_MODE باید یا demo باشد یا live.');
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port,
  publicSiteUrl: (process.env.PUBLIC_SITE_URL?.trim() || `http://localhost:${port}`).replace(/\/+$/, ''),
  databasePath: path.resolve(process.cwd(), process.env.DATABASE_PATH?.trim() || './data/donations.db'),
  paymentMode: paymentModeRaw as 'demo' | 'live',
  paymentProvider: process.env.PAYMENT_PROVIDER?.trim() || '',
  trustProxy: process.env.TRUST_PROXY === '1' || process.env.TRUST_PROXY === 'true',
} as const;
