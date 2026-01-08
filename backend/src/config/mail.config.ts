import { registerAs } from '@nestjs/config';

export default registerAs('mail', () => ({
  host: process.env.SMTP_HOST || process.env.EMAIL_HOST,
  port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT, 10) || 587,
  secure: (process.env.SMTP_SECURE || process.env.EMAIL_SECURE) === 'true',
  user: process.env.SMTP_USER || process.env.EMAIL_USER,
  pass: process.env.SMTP_PASS || process.env.EMAIL_PASSWORD,
  from: process.env.SMTP_FROM || process.env.EMAIL_FROM,
}));
