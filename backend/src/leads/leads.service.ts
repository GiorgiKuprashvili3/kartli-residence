import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from './lead.entity';
import { CreateLeadDto, UpdateLeadDto } from './dto/leads.dto';
import { LeadStatus } from '../common/enums';
import { JwtUser } from '../common/jwt-user';
import { Unit } from '../units/unit.entity';
import { ParkingSpot } from '../parking/parking-spot.entity';
import { MailService } from '../mail/mail.service';
import { HistoryService } from '../history/history.service';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead) private readonly repo: Repository<Lead>,
    @InjectRepository(Unit) private readonly units: Repository<Unit>,
    @InjectRepository(ParkingSpot) private readonly parking: Repository<ParkingSpot>,
    private readonly mail: MailService,
    private readonly history: HistoryService,
  ) {}

  async create(dto: CreateLeadDto) {
    if (dto.website) return { ok: true }; // bot filled the honeypot: pretend success, save nothing
    const lead = this.repo.create({
      name: dto.name.trim(),
      phone: dto.phone.trim(),
      email: dto.email?.trim() || null,
      message: dto.message?.trim() || null,
      lang: dto.lang ?? 'ka',
      unit: dto.unitCode ? await this.units.findOneBy({ code: dto.unitCode }) : null,
      parking: dto.parkingCode ? await this.parking.findOneBy({ code: dto.parkingCode }) : null,
    });
    const saved = await this.repo.save(lead);
    void this.mail.newLead(saved);
    return { ok: true };
  }

  findAll(status?: LeadStatus) {
    return this.repo.find({ where: status ? { status } : {}, order: { createdAt: 'DESC' } });
  }

  async update(id: number, dto: UpdateLeadDto, user: JwtUser) {
    const lead = await this.repo.findOneBy({ id });
    if (!lead) throw new NotFoundException(`Lead ${id} not found`);
    if (dto.status && dto.status !== lead.status) {
      await this.history.log('lead', String(id), 'status', lead.status, dto.status, user);
      lead.status = dto.status;
    }
    if (dto.notes !== undefined) lead.notes = dto.notes;
    return this.repo.save(lead);
  }

  /**
   * CSV with a BOM so Excel shows Georgian text correctly. Visitors write some of these fields, so text that
   * Excel would run as a formula gets a leading apostrophe.
   */
  async csv() {
    const rows = await this.findAll();
    const cell = (v: unknown) => `"${String(v ?? '').replace(/^(?=\s*[=+\-@])/, "'").replace(/"/g, '""')}"`;
    const lines = [
      ['Date', 'Name', 'Phone', 'Email', 'Unit', 'Unit price', 'Parking', 'Message', 'Status', 'Notes'],
      ...rows.map((l) => [
        l.createdAt.toISOString().replace('T', ' ').slice(0, 16),
        l.name,
        l.phone,
        l.email,
        l.unit?.code,
        l.unit?.price,
        l.parking?.code,
        l.message,
        l.status,
        l.notes,
      ]),
    ];
    return '﻿' + lines.map((r) => r.map(cell).join(',')).join('\r\n');
  }
}
