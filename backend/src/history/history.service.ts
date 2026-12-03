import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistoryEntry } from './history.entity';
import { JwtUser } from '../common/jwt-user';

@Injectable()
export class HistoryService {
  constructor(@InjectRepository(HistoryEntry) private readonly repo: Repository<HistoryEntry>) {}

  log(entity: string, code: string, field: string, oldValue: string | null, newValue: string | null, user?: JwtUser) {
    return this.repo.save(this.repo.create({ entity, code, field, oldValue, newValue, userEmail: user?.email ?? null }));
  }

  list(limit = 200, entity?: string, code?: string) {
    return this.repo.find({
      where: { ...(entity ? { entity } : {}), ...(code ? { code } : {}) },
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 1000),
    });
  }
}
