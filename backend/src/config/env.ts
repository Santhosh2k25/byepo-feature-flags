import dotenv from 'dotenv';

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  port: parseInt(process.env.PORT || '3003', 10),
  mongodbUri: requireEnv('MONGODB_URI'),
  jwtSecret: requireEnv('JWT_SECRET'),
  superAdminEmail: requireEnv('SUPER_ADMIN_EMAIL'),
  superAdminPassword: requireEnv('SUPER_ADMIN_PASSWORD'),
  corsOrigins: requireEnv('CORS_ORIGINS').split(',').map((o) => o.trim()),
};
