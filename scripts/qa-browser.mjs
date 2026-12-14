import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE = (process.env.QA_BASE_URL ?? 'http://127.0.0.1:3010').replace(/\/+$/, '');
const EDGE =
  process.env.EDGE_PATH ??
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const DEBUG_PORT = Number(process.env.QA_DEBUG_PORT ?? 9223);
const SCREEN_DIR = path.resolve(process.env.TEMP ?? '.', 'opencode', 'qa-screens');
const PROFILE_DIR = path.resolve(process.env.TEMP ?? '.', 'opencode', 'qa-edge-profile');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

fs.rmSync(SCREEN_DIR, {recursive: true, force: true});
fs.mkdirSync(SCREEN_DIR, {recursive: true});
fs.rmSync(PROFILE_DIR, {recursive: true, force: true});

const edge = spawn(
  EDGE,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--disable-extensions',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${PROFILE_DIR}`,
    '--window-size=1440,900',
    'about:blank',
  ],
  {stdio: 'ignore'},
);

async function waitForJson(url, timeout = 15_000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
    } catch {
      // browser is still starting
    }
    await sleep(150);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const version = await waitForJson(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
const targets = await waitForJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
const page = targets.find((target) => target.type === 'page');
assert.ok(page, 'headless browser page target should exist');

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});

let nextId = 1;
const pending = new Map();
const consoleErrors = [];

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id);
    if (message.error) item.reject(new Error(JSON.stringify(message.error)));
    else item.resolve(message.result);
    return;
  }

  if (message.method === 'Runtime.exceptionThrown') {
    const details = message.params.exceptionDetails;
    consoleErrors.push(`exception: ${details.text} ${details.exception?.description ?? ''}`);
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    consoleErrors.push(
      `console.error: ${message.params.args
        .map((arg) => arg.value ?? arg.description ?? '')
        .join(' ')}`,
    );
  }
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
    consoleErrors.push(`log: ${message.params.entry.text}`);
  }
};

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, {resolve, reject});
    ws.send(JSON.stringify({id, method, params}));
  });
}

async function evaluate(expression, awaitPromise = false) {
  const result = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise,
  });
  if (result.exceptionDetails) {
    throw new Error(
      `Evaluate failed: ${result.exceptionDetails.text} ${
        result.exceptionDetails.exception?.description ?? ''
      }\n${expression}`,
    );
  }
  return result.result.value;
}

async function waitForFunction(expression, timeout = 8_000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await evaluate(expression)) return;
    await sleep(120);
  }
  throw new Error(`Timed out waiting for: ${expression}`);
}

async function waitForSelector(selector, timeout = 8_000) {
  await waitForFunction(`Boolean(document.querySelector(${JSON.stringify(selector)}))`, timeout);
}

async function navigate(url) {
  await send('Page.navigate', {url});
  await waitForFunction(`document.readyState === 'complete'`, 15_000);
  await waitForFunction(`document.fonts.status === 'loaded'`, 10_000);
  await sleep(300);
}

async function setViewport(width, height = 900) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    screenWidth: width,
    screenHeight: height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await sleep(200);
}

async function screenshot(name, fullPage = false) {
  const params = {format: 'png', captureBeyondViewport: fullPage};
  if (fullPage) {
    const metrics = await send('Page.getLayoutMetrics');
    const {width, height} = metrics.cssContentSize;
    params.clip = {x: 0, y: 0, width, height, scale: 1};
  }
  const result = await send('Page.captureScreenshot', params);
  const file = path.join(SCREEN_DIR, name);
  fs.writeFileSync(file, Buffer.from(result.data, 'base64'));
  return file;
}

async function press(key, code, windowsVirtualKeyCode, text) {
  await send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode,
    nativeVirtualKeyCode: windowsVirtualKeyCode,
    ...(text ? {text} : {}),
  });
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode,
    nativeVirtualKeyCode: windowsVirtualKeyCode,
  });
}

async function setValue(selector, value, tagName = 'input') {
  await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error('missing ${selector}');
    const proto = ${tagName === 'textarea' ? 'HTMLTextAreaElement' : 'HTMLInputElement'}.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event('input', {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
    el.focus();
    return el.value;
  })()`);
  await sleep(200);
}

async function scrollThroughPage() {
  await evaluate(`document.documentElement.style.scrollBehavior = 'auto';`);
  const height = await evaluate('document.body.scrollHeight');
  for (let y = 0; y <= height; y += 400) {
    await evaluate(`window.scrollTo(0, ${y})`);
    await sleep(90);
  }
  await evaluate('window.scrollTo(0, document.body.scrollHeight)');
  await sleep(350);
  await evaluate('window.scrollTo(0, 0)');
  await sleep(300);
}

const screenshots = [];

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setEmulatedMedia', {
    features: [{name: 'prefers-reduced-motion', value: 'no-preference'}],
  });

  await setViewport(1440, 900);
  await navigate(`${BASE}/`);

  const basics = await evaluate(`(() => {
    const bodyStyle = getComputedStyle(document.body);
    const header = document.querySelector('header');
    return {
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.replace(/\\s+/g, ' ').trim(),
      bodyFont: bodyStyle.fontFamily,
      bodyDirection: bodyStyle.direction,
      headerPosition: header ? getComputedStyle(header).position : null,
      sectionIds: [...document.querySelectorAll('main section[id]')].map((section) => section.id),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      images: document.querySelectorAll('img').length,
      duplicateIds: [...document.querySelectorAll('[id]')]
        .map((el) => el.id)
        .filter((id, index, all) => all.indexOf(id) !== index),
      brokenAriaRefs: [...document.querySelectorAll('[aria-describedby], [aria-labelledby]')]
        .flatMap((el) =>
          ['aria-describedby', 'aria-labelledby'].flatMap((attribute) =>
            (el.getAttribute(attribute) ?? '').split(/\\s+/).filter(Boolean),
          ),
        )
        .filter((id) => !document.getElementById(id)),
      hasMain: Boolean(document.getElementById('main')),
      hasSkipLink: Boolean(document.querySelector('a[href="#main"]')),
      unlabeledControls: [...document.querySelectorAll('a, button, input, textarea, select')].filter((el) => {
        if (el.closest('[aria-hidden="true"]')) return false;
        if (el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby')) return false;
        if (el.labels && el.labels.length > 0) return false;
        return !(el.textContent ?? '').trim();
      }).length,
    };
  })()`);

  assert.equal(basics.lang, 'fa');
  assert.equal(basics.dir, 'rtl');
  assert.ok(basics.title.includes('یه چای مهمونمون کن'));
  assert.ok(basics.h1.includes('یه چای'));
  assert.ok(basics.bodyFont.includes('Vazirmatn'));
  assert.equal(basics.bodyDirection, 'rtl');
  assert.equal(basics.headerPosition, 'sticky');
  assert.deepEqual(basics.sectionIds, [
    'top',
    'books',
    'about',
    'support',
    'messages',
    'contact',
  ]);
  assert.ok(basics.overflow <= 1, `landing horizontal overflow: ${basics.overflow}px`);
  assert.equal(basics.unlabeledControls, 0);
  assert.deepEqual(basics.duplicateIds, []);
  assert.deepEqual(basics.brokenAriaRefs, []);
  assert.equal(basics.hasMain, true);
  assert.equal(basics.hasSkipLink, true);

  await scrollThroughPage();
  await setViewport(1440, 900);
  await evaluate('window.scrollTo(0, 0)');
  await sleep(250);
  screenshots.push(await screenshot('landing-1440-full.png', true));

  for (const width of [360, 390, 768, 1024, 1280, 1440, 1920]) {
    await setViewport(width, 900);
    await evaluate('window.scrollTo(0, 0)');
    await sleep(250);
    const overflow = await evaluate(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    );
    assert.ok(overflow <= 1, `horizontal overflow at ${width}px: ${overflow}px`);
    screenshots.push(await screenshot(`landing-${width}.png`));
  }

  // Section-level screenshots make the lower page easy to inspect.
  await setViewport(1440, 900);
  await navigate(`${BASE}/`);
  await evaluate(`document.documentElement.style.scrollBehavior = 'auto';`);
  for (const section of ['books', 'about', 'support', 'messages', 'contact']) {
    await evaluate(
      `document.getElementById(${JSON.stringify(section)})?.scrollIntoView({block: 'start'})`,
    );
    await sleep(550);
    screenshots.push(await screenshot(`section-${section}-1440.png`));
  }

  await setViewport(390, 900);
  await navigate(`${BASE}/`);
  await evaluate(`document.documentElement.style.scrollBehavior = 'auto';`);
  for (const section of ['books', 'support', 'messages', 'contact']) {
    await evaluate(
      `document.getElementById(${JSON.stringify(section)})?.scrollIntoView({block: 'start'})`,
    );
    await sleep(550);
    screenshots.push(await screenshot(`section-${section}-390.png`));
  }

  await setViewport(390, 900);
  await scrollThroughPage();
  screenshots.push(await screenshot('landing-390-full.png', true));

  // Active navigation follows the section in view.
  await setViewport(1440, 900);
  await navigate(`${BASE}/`);
  await evaluate(`document.documentElement.style.scrollBehavior = 'auto';`);
  await evaluate(
    `window.scrollTo(0, document.getElementById('support').offsetTop + Math.min(420, window.innerHeight * 0.45))`,
  );
  await sleep(700);
  const activeNav = await evaluate(
    `document.querySelector('header nav a[aria-current="location"]')?.textContent?.trim() ?? ''`,
  );
  assert.ok(activeNav.includes('حمایت'), `active nav should be support, got: ${activeNav}`);
  await evaluate('window.scrollTo(0, 0)');

  // Mobile menu focus management and Escape.
  await setViewport(390, 900);
  await navigate(`${BASE}/`);
  await evaluate(`document.querySelector('button[aria-controls="mobile-menu"]').click()`);
  await waitForSelector('#mobile-menu');
  await sleep(200);
  const menuState = await evaluate(`(() => {
    const toggle = document.querySelector('button[aria-controls="mobile-menu"]');
    const panel = document.getElementById('mobile-menu');
    const focused = document.activeElement;
    return {
      expanded: toggle.getAttribute('aria-expanded'),
      panelVisible: Boolean(panel),
      focusInside: panel?.contains(focused) ?? false,
    };
  })()`);
  assert.equal(menuState.expanded, 'true');
  assert.equal(menuState.panelVisible, true);
  assert.equal(menuState.focusInside, true);
  await press('Escape', 'Escape', 27);
  await waitForFunction(`!document.getElementById('mobile-menu')`);
  await sleep(100);
  const closedState = await evaluate(`(() => {
    const toggle = document.querySelector('button[aria-controls="mobile-menu"]');
    return {
      expanded: toggle.getAttribute('aria-expanded'),
      focusReturned: document.activeElement === toggle,
    };
  })()`);
  assert.equal(closedState.expanded, 'false');
  assert.equal(closedState.focusReturned, true);

  // Reduced motion: reveals visible, animations effectively disabled.
  await send('Emulation.setEmulatedMedia', {
    features: [{name: 'prefers-reduced-motion', value: 'reduce'}],
  });
  await setViewport(1440, 900);
  await navigate(`${BASE}/`);
  const reducedState = await evaluate(`(() => {
    const reveal = document.querySelector('[data-reveal]');
    const steam = document.querySelector('.steam-path');
    const revealStyle = reveal ? getComputedStyle(reveal) : null;
    const steamStyle = steam ? getComputedStyle(steam) : null;
    return {
      revealOpacity: revealStyle?.opacity,
      revealTransform: revealStyle?.transform,
      revealTransition: revealStyle?.transitionDuration,
      steamIteration: steamStyle?.animationIterationCount,
      steamDuration: steamStyle?.animationDuration,
    };
  })()`);
  assert.equal(reducedState.revealOpacity, '1');
  assert.equal(reducedState.revealTransform, 'none');
  const revealTransitionSeconds = Number.parseFloat(reducedState.revealTransition);
  assert.ok(
    Number.isFinite(revealTransitionSeconds) && revealTransitionSeconds <= 0.001,
    `reduced transition: ${reducedState.revealTransition}`,
  );
  assert.equal(reducedState.steamIteration, '1');
  await send('Emulation.setEmulatedMedia', {
    features: [{name: 'prefers-reduced-motion', value: 'no-preference'}],
  });

  // Keyboard: skip link appears first, then the logo.
  await navigate(`${BASE}/`);
  await evaluate('document.activeElement?.blur()');
  await press('Tab', 'Tab', 9);
  const skipFocus = await evaluate(`(() => {
    const el = document.activeElement;
    return {
      text: el?.textContent?.trim(),
      position: el ? getComputedStyle(el).position : null,
      width: el?.getBoundingClientRect().width,
    };
  })()`);
  assert.ok(skipFocus.text.includes('رفتن به محتوای اصلی'));
  assert.equal(skipFocus.position, 'fixed');
  assert.ok(skipFocus.width > 20);
  await press('Tab', 'Tab', 9);
  const logoFocus = await evaluate(`document.activeElement?.getAttribute('aria-label') ?? ''`);
  assert.ok(logoFocus.includes('رفتن به بالای صفحه'));

  // Core donation flow, including client validation and keyboard radio selection.
  await navigate(`${BASE}/#support`);
  await waitForSelector('input[name="donation-category"][value="tea"]');
  await evaluate(
    `document.querySelector('input[name="donation-category"][value="tea"]').focus()`,
  );
  await press(' ', 'Space', 32);
  await sleep(250);
  assert.equal(
    await evaluate(
      `document.querySelector('input[name="donation-category"][value="tea"]').checked`,
    ),
    true,
  );
  await waitForSelector('#supporter-name');
  assert.ok(
    (await evaluate(`document.body.innerText`)).includes('۵۰٬۰۰۰ تومان'),
    'selected amount should be visible',
  );

  // Custom amount empty and below minimum.
  await evaluate(
    `document.querySelector('input[name="donation-category"][value="custom"]').click()`,
  );
  await waitForSelector('#custom-amount');
  await evaluate(`document.querySelector('#donation-form button[type="submit"]').click()`);
  await sleep(250);
  assert.equal(await evaluate(`document.activeElement?.id`), 'custom-amount');
  assert.ok((await evaluate(`document.body.innerText`)).includes('مبلغ رو به تومان'));

  await setValue('#custom-amount', '5000');
  await evaluate(`document.querySelector('#donation-form button[type="submit"]').click()`);
  await sleep(250);
  assert.ok((await evaluate(`document.body.innerText`)).includes('کمترین مبلغ دلخواه'));
  assert.equal(await evaluate(`document.activeElement?.id`), 'custom-amount');

  await setValue('#custom-amount', '75000');
  assert.ok((await evaluate(`document.body.innerText`)).includes('۷۵٬۰۰۰ تومان'));
  await evaluate(
    `document.querySelector('input[name="donation-category"][value="tea"]').click()`,
  );
  await sleep(200);
  assert.ok((await evaluate(`document.body.innerText`)).includes('۵۰٬۰۰۰ تومان'));

  await setValue('#supporter-name', 'سارا تست');
  await setValue('#supporter-message', 'این یک پیام تست برای بازبینی است.', 'textarea');
  await sleep(200);
  assert.equal(
    await evaluate(`document.querySelector('#publish-consent').disabled`),
    false,
  );
  await evaluate(`document.querySelector('#publish-consent').click()`);
  await sleep(150);
  assert.equal(
    await evaluate(`document.querySelector('#publish-consent').checked`),
    true,
  );

  await evaluate(
    `document.getElementById('donation-form').scrollIntoView({block: 'center'})`,
  );
  await sleep(350);
  screenshots.push(await screenshot('flow-form-1440.png'));
  await setViewport(390, 900);
  await evaluate(
    `document.getElementById('donation-form').scrollIntoView({block: 'start'})`,
  );
  await sleep(350);
  screenshots.push(await screenshot('flow-form-390.png'));
  await setViewport(1440, 900);

  await evaluate(`document.querySelector('#donation-form button[type="submit"]').click()`);
  await waitForFunction(`document.body.innerText.includes('یه بار دیگه چک کنیم')`);
  const review = await evaluate(`document.querySelector('#donation-form').innerText`);
  assert.ok(review.includes('۵۰٬۰۰۰ تومان'));
  assert.ok(review.includes('سارا تست'));
  assert.ok(review.includes('با اجازهٔ انتشار'));

  await evaluate(
    `document.getElementById('donation-form').scrollIntoView({block: 'center'})`,
  );
  await sleep(300);
  screenshots.push(await screenshot('flow-review-1440.png'));

  await evaluate(`document.querySelector('#donation-form button[type="submit"]').click()`);
  await waitForFunction(`location.pathname.startsWith('/demo-payment/')`, 12_000);
  await waitForFunction(`document.body.innerText.includes('حالت نمایشی')`);
  const demoText = await evaluate('document.body.innerText');
  assert.ok(demoText.includes('این فقط یه پرداخت آزمایشیه'));
  assert.ok(demoText.includes('۵۰٬۰۰۰ تومان'));
  await sleep(500);
  screenshots.push(await screenshot('flow-demo-1440.png'));

  await evaluate(
    `[...document.querySelectorAll('button')].find((button) => button.textContent.includes('ثبت نتیجهٔ آزمایشی'))?.click()`,
  );
  await waitForFunction(`location.pathname.startsWith('/donation/')`, 12_000);
  await waitForFunction(`document.body.innerText.includes('این یه پرداخت آزمایشی بود')`);
  const resultText = await evaluate('document.body.innerText');
  assert.ok(resultText.includes('این یه پرداخت آزمایشی بود'));
  assert.ok(resultText.includes('آزمایشی'));
  assert.ok(resultText.includes('۵۰٬۰۰۰ تومان'));
  assert.equal(resultText.includes('پرداخت تأیید شد'), false);
  await sleep(500);
  screenshots.push(await screenshot('flow-result-1440.png'));
  await setViewport(390, 900);
  await sleep(350);
  screenshots.push(await screenshot('flow-result-390.png'));
  await setViewport(1440, 900);

  await navigate(`${BASE}/#messages`);
  await waitForFunction(
    `document.getElementById('messages')?.innerText.includes('هنوز دفتر مهمون‌ها خالیه')`,
    10_000,
  );
  const messagesText = await evaluate(`document.getElementById('messages').innerText`);
  assert.equal(messagesText.includes('این یک پیام تست برای بازبینی است.'), false);

  const meaningfulConsoleErrors = consoleErrors.filter(
    (entry) => !entry.includes('favicon.ico'),
  );
  assert.deepEqual(meaningfulConsoleErrors, []);

  console.log(`qa-browser: all assertions passed against ${BASE}`);
  console.log('screenshots:');
  for (const file of screenshots) console.log(`  ${file}`);
  console.log(`edge: ${version.Browser}`);
} finally {
  try {
    await send('Browser.close');
  } catch {
    // ignore shutdown errors
  }
  await sleep(300);
  edge.kill();
  await sleep(300);
  try {
    fs.rmSync(PROFILE_DIR, {recursive: true, force: true});
  } catch {
    // Edge can keep a lock briefly; the temp profile is safe to leave behind.
  }
  ws.close();
}
