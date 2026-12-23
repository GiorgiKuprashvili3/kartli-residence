/**
 * Fills the database with the building, parking, progress timeline and admin user.
 *   npm run seed          – only when the database is empty
 *   npm run seed:reset    – DROPS all tables and starts over
 *   DEMO_STATUSES=true npm run seed  – random sold/reserved statuses for a demo
 */
import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { LayoutType } from '../layouts/layout-type.entity';
import { Unit } from '../units/unit.entity';
import { ParkingSpot } from '../parking/parking-spot.entity';
import { Lead } from '../leads/lead.entity';
import { HistoryEntry } from '../history/history.entity';
import { ProgressEntry } from '../progress/progress-entry.entity';
import { StoredFile } from '../files/stored-file.entity';
import { User } from '../users/user.entity';
import { ParkingType, Role, UnitStatus } from '../common/enums';
import { floorPlan, LAYOUTS, PARKING, pricePerM2, PROGRESS } from './building-data';

const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

async function main() {
  const reset = process.argv.includes('--reset');
  const demo = process.env.DEMO_STATUSES === 'true';
  const ds = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [LayoutType, Unit, ParkingSpot, Lead, HistoryEntry, ProgressEntry, StoredFile, User],
  });
  await ds.initialize();
  await ds.synchronize(reset);

  if (!reset && (await ds.getRepository(Unit).count()) > 0) {
    console.log('Database already has units. Use `npm run seed:reset` to start over.');
    await syncUsers(ds);
    await ds.destroy();
    return;
  }

  const layouts = await ds.getRepository(LayoutType).save(LAYOUTS.map((l) => ({
    ...l,
    bedrooms: [...l.top, ...l.bottom].filter(([k]) => k === 'bed').length,
    modelUrl: null,
    planImageUrl: null,
  })));
  const byCode = new Map(layouts.map((l) => [l.code, l]));

  const r = rng(2027);
  const units: Partial<Unit>[] = [];
  for (let floor = 1; floor <= 16; floor++) {
    const [south, north] = floorPlan(floor);
    let n = 0;
    ([[south, 'S', 0], [north, 'N', 1]] as const).forEach(([row, side, rowIndex]) =>
      row.forEach((code, position) => {
        n++;
        const l = byCode.get(code)!;
        const area = l.width * (l.depthTop + l.depthBottom);
        const price = Math.round(((area + l.balcony * 0.5) * pricePerM2(floor, side, l.kind)) / 100) * 100;
        const x = r(), sold = floor <= 2 ? 0.5 : 0.55 - floor * 0.02;
        const status = !demo ? UnitStatus.Available : x < sold ? UnitStatus.Sold : x < sold + 0.12 ? UnitStatus.Reserved : UnitStatus.Available;
        units.push({ code: String(floor * 100 + n), floor, side, rowIndex, position, layout: l, area, balcony: l.balcony, price, status, viewPhotoUrl: null });
      }),
    );
  }
  await ds.getRepository(Unit).save(units);

  const q = rng(77);
  await ds.getRepository(ParkingSpot).save(PARKING.map((p) => {
    const x = q();
    return {
      code: `P-${String(p.n).padStart(2, '0')}`,
      number: p.n,
      level: -1,
      type: p.type as ParkingType,
      price: p.price,
      status: !demo ? UnitStatus.Available : x < 0.4 ? UnitStatus.Sold : x < 0.5 ? UnitStatus.Reserved : UnitStatus.Available,
    };
  }));

  await ds.getRepository(ProgressEntry).save(PROGRESS.map(([month, floorsBuilt, percent, titleKa, titleEn]) => ({
    month, floorsBuilt, percent, titleKa, titleEn, photoUrl: null,
  })));

  await syncUsers(ds);

  console.log(`Seeded ${layouts.length} layouts, ${units.length} units, ${PARKING.length} parking spots, ${PROGRESS.length} progress entries.`);
  await ds.destroy();
}

/**
 * Creates the admin/sales users from .env, and on every run resets their password
 * to the one in .env if it differs, so the env var stays the source of truth.
 */
async function syncUsers(ds: DataSource) {
  const users = ds.getRepository(User);
  const upsert = async (email: string | undefined, password: string | undefined, name: string, role: Role) => {
    if (!email || !password) return;
    const existing = await users
      .createQueryBuilder('u').addSelect('u.passwordHash')
      .where('LOWER(u.email) = LOWER(:email)', { email }).getOne();
    if (!existing) {
      await users.save({ email: email.toLowerCase(), name, role, passwordHash: await bcrypt.hash(password, 10) });
      console.log(`Created ${role} user ${email}`);
    } else if (!(await bcrypt.compare(password, existing.passwordHash))) {
      await users.update(existing.id, { passwordHash: await bcrypt.hash(password, 10) });
      console.log(`Updated password of ${email} from .env`);
    }
  };
  await upsert(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD, process.env.ADMIN_NAME ?? 'Admin', Role.Admin);
  await upsert(process.env.SALES_USER_EMAIL, process.env.SALES_USER_PASSWORD, 'Sales', Role.Sales);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
