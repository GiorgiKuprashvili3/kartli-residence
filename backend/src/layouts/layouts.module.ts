import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LayoutType } from './layout-type.entity';
import { LayoutsService } from './layouts.service';
import { LayoutsController } from './layouts.controller';

@Module({
  imports: [TypeOrmModule.forFeature([LayoutType])],
  providers: [LayoutsService],
  controllers: [LayoutsController],
  exports: [LayoutsService],
})
export class LayoutsModule {}
