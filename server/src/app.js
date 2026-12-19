import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { apiLimiter } from './middlewares/rateLimit.middleware.js';
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.js';
import apiRouter from './routes/index.js';
import { handleRazorpayWebhook } from './controllers/payment.controller.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl.split(',').map((u) => u.trim()),
    credentials: true,
  })
);
if (!env.isProd) {
  app.use(morgan('dev'));
}
// Razorpay webhook MUST receive raw body for HMAC-SHA256 signature verification
app.post(
  '/api/v1/payments/razorpay/webhook',
  express.raw({ type: 'application/json' }),
  handleRazorpayWebhook
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use('/api', apiLimiter);

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
