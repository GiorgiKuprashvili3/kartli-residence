import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParkingSpot } from './parking-spot.entity';
import { UpdateParkingDto } from './dto/parking.dto';
import { Role } from '../common/enums';
import { JwtUser } from '../common/jwt-user';
import { HistoryService } from '../history/history.service';
import { EventsService } from '../events/events.service';

@Injectable()
export class ParkingService {
  constructor(
    @InjectRepository(ParkingSpot) private readonly repo: Repository<ParkingSpot>,
    private readonly history: HistoryService,
    private readonly events: EventsService,
  ) {}

  findAll() {
    return this.repo.find({ order: { number: 'ASC' } });
  }

  async findOne(code: string) {
    const p = await this.repo.findOneBy({ code });
    if (!p) throw new NotFoundException(`Parking spot ${code} not found`);
    return p;
  }

  async update(code: string, dto: UpdateParkingDto, user: JwtUser) {
    const p = await this.findOne(code);
    if (dto.price !== undefined && user.role !== Role.Admin) throw new ForbiddenException('Only admins can change prices');
    if (dto.status && dto.status !== p.status) {
      await this.history.log('parking', code, 'status', p.status, dto.status, user);
      p.status = dto.status;
    }
    if (dto.price !== undefined && dto.price !== p.price) {
      await this.history.log('parking', code, 'price', String(p.price), String(dto.price), user);
      p.price = dto.price;
    }
    const saved = await this.repo.save(p);
    this.events.emit({ type: 'parking', code, status: saved.status, price: saved.price });
    return saved;
  }
}
