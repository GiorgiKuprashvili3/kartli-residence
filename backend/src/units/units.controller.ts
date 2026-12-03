import {
  BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { UnitsService } from './units.service';
import { BulkPriceDto, QueryUnitsDto, UpdateUnitDto } from './dto/units.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums';
import { JwtUser } from '../common/jwt-user';
import { diskTo, imageFilter, IMAGE_LIMIT } from '../common/upload';

@ApiTags('units')
@Controller()
export class UnitsController {
  constructor(private readonly units: UnitsService) {}

  @Get('units')
  findAll(@Query() q: QueryUnitsDto) {
    return this.units.findAll(q);
  }

  /** Available / reserved / sold counts per floor. */
  @Get('floors')
  floors() {
    return this.units.floors();
  }

  @Get('units/:code')
  findOne(@Param('code') code: string) {
    return this.units.findOne(code);
  }

  /** Sales managers can change status; only admins can change price. */
  @Patch('units/:code')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin, Role.Sales)
  @ApiBearerAuth()
  update(@Param('code') code: string, @Body() dto: UpdateUnitDto, @CurrentUser() user: JwtUser) {
    return this.units.update(code, dto, user);
  }

  @Post('units/bulk-price')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  bulkPrice(@Body() dto: BulkPriceDto, @CurrentUser() user: JwtUser) {
    return this.units.bulkPrice(dto, user);
  }

  /** Real photo of the view from this unit's window. */
  @Post('units/:code/view-photo')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: diskTo('views'), fileFilter: imageFilter, limits: { fileSize: IMAGE_LIMIT } }))
  uploadView(@Param('code') code: string, @UploadedFile() file: Express.Multer.File | undefined, @CurrentUser() user: JwtUser) {
    if (!file) throw new BadRequestException('Send a jpg, png or webp image in the "file" field');
    return this.units.setViewPhoto(code, `/uploads/views/${file.filename}`, user);
  }

  @Delete('units/:code/view-photo')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  removeView(@Param('code') code: string, @CurrentUser() user: JwtUser) {
    return this.units.setViewPhoto(code, null, user);
  }
}
