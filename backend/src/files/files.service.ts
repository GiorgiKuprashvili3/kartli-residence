import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { extname } from 'path';
import { Repository } from 'typeorm';
import { StoredFile } from './stored-file.entity';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary',
};

@Injectable()
export class FilesService {
  constructor(@InjectRepository(StoredFile) private readonly repo: Repository<StoredFile>) {}

  /** Saves an upload under a random name and returns its public address. */
  async save(folder: 'images' | 'models' | 'plans' | 'views', file: Express.Multer.File): Promise<string> {
    const ext = extname(file.originalname).toLowerCase();
    const url = `/uploads/${folder}/${Date.now()}-${randomBytes(4).toString('hex')}${ext}`;
    await this.repo.insert({ url, mime: MIME[ext], data: file.buffer });
    return url;
  }

  find(url: string) {
    return this.repo.findOne({ where: { url }, select: { url: true, mime: true, data: true } });
  }

  /** Frees the space of a file that was replaced or removed. */
  async remove(url: string | null) {
    if (url) await this.repo.delete({ url });
  }
}
