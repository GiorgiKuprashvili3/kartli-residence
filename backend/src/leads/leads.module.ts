import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lead } from './lead.entity';
import { Unit } from '../units/unit.entity';
import { ParkingSpot } from '../parking/parking-spot.entity';
import { LeadsService } from './leads.service';
import { LeadsController } from './leads.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Lead, Unit, ParkingSpot])],
  providers: [LeadsService],
  controllers: [LeadsController],
})
export class LeadsModule {}
