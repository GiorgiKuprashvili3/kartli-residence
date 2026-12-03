import { Column, Entity, PrimaryColumn } from 'typeorm';
import { LayoutKind } from '../common/enums';
import { numeric } from '../common/numeric.transformer';

export type RoomKind = 'liv' | 'bed' | 'kit' | 'bath' | 'wc' | 'hall' | 'shop' | 'store';
/** [room kind, width in metres] — rooms are laid left to right in a row. */
export type RoomSpan = [RoomKind, number];

/**
 * An apartment layout that repeats across floors.
 * The top row faces the facade (windows, balcony); the bottom row faces the corridor.
 */
@Entity('layout_types')
export class LayoutType {
  @PrimaryColumn({ length: 8 }) code: string;
  @Column({ type: 'enum', enum: LayoutKind }) kind: LayoutKind;
  @Column({ type: 'int', default: 0 }) bedrooms: number;
  @Column({ type: 'numeric', precision: 5, scale: 2, transformer: numeric }) width: number;
  @Column({ type: 'numeric', precision: 5, scale: 2, transformer: numeric }) depthTop: number;
  @Column({ type: 'numeric', precision: 5, scale: 2, transformer: numeric }) depthBottom: number;
  @Column({ type: 'jsonb' }) top: RoomSpan[];
  @Column({ type: 'jsonb' }) bottom: RoomSpan[];
  @Column({ type: 'numeric', precision: 6, scale: 2, default: 0, transformer: numeric }) balcony: number;
  /** Uploaded GLB model. When empty, the site builds the 3D model from the room list. */
  @Column({ type: 'varchar', nullable: true }) modelUrl: string | null;
  /** Optional architect's floor plan image. */
  @Column({ type: 'varchar', nullable: true }) planImageUrl: string | null;
}
