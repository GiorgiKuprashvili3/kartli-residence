import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { FilesService } from './files.service';

@ApiTags('uploads')
@Controller('uploads')
export class FilesController {
  constructor(private readonly files: FilesService) {}

  /** Serves an uploaded file. The name is unique per upload, so browsers may cache it for good. */
  @Get(':folder/:name')
  async get(@Param('folder') folder: string, @Param('name') name: string, @Res() res: Response) {
    const file = await this.files.find(`/uploads/${folder}/${name}`);
    if (!file) throw new NotFoundException();
    res.set({
      'Content-Type': file.mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    });
    res.send(file.data);
  }
}
