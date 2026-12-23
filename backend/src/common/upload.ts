import { memoryStorage } from 'multer';

/** Uploads stay in memory until FilesService puts them in the database. */
export const inMemory = memoryStorage();

type Filter = (req: unknown, file: Express.Multer.File, cb: (err: Error | null, accept: boolean) => void) => void;

export const imageFilter: Filter = (_req, file, cb) => cb(null, /\.(jpe?g|png|webp)$/i.test(file.originalname));
export const glbFilter: Filter = (_req, file, cb) => cb(null, /\.glb$/i.test(file.originalname));

export const IMAGE_LIMIT = 8 * 1024 * 1024;
export const MODEL_LIMIT = 30 * 1024 * 1024;
