import { Injectable, Logger, BadRequestException } from '@nestjs/common';

@Injectable()
export class EmailValidatorService {
  private readonly logger = new Logger(EmailValidatorService.name);

  async validate(email: string): Promise<void> {
    const apiKey = process.env.ABSTRACT_API_KEY;

    if (!apiKey) {
      this.logger.warn('ABSTRACT_API_KEY not set — skipping email validation');
      return;
    }

    try {
      const res = await fetch(
        `https://emailvalidation.abstractapi.com/v1/?api_key=${apiKey}&email=${encodeURIComponent(email)}`
      );

      if (!res.ok) {
        this.logger.warn(`AbstractAPI returned ${res.status} — skipping validation`);
        return;
      }

      const data = await res.json();

      // logs everything
      this.logger.log(`=== Email Validation Result ===`);
      this.logger.log(`Email:           ${email}`);
      this.logger.log(`Deliverability:  ${data.deliverability}`);
      this.logger.log(`Format valid:    ${data.is_valid_format?.value}`);
      this.logger.log(`MX found:        ${data.is_mx_found?.value}`);
      this.logger.log(`SMTP valid:      ${data.is_smtp_valid?.value}`);
      this.logger.log(`Free email:      ${data.is_free_email_host?.value}`);
      this.logger.log(`Disposable:      ${data.is_disposable_email?.value}`);
      this.logger.log(`Full response:   ${JSON.stringify(data)}`);
      this.logger.log(`===============================`);

      if (data.deliverability === 'UNDELIVERABLE') {
        throw new BadRequestException(
          'This email address does not appear to be valid. Please check and try again.'
        );
      }

    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      this.logger.warn(`Email validation unavailable, skipping: ${err.message}`);
    }
  }
}