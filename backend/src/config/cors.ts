/**
 * CORS Configuration
 * Controls which origins, methods, and headers are allowed
 */

import cors from 'cors';
import { env } from './env';

const allowedOrigins = new Set([
  ...env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
  new URL(env.APP_URL).origin,
  process.env.FRONTEND_URL,
  'http://127.0.0.1:5173',
  'http://localhost:5173',
]);

for (const host of [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
  if (host) allowedOrigins.add(`https://${host}`);
}

if (process.env.VERCEL) {
  allowedOrigins.add('https://mailstorm-one.vercel.app');
}

export const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Disposition'],
  maxAge: 86400, // 24 hours
};
