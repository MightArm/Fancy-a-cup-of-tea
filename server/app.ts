import express, {type Express, type NextFunction, type Request, type Response} from 'express';
import type {Server} from 'node:http';
import path from 'node:path';
import {env} from './env.js';
import {donationsRouter} from './routes/donations.js';
import {messagesRouter} from './routes/messages.js';
import {paymentsRouter} from './routes/payments.js';

function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  if (env.isProduction) {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "object-src 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "script-src 'self'",
        "connect-src 'self'",
      ].join('; '),
    );
    if (env.publicSiteUrl.startsWith('https://')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
  }
  next();
}

/** درخواست‌های تغییردهنده فقط از همان origin پذیرفته می‌شوند. */
function sameOriginOnly(req: Request, res: Response, next: NextFunction) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  // Callbackهای درگاه از دامنهٔ خود درگاه می‌آیند و اعتبارشان با verifyPayment
  // بررسی می‌شود، نه با Origin. این مسیر در حالت live باید باز باشد.
  if (req.originalUrl.startsWith('/api/payments/callback/')) return next();
  const origin = req.get('origin');
  if (!origin) return next();

  try {
    const originUrl = new URL(origin);
    if (originUrl.host !== req.get('host')) {
      return res.status(403).json({error: 'این درخواست از منبع مجاز نیست.'});
    }
  } catch {
    return res.status(403).json({error: 'منبع درخواست معتبر نیست.'});
  }
  next();
}

function errorHandler(error: unknown, req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(error);

  const typed = error as {type?: string; status?: number; message?: string};
  if (typed.type === 'entity.too.large') {
    return res.status(413).json({error: 'حجم درخواست زیاده.'});
  }
  if (typed.type === 'entity.parse.failed' || (error instanceof SyntaxError && typed.status === 400)) {
    return res.status(400).json({error: 'قالب درخواست معتبر نیست.'});
  }

  console.error('[server] unhandled error', error);
  if (req.path.startsWith('/api')) {
    return res.status(500).json({
      error: 'یه مشکل از سمت ما پیش اومد. لطفاً چند لحظهٔ دیگه دوباره امتحان کن.',
    });
  }
  return res.status(500).type('text/plain; charset=utf-8').send('Internal Server Error');
}

export async function createApp(hmrServer?: Server): Promise<Express> {
  const app = express();
  app.disable('x-powered-by');
  if (env.trustProxy) app.set('trust proxy', 1);

  app.use(securityHeaders);
  app.use(express.json({limit: '16kb', strict: true}));
  // برخی درگاه‌ها callback را به‌صورت form-urlencoded می‌فرستند.
  app.use(express.urlencoded({extended: false, limit: '16kb'}));
  app.use('/api', sameOriginOnly);

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, paymentMode: env.paymentMode});
  });

  app.use('/api/donations', donationsRouter);
  app.use('/api/messages', messagesRouter);
  app.use('/api/payments', paymentsRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'این مسیر API وجود ندارد.'});
  });

  if (env.isProduction) {
    const dist = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(dist, {
        index: false,
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (req.path.startsWith('/api')) return next();
      // فایل‌های گم‌شده (مثل asset یا فونت) نباید index.html بگیرند.
      if (path.extname(req.path)) return res.status(404).end();
      // فقط مسیرهای واقعی اپ وارد پوستهٔ SPA می‌شوند؛ بقیه 404 واقعی می‌گیرند.
      const isAppRoute = req.path === '/' || /^\/(?:demo-payment|donation)\/[^/]+\/?$/.test(req.path);
      if (!isAppRoute) return res.status(404).type('text/plain; charset=utf-8').send('Not Found');
      res.setHeader('Cache-Control', 'no-cache');
      return res.sendFile(path.join(dist, 'index.html'), (error) => {
        if (error) next(error);
      });
    });
  } else {
    // ایمپورت پویا تا اجرای production به Vite (که devDependency است) وابسته نباشد.
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrServer ? {server: hmrServer} : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.use(errorHandler);
  return app;
}
