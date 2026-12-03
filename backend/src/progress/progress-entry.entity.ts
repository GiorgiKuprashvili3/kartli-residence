import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** One month of the construction timeline. */
@Entity('progress_entries')
export class ProgressEntry {
  @PrimaryGeneratedColumn() id: number;
  /** First day of the month, YYYY-MM-01. */
  @Column({ type: 'date' }) month: string;
  @Column('int') floorsBuilt: number;
  @Column('int') percent: number;
  @Column() titleKa: string;
  @Column() titleEn: string;
  @Column({ type: 'varchar', nullable: true }) photoUrl: string | null;
}
