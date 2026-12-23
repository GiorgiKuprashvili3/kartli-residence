import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LayoutType } from './layout-type.entity';
import { HistoryService } from '../history/history.service';
import { FilesService } from '../files/files.service';
import { JwtUser } from '../common/jwt-user';

@Injectable()
export class LayoutsService {
  constructor(
    @InjectRepository(LayoutType) private readonly repo: Repository<LayoutType>,
    private readonly history: HistoryService,
    private readonly files: FilesService,
  ) {}

  findAll() {
    return this.repo.find({ order: { code: 'ASC' } });
  }

  async findOne(code: string) {
    const l = await this.repo.findOneBy({ code });
    if (!l) throw new NotFoundException(`Layout ${code} not found`);
    return l;
  }

  async setFile(code: string, field: 'modelUrl' | 'planImageUrl', file: Express.Multer.File | null, user: JwtUser) {
    const l = await this.findOne(code);
    const old = l[field];
    l[field] = file ? await this.files.save(field === 'modelUrl' ? 'models' : 'plans', file) : null;
    await this.history.log('layout', code, field, old, l[field], user);
    const saved = await this.repo.save(l);
    await this.files.remove(old);
    return saved;
  }
}
