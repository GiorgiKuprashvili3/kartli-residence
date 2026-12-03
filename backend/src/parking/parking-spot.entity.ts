import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ParkingType, UnitStatus } from '../common/enums';

@Entity('parking_spots')
export class ParkingSpot {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true, length: 10 }) code: string;
  @Column('int') number: number;
  @Column({ type: 'int', default: -1 }) level: number;
  @Column({ type: 'enum', enum: ParkingType, default: ParkingType.Standard }) type: ParkingType;
  @Column('int') price: number;
  @Column({ type: 'enum', enum: UnitStatus, default: UnitStatus.Available }) status: UnitStatus;
  @UpdateDateColumn() updatedAt: Date;
}
