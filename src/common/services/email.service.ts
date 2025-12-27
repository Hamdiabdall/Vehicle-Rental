import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  isEnabled() {
    const host = this.configService.get<string>('mail.host');
    const port = this.configService.get<number>('mail.port');
    const from = this.configService.get<string>('mail.from');
    const user = this.configService.get<string>('mail.user');
    const pass = this.configService.get<string>('mail.pass');

    const hasAuth = Boolean(user && pass);

    return Boolean(host && port && from && hasAuth);
  }

  private getTransporter() {
    const host = this.configService.get<string>('mail.host');
    const port = this.configService.get<number>('mail.port');
    const secure = this.configService.get<boolean>('mail.secure');
    const user = this.configService.get<string>('mail.user');
    const pass = this.configService.get<string>('mail.pass');

    if (!host || !port) return null;

    if (!user || !pass) return null;

    const auth = { user, pass };

    return nodemailer.createTransport({
      host,
      port,
      secure: Boolean(secure),
      auth,
    });
  }

  private createSendErrorMessage(error: unknown) {
    if (!error) return 'Unknown error';
    if (error instanceof Error) return error.message;
    return String(error);
  }

  async sendOtpEmail(to: string, otpCode: string) {
    const from = this.configService.get<string>('mail.from');
    const transporter = this.getTransporter();

    if (!from || !transporter) {
      this.logger.warn('SMTP is not configured. Skipping OTP email send.');
      return { sent: false, error: 'SMTP is not configured' };
    }

    try {
      await transporter.sendMail({
        from,
        to,
        subject: 'Email verification code',
        text: `Your verification code is: ${otpCode}`,
      });
      return { sent: true };
    } catch (error) {
      const errorMessage = this.createSendErrorMessage(error);
      const errorDetails = error instanceof Error ? error.stack || error.message : errorMessage;
      this.logger.error('Failed to send verification email', errorDetails);
      const nodeEnv = this.configService.get<string>('app.nodeEnv') || process.env.NODE_ENV;
      if (nodeEnv === 'production') {
        throw new InternalServerErrorException('Failed to send verification email');
      }
      return { sent: false, error: errorMessage };
    }
  }
}
