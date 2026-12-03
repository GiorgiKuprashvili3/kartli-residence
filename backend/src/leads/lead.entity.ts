import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LeadStatus } from '../common/enums';
import { Unit } from '../units/unit.entity';
import { ParkingSpot } from '../parking/parking-spot.entity';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn() id: number;
  @CreateDateColumn() createdAt: Date;
  @Column({ length: 80 }) name: string;
  @Column({ length: 30 }) phone: string;
  @Column({ type: 'varchar', length: 120, nullable: true }) email: string | null;
  @Column({ type: 'text', nullable: true }) message: string | null;
  @ManyToOne(() => Unit, { eager: true, nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'unitId' })
  unit: Unit | null;
  @ManyToOne(() => ParkingSpot, { eager: true, nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parkingId' })
  parking: ParkingSpot | null;
  @Column({ type: 'enum', enum: LeadStatus, default: LeadStatus.New }) status: LeadStatus;
  /** Internal notes from the sales team. */
  @Column({ type: 'text', nullable: true }) notes: string | null;
  @Column({ type: 'varchar', length: 8, default: 'ka' }) lang: string;
}
