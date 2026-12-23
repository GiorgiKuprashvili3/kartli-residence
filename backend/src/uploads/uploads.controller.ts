import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums';
import { FilesService } from '../files/files.service';
import { imageFilter, IMAGE_LIMIT, inMemory } from '../common/upload';

@ApiTags('uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly files: FilesService) {}

  /** Generic image upload (progress photos, gallery). Returns the public URL. */
  @Post('image')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: inMemory, fileFilter: imageFilter, limits: { fileSize: IMAGE_LIMIT } }))
  async image(@UploadedFile() file: Express.Multer.File | undefined) {
    if (!file) throw new BadRequestException('Send a jpg, png or webp image in the "file" field');
    return { url: await this.files.save('images', file) };
  }
}
