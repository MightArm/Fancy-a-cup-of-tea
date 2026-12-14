import {argv, exit} from 'node:process';
import {
  closeDatabase,
  deleteSupporterMessage,
  listDonations,
  listSupporterMessages,
  moderateSupporterMessage,
} from './db.js';

/**
 * مدیریت پیام‌های مهمان‌ها از خط فرمان.
 *
 *   npm run messages -- list [pending|approved|rejected|all]
 *   npm run messages -- approve <id>
 *   npm run messages -- reject <id>
 *   npm run messages -- remove <id>
 *   npm run messages -- donations [status]
 */
const [command = 'help', arg] = argv.slice(2);

function usage() {
  console.log(`Usage:
  npm run messages -- list [pending|approved|rejected|all]
  npm run messages -- approve <id>
  npm run messages -- reject <id>
  npm run messages -- remove <id>
  npm run messages -- donations [pending|paid|failed|canceled|demo]

Only donations with server-verified "paid" status can have messages approved.`);
}

function parseId(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function printMessages(status: 'pending' | 'approved' | 'rejected' | undefined) {
  const rows = listSupporterMessages(status);
  if (rows.length === 0) {
    console.log('No messages found.');
    return;
  }
  for (const row of rows) {
    console.log(
      `#${row.id}  [${row.moderation_status}]  donation=${row.donation_status}  ${row.created_at}`,
    );
    console.log(`  name: ${row.display_name === null ? 'anonymous' : row.display_name || 'no name'}`);
    console.log(`  msg : ${row.message.replace(/\n/g, ' / ')}`);
  }
}

function main() {
  if (command === 'help' || command === '--help' || command === '-h') {
    usage();
    return;
  }

  if (command === 'list') {
    const status = arg === 'all' ? undefined : (arg ?? 'pending');
    if (status !== undefined && !['pending', 'approved', 'rejected'].includes(status)) {
      console.error('Unknown status:', status);
      usage();
      exit(1);
    }
    printMessages(status as 'pending' | 'approved' | 'rejected' | undefined);
    return;
  }

  if (command === 'approve' || command === 'reject') {
    const id = parseId(arg);
    if (!id) {
      console.error('Provide a numeric message id.');
      usage();
      exit(1);
    }
    const ok = moderateSupporterMessage(id, command === 'approve' ? 'approved' : 'rejected');
    if (!ok) {
      console.error('Message not found, or its donation is not server-verified as paid.');
      exit(1);
    }
    console.log(`Message #${id} marked as ${command === 'approve' ? 'approved' : 'rejected'}.`);
    return;
  }

  if (command === 'remove') {
    const id = parseId(arg);
    if (!id) {
      console.error('Provide a numeric message id.');
      usage();
      exit(1);
    }
    if (!deleteSupporterMessage(id)) {
      console.error('Message not found.');
      exit(1);
    }
    console.log(`Message #${id} removed.`);
    return;
  }

  if (command === 'donations') {
    const status = arg;
    if (
      status !== undefined &&
      !['pending', 'paid', 'failed', 'canceled', 'demo'].includes(status)
    ) {
      console.error('Unknown donation status:', status);
      usage();
      exit(1);
    }
    const rows = listDonations(status as 'pending' | 'paid' | 'failed' | 'canceled' | 'demo' | undefined);
    if (rows.length === 0) {
      console.log('No donations found.');
      return;
    }
    for (const row of rows) {
      console.log(
        `${row.id}  ${row.status.padEnd(9)} ${row.amount_toman.toLocaleString('en-US')} T  ${row.payment_mode}  ${row.created_at}`,
      );
    }
    return;
  }

  usage();
  exit(1);
}

try {
  main();
} finally {
  closeDatabase();
}
