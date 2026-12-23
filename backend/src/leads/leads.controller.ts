import { Body, Controller, Get, Header, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { LeadsService } from './leads.service';
import { CreateLeadDto, UpdateLeadDto } from './dto/leads.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, Roles } from '../auth/roles.decorator';
import { LeadStatus, Role } from '../common/enums';
import { JwtUser } from '../common/jwt-user';
import { ClientIpThrottlerGuard } from '../common/client-ip-throttler.guard';

@ApiTags('leads')
@Controller('leads')
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  /** Public "request a call" form. Limited to 5 requests per minute per IP. */
  @Post()
  @UseGuards(ClientIpThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  create(@Body() dto: CreateLeadDto) {
    return this.leads.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin, Role.Sales)
  @ApiBearerAuth()
  findAll(@Query('status') status?: LeadStatus) {
    return this.leads.findAll(status);
  }

  @Get('export.csv')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin, Role.Sales)
  @ApiBearerAuth()
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="leads.csv"')
  exportCsv() {
    return this.leads.csv();
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin, Role.Sales)
  @ApiBearerAuth()
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLeadDto, @CurrentUser() user: JwtUser) {
    return this.leads.update(id, dto, user);
  }
}
