import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Unit } from './unit.entity';
import { BulkPriceDto, QueryUnitsDto, UpdateUnitDto } from './dto/units.dto';
import { LayoutKind, Role, UnitStatus } from '../common/enums';
import { JwtUser } from '../common/jwt-user';
import { HistoryService } from '../history/history.service';
import { FilesService } from '../files/files.service';
import { EventsService } from '../events/events.service';

export interface FloorSummary {
  floor: number;
  available: number;
  reserved: number;
  sold: number;
}

@Injectable()
export class UnitsService {
  constructor(
    @InjectRepository(Unit) private readonly repo: Repository<Unit>,
    private readonly history: HistoryService,
    private readonly events: EventsService,
    private readonly files: FilesService,
  ) {}

  findAll(q: QueryUnitsDto) {
    const qb = this.repo.createQueryBuilder('u').leftJoinAndSelect('u.layout', 'l');
    if (q.floor) qb.andWhere('u.floor = :floor', { floor: q.floor });
    if (q.status) qb.andWhere('u.status = :status', { status: q.status });
    if (q.side) qb.andWhere('u.side = :side', { side: q.side });
    if (q.maxPrice != null) qb.andWhere('u.price <= :maxPrice', { maxPrice: q.maxPrice });
    if (q.category === 'commercial' || q.category === 'penthouse') {
      qb.andWhere('l.kind = :kind', { kind: q.category });
    } else if (q.category) {
      qb.andWhere('l.kind = :kind', { kind: LayoutKind.Residential }).andWhere('l.bedrooms = :beds', {
        beds: q.category === 'studio' ? 0 : Number(q.category),
      });
    }
    if (q.sort === 'area') qb.orderBy('u.area', 'DESC');
    else if (q.sort === 'floor') qb.orderBy('u.floor', 'ASC');
    else qb.orderBy('u.price', 'ASC');
    return qb.addOrderBy('u.code', 'ASC').getMany();
  }

  async floors(): Promise<FloorSummary[]> {
    const rows = await this.repo
      .createQueryBuilder('u')
      .select('u.floor', 'floor')
      .addSelect('u.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('u.floor')
      .addGroupBy('u.status')
      .orderBy('u.floor')
      .getRawMany<{ floor: number; status: UnitStatus; count: number }>();
    const map = new Map<number, FloorSummary>();
    for (const r of rows) {
      const f = map.get(r.floor) ?? { floor: r.floor, available: 0, reserved: 0, sold: 0 };
      f[r.status] = r.count;
      map.set(r.floor, f);
    }
    return [...map.values()];
  }

  async findOne(code: string) {
    const u = await this.repo.findOne({ where: { code } });
    if (!u) throw new NotFoundException(`Unit ${code} not found`);
    return u;
  }

  async update(code: string, dto: UpdateUnitDto, user: JwtUser) {
    const u = await this.findOne(code);
    if (dto.price !== undefined && user.role !== Role.Admin) throw new ForbiddenException('Only admins can change prices');
    if (dto.status && dto.status !== u.status) {
      await this.history.log('unit', code, 'status', u.status, dto.status, user);
      u.status = dto.status;
    }
    if (dto.price !== undefined && dto.price !== u.price) {
      await this.history.log('unit', code, 'price', String(u.price), String(dto.price), user);
      u.price = dto.price;
    }
    const saved = await this.repo.save(u);
    this.events.emit({ type: 'unit', code, status: saved.status, price: saved.price });
    return saved;
  }

  async setViewPhoto(code: string, file: Express.Multer.File | null, user: JwtUser) {
    const u = await this.findOne(code);
    const old = u.viewPhotoUrl;
    u.viewPhotoUrl = file ? await this.files.save('views', file) : null;
    await this.history.log('unit', code, 'viewPhoto', old, u.viewPhotoUrl, user);
    const saved = await this.repo.save(u);
    await this.files.remove(old);
    return saved;
  }

  async bulkPrice(dto: BulkPriceDto, user: JwtUser) {
    if (dto.fromFloor > dto.toFloor) throw new BadRequestException('fromFloor must be ≤ toFloor');
    const units = await this.repo.find({ where: { floor: Between(dto.fromFloor, dto.toFloor) } });
    const list = dto.includeCommercial ? units : units.filter((u) => u.layout.kind !== LayoutKind.Commercial);
    for (const u of list) u.price = Math.round((u.price * (1 + dto.percent / 100)) / 100) * 100;
    await this.repo.save(list);
    await this.history.log(
      'unit',
      `floors ${dto.fromFloor}-${dto.toFloor}`,
      'bulk-price',
      null,
      `${dto.percent > 0 ? '+' : ''}${dto.percent}% on ${list.length} units`,
      user,
    );
    for (const u of list) this.events.emit({ type: 'unit', code: u.code, status: u.status, price: u.price });
    return { updated: list.length };
  }
}
