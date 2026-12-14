import {Router} from 'express';
import type {MessagesResponse} from '../../shared/types.js';
import {getPublicMessages} from '../db.js';
import {rateLimit} from '../rateLimit.js';

export const messagesRouter = Router();

const readLimiter = rateLimit({scope: 'messages-read', windowMs: 60_000, max: 90});

/**
 * فقط پیام‌هایی برمی‌گردند که:
 *  - حمایتشان در سرور با وضعیت paid تأیید شده باشد،
 *  - اجازهٔ انتشار صریح داده شده باشد،
 *  - و مدیر آن‌ها را تأیید کرده باشد.
 */
messagesRouter.get('/', readLimiter, (req, res) => {
  const rawLimit = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 12;
  const limit = Number.isFinite(rawLimit) ? Math.min(30, Math.max(1, rawLimit)) : 12;
  const body: MessagesResponse = {messages: getPublicMessages(limit)};
  res.setHeader('Cache-Control', 'public, max-age=30');
  return res.json(body);
});
