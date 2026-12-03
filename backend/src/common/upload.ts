import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { extname, join } from 'path';
import { randomBytes } from 'crypto';

/** Multer disk storage that writes into ./uploads/<folder> with a random file name. */
export const diskTo = (folder: string) =>
  diskStorage({
    destination: (_req, _file, cb) => {
      const dir = join(process.cwd(), 'uploads', folder);
      mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) =>
      cb(null, `${Date.now()}-${randomBytes(4).toString('hex')}${extname(file.originalname).toLowerCase()}`),
  });

type Filter = (req: unknown, file: Express.Multer.File, cb: (err: Error | null, accept: boolean) => void) => void;

export const imageFilter: Filter = (_req, file, cb) => cb(null, /\.(jpe?g|png|webp)$/i.test(file.originalname));
export const glbFilter: Filter = (_req, file, cb) => cb(null, /\.glb$/i.test(file.originalname));

export const IMAGE_LIMIT = 8 * 1024 * 1024;
export const MODEL_LIMIT = 30 * 1024 * 1024;
