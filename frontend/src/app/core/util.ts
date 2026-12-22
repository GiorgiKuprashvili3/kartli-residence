import { environment } from '../../environments/environment';
import { Layout, Room, Status, Unit } from './models';

export const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

export const STATUS_COLOR: Record<Status, string> = { available: '#2c7a4b', reserved: '#e0901f', sold: '#a5a19c' };
/** Light versions for areas that carry text (floor plan). */
export const STATUS_TINT: Record<Status, string> = { available: '#d3e8d8', reserved: '#fae0b5', sold: '#e6e4e2' };
export const STATUSES: Status[] = ['available', 'reserved', 'sold'];

/** Rooms of a layout as rectangles: top row along the facade, bottom row along the corridor. */
export function rooms(l: Layout): Room[] {
  const out: Room[] = [];
  let x = 0;
  for (const [k, w] of l.top) { out.push({ k, x, y: 0, w, d: l.depthTop }); x += w; }
  x = 0;
  for (const [k, w] of l.bottom) { out.push({ k, x, y: l.depthTop, w, d: l.depthBottom }); x += w; }
  return out;
}

export type Category = 'studio' | '1' | '2' | '3' | 'penthouse' | 'commercial';
export const CATEGORIES: Category[] = ['studio', '1', '2', '3', 'penthouse', 'commercial'];
export const CATEGORY_KEY: Record<Category, string> = { studio: 'studio', '1': 'b1', '2': 'b2', '3': 'b3', penthouse: 'ph', commercial: 'com' };

export function category(u: Unit): Category {
  const l = u.layout;
  if (l.kind === 'commercial') return 'commercial';
  if (l.kind === 'penthouse') return 'penthouse';
  if (l.bedrooms === 0) return 'studio';
  return String(Math.min(3, l.bedrooms)) as Category;
}
export const typeKey = (u: Unit) => CATEGORY_KEY[category(u)];

/** Deterministic random numbers, so decorative art looks the same on every load. */
export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Uploaded files are stored as /uploads/...; prefix them with the API host. */
export const fileUrl = (p: string | null | undefined) => (!p ? null : /^https?:/.test(p) ? p : environment.apiUrl + p);

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Y position and height of each floor in the 500×600 building drawing. */
export const FLOOR_Y: Record<number, [number, number]> = (() => {
  const r: Record<number, [number, number]> = {};
  let y = 560;
  for (let f = 1; f <= 16; f++) { const h = f <= 2 ? 34 : 26; y -= h; r[f] = [y, h]; }
  return r;
})();
