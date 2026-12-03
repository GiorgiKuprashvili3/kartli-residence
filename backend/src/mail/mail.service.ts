import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';
import { Lead } from '../leads/lead.entity';

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);
  private readonly tx?: Transporter;

  constructor(private readonly cfg: ConfigService) {
    const host = cfg.get<string>('SMTP_HOST');
    if (host) {
      this.tx = createTransport({
        host,
        port: Number(cfg.get('SMTP_PORT', '587')),
        secure: cfg.get('SMTP_SECURE') === 'true',
        auth: { user: cfg.get<string>('SMTP_USER'), pass: cfg.get<string>('SMTP_PASS') },
      });
    }
  }

  /** Tell the sales team about a new request. Never throws: a mail problem must not lose the lead. */
  async newLead(lead: Lead) {
    const to = this.cfg.get<string>('SALES_EMAIL');
    const what = lead.unit ? `Unit ${lead.unit.code} (floor ${lead.unit.floor}, $${lead.unit.price})` : 'General request';
    const text = [
      `New request on the website`,
      ``,
      `Name: ${lead.name}`,
      `Phone: ${lead.phone}`,
      `Email: ${lead.email ?? '—'}`,
      `Interest: ${what}`,
      `Parking: ${lead.parking ? `${lead.parking.code} ($${lead.parking.price})` : '—'}`,
      ``,
      lead.message ?? '',
    ].join('\n');
    if (!this.tx || !to) {
      this.log.log(`New lead #${lead.id} (email not configured)\n${text}`);
      return;
    }
    try {
      await this.tx.sendMail({
        from: this.cfg.get<string>('SMTP_FROM', 'Kartli Residence <no-reply@kartli.ge>'),
        to,
        subject: `New request: ${what} — ${lead.name}`,
        text,
      });
    } catch (e) {
      this.log.error(`Could not email lead #${lead.id}`, (e as Error).stack);
    }
  }
}
