import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LayoutType } from './layout-type.entity';
import { HistoryService } from '../history/history.service';
import { JwtUser } from '../common/jwt-user';

@Injectable()
export class LayoutsService {
  constructor(
    @InjectRepository(LayoutType) private readonly repo: Repository<LayoutType>,
    private readonly history: HistoryService,
  ) {}

  findAll() {
    return this.repo.find({ order: { code: 'ASC' } });
  }

  async findOne(code: string) {
    const l = await this.repo.findOneBy({ code });
    if (!l) throw new NotFoundException(`Layout ${code} not found`);
    return l;
  }

  async setFile(code: string, field: 'modelUrl' | 'planImageUrl', url: string | null, user: JwtUser) {
    const l = await this.findOne(code);
    await this.history.log('layout', code, field, l[field], url, user);
    l[field] = url;
    return this.repo.save(l);
  }
}
