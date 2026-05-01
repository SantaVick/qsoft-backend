import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import { ContactSubmission } from '../contact/contact.entity';

const LOGO_URL = 'https://qsoft-group.com/images/logo.png';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailer: MailerService,
    private readonly config: ConfigService,
  ) {}

  async sendContactNotification(submission: ContactSubmission): Promise<boolean> {
    const to          = this.config.get<string>('mail.to');
    const fromName    = this.config.get<string>('mail.fromName');
    const fromAddress = this.config.get<string>('mail.fromAddress');

    const eatTime = submission.submittedAt.toLocaleString('en-KE', {
      timeZone: 'Africa/Nairobi',
      dateStyle: 'full',
      timeStyle: 'short',
    });

    try {
      // 1. Notify QSoft team
      await this.mailer.sendMail({
        to,
        from: `"${fromName}" <${fromAddress}>`,
        subject: `New Enquiry — ${submission.service} from ${submission.firstName} ${submission.lastName}`,
        html: this.buildAdminEmail(submission, eatTime),
      });

      // 2. Send thank you note to the user
      await this.mailer.sendMail({
        to: submission.email,
        from: `"${fromName}" <${fromAddress}>`,
        subject: `We've received your message — QSoft Group`,
        html: this.buildUserEmail(submission),
      });

      this.logger.log(`Emails sent for submission #${submission.id} to team and ${submission.email}`);
      return true;
    } catch (err) {
      this.logger.error(`Failed to send emails for submission #${submission.id}`, err);
      return false;
    }
  }

  // ── Email to QSoft team ───────────────────────────────────────────────────
  private buildAdminEmail(s: ContactSubmission, eatTime: string): string {
    const row = (label: string, value: string) => `
      <tr>
        <td style="padding:10px 12px;color:#64748b;font-size:13px;white-space:nowrap;vertical-align:top;">${label}</td>
        <td style="padding:10px 12px;font-size:14px;color:#0f172a;vertical-align:top;">${value}</td>
      </tr>`;

    return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:#1e2535;border-radius:16px 16px 0 0;padding:32px 40px;">
            <img
              src="${LOGO_URL}"
              alt="QSoft Group"
              width="130"
              style="display:block;max-width:130px;height:auto;margin-bottom:16px;"
            >
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:600;">New Contact Form Submission</h1>
          </td>
        </tr>

      
        <tr>
          <td style="background:#ffffff;padding:32px 40px;">
            <div style="display:inline-block;background:#fef2f2;color:#dc2626;border:1px solid #fecaca;border-radius:40px;padding:5px 14px;font-size:12px;font-weight:600;margin-bottom:24px;">
              ● Action Required — New Enquiry
            </div>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;border-collapse:separate;">
              ${row('Name',      `<strong>${s.firstName} ${s.lastName}</strong>`)}
              ${row('Email',     `<a href="mailto:${s.email}" style="color:#dc2626;text-decoration:none;">${s.email}</a>`)}
              ${row('Phone',     s.phone   || '<span style="color:#9ca3af;">—</span>')}
              ${row('Company',   s.company || '<span style="color:#9ca3af;">—</span>')}
              ${row('Service',   `<span style="background:#f0f9ff;color:#0369a1;padding:2px 10px;border-radius:20px;font-size:12px;font-weight:600;">${s.service}</span>`)}
              ${row('Submitted', eatTime + ' EAT')}
            </table>
            <h3 style="margin:28px 0 10px;font-size:13px;font-weight:600;color:#374151;text-transform:uppercase;letter-spacing:.08em;">Message</h3>
            <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:20px;font-size:14px;line-height:1.7;color:#1e293b;white-space:pre-wrap;">${s.message}</div>
            <div style="margin-top:28px;text-align:center;">
              <a href="mailto:${s.email}?subject=Re: Your enquiry about ${encodeURIComponent(s.service)}"
                 style="display:inline-block;background:#1e2535;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:600;">
                Reply to ${s.firstName} →
              </a>
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:0 0 16px 16px;padding:20px 40px;text-align:center;">
            <p style="margin:0;color:#9ca3af;font-size:11px;">
              Submission #${s.id} · Sent via qsoft-group.com · ${eatTime} EAT
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }
  private buildUserEmail(s: ContactSubmission): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:#1e2535;border-radius:16px 16px 0 0;padding:40px 40px 32px;">
            <img
              src="${LOGO_URL}"
              alt="QSoft Group"
              width="130"
              style="display:block;max-width:130px;height:auto;margin-bottom:16px;"
            >
            <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:600;line-height:1.3;">
              Thanks for reaching out, ${s.firstName}!
            </h1>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="background:#ffffff;padding:40px;">

            <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.7;">
              We've received your message and our team will get back to you within <strong>24 hours</strong>.
            </p>

            <p style="margin:0 0 28px;font-size:15px;color:#374151;line-height:1.7;">
              Here's a summary of what you sent us:
            </p>

            <!-- Summary box -->
            <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:20px 24px;margin-bottom:28px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:6px 0;color:#64748b;font-size:13px;width:100px;">Service</td>
                  <td style="padding:6px 0;font-size:13px;color:#0f172a;font-weight:600;">${s.service}</td>
                </tr>
                ${s.message && s.message !== 'N/A' ? `
                <tr>
                  <td style="padding:6px 0;color:#64748b;font-size:13px;vertical-align:top;">Message</td>
                  <td style="padding:6px 0;font-size:13px;color:#0f172a;line-height:1.6;">${s.message}</td>
                </tr>` : ''}
              </table>
            </div>

            <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.7;">
              In the meantime, if you have any urgent questions feel free to reach us directly:
            </p>

            <!-- Contact options -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
              <tr>
                <td style="padding:10px 16px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;">
                  <span style="font-size:13px;color:#64748b;">📞 Phone</span><br>
                  <a href="tel:+254733330606" style="font-size:14px;color:#1e2535;font-weight:600;text-decoration:none;">+(254) 733 330 606</a>
                </td>
              </tr>
              <tr><td style="height:8px;"></td></tr>
              <tr>
                <td style="padding:10px 16px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;">
                  <span style="font-size:13px;color:#64748b;">✉️ Email</span><br>
                  <a href="mailto:info@qsoft-group.com" style="font-size:14px;color:#1e2535;font-weight:600;text-decoration:none;">info@qsoft-group.com</a>
                </td>
              </tr>
            </table>

            <!-- CTA -->
            <div style="text-align:center;">
              <a href="https://qsoft-group.com/images/logo.png"
                 style="display:inline-block;background:#dc2626;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:14px;font-weight:600;">
                Visit our website →
              </a>
            </div>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:0 0 16px 16px;padding:20px 40px;text-align:center;">
            <p style="margin:0 0 4px;color:#9ca3af;font-size:11px;">
              QSoft Group · Watermark Business Park, Ndege Road, Karen, Nairobi
            </p>
            <p style="margin:0;color:#9ca3af;font-size:11px;">
              You're receiving this because you contacted us via qsoft-group.com
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }
}