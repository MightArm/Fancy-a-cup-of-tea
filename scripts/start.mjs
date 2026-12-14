// Launcher برای production: NODE_ENV را قبل از بالا آمدن سرور تنظیم می‌کند.
process.env.NODE_ENV = 'production';
await import('../server-dist/server/index.js');
