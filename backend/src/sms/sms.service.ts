import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private twilioClient: any = null;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;

    if (accountSid && authToken) {
      try {
        const twilio = require('twilio');
        this.twilioClient = twilio(accountSid, authToken);
        this.logger.log('Twilio SMS client initialized');
      } catch {
        this.logger.warn('Failed to initialize Twilio. Install twilio package: npm install twilio');
      }
    } else {
      this.logger.warn('TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN not set. SMS disabled.');
    }
  }

  async sendSms(to: string, message: string) {
    const from = process.env.TWILIO_PHONE_NUMBER;

    if (!this.twilioClient) {
      this.logger.log(`[SMS LOG] To: ${to} | Message: ${message}`);
      return { sid: 'logged-only', to, message };
    }

    try {
      const result = await this.twilioClient.messages.create({ body: message, from, to });
      this.logger.log(`SMS sent to ${to}: ${result.sid}`);
      return result;
    } catch (err: any) {
      this.logger.error(`Failed to send SMS to ${to}: ${err.message}`);
      throw err;
    }
  }

  async sendApprovalNotification(phone: string, projectId: string, status: string) {
    const message = `CDC Platform: Project ${projectId} has been ${status}. Please log in to view details.`;
    return this.sendSms(phone, message);
  }

  async sendRejectionNotification(phone: string, projectId: string, reason?: string) {
    const message = `CDC Platform: Project ${projectId} has been rejected.${reason ? ` Reason: ${reason}` : ''}`;
    return this.sendSms(phone, message);
  }
}
