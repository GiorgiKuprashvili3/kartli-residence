import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** Audit log: who changed what, when. */
@Entity('history')
@Index(['entity', 'code'])
export class HistoryEntry {
  @PrimaryGeneratedColumn() id: number;
  @CreateDateColumn() createdAt: Date;
  @Column({ length: 20 }) entity: string;
  @Column({ length: 30 }) code: string;
  @Column({ length: 30 }) field: string;
  @Column({ type: 'varchar', nullable: true }) oldValue: string | null;
  @Column({ type: 'varchar', nullable: true }) newValue: string | null;
  @Column({ type: 'varchar', nullable: true }) userEmail: string | null;
}
