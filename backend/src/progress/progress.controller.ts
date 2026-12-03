import { Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { ProgressEntry } from './progress-entry.entity';
import { CreateProgressDto } from './dto/progress.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums';

@ApiTags('progress')
@Controller('progress')
export class ProgressController {
  constructor(@InjectRepository(ProgressEntry) private readonly repo: Repository<ProgressEntry>) {}

  @Get()
  findAll() {
    return this.repo.find({ order: { month: 'ASC' } });
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  create(@Body() dto: CreateProgressDto) {
    return this.repo.save(this.repo.create({ ...dto, photoUrl: dto.photoUrl ?? null }));
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  async remove(@Param('id', ParseIntPipe) id: number) {
    const r = await this.repo.delete(id);
    if (!r.affected) throw new NotFoundException();
    return { ok: true };
  }
}
