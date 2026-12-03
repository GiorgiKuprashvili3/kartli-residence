import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ParkingService } from './parking.service';
import { UpdateParkingDto } from './dto/parking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums';
import { JwtUser } from '../common/jwt-user';

@ApiTags('parking')
@Controller('parking')
export class ParkingController {
  constructor(private readonly parking: ParkingService) {}

  @Get()
  findAll() {
    return this.parking.findAll();
  }

  @Patch(':code')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Admin, Role.Sales)
  @ApiBearerAuth()
  update(@Param('code') code: string, @Body() dto: UpdateParkingDto, @CurrentUser() user: JwtUser) {
    return this.parking.update(code, dto, user);
  }
}
