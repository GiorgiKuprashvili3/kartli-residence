import {
  BadRequestException, Controller, Delete, Get, Param, Post, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { LayoutsService } from './layouts.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums';
import { JwtUser } from '../common/jwt-user';
import { diskTo, glbFilter, imageFilter, IMAGE_LIMIT, MODEL_LIMIT } from '../common/upload';

@ApiTags('layouts')
@Controller('layouts')
export class LayoutsController {
  constructor(private readonly layouts: LayoutsService) {}

  @Get()
  findAll() {
    return this.layouts.findAll();
  }

  @Get(':code')
  findOne(@Param('code') code: string) {
    return this.layouts.findOne(code);
  }

  /** Upload a .glb 3D model for this layout (multipart field "file"). */
  @Post(':code/model')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: diskTo('models'), fileFilter: glbFilter, limits: { fileSize: MODEL_LIMIT } }))
  uploadModel(@Param('code') code: string, @UploadedFile() file: Express.Multer.File | undefined, @CurrentUser() user: JwtUser) {
    if (!file) throw new BadRequestException('Send a .glb file up to 30 MB in the "file" field');
    return this.layouts.setFile(code, 'modelUrl', `/uploads/models/${file.filename}`, user);
  }

  @Delete(':code/model')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  removeModel(@Param('code') code: string, @CurrentUser() user: JwtUser) {
    return this.layouts.setFile(code, 'modelUrl', null, user);
  }

  /** Upload the architect's plan image (jpg/png/webp). */
  @Post(':code/plan')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: diskTo('plans'), fileFilter: imageFilter, limits: { fileSize: IMAGE_LIMIT } }))
  uploadPlan(@Param('code') code: string, @UploadedFile() file: Express.Multer.File | undefined, @CurrentUser() user: JwtUser) {
    if (!file) throw new BadRequestException('Send a jpg, png or webp image in the "file" field');
    return this.layouts.setFile(code, 'planImageUrl', `/uploads/plans/${file.filename}`, user);
  }
}
