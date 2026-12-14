import assert from 'node:assert/strict';

const base = (process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:3010').replace(/\/+$/, '');

async function request(path, {method = 'GET', body, headers = {}} = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    redirect: 'manual',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? {'Content-Type': 'application/json'} : {}),
      ...headers,
    },
    ...(body !== undefined ? {body: typeof body === 'string' ? body : JSON.stringify(body)} : {}),
  });

  const contentType = response.headers.get('content-type') ?? '';
  const text = await response.text();
  let json = null;
  if (contentType.includes('application/json') && text) {
    json = JSON.parse(text);
  }
  return {status: response.status, headers: response.headers, text, json};
}

function expectStatus(result, status, label) {
  assert.equal(result.status, status, `${label}: expected ${status}, got ${result.status} (${result.text.slice(0, 200)})`);
}

const health = await request('/api/health');
expectStatus(health, 200, 'health');
assert.equal(health.json.ok, true);
assert.equal(health.json.paymentMode, 'demo');
assert.equal(health.headers.get('cache-control'), 'no-store');
assert.equal(health.headers.get('x-powered-by'), null);
assert.ok(health.headers.get('content-security-policy')?.includes("default-src 'self'"));

const emptyMessages = await request('/api/messages');
expectStatus(emptyMessages, 200, 'messages');
assert.ok(Array.isArray(emptyMessages.json.messages));
assert.ok(emptyMessages.headers.get('cache-control')?.includes('max-age=30'));

const uniqueMessage = 'پیام تست HTTP که نباید در حالت نمایشی عمومی شود.';
const created = await request('/api/donations', {
  method: 'POST',
  body: {
    categoryId: 'tea',
    supporter: {
      name: 'تست',
      message: uniqueMessage,
      isAnonymous: false,
      publishConsent: true,
    },
  },
});
expectStatus(created, 201, 'create category donation');
assert.equal(created.json.donation.amountToman, 50_000);
assert.equal(created.json.donation.status, 'pending');
assert.equal(created.json.donation.paymentMode, 'demo');
assert.equal(created.json.donation.category.id, 'tea');
assert.equal(created.json.redirectUrl, `/demo-payment/${created.json.donation.id}`);
assert.deepEqual(
  Object.keys(created.json.donation).sort(),
  ['amountToman', 'category', 'createdAt', 'currency', 'id', 'paymentMode', 'status'].sort(),
);

const donationId = created.json.donation.id;
const readBack = await request(`/api/donations/${donationId}`);
expectStatus(readBack, 200, 'read donation');
assert.equal(readBack.json.donation.status, 'pending');
assert.equal(readBack.headers.get('cache-control'), 'no-store');

const demoDone = await request(`/api/donations/${donationId}/demo-complete`, {method: 'POST'});
expectStatus(demoDone, 200, 'demo complete');
assert.equal(demoDone.json.donation.status, 'demo');

const demoAgain = await request(`/api/donations/${donationId}/demo-complete`, {method: 'POST'});
expectStatus(demoAgain, 200, 'demo complete is idempotent');
assert.equal(demoAgain.json.donation.status, 'demo');

const afterDemoMessages = await request('/api/messages');
expectStatus(afterDemoMessages, 200, 'messages after demo');
assert.equal(afterDemoMessages.json.messages.some((item) => item.message === uniqueMessage), false);

const custom = await request('/api/donations', {
  method: 'POST',
  body: {customAmount: 75_000, supporter: {isAnonymous: true}},
});
expectStatus(custom, 201, 'create custom donation');
assert.equal(custom.json.donation.amountToman, 75_000);
assert.equal(custom.json.donation.category.id, null);

const customId = custom.json.donation.id;
const canceled = await request(`/api/donations/${customId}/cancel`, {method: 'POST'});
expectStatus(canceled, 200, 'cancel');
assert.equal(canceled.json.donation.status, 'canceled');

const completeCanceled = await request(`/api/donations/${customId}/demo-complete`, {method: 'POST'});
expectStatus(completeCanceled, 409, 'cannot complete canceled donation');

const tooSmall = await request('/api/donations', {method: 'POST', body: {customAmount: 5_000}});
expectStatus(tooSmall, 400, 'below minimum');
assert.ok(tooSmall.json.fieldErrors.customAmount);

const tooLarge = await request('/api/donations', {method: 'POST', body: {customAmount: 5_000_001}});
expectStatus(tooLarge, 400, 'above maximum');
assert.ok(tooLarge.json.fieldErrors.customAmount);

const unknownCategory = await request('/api/donations', {
  method: 'POST',
  body: {categoryId: 'not-a-category'},
});
expectStatus(unknownCategory, 400, 'unknown category');
assert.ok(unknownCategory.json.fieldErrors.category);

const bothAmounts = await request('/api/donations', {
  method: 'POST',
  body: {categoryId: 'tea', customAmount: 75_000},
});
expectStatus(bothAmounts, 400, 'both category and custom amount');
assert.ok(bothAmounts.json.fieldErrors.customAmount);

const consentWithoutMessage = await request('/api/donations', {
  method: 'POST',
  body: {categoryId: 'tea', supporter: {publishConsent: true}},
});
expectStatus(consentWithoutMessage, 400, 'consent requires message');
assert.ok(consentWithoutMessage.json.fieldErrors.consent);

const longName = await request('/api/donations', {
  method: 'POST',
  body: {categoryId: 'tea', supporter: {name: 'ا'.repeat(61)}},
});
expectStatus(longName, 400, 'long name');
assert.ok(longName.json.fieldErrors.name);

const wrongOrigin = await request('/api/donations', {
  method: 'POST',
  headers: {Origin: 'https://evil.example'},
  body: {categoryId: 'tea'},
});
expectStatus(wrongOrigin, 403, 'cross-origin mutation rejected');

const sameOrigin = await request('/api/donations', {
  method: 'POST',
  headers: {Origin: base},
  body: {categoryId: 'sugar'},
});
expectStatus(sameOrigin, 201, 'same-origin mutation accepted');

const extraAmountIgnored = await request('/api/donations', {
  method: 'POST',
  body: {categoryId: 'book', amountToman: 1, supporter: {name: 'تست'}},
});
expectStatus(extraAmountIgnored, 201, 'extra amount field ignored');
assert.equal(extraAmountIgnored.json.donation.amountToman, 250_000);

const invalidUuid = await request('/api/donations/not-a-uuid');
expectStatus(invalidUuid, 400, 'invalid uuid');

const missingUuid = '00000000-0000-4000-8000-000000000000';
const unknownDonation = await request(`/api/donations/${missingUuid}`);
expectStatus(unknownDonation, 404, 'unknown donation');

const unknownApi = await request('/api/nope');
expectStatus(unknownApi, 404, 'unknown api');

const landing = await request('/');
expectStatus(landing, 200, 'landing html');
assert.ok(landing.headers.get('content-type')?.includes('text/html'));
assert.ok(landing.text.includes('lang="fa" dir="rtl"'));
assert.ok(landing.text.includes('<title>یه چای مهمونمون کن'));

const demoRoute = await request(`/demo-payment/${donationId}`);
expectStatus(demoRoute, 200, 'demo spa route');
assert.ok(demoRoute.text.includes('<div id="root"></div>'));

const resultRoute = await request(`/donation/${donationId}`);
expectStatus(resultRoute, 200, 'result spa route');

const missingAsset = await request('/assets/does-not-exist.js');
expectStatus(missingAsset, 404, 'missing asset');

const unknownRoute = await request('/this-page-does-not-exist');
expectStatus(unknownRoute, 404, 'unknown route');

const ogImage = await request('/og.png');
expectStatus(ogImage, 200, 'og image');
assert.equal(ogImage.headers.get('content-type'), 'image/png');

const favicon = await request('/favicon.svg');
expectStatus(favicon, 200, 'favicon');

const font = await request('/fonts/vazirmatn-arabic.woff2');
expectStatus(font, 200, 'font');
assert.equal(font.headers.get('content-type'), 'font/woff2');

console.log('smoke-http: all assertions passed');
