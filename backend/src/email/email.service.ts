import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    const host = process.env.SMTP_HOST || 'smtp.sendgrid.net';
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER || 'apikey';
    const pass = process.env.SMTP_PASS || '';
    const from = process.env.SMTP_FROM || 'noreply@cdc.gov.kh';

    if (pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      this.logger.log('Email transporter initialized');
    } else {
      this.logger.warn('SMTP_PASS not set. Emails will be logged only.');
    }
  }

  async sendMail(options: { to: string; subject: string; html: string; text?: string }) {
    const { to, subject, html, text } = options;
    const from = process.env.SMTP_FROM || 'noreply@cdc.gov.kh';

    if (!this.transporter) {
      this.logger.log(`[EMAIL LOG] To: ${to} | Subject: ${subject}`);
      return { messageId: 'logged-only', to, subject };
    }

    try {
      const info = await this.transporter.sendMail({ from, to, subject, html, text });
      this.logger.log(`Email sent to ${to}: ${info.messageId}`);
      return info;
    } catch (err: any) {
      this.logger.error(`Failed to send email to ${to}: ${err.message}`);
      throw err;
    }
  }

  async sendPasswordReset(email: string, resetToken: string) {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e40af; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">CDC Platform</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2>Password Reset Request</h2>
          <p>You have requested to reset your password. Click the button below to proceed:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: #1e40af; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">Reset Password</a>
          </div>
          <p>This link will expire in 1 hour.</p>
          <p>If you did not request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
          <p style="color: #6b7280; font-size: 12px;">Council for the Development of Cambodia</p>
        </div>
      </div>`;
    return this.sendMail({ to: email, subject: 'CDC Platform - Password Reset', html });
  }

  async sendNotification(email: string, title: string, message: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e40af; padding: 15px;">
          <h2 style="color: white; margin: 0;">CDC Platform Notification</h2>
        </div>
        <div style="padding: 25px; background: #f9fafb;">
          <h3>${title}</h3>
          <p>${message}</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
          <p style="color: #6b7280; font-size: 12px;">Council for the Development of Cambodia</p>
        </div>
      </div>`;
    return this.sendMail({ to: email, subject: `CDC Platform - ${title}`, html });
  }

  async sendReport(email: string, reportName: string, attachmentBuffer: Buffer, filename: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e40af; padding: 15px;">
          <h2 style="color: white; margin: 0;">CDC Platform Report</h2>
        </div>
        <div style="padding: 25px; background: #f9fafb;">
          <h3>${reportName}</h3>
          <p>Please find attached the scheduled report.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
          <p style="color: #6b7280; font-size: 12px;">Council for the Development of Cambodia</p>
        </div>
      </div>`;
    return this.sendMail({
      to: email,
      subject: `CDC Platform - ${reportName}`,
      html,
    });
  }
}
