import { registerAs } from '@nestjs/config';

export default registerAs('mail', () => ({
  smtpUser: process.env.BREVO_SMTP_USER,
  smtpKey: process.env.BREVO_SMTP_KEY,
  fromName: process.env.MAIL_FROM_NAME || 'QSoft Group',
  fromAddress: process.env.MAIL_FROM_ADDRESS || 'njihiavictor754@gmail.com',
  to: process.env.MAIL_TO || 'njihiavictor754@gmail.com',
}));