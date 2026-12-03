import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { UnitStatus } from '../common/enums';
import { numeric } from '../common/numeric.transformer';
import { LayoutType } from '../layouts/layout-type.entity';

@Entity('units')
@Index(['floor'])
export class Unit {
  @PrimaryGeneratedColumn() id: number;
  /** Public number, e.g. "703" = floor 7, unit 3. */
  @Column({ unique: true, length: 10 }) code: string;
  @Column('int') floor: number;
  /** S = south facade (city), N = north facade (mountains). */
  @Column({ type: 'char', length: 1 }) side: 'S' | 'N';
  /** 0 = row along the south facade, 1 = north. */
  @Column('int') rowIndex: number;
  /** Order inside the row, left to right. */
  @Column('int') position: number;
  @ManyToOne(() => LayoutType, { eager: true, nullable: false })
  @JoinColumn({ name: 'layoutCode' })
  layout: LayoutType;
  @Column({ type: 'numeric', precision: 7, scale: 2, transformer: numeric }) area: number;
  @Column({ type: 'numeric', precision: 6, scale: 2, default: 0, transformer: numeric }) balcony: number;
  /** USD, whole dollars. */
  @Column('int') price: number;
  @Column({ type: 'enum', enum: UnitStatus, default: UnitStatus.Available }) status: UnitStatus;
  @Column({ type: 'varchar', nullable: true }) viewPhotoUrl: string | null;
  @UpdateDateColumn() updatedAt: Date;
}
