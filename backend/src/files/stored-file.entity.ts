import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

/** An uploaded photo or 3D model. Kept in the database because the server's disk is wiped on restart. */
@Entity('stored_files')
export class StoredFile {
  /** Public address, e.g. "/uploads/views/1766500000000-ab12cd34.jpg". */
  @PrimaryColumn({ type: 'varchar', length: 120 }) url: string;
  @Column({ length: 40 }) mime: string;
  @Column({ type: 'bytea', select: false }) data: Buffer;
  @CreateDateColumn() createdAt: Date;
}
