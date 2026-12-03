export type Status = 'available' | 'reserved' | 'sold';
export type RoomKind = 'liv' | 'bed' | 'kit' | 'bath' | 'wc' | 'hall' | 'shop' | 'store';
export type RoomSpan = [RoomKind, number];
export type LayoutKind = 'residential' | 'penthouse' | 'commercial';
export type ParkingType = 'standard' | 'wide' | 'ev';
export type LeadStatus = 'new' | 'contacted' | 'closed';
export type Role = 'admin' | 'sales';

export interface Layout {
  code: string;
  kind: LayoutKind;
  bedrooms: number;
  width: number;
  depthTop: number;
  depthBottom: number;
  top: RoomSpan[];
  bottom: RoomSpan[];
  balcony: number;
  modelUrl: string | null;
  planImageUrl: string | null;
}

export interface Unit {
  id: number;
  code: string;
  floor: number;
  side: 'S' | 'N';
  rowIndex: number;
  position: number;
  layout: Layout;
  area: number;
  balcony: number;
  price: number;
  status: Status;
  viewPhotoUrl: string | null;
  updatedAt: string;
}

export interface ParkingSpot {
  id: number;
  code: string;
  number: number;
  level: number;
  type: ParkingType;
  price: number;
  status: Status;
}

export interface Lead {
  id: number;
  createdAt: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  unit: Unit | null;
  parking: ParkingSpot | null;
  status: LeadStatus;
  notes: string | null;
  lang: string;
}

export interface LeadRequest {
  name: string;
  phone: string;
  email?: string;
  message?: string;
  unitCode?: string;
  parkingCode?: string;
  lang: 'ka' | 'en';
  website?: string;
}

export interface ProgressEntry {
  id: number;
  month: string;
  floorsBuilt: number;
  percent: number;
  titleKa: string;
  titleEn: string;
  photoUrl: string | null;
}

export interface HistoryEntry {
  id: number;
  createdAt: string;
  entity: string;
  code: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  userEmail: string | null;
}

export interface AuthUser {
  sub: number;
  email: string;
  name: string;
  role: Role;
}

/** A room rectangle in metres, origin at the top-left (facade) corner. */
export interface Room {
  k: RoomKind;
  x: number;
  y: number;
  w: number;
  d: number;
}

/** Live update pushed by the server. */
export interface LiveEvent {
  type: 'unit' | 'parking' | 'ping';
  code: string;
  status: Status;
  price: number;
}
