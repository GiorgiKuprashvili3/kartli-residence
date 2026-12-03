import { LayoutKind } from '../common/enums';
import { RoomSpan } from '../layouts/layout-type.entity';

/**
 * The building as designed. Replace with the architect's real data:
 * widths/depths in metres, rooms left to right, balcony in m².
 */
export const LAYOUTS: {
  code: string; kind: LayoutKind; width: number; depthTop: number; depthBottom: number;
  top: RoomSpan[]; bottom: RoomSpan[]; balcony: number;
}[] = [
  { code: 'S1', kind: LayoutKind.Residential, width: 6, depthTop: 4.5, depthBottom: 2.5, top: [['liv', 6]], bottom: [['bath', 2.5], ['hall', 3.5]], balcony: 3 },
  { code: 'A1', kind: LayoutKind.Residential, width: 8, depthTop: 4.5, depthBottom: 3, top: [['liv', 4.5], ['bed', 3.5]], bottom: [['bath', 2.5], ['hall', 2.5], ['kit', 3]], balcony: 4 },
  { code: 'A2', kind: LayoutKind.Residential, width: 9, depthTop: 5, depthBottom: 3, top: [['liv', 5], ['bed', 4]], bottom: [['kit', 3.5], ['hall', 2.5], ['bath', 3]], balcony: 5 },
  { code: 'B1', kind: LayoutKind.Residential, width: 10, depthTop: 4.5, depthBottom: 3.5, top: [['bed', 3.5], ['liv', 3.5], ['bed', 3]], bottom: [['kit', 3.5], ['hall', 3.5], ['bath', 3]], balcony: 6 },
  { code: 'B2', kind: LayoutKind.Residential, width: 11, depthTop: 5, depthBottom: 3.5, top: [['bed', 3.5], ['liv', 4.5], ['bed', 3]], bottom: [['kit', 3.5], ['hall', 3], ['bath', 2.5], ['wc', 2]], balcony: 6 },
  { code: 'C1', kind: LayoutKind.Residential, width: 13, depthTop: 5, depthBottom: 4, top: [['bed', 3.5], ['liv', 5.5], ['bed', 4]], bottom: [['bed', 3.5], ['hall', 3], ['kit', 3.5], ['bath', 3]], balcony: 8 },
  { code: 'P1', kind: LayoutKind.Penthouse, width: 16, depthTop: 6, depthBottom: 4.5, top: [['bed', 4], ['liv', 7], ['bed', 5]], bottom: [['bed', 4], ['hall', 3.5], ['kit', 4.5], ['bath', 4]], balcony: 24 },
  { code: 'P2', kind: LayoutKind.Penthouse, width: 14, depthTop: 6, depthBottom: 4.5, top: [['liv', 8], ['bed', 6]], bottom: [['kit', 4.5], ['hall', 3.5], ['bath', 3], ['bed', 3]], balcony: 20 },
  { code: 'K1', kind: LayoutKind.Commercial, width: 12, depthTop: 8, depthBottom: 3, top: [['shop', 12]], bottom: [['store', 7], ['wc', 2.5], ['hall', 2.5]], balcony: 0 },
  { code: 'K2', kind: LayoutKind.Commercial, width: 9, depthTop: 8, depthBottom: 3, top: [['shop', 9]], bottom: [['store', 4], ['wc', 2.5], ['hall', 2.5]], balcony: 0 },
];

/** Which layouts sit on each floor: [south row, north row], left to right. */
export const floorPlan = (f: number): [string[], string[]] =>
  f <= 2 ? [['K1', 'K2'], ['K2', 'K1']]
  : f <= 8 ? [['C1', 'A1', 'B1'], ['B2', 'S1', 'A2']]
  : f <= 14 ? [['C1', 'B1', 'B1'], ['B2', 'A1', 'A2']]
  : [['P1', 'P2'], ['B2', 'B1']];

/** Starting price per m² (USD). Edit freely, or change prices later in the admin panel. */
export const pricePerM2 = (floor: number, side: 'S' | 'N', kind: LayoutKind) =>
  kind === LayoutKind.Commercial ? (floor === 1 ? 2400 : 1900)
  : 1150 + floor * 22 + (side === 'S' ? 70 : 0) + (kind === LayoutKind.Penthouse ? 250 : 0);

export const PARKING = Array.from({ length: 48 }, (_, i) => {
  const n = i + 1;
  const type = n <= 4 ? 'ev' : n > 40 ? 'wide' : 'standard';
  return { n, type, price: type === 'ev' ? 19000 : type === 'wide' ? 18000 : 15000 } as const;
});

export const PROGRESS = [
  ['2025-03-01', 0, 5, 'ქვაბულის ამოღება და საძირკველი', 'Excavation and foundation'],
  ['2025-06-01', 0, 12, 'მიწისქვეშა პარკინგის ფილა', 'Underground parking slab'],
  ['2025-09-01', 2, 22, '1–2 კომერციული სართულის კარკასი', 'Frame of commercial floors 1–2'],
  ['2025-12-01', 5, 33, 'კარკასი მე-5 სართულამდე', 'Frame up to floor 5'],
  ['2026-03-01', 8, 45, 'კარკასი მე-8 სართულამდე', 'Frame up to floor 8'],
  ['2026-06-01', 11, 57, 'მე-11 სართული, იწყება ფასადი', 'Floor 11, facade work begins'],
  ['2026-09-01', 13, 66, 'მე-13 სართული, ფანჯრები მე-4 სართულამდე', 'Floor 13, windows up to floor 4'],
  ['2026-11-01', 15, 74, 'მე-15 სართული, კომუნიკაციების მონტაჟი', 'Floor 15, utilities in progress'],
] as const;
