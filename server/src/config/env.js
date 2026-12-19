import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

if (isProd) {
  const required = ['MONGODB_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'CLIENT_URL'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dvera-cafe',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev_only_dvera_access_secret_key_change_in_prod',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_only_dvera_refresh_secret_key_change_in_prod',
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  adminSeed: {
    name: process.env.ADMIN_NAME || "D'VERA Admin",
    email: process.env.ADMIN_EMAIL || 'admin@dveracafe.in',
    phone: process.env.ADMIN_PHONE || '+91 8839903548',
    password: process.env.ADMIN_PASSWORD || 'ChangeMe@2026',
  },
};
