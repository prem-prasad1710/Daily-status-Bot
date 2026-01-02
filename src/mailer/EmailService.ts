import nodemailer, { Transporter } from 'nodemailer';
import config from '../config/config';
import logger from '../utils/logger';

export class EmailService {
  private transporter: Transporter | null = null;

  /**
   * Initialize email transporter
   */
  public async initialize(): Promise<void> {
    try {
      this.transporter = nodemailer.createTransport({
        service: config.email.service,
        auth: {
          user: config.email.user,
          pass: config.email.password,
        },
      });

      // Verify connection
      await this.transporter.verify();
      logger.info('Email service initialized successfully');
    } catch (error: any) {
      logger.error(`Failed to initialize email service: ${error.message}`);
      throw new Error('Email configuration is invalid. Please check your credentials.');
    }
  }

  /**
   * Send daily status email
   */
  public async sendStatusEmail(subject: string, body: string): Promise<boolean> {
    if (!this.transporter) {
      logger.error('Email transporter not initialized');
      return false;
    }

    try {
      const mailOptions = {
        from: `"${config.email.yourName}" <${config.email.user}>`,
        to: config.email.managerEmail,
        subject: subject,
        text: body,
        html: this.convertToHtml(body),
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent successfully: ${info.messageId}`);
      return true;
    } catch (error: any) {
      logger.error(`Failed to send email: ${error.message}`);
      return false;
    }
  }

  /**
   * Send test email
   */
  public async sendTestEmail(): Promise<boolean> {
    const subject = `Test Email - Daily Status Reporter`;
    const body = `Hi ${config.email.managerName},

This is a test email from the Daily Status Reporter system.

If you receive this, the email configuration is working correctly!

Regards,
${config.email.yourName}`;

    return await this.sendStatusEmail(subject, body);
  }

  /**
   * Convert markdown-style text to HTML
   */
  private convertToHtml(text: string): string {
    let html = text;

    // Convert bold (**text**)
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Convert italic (*text*)
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Convert bullet points
    html = html.replace(/^• (.+)$/gm, '<li>$1</li>');
    
    // Wrap list items in ul
    html = html.replace(/(<li>.*<\/li>\n?)+/gs, (match) => `<ul>${match}</ul>`);

    // Convert line breaks to <br> or <p>
    const paragraphs = html.split('\n\n');
    html = paragraphs.map(p => {
      if (p.includes('<ul>')) {
        return p; // Don't wrap lists in <p>
      }
      return p ? `<p>${p.replace(/\n/g, '<br>')}</p>` : '';
    }).join('\n');

    // Add basic styling
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 650px;
      margin: 0 auto;
      padding: 20px;
    }
    p {
      margin: 10px 0;
    }
    ul {
      margin: 10px 0;
      padding-left: 20px;
    }
    li {
      margin: 5px 0;
    }
    strong {
      color: #000;
      font-weight: 600;
    }
    em {
      font-style: italic;
      color: #666;
      font-size: 0.9em;
    }
  </style>
</head>
<body>
  ${html}
</body>
</html>`;
  }

  /**
   * Validate email configuration
   */
  public static validateConfig(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.email.user) {
      errors.push('EMAIL_USER is not configured');
    }

    if (!config.email.password) {
      errors.push('EMAIL_PASSWORD is not configured');
    }

    if (!config.email.managerEmail) {
      errors.push('MANAGER_EMAIL is not configured');
    }

    if (!config.email.managerName) {
      errors.push('MANAGER_NAME is not configured');
    }

    if (!config.email.yourName) {
      errors.push('YOUR_NAME is not configured');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}



