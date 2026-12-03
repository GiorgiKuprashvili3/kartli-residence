import { Controller, DefaultValuePipe, Get, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { HistoryService } from './history.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums';

@ApiTags('history')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Roles(Role.Admin, Role.Sales)
@Controller('history')
export class HistoryController {
  constructor(private readonly history: HistoryService) {}

  @Get()
  list(
    @Query('limit', new DefaultValuePipe(200), ParseIntPipe) limit: number,
    @Query('entity') entity?: string,
    @Query('code') code?: string,
  ) {
    return this.history.list(limit, entity, code);
  }
}
