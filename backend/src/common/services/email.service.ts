import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) { }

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

  private createOtpEmailHtml(otpCode: string) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; background-color: #f4f4f7; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
            .content { padding: 40px 30px; }
            .otp-box { background-color: #f8f9fa; border: 2px dashed #667eea; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0; }
            .otp-code { font-size: 36px; font-weight: bold; color: #667eea; letter-spacing: 8px; font-family: 'Courier New', monospace; }
            .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #6c757d; font-size: 12px; }
            .warning { color: #dc3545; font-size: 14px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚗 Vehicle Rental</h1>
            </div>
            <div class="content">
              <h2 style="color: #333; margin-top: 0;">Email Verification</h2>
              <p style="color: #666; font-size: 16px; line-height: 1.6;">
                Thank you for registering! Please use the verification code below to complete your registration:
              </p>
              <div class="otp-box">
                <div class="otp-code">${otpCode}</div>
              </div>
              <p style="color: #666; font-size: 14px; line-height: 1.6;">
                This code will expire in <strong>10 minutes</strong>. If you didn't request this code, please ignore this email.
              </p>
              <p class="warning">
                ⚠️ Never share this code with anyone. Our team will never ask for your verification code.
              </p>
            </div>
            <div class="footer">
              <p>© 2026 Vehicle Rental. All rights reserved.</p>
              <p>This is an automated message, please do not reply.</p>
            </div>
          </div>
        </body>
      </html>
    `;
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
        from: `"Vehicle Rental" <${from}>`,
        to,
        subject: '🚗 Email Verification Code - Vehicle Rental',
        text: `Your verification code is: ${otpCode}\n\nThis code will expire in 10 minutes.\n\nIf you didn't request this code, please ignore this email.`,
        html: this.createOtpEmailHtml(otpCode),
      });
      this.logger.log(`OTP email sent successfully to ${to}`);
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
